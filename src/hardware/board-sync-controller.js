/* ============================================================
   CHESSNUT MOVE <-> MODENA LINES SYNCHRONIZATION CONTROLLER
   Bridges physical e-board FEN notifications, debounced legal
   move matching, robotic auto-move synchronization, LED cues,
   wrong-move piece return, and non-deadlocking motion tracking.
   ============================================================ */

import { Chess } from 'chess.js';
import {
  chessnutMoveDriver,
  extractPlacement,
  placementToGrid,
  rotatePlacement180,
  squareToGridCoords,
  LED_COLOR
} from './chessnut-move.js';

const FLIP_STORAGE_KEY = 'modena_chessnut_physical_flipped';

/**
 * Matches a settled physical placement FEN against every legal move from `currentFen`.
 * Supports:
 * 1. Exact 64-square placement match across all legal moves (normal, captures, castling, en passant, promotions).
 * 2. Physical pawn-on-8th/1st-rank promotion fallback (before swapping the physical pawn for a queen).
 * 3. Strict delta-from-baseline fallback when <= 2 unrelated squares on the physical board differ
 *    (e.g., an unrelated piece with a flat piece battery or resting slightly off its coil).
 *
 * @param {string} currentFen - Full FEN of the current authoritative game position
 * @param {string} settledPlacement - Placement-only FEN reported by the physical board
 * @param {string} [preferredPromotion='q'] - Expected promotion piece ('q'|'r'|'b'|'n')
 * @param {string|null} [baselinePlacement=null] - Last settled placement at the start of the user's turn
 * @param {Object} [options]
 * @param {boolean} [options.exactOnly=false] - Restrict matching to full 64-square matches
 * @returns {{ from: string, to: string, san: string, promotion?: string } | null}
 */
export function matchLegalMoveByPlacement(
  currentFen,
  settledPlacement,
  preferredPromotion = 'q',
  baselinePlacement = null,
  options = {}
) {
  if (!currentFen || !settledPlacement) return null;
  const currentPlacement = extractPlacement(currentFen);
  if (settledPlacement === currentPlacement) return null;
  if (baselinePlacement && settledPlacement === baselinePlacement) return null;

  const ChessCtor = typeof Chess === 'function' ? Chess : globalThis.Chess;
  const probe = new ChessCtor(currentFen);
  const legalMoves = probe.moves({ verbose: true });

  // 1. Exact 64-square placement match across all legal moves
  for (let i = 0; i < legalMoves.length; i++) {
    const candidate = legalMoves[i];
    const sim = new ChessCtor(currentFen);
    sim.move({
      from: candidate.from,
      to: candidate.to,
      promotion: candidate.promotion
    });
    if (extractPlacement(sim.fen()) === settledPlacement) {
      return candidate;
    }
  }

  let settledGrid = null;
  try {
    settledGrid = placementToGrid(settledPlacement);
  } catch (_) {
    return null;
  }

  // 2. Physical pawn-on-8th/1st-rank fallback for promotions
  const promotionMoves = legalMoves.filter(m => Boolean(m.promotion));
  if (promotionMoves.length > 0) {
    for (const candidate of promotionMoves) {
      if (candidate.promotion !== (preferredPromotion || 'q')) continue;
      const sim = new ChessCtor(currentFen);
      sim.move({
        from: candidate.from,
        to: candidate.to,
        promotion: candidate.promotion
      });
      const expectedGrid = placementToGrid(sim.fen());
      const targetFile = candidate.to.charCodeAt(0) - 97;
      const targetRow = 8 - parseInt(candidate.to[1], 10);
      const rawPawnChar = candidate.color === 'w' ? 'P' : 'p';

      let matchesWithUnpromotedPawn = true;
      for (let r = 0; r < 8 && matchesWithUnpromotedPawn; r++) {
        for (let f = 0; f < 8; f++) {
          if (r === targetRow && f === targetFile) {
            if (settledGrid[r][f] !== rawPawnChar) {
              matchesWithUnpromotedPawn = false;
              break;
            }
          } else if (settledGrid[r][f] !== expectedGrid[r][f]) {
            matchesWithUnpromotedPawn = false;
            break;
          }
        }
      }
      if (matchesWithUnpromotedPawn) {
        return candidate;
      }
    }
  }

  if (options.exactOnly) {
    return null;
  }

  // 3. Strict square-delta fallback when 1-2 unrelated physical pieces are undetected/off-coil
  let refGrid = null;
  try {
    refGrid = placementToGrid(baselinePlacement || currentPlacement);
  } catch (_) {
    refGrid = null;
  }
  const authBeforeGrid = placementToGrid(currentPlacement);
  if (!refGrid) return null;

  // Verify reference grid is close to authoritative position (at most 2 unrelated square anomalies)
  let baseAnomalies = 0;
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      if (refGrid[r][f] !== authBeforeGrid[r][f]) {
        baseAnomalies += 1;
      }
    }
  }
  if (baseAnomalies > 2) return null;

  const deltaMatches = [];
  for (let i = 0; i < legalMoves.length; i++) {
    const candidate = legalMoves[i];
    if (candidate.promotion && candidate.promotion !== (preferredPromotion || 'q')) {
      continue;
    }

    const fromC = squareToGridCoords(candidate.from);
    const toC = squareToGridCoords(candidate.to);
    if (!fromC || !toC) continue;

    const movingPieceChar = candidate.color === 'w'
      ? candidate.piece.toUpperCase()
      : candidate.piece.toLowerCase();
    const expectedDestChars = [movingPieceChar];
    if (candidate.promotion) {
      const promoChar = candidate.color === 'w'
        ? candidate.promotion.toUpperCase()
        : candidate.promotion.toLowerCase();
      expectedDestChars.push(promoChar);
    }

    // Origin must now be vacated and destination must contain the moved piece
    if (settledGrid[fromC.row][fromC.file] !== null) continue;
    if (!expectedDestChars.includes(settledGrid[toC.row][toC.file])) continue;

    const involved = new Set([`${fromC.row},${fromC.file}`, `${toC.row},${toC.file}`]);

    // Check special-move secondary squares (castling rook or en-passant captured pawn)
    if (candidate.flags && (candidate.flags.includes('k') || candidate.flags.includes('q'))) {
      const rankRow = candidate.color === 'w' ? 7 : 0;
      const rookFromFile = candidate.flags.includes('k') ? 7 : 0;
      const rookToFile = candidate.flags.includes('k') ? 5 : 3;
      const rookChar = candidate.color === 'w' ? 'R' : 'r';
      if (settledGrid[rankRow][rookFromFile] !== null) continue;
      if (settledGrid[rankRow][rookToFile] !== rookChar) continue;
      involved.add(`${rankRow},${rookFromFile}`);
      involved.add(`${rankRow},${rookToFile}`);
    } else if (candidate.flags && candidate.flags.includes('e')) {
      const epCapturedRow = fromC.row;
      const epCapturedFile = toC.file;
      if (settledGrid[epCapturedRow][epCapturedFile] !== null) continue;
      involved.add(`${epCapturedRow},${epCapturedFile}`);
    }

    // Every uninvolved square must remain identical to refGrid
    let uninvolvedClean = true;
    for (let r = 0; r < 8 && uninvolvedClean; r++) {
      for (let f = 0; f < 8; f++) {
        if (involved.has(`${r},${f}`)) continue;
        if (settledGrid[r][f] !== refGrid[r][f]) {
          uninvolvedClean = false;
          break;
        }
      }
    }

    if (uninvolvedClean) {
      deltaMatches.push(candidate);
    }
  }

  return deltaMatches.length === 1 ? deltaMatches[0] : null;
}

export class BoardSyncController {
  /**
   * @param {Object} [options]
   * @param {import('./chessnut-move.js').ChessnutMoveDriver} [options.driver]
   * @param {number} [options.debounceMs=320]
   * @param {number} [options.fastDebounceMs=110]
   * @param {number} [options.arrivalSettleMs=140]
   * @param {number} [options.syncTimeoutMs=2200]
   * @param {number} [options.fullResetTimeoutMs=4200]
   * @param {number} [options.wrongMoveRevertDelayMs=180]
   */
  constructor(options = {}) {
    this.driver = options.driver || chessnutMoveDriver;
    this.trainer = null;

    this.debounceMs = typeof options.debounceMs === 'number' ? options.debounceMs : 320;
    this.fastDebounceMs = typeof options.fastDebounceMs === 'number'
      ? options.fastDebounceMs
      : (typeof options.debounceMs === 'number' ? Math.min(options.debounceMs, 110) : 110);
    this.arrivalSettleMs = typeof options.arrivalSettleMs === 'number' ? options.arrivalSettleMs : 140;
    this.syncTimeoutMs = typeof options.syncTimeoutMs === 'number' ? options.syncTimeoutMs : 2200;
    this.fullResetTimeoutMs = typeof options.fullResetTimeoutMs === 'number' ? options.fullResetTimeoutMs : 4200;
    this.wrongMoveRevertDelayMs = typeof options.wrongMoveRevertDelayMs === 'number' ? options.wrongMoveRevertDelayMs : 180;

    this.isSyncing = false;
    this.syncTargetPlacement = null;
    this._preSyncPlacement = null;
    this._turnBaselinePlacement = null;
    this._lastCommittedPlacement = null;

    this._debounceTimer = null;
    this._animRetryTimer = null;
    this._arrivalSettleTimer = null;
    this._syncSafetyTimer = null;
    this._wrongMoveRevertTimer = null;
    this._ledClearTimer = null;

    this._statusListeners = new Set();

    // Restore persisted physical board flip preference
    const savedFlip = this._readFlipPreference();
    this.driver.setFlipped(savedFlip);

    this._unsubFen = this.driver.on('fen', (evt) => this._onPhysicalFen(evt));
    this._unsubState = this.driver.on('state', (evt) => {
      if (evt.state !== 'connected') {
        this._clearAllTimers();
        this._setSyncing(false, null);
        this._preSyncPlacement = null;
        this._turnBaselinePlacement = null;
        this._lastCommittedPlacement = null;
      }
      this._emitStatus();
    });
    this._unsubBattery = this.driver.on('battery', () => this._emitStatus());
  }

  /**
   * Attaches the active `TrainerView` instance so physical moves and board resets stay synchronized.
   * @param {Object} trainer
   */
  attachTrainer(trainer) {
    this.trainer = trainer;
  }

  /**
   * Subscribes to combined BLE + sync status updates for UI rendering.
   * @param {Function} fn
   * @returns {Function}
   */
  onStatusChange(fn) {
    if (typeof fn !== 'function') return () => {};
    this._statusListeners.add(fn);
    return () => this._statusListeners.delete(fn);
  }

  isMoveBoardConnected() {
    return this.driver.isConnected() && this.driver.isMoveProfile();
  }

  /**
   * Returns true if `placement` already matches the exact expected repertoire move
   * for the user's current turn (allowing a fast 110ms settle instead of 320ms).
   * Excludes 1-square king steps along a castling rank when castling is also legal.
   */
  _isExpectedRepertoirePlacement(placement) {
    const trainer = this.trainer;
    if (!trainer || !trainer.currentLine || !trainer.currentLine.moves) return false;
    if (trainer.moveIndex >= trainer.currentLine.moves.length) return false;
    if (trainer.isBlackAnimating || !trainer.game) return false;

    const playerColor = typeof trainer.getPlayerColor === 'function' ? trainer.getPlayerColor() : 'white';
    if (trainer.game.turn() !== playerColor[0]) return false;

    const expectedMove = trainer.currentLine.moves[trainer.moveIndex];
    if (!expectedMove || !expectedMove.san) return false;

    if (/^K[fd][18]/.test(expectedMove.san)) {
      return false;
    }

    if (expectedMove.fen && extractPlacement(expectedMove.fen) === placement) {
      return true;
    }

    try {
      const ChessCtor = typeof Chess === 'function' ? Chess : globalThis.Chess;
      const sim = new ChessCtor(trainer.game.fen());
      const res = sim.move(expectedMove.san);
      return Boolean(res && extractPlacement(sim.fen()) === placement);
    } catch (_) {
      return false;
    }
  }

  getStatus() {
    return {
      supported: this.driver.isSupported(),
      connectionState: this.driver.state, // 'disconnected' | 'connecting' | 'connected'
      connected: this.driver.isConnected(),
      isMoveProfile: this.driver.isMoveProfile(),
      deviceName: this.driver.device ? (this.driver.device.name || 'Chessnut Move') : null,
      battery: this.driver.battery,
      flipped: this.driver.flipped,
      isSyncing: this.isSyncing,
      syncTargetPlacement: this.syncTargetPlacement,
      lastPlacement: this.driver.lastPlacement,
      fenPacketCount: this.driver.fenPacketCount || 0
    };
  }

  _emitStatus() {
    const snapshot = this.getStatus();
    for (const fn of this._statusListeners) {
      try {
        fn(snapshot);
      } catch (err) {
        console.error('[BoardSyncController] Status listener error:', err);
      }
    }
  }

  _setSyncing(active, targetPlacement = null) {
    const changed = (this.isSyncing !== active) || (this.syncTargetPlacement !== targetPlacement);
    this.isSyncing = active;
    this.syncTargetPlacement = active ? targetPlacement : null;
    if (changed) {
      this._emitStatus();
    }
  }

  /**
   * Waits briefly for the initial real-time FEN report after enabling `[0x21, 0x01, 0x00]`
   * so `driver.lastPlacement` reflects the physical board before deciding whether to auto-move.
   * @param {number} [timeoutMs=350]
   */
  _waitForInitialPlacement(timeoutMs = 350) {
    if (this.driver.lastPlacement) return Promise.resolve(this.driver.lastPlacement);
    return new Promise((resolve) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        unsub();
        resolve(this.driver.lastPlacement);
      }, timeoutMs);
      const unsub = this.driver.on('fen', (evt) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        unsub();
        resolve(evt.placement);
      });
    });
  }

  /**
   * Connects to the Chessnut board and, if a training line is currently active and differs
   * from the physical board, synchronizes the physical pieces to the active position.
   */
  async connectAndSync() {
    const info = await this.driver.connect();
    if (!this.driver.isConnected()) return info;

    await this._waitForInitialPlacement(350);

    const hasActiveTrainingLine = Boolean(this.trainer && this.trainer.currentLine);
    const currentFen = this.getCurrentAppFen();
    if (hasActiveTrainingLine && currentFen && this.driver.isConnected()) {
      await this.syncToFen(currentFen, { force: false, reason: 'initial-connect' });
    } else if (this.driver.lastPlacement) {
      this._turnBaselinePlacement = this.driver.lastPlacement;
    }
    return info;
  }

  async disconnect() {
    this._clearAllTimers();
    this._setSyncing(false, null);
    await this.driver.disconnect();
  }

  /**
   * Toggles 180-degree physical board orientation, persists preference,
   * and re-syncs robotic piece positions if connected.
   * @param {boolean} [nextFlipped]
   */
  async togglePhysicalFlip(nextFlipped = !this.driver.flipped) {
    const boolVal = Boolean(nextFlipped);
    this.driver.setFlipped(boolVal);
    this._saveFlipPreference(boolVal);
    this._emitStatus();

    const currentFen = this.getCurrentAppFen();
    if (this.driver.isConnected() && this.driver.isMoveProfile() && currentFen && this.trainer?.currentLine) {
      await this.syncToFen(currentFen, { force: true, reason: 'flip-board' });
    }
    return boolVal;
  }

  /**
   * Emergency stop: halts physical piece movement immediately and unlocks move detection.
   */
  async stopMovement() {
    this._clearSyncTimers();
    this._preSyncPlacement = null;
    this._setSyncing(false, null);
    if (this.driver.isConnected()) {
      await this.driver.stopAutoMove().catch(() => {});
      await this.driver.clearLeds().catch(() => {});
    }
  }

  /**
   * Forces the physical board to synchronize to the current authoritative app FEN.
   */
  async manualSyncToCurrentPosition() {
    const currentFen = this.getCurrentAppFen();
    if (!currentFen) return false;
    return this.syncToFen(currentFen, { force: true, reason: 'manual-sync' });
  }

  getCurrentAppFen() {
    if (this.trainer && this.trainer.game && typeof this.trainer.game.fen === 'function') {
      return this.trainer.game.fen();
    }
    return 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  }

  /**
   * Commands the physical Chessnut Move board to transition to `targetFen` using
   * `AutoMoveMode::Normal` (`0x01`) so human touch immediately yields and emits sensor updates.
   *
   * @param {string} targetFen
   * @param {Object} [options]
   * @param {boolean} [options.force=false] - Send `setAutoMove` even if `lastPlacement` already matches
   * @param {boolean} [options.hardwareForce=false] - Use protocol `Force` (`0x00`) instead of `Normal` (`0x01`)
   * @param {string} [options.reason='auto']
   * @param {Record<string, number>} [options.leds] - Optional square->LED_COLOR map
   * @param {number} [options.clearLedsAfterMs=1200]
   */
  async syncToFen(targetFen, options = {}) {
    if (!this.driver.isConnected()) return false;

    const targetPlacement = extractPlacement(targetFen);
    this._clearDebounceTimer();
    this._clearAnimRetryTimer();
    this._clearWrongMoveRevertTimer();
    this._lastCommittedPlacement = targetPlacement;
    this._turnBaselinePlacement = targetPlacement;

    // Classic (non-robotic) boards do not execute setAutoMove
    if (!this.driver.isMoveProfile()) {
      if (options.leds) {
        this._flashLeds(options.leds, options.clearLedsAfterMs ?? 1200);
      } else if (options.clearLeds !== false) {
        this.driver.clearLeds().catch(() => {});
      }
      return false;
    }

    // Skip redundant auto-move if physical board already reports the exact target placement
    if (!options.force && this.driver.lastPlacement === targetPlacement) {
      this._preSyncPlacement = null;
      this._clearSyncTimers();
      this._setSyncing(false, null);
      if (options.leds) {
        this._flashLeds(options.leds, options.clearLedsAfterMs ?? 1200);
      } else if (options.clearLeds !== false) {
        this.driver.clearLeds().catch(() => {});
      }
      return true;
    }

    // Remember pre-sync placement so stale pre-motion frames cannot re-trigger old moves
    this._preSyncPlacement = (this.driver.lastPlacement && this.driver.lastPlacement !== targetPlacement)
      ? this.driver.lastPlacement
      : null;

    this._clearSyncTimers();
    this._setSyncing(true, targetPlacement);

    const isFullReset = options.reason === 'line-start'
      || options.reason === 'manual-sync'
      || options.reason === 'initial-connect'
      || options.reason === 'flip-board';
    const safetyMs = isFullReset ? this.fullResetTimeoutMs : this.syncTimeoutMs;

    this._armSyncSafetyTimeout(safetyMs);

    try {
      // Send setAutoMove FIRST so physical piece movement starts with zero queue delay,
      // defaulting to AutoMoveMode::Normal (0x01, force=false) so user touch is never blocked
      const useHardwareForce = Boolean(options.hardwareForce);
      await this.driver.setAutoMove(targetPlacement, useHardwareForce);

      if (options.leds) {
        this._flashLeds(options.leds, options.clearLedsAfterMs ?? 1400);
      } else if (options.clearLeds !== false) {
        this.driver.clearLeds().catch(() => {});
      }

      if (this.driver.lastPlacement === targetPlacement && this.isSyncing) {
        this._scheduleArrivalSettle(targetPlacement);
      }
      return true;
    } catch (err) {
      this._clearSyncTimers();
      this._preSyncPlacement = null;
      this._setSyncing(false, null);
      return false;
    }
  }

  /**
   * Flashes green LED on a correct user move square.
   * @param {string} fromSquare
   * @param {string} toSquare
   */
  onCorrectUserMove(fromSquare, toSquare) {
    if (!this.driver.isConnected()) return;
    this._flashLeds({ [toSquare]: LED_COLOR.GREEN }, 700);
  }

  /**
   * Handles a wrong legal move played on the physical board:
   * 1. Flashes red LEDs on the wrong move squares (plus blue hint LEDs in non-blind modes).
   * 2. After a short delay (`wrongMoveRevertDelayMs`), calls `setAutoMove(revertFen)` to return the piece.
   *
   * @param {Object} params
   * @param {string} params.attemptedFrom
   * @param {string} params.attemptedTo
   * @param {string} [params.expectedFrom]
   * @param {string} [params.expectedTo]
   * @param {string} params.revertFen
   * @param {boolean} [params.isBlindStreak=false]
   */
  onWrongPhysicalMove(params) {
    if (!this.driver.isConnected()) return;
    this._clearDebounceTimer();
    this._clearAnimRetryTimer();
    this._clearWrongMoveRevertTimer();

    const leds = {
      [params.attemptedFrom]: LED_COLOR.RED,
      [params.attemptedTo]: LED_COLOR.RED
    };
    if (!params.isBlindStreak && params.expectedFrom && params.expectedTo) {
      leds[params.expectedFrom] = LED_COLOR.BLUE;
      leds[params.expectedTo] = LED_COLOR.BLUE;
    }

    this._flashLeds(leds, 2200);

    if (this.driver.isMoveProfile() && params.revertFen) {
      const revertPlacement = extractPlacement(params.revertFen);
      this._wrongMoveRevertTimer = setTimeout(() => {
        this._wrongMoveRevertTimer = null;
        if (!this.driver.isConnected()) return;
        if (this.driver.lastPlacement === revertPlacement) {
          this._lastCommittedPlacement = revertPlacement;
          this._turnBaselinePlacement = revertPlacement;
          return;
        }
        this.syncToFen(params.revertFen, {
          force: true,
          reason: 'wrong-move-revert',
          clearLeds: false
        });
      }, this.wrongMoveRevertDelayMs);
    }
  }

  /**
   * Lights the expected move squares in blue when the user requests a hint.
   * @param {string} fromSquare
   * @param {string} toSquare
   */
  showHintLeds(fromSquare, toSquare) {
    if (!this.driver.isConnected()) return;
    const leds = {};
    if (fromSquare) leds[fromSquare] = LED_COLOR.BLUE;
    if (toSquare) leds[toSquare] = LED_COLOR.BLUE;
    this._flashLeds(leds, 2600);
  }

  _flashLeds(ledsMap, durationMs = 1200) {
    if (!this.driver.isConnected()) return;
    if (this._ledClearTimer) {
      clearTimeout(this._ledClearTimer);
      this._ledClearTimer = null;
    }
    this.driver.setSquareLeds(ledsMap).catch(() => {});
    if (durationMs > 0) {
      this._ledClearTimer = setTimeout(() => {
        this._ledClearTimer = null;
        if (this.driver.isConnected()) {
          this.driver.clearLeds().catch(() => {});
        }
      }, durationMs);
    }
  }

  _onPhysicalFen({ placement }) {
    if (!placement) return;

    // Ignore lingering pre-sync frames emitted before robotic motion began;
    // as soon as any square changes away from `_preSyncPlacement`, clear that guard.
    if (this._preSyncPlacement) {
      if (placement === this._preSyncPlacement) {
        return;
      }
      this._preSyncPlacement = null;
    }

    // Exact arrival at target auto-move position: settle & unlock motion indicator
    if (this.isSyncing && placement === this.syncTargetPlacement) {
      this._turnBaselinePlacement = placement;
      this._lastCommittedPlacement = placement;
      this._scheduleArrivalSettle(placement);
      return;
    }

    // Note on real Chessnut Move hardware (verified in chessnut-move-rs):
    // Firmware suppresses 1b7e8262 notifications while an auto-move is actively occurring
    // and often emits no synthetic post-auto-move packet until the human lifts a piece.
    // Therefore, any new placement arriving after auto-move must NEVER be dropped — we
    // debounce it normally so human moves are detected immediately once settled!
    if (this._arrivalSettleTimer) {
      clearTimeout(this._arrivalSettleTimer);
      this._arrivalSettleTimer = null;
    }

    this._clearDebounceTimer();
    this._clearAnimRetryTimer();
    const settleDelayMs = this._isExpectedRepertoirePlacement(placement)
      ? this.fastDebounceMs
      : this.debounceMs;
    this._debounceTimer = setTimeout(() => {
      this._debounceTimer = null;
      this._evaluateSettledPlacement(placement, 0);
    }, settleDelayMs);
  }

  _scheduleArrivalSettle(targetPlacement) {
    if (this._arrivalSettleTimer) return;
    this._arrivalSettleTimer = setTimeout(() => {
      this._arrivalSettleTimer = null;
      if (this.isSyncing && this.driver.lastPlacement === targetPlacement) {
        this._clearSyncTimers();
        this._lastCommittedPlacement = targetPlacement;
        this._turnBaselinePlacement = targetPlacement;
        this._setSyncing(false, null);
      }
    }, this.arrivalSettleMs);
  }

  _armSyncSafetyTimeout(durationMs) {
    if (this._syncSafetyTimer) {
      clearTimeout(this._syncSafetyTimer);
    }
    this._syncSafetyTimer = setTimeout(() => {
      this._syncSafetyTimer = null;
      if (this.isSyncing) {
        this._clearSyncTimers();
        this._preSyncPlacement = null;
        this._setSyncing(false, null);
      }
    }, durationMs);
  }

  _evaluateSettledPlacement(settledPlacement, retryCount = 0) {
    if (!this.driver.isConnected() || !this.trainer) return;

    const trainer = this.trainer;
    if (!trainer.currentLine || !trainer.currentLine.moves) return;
    if (trainer.moveIndex >= trainer.currentLine.moves.length) return;

    // If the web UI is still finishing a 300ms Chessground animation or opponent delay,
    // retry shortly instead of dropping the settled physical move.
    const playerColor = typeof trainer.getPlayerColor === 'function' ? trainer.getPlayerColor() : 'white';
    const isOpponentUiAnimating = Boolean(
      trainer.isBlackAnimating || (!trainer.game || trainer.game.turn() !== playerColor[0])
    );
    if (isOpponentUiAnimating) {
      if (retryCount < 6 && this.driver.lastPlacement === settledPlacement) {
        this._clearAnimRetryTimer();
        this._animRetryTimer = setTimeout(() => {
          this._animRetryTimer = null;
          this._evaluateSettledPlacement(settledPlacement, retryCount + 1);
        }, 140);
      }
      return;
    }

    const currentFen = trainer.game.fen();
    const currentPlacement = extractPlacement(currentFen);
    if (settledPlacement === currentPlacement) {
      this._lastCommittedPlacement = currentPlacement;
      this._turnBaselinePlacement = currentPlacement;
      if (this.isSyncing) {
        this._clearSyncTimers();
        this._setSyncing(false, null);
      }
      return;
    }

    // Guard against duplicate commits of the exact same physical placement
    if (settledPlacement === this._lastCommittedPlacement) {
      return;
    }

    const expectedMove = trainer.currentLine.moves[trainer.moveIndex];
    const preferredPromo = (expectedMove && expectedMove.san && expectedMove.san.includes('='))
      ? expectedMove.san.split('=')[1][0].toLowerCase()
      : 'q';

    let matched = matchLegalMoveByPlacement(
      currentFen,
      settledPlacement,
      preferredPromo,
      this._turnBaselinePlacement
    );

    // Self-healing 180° orientation check: if all 32 physical pieces are set up 180° rotated
    // relative to the current flip setting, auto-align `flipped` on an exact 64-square match.
    if (!matched) {
      let rotatedPlacement = null;
      try {
        rotatedPlacement = rotatePlacement180(settledPlacement);
      } catch (_) {
        rotatedPlacement = null;
      }
      if (rotatedPlacement) {
        const rotatedExactMatch = matchLegalMoveByPlacement(
          currentFen,
          rotatedPlacement,
          preferredPromo,
          null,
          { exactOnly: true }
        );
        if (rotatedExactMatch) {
          const nextFlip = !this.driver.flipped;
          this.driver.setFlipped(nextFlip);
          this._saveFlipPreference(nextFlip);
          settledPlacement = rotatedPlacement;
          matched = rotatedExactMatch;
          this._emitStatus();
        }
      }
    }

    if (!matched) {
      // Intermediate lift, illegal piece bump, or unfinished castling: wait for valid placement
      return;
    }

    // Valid user move settled on the physical board -> clear any lingering sync indicator
    if (this.isSyncing) {
      this._clearSyncTimers();
      this._setSyncing(false, null);
    }

    this._lastCommittedPlacement = settledPlacement;
    this._turnBaselinePlacement = settledPlacement;

    if (typeof trainer.handlePhysicalBoardMove === 'function') {
      trainer.handlePhysicalBoardMove(matched.from, matched.to, matched.promotion || 'q');
    } else if (typeof trainer.handleUserMove === 'function') {
      trainer.handleUserMove(matched.from, matched.to, matched.promotion || 'q');
    }
  }

  _readFlipPreference() {
    try {
      const store = typeof window !== 'undefined' ? window.localStorage : null;
      if (store && typeof store.getItem === 'function') {
        return store.getItem(FLIP_STORAGE_KEY) === '1';
      }
    } catch (_) {}
    return false;
  }

  _saveFlipPreference(flipped) {
    try {
      const store = typeof window !== 'undefined' ? window.localStorage : null;
      if (store && typeof store.setItem === 'function') {
        store.setItem(FLIP_STORAGE_KEY, flipped ? '1' : '0');
      }
    } catch (_) {}
  }

  _clearDebounceTimer() {
    if (this._debounceTimer) {
      clearTimeout(this._debounceTimer);
      this._debounceTimer = null;
    }
  }

  _clearAnimRetryTimer() {
    if (this._animRetryTimer) {
      clearTimeout(this._animRetryTimer);
      this._animRetryTimer = null;
    }
  }

  _clearWrongMoveRevertTimer() {
    if (this._wrongMoveRevertTimer) {
      clearTimeout(this._wrongMoveRevertTimer);
      this._wrongMoveRevertTimer = null;
    }
  }

  _clearSyncTimers() {
    if (this._arrivalSettleTimer) {
      clearTimeout(this._arrivalSettleTimer);
      this._arrivalSettleTimer = null;
    }
    if (this._syncSafetyTimer) {
      clearTimeout(this._syncSafetyTimer);
      this._syncSafetyTimer = null;
    }
  }

  _clearAllTimers() {
    this._clearDebounceTimer();
    this._clearAnimRetryTimer();
    this._clearWrongMoveRevertTimer();
    this._clearSyncTimers();
    if (this._ledClearTimer) {
      clearTimeout(this._ledClearTimer);
      this._ledClearTimer = null;
    }
  }
}

export const boardSyncController = new BoardSyncController();
