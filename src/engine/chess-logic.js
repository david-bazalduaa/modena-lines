/* ============================================================
   CHESS LOGIC & PGN PARSER ENGINE WITH AMBIGUITY EVALUATOR
   ============================================================ */

import { Chess } from 'chess.js';

const processedLineCache = new WeakMap();
const parsedTokensCache = new WeakMap();

const BLACK_COURSE_IDS = new Set([
  'pirc-defense',
  'sicilian-defense',
  'caro-kann',
  'french-defense',
  'kings-indian-defense',
  'nimzo-indian-defense',
  'slav-defense',
  'scandinavian-defense',
  'grunfeld-defense'
]);

export function parsePGN(pgn) {
  if (!pgn || typeof pgn !== 'string') return [];
  return pgn
    .split(/\s+/)
    .filter(token => token !== '' && !/^\d+\.$/.test(token));
}

function getLineTokensFast(rawLine) {
  if (!rawLine) return [];
  if (Array.isArray(rawLine.moves) && rawLine.moves.length > 0) {
    return rawLine.moves.map(m => (typeof m === 'string' ? m : m.san));
  }
  const cached = parsedTokensCache.get(rawLine);
  if (cached && cached.pgn === rawLine.pgn) {
    return cached.tokens;
  }
  const tokens = parsePGN(rawLine.pgn || '');
  if (typeof rawLine === 'object') {
    parsedTokensCache.set(rawLine, { pgn: rawLine.pgn, tokens });
  }
  return tokens;
}

export function normalizeMoves(rawMoves) {
  const tempGame = new Chess();
  const normalized = [];
  for (let i = 0; i < rawMoves.length; i++) {
    const res = tempGame.move(rawMoves[i], { sloppy: true });
    if (res) {
      normalized.push({
        san: res.san,
        from: res.from,
        to: res.to,
        piece: res.piece,
        color: res.color,
        fen: tempGame.fen()
      });
    } else {
      console.error('Invalid move token in repertoire:', rawMoves[i]);
      break;
    }
  }
  return normalized;
}

export function processLineData(rawLine) {
  if (!rawLine) return null;

  if (typeof rawLine === 'object') {
    const cached = processedLineCache.get(rawLine);
    if (cached && cached.pgn === rawLine.pgn && cached.side === (rawLine.side || cached.side)) {
      return cached;
    }
  }

  const rawMoves = parsePGN(rawLine.pgn || '');
  const normMoves = normalizeMoves(rawMoves);
  let side = rawLine.side;
  if (!side && rawLine.courseId) {
    side = BLACK_COURSE_IDS.has(rawLine.courseId) ? 'black' : 'white';
  }
  const processed = {
    ...rawLine,
    side: side || 'white',
    moves: normMoves,
    totalHalfMoves: normMoves.length
  };

  if (typeof rawLine === 'object') {
    processedLineCache.set(rawLine, processed);
  }
  return processed;
}


/**
 * Detects if the current position represents an ambiguous branching point for the player.
 * Returns true ONLY IF the active sub-course contains 2 or more distinct candidate moves for the player
 * following the exact same prior move sequence played.
 *
 * @param {Object} currentLine - Active line object being trained.
 * @param {number} moveIndex - Current half-move index.
 * @param {Array<Object>} subCourseLines - All lines in the active Sub-Course repertoire.
 * @param {Array<string>} moveHistory - Array of SAN move strings played so far in the game.
 * @param {'white'|'black'} [playerColor='white'] - Player side being trained.
 * @returns {boolean} True if player faces an ambiguous branching point requiring a visual hint.
 */
export function isAmbiguousBranch(currentLine, moveIndex, subCourseLines, moveHistory, playerColor = 'white') {
  if (!currentLine || !subCourseLines || subCourseLines.length <= 1) return false;
  const isPlayerTurn = playerColor === 'black' ? (moveIndex % 2 === 1) : (moveIndex % 2 === 0);
  if (!isPlayerTurn) return false;

  const prevMoveCount = moveHistory ? moveHistory.length : moveIndex;
  const candidateMoves = new Set();

  for (let i = 0; i < subCourseLines.length; i++) {
    const rawLine = subCourseLines[i];
    const tokens = getLineTokensFast(rawLine);
    if (tokens.length <= moveIndex) continue;

    // Verify if all prior moves match the played move history
    let matchesHistory = true;
    for (let m = 0; m < prevMoveCount; m++) {
      const expectedMove = moveHistory && moveHistory[m]
        ? moveHistory[m]
        : (currentLine.moves && currentLine.moves[m] ? currentLine.moves[m].san : null);
      if (tokens[m] !== expectedMove) {
        matchesHistory = false;
        break;
      }
    }

    if (matchesHistory && tokens[moveIndex]) {
      candidateMoves.add(tokens[moveIndex]);
      if (candidateMoves.size >= 2) {
        return true;
      }
    }
  }

  return false;
}

export function isAmbiguousWhiteBranch(currentLine, moveIndex, subCourseLines, moveHistory) {
  return isAmbiguousBranch(currentLine, moveIndex, subCourseLines, moveHistory, 'white');
}
