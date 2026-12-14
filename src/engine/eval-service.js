/* ============================================================
   POSITION EVALUATION SERVICE (STATIC PAYLOAD + CLOUD FALLBACK)
   Provides instant 0ms lookups against 3,861 pre-computed
   opening evaluations, local terminal mate/draw detection, and
   a cached Lichess Cloud Eval fallback for deeper positions.
   ============================================================ */

const LICHESS_CLOUD_EVAL_ENDPOINT = 'https://lichess.org/api/cloud-eval';
const START_FEN4 = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';

let staticEvalMap = null;
let staticEvalLoadPromise = null;
const cloudEvalCache = new Map(); // fen4 -> evalObj | null

/**
 * Normalizes a full FEN string to its 4-field canonical key
 * (piece placement, active color, castling availability, en-passant target).
 * @param {string} fen
 * @returns {string}
 */
export function normalizeFen4(fen) {
  if (!fen || typeof fen !== 'string') return START_FEN4;
  return fen.trim().split(/\s+/).slice(0, 4).join(' ');
}

/**
 * Parses compact static eval values (integer cp or string "M3"/"-M2"/"M0"/"-M0")
 * into a structured evaluation object.
 * @param {number|string|Object|null|undefined} raw
 * @returns {{ type: 'score'|'matein'|'checkmate', score?: number, matein?: number, sideWhoCheckmated?: 'w'|'b' } | null}
 */
export function parseCompactEval(raw) {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return { type: 'score', score: raw };
  }
  if (typeof raw === 'string') {
    if (raw === 'M0' || raw === '+M0') {
      return { type: 'checkmate', sideWhoCheckmated: 'w' };
    }
    if (raw === '-M0') {
      return { type: 'checkmate', sideWhoCheckmated: 'b' };
    }
    const mateMatch = raw.match(/^([+-]?)M(\d+)$/i);
    if (mateMatch) {
      const sign = mateMatch[1] === '-' ? -1 : 1;
      const moves = parseInt(mateMatch[2], 10);
      return { type: 'matein', matein: sign * moves };
    }
  }
  if (typeof raw === 'object' && raw.type) {
    return raw;
  }
  return null;
}

/**
 * Formats a structured evaluation into a crisp display label (e.g., "+0.2", "-1.5", "0.0", "M3", "-M2").
 * @param {Object|null} evalData
 * @returns {string}
 */
export function formatEvalLabel(evalData) {
  if (!evalData) return '0.0';
  if (evalData.type === 'checkmate') {
    return evalData.sideWhoCheckmated === 'b' ? '-M0' : 'M0';
  }
  if (evalData.type === 'matein' && typeof evalData.matein === 'number') {
    const absM = Math.abs(evalData.matein);
    if (absM === 0) return evalData.matein < 0 ? '-M0' : 'M0';
    return `${evalData.matein > 0 ? '' : '-'}M${absM}`;
  }
  if (evalData.type === 'score' && typeof evalData.score === 'number') {
    const pawns = evalData.score / 100;
    const rounded = Math.round(pawns * 10) / 10;
    if (Object.is(rounded, -0) || rounded === 0) return '0.0';
    if (Math.abs(rounded) >= 10) {
      return `${rounded > 0 ? '+' : ''}${Math.round(rounded)}`;
    }
    return `${rounded > 0 ? '+' : ''}${rounded.toFixed(1)}`;
  }
  return '0.0';
}

/**
 * Converts a structured evaluation into White's vertical bar percentage [0..100].
 * Uses standard Lichess/Stockfish win-probability sigmoid curve for smooth transitions.
 * @param {Object|null} evalData
 * @returns {number}
 */
export function evalToWhitePercent(evalData) {
  if (!evalData) return 50;
  if (evalData.type === 'checkmate') {
    return evalData.sideWhoCheckmated === 'b' ? 0 : 100;
  }
  if (evalData.type === 'matein' && typeof evalData.matein === 'number') {
    return evalData.matein >= 0 ? 100 : 0;
  }
  if (evalData.type === 'score' && typeof evalData.score === 'number') {
    const cp = Math.max(-1200, Math.min(1200, evalData.score));
    const winChance = 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
    return Math.max(5, Math.min(95, Math.round(winChance * 10) / 10));
  }
  return 50;
}

/**
 * Returns which side currently holds the advantage ('white' | 'black').
 * @param {Object|null} evalData
 * @returns {'white'|'black'}
 */
export function getAdvantageSide(evalData) {
  if (!evalData) return 'white';
  if (evalData.type === 'checkmate') {
    return evalData.sideWhoCheckmated === 'b' ? 'black' : 'white';
  }
  if (evalData.type === 'matein') {
    return (evalData.matein || 0) < 0 ? 'black' : 'white';
  }
  return (evalData.score || 0) < 0 ? 'black' : 'white';
}

/**
 * Lazily loads the compact static position-evals table on demand.
 * @returns {Promise<Object>}
 */
export function ensureStaticEvalsLoaded() {
  if (staticEvalMap) return Promise.resolve(staticEvalMap);
  if (!staticEvalLoadPromise) {
    staticEvalLoadPromise = import('../data/position-evals.js')
      .then((mod) => {
        staticEvalMap = (mod && mod.POSITION_EVALS) ? mod.POSITION_EVALS : {};
        return staticEvalMap;
      })
      .catch((err) => {
        console.warn('[EvalService] Could not load static position evaluations:', err);
        staticEvalMap = {};
        return staticEvalMap;
      });
  }
  return staticEvalLoadPromise;
}

/**
 * Synchronous lookup for terminal game states (checkmate/draw) and cached static/cloud evals.
 * @param {string} fen
 * @param {Object|null} [chessGame=null]
 * @returns {Object|null}
 */
export function getImmediateEval(fen, chessGame = null) {
  if (chessGame) {
    const isCheckmate = (typeof chessGame.in_checkmate === 'function' && chessGame.in_checkmate())
      || (typeof chessGame.isCheckmate === 'function' && chessGame.isCheckmate());
    if (isCheckmate) {
      const winner = typeof chessGame.turn === 'function' && chessGame.turn() === 'w' ? 'b' : 'w';
      return { type: 'checkmate', sideWhoCheckmated: winner };
    }
    const isDraw = (typeof chessGame.in_draw === 'function' && chessGame.in_draw())
      || (typeof chessGame.in_stalemate === 'function' && chessGame.in_stalemate())
      || (typeof chessGame.insufficient_material === 'function' && chessGame.insufficient_material())
      || (typeof chessGame.isDraw === 'function' && chessGame.isDraw());
    if (isDraw) {
      return { type: 'score', score: 0 };
    }
  }

  const key = normalizeFen4(fen);
  if (key === START_FEN4) {
    return { type: 'score', score: 20 };
  }
  if (staticEvalMap && Object.prototype.hasOwnProperty.call(staticEvalMap, key)) {
    return parseCompactEval(staticEvalMap[key]);
  }
  if (cloudEvalCache.has(key)) {
    return cloudEvalCache.get(key);
  }
  return null;
}

/**
 * Resolves position evaluation using:
 * 1) Immediate local terminal state (checkmate/draw)
 * 2) Pre-computed static opening evaluations (3,861 positions)
 * 3) Cached Lichess Cloud Eval public API fallback (non-blocking, abortable)
 *
 * @param {string} fen
 * @param {Object|null} [chessGame=null]
 * @param {AbortSignal|null} [signal=null]
 * @returns {Promise<Object|null>}
 */
export async function resolvePositionEval(fen, chessGame = null, signal = null) {
  const immediate = getImmediateEval(fen, chessGame);
  if (immediate) return immediate;

  const key = normalizeFen4(fen);
  const table = await ensureStaticEvalsLoaded();
  if (signal && signal.aborted) return null;

  if (table && Object.prototype.hasOwnProperty.call(table, key)) {
    return parseCompactEval(table[key]);
  }

  if (cloudEvalCache.has(key)) {
    return cloudEvalCache.get(key);
  }

  if (typeof fetch !== 'function') {
    return null;
  }

  try {
    const url = `${LICHESS_CLOUD_EVAL_ENDPOINT}?fen=${encodeURIComponent(fen)}&multiPv=1`;
    const res = await fetch(url, { signal: signal || undefined });
    if (signal && signal.aborted) return null;

    if (!res.ok) {
      if (res.status === 404) {
        cloudEvalCache.set(key, null);
      }
      return null;
    }

    const data = await res.json();
    const pv = data && Array.isArray(data.pvs) ? data.pvs[0] : null;
    if (!pv) {
      cloudEvalCache.set(key, null);
      return null;
    }

    let parsed = null;
    if (typeof pv.mate === 'number') {
      parsed = pv.mate === 0
        ? { type: 'checkmate', sideWhoCheckmated: fen.includes(' w ') ? 'b' : 'w' }
        : { type: 'matein', matein: pv.mate };
    } else if (typeof pv.cp === 'number') {
      parsed = { type: 'score', score: pv.cp };
    }

    cloudEvalCache.set(key, parsed);
    return parsed;
  } catch (err) {
    // Gracefully ignore AbortError or offline errors so UI keeps last known evaluation
    return null;
  }
}
