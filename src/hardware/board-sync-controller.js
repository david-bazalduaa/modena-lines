/* ============================================================
   CHESSNUT MOVE <-> MODENA LINES SYNCHRONIZATION CONTROLLER
   Bridges physical e-board FEN notifications, debounced legal
   move matching, robotic auto-move synchronization, LED cues,
   wrong-move piece return, and anti-loop motion locking.
   ============================================================ */

import { Chess } from 'chess.js';
import {
  chessnutMoveDriver,
  extractPlacement,
  placementToGrid,
  LED_COLOR
} from './chessnut-move.js';

const FLIP_STORAGE_KEY = 'modena_chessnut_physical_flipped';

/**
 * Matches a settled physical placement FEN against every legal move from `currentFen`.
 * Also handles physical pawn promotion where the user pushed the pawn to the back rank
 * before swapping the physical piece for a queen.
 *
 * @param {string} currentFen - Full FEN of the current authoritative game position
 * @param {string} settledPlacement - Placement-only FEN reported by the physical board
 * @param {string} [preferredPromotion='q'] - Expected promotion piece ('q'|'r'|'b'|'n')
 * @returns {{ from: string, to: string, san: string, promotion?: string } | null}
 */
export function matchLegalMoveByPlacement(currentFen, settledPlacement, preferredPromotion = 'q') {
  if (!currentFen || !settledPlacement) return null;
  const currentPlacement = extractPlacement(currentFen);
  if (settledPlacement === currentPlacement) return null;

  const ChessCtor = typeof Chess === 'function' ? Chess : globalThis.Chess;
  const probe = new ChessCtor(currentFen);
  const legalMoves = probe.moves({ verbose: true });

  // 1. Exact placement match across all legal moves (including castling, en passant, promotions)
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

  // 2. Physical pawn-on-8th/1st-rank fallback for promotions:
  // On a physical board, a player often slides a pawn to rank 8/1 before replacing it with a queen.
  const promotionMoves = legalMoves.filter(m => Boolean(m.promotion));
  if (promotionMoves.length > 0) {
    let settledGrid = null;
    try {
      settledGrid = placementToGrid(settledPlacement);
    } catch (_) {
      settledGrid = null;
    }
    if (settledGrid) {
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
  }

  return null;
}

export class BoardSyncController {
  /**
   * @param {Object} [options]
   * @param {import('./chessnut-move.js').ChessnutMoveDriver} [options.driver]
   * @param {number} [options.debounceMs=350]
   * @param {number} [options.arrivalSettleMs=250]
   * @param {number} [options.syncTimeoutMs=9500]
   * @param {number} [options.fullResetTimeoutMs=14000]
   * @param {number} [options.wrongMoveRevertDelayMs=450]
   */
  constructor(options = {}) {
    this.driver = options.driver || chessnutMoveDriver;
    this.trainer = null;

    this.debounceMs = typeof options.debounceMs === 'number' ? options.debounceMs : 350;
    this.arrivalSettleMs = typeof options.arrivalSettleMs === 'number' ? options.arrivalSettleMs : 250;
    this.syncTimeoutMs = typeof options.syncTimeoutMs === 'number' ? options.syncTimeoutMs : 9500;
    this.fullResetTimeoutMs = typeof options.fullResetTimeoutMs === 'number' ? options.fullResetTimeoutMs : 14000;
    this.wrongMoveRevertDelayMs = typeof options.wrongMoveRevertDelayMs === 'number' ? options.wrongMoveRevertDelayMs : 450;

    this.isSyncing = false;
    this.syncTargetPlacement = null;
    this._lastCommittedPlacement = null;

    this._debounceTimer = null;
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
      lastPlacement: this.driver.lastPlacement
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
   * Connects to the Chessnut board and, if a training line is currently open on screen,
   * automatically synchronizes the physical board to the active position.
   */
  async connectAndSync() {
    const info = await this.driver.connect();
    const currentFen = this.getCurrentAppFen();
    if (currentFen && this.driver.isConnected()) {
      await this.syncToFen(currentFen, { force: true, reason: 'initial-connect' });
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
    if (this.driver.isConnected() && this.driver.isMoveProfile() && currentFen) {
      await this.syncToFen(currentFen, { force: true, reason: 'flip-board' });
    }
    return boolVal;
  }

  /**
   * Emergency stop: halts physical piece movement immediately and unlocks move detection.
   */
  async stopMovement() {
    this._clearSyncTimers();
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
   * Commands the physical Chessnut Move board to transition to `targetFen` with motion lock (`isSyncing`)
   * so intermediate sensor changes cannot trigger false user moves.
   *
   * @param {string} targetFen
   * @param {Object} [options]
   * @param {boolean} [options.force=false] - Send `setAutoMove` even if `lastPlacement` already matches
   * @param {string} [options.reason='auto']
   * @param {Record<string, number>} [options.leds] - Optional square->LED_COLOR map
   * @param {number} [options.clearLedsAfterMs=1200]
   */
  async syncToFen(targetFen, options = {}) {
    if (!this.driver.isConnected()) return false;

    const targetPlacement = extractPlacement(targetFen);
    this._clearDebounceTimer();
    this._clearWrongMoveRevertTimer();
    this._lastCommittedPlacement = targetPlacement;

    // Optional LED cue (e.g. opponent's move squares)
    if (options.leds) {
      this._flashLeds(options.leds, options.clearLedsAfterMs ?? 1200);
    } else if (options.clearLeds !== false) {
      this.driver.clearLeds().catch(() => {});
    }

    // Classic (non-robotic) boards do not execute setAutoMove
    if (!this.driver.isMoveProfile()) {
      return false;
    }

    // Skip redundant auto-move if physical board already reports the exact target placement
    if (!options.force && !this.isSyncing && this.driver.lastPlacement === targetPlacement) {
      return true;
    }

    this._clearSyncTimers();
    this._setSyncing(true, targetPlacement);

    const isFullReset = options.reason === 'line-start'
      || options.reason === 'manual-sync'
      || options.reason === 'initial-connect'
      || options.reason === 'flip-board';
    const safetyMs = isFullReset ? this.fullResetTimeoutMs : this.syncTimeoutMs;

    this._armSyncSafetyTimeout(safetyMs);

    try {
      await this.driver.setAutoMove(targetPlacement, true);
      // If the board already snapped to targetPlacement during the BLE write, schedule quick settle
      if (this.driver.lastPlacement === targetPlacement && this.isSyncing) {
        this._scheduleArrivalSettle(targetPlacement);
      }
      return true;
    } catch (err) {
      this._clearSyncTimers();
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

    // 1. Motion lock active (`isSyncing`): wait for physical placement to reach `syncTargetPlacement`
    if (this.isSyncing) {
      if (placement === this.syncTargetPlacement) {
        this._scheduleArrivalSettle(placement);
      } else if (this._arrivalSettleTimer) {
        // Piece is still passing through or adjusting; cancel premature settle
        clearTimeout(this._arrivalSettleTimer);
        this._arrivalSettleTimer = null;
      }
      return;
    }

    // 2. Normal user-turn move detection with 350ms debounce
    this._clearDebounceTimer();
    this._debounceTimer = setTimeout(() => {
      this._debounceTimer = null;
      this._evaluateSettledPlacement(placement);
    }, this.debounceMs);
  }

  _scheduleArrivalSettle(targetPlacement) {
    if (this._arrivalSettleTimer) return;
    this._arrivalSettleTimer = setTimeout(() => {
      this._arrivalSettleTimer = null;
      if (this.isSyncing && this.driver.lastPlacement === targetPlacement) {
        this._clearSyncTimers();
        this._lastCommittedPlacement = targetPlacement;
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
        this._setSyncing(false, null);
      }
    }, durationMs);
  }

  _evaluateSettledPlacement(settledPlacement) {
    if (this.isSyncing || !this.driver.isConnected() || !this.trainer) return;

    const trainer = this.trainer;
    if (!trainer.currentLine || !trainer.currentLine.moves) return;
    if (trainer.moveIndex >= trainer.currentLine.moves.length) return;
    if (trainer.isBlackAnimating) return;

    const playerColor = typeof trainer.getPlayerColor === 'function' ? trainer.getPlayerColor() : 'white';
    if (!trainer.game || trainer.game.turn() !== playerColor[0]) return;

    const currentFen = trainer.game.fen();
    const currentPlacement = extractPlacement(currentFen);
    if (settledPlacement === currentPlacement) {
      this._lastCommittedPlacement = currentPlacement;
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

    const matched = matchLegalMoveByPlacement(currentFen, settledPlacement, preferredPromo);
    if (!matched) {
      // Intermediate lift, illegal piece bump, or unfinished castling: wait for valid placement
      return;
    }

    this._lastCommittedPlacement = settledPlacement;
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
    this._clearWrongMoveRevertTimer();
    this._clearSyncTimers();
    if (this._ledClearTimer) {
      clearTimeout(this._ledClearTimer);
      this._ledClearTimer = null;
    }
  }
}

export const boardSyncController = new BoardSyncController();
