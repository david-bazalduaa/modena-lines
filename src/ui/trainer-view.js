/* ============================================================
   TRAINER VIEW (DIRECT COURSE BOARD & UNIFIED MOVE ENGINE)
   ============================================================ */

import { Chess } from 'chess.js';
import { APP_CONFIG } from '../config/settings.js';
import {
  createChessgroundBoard,
  calculateLegalDests,
  clearAmbiguityHints,
  highlightAmbiguityHintSquare
} from '../engine/board-renderer.js';
import { processLineData, isAmbiguousWhiteBranch, isAmbiguousBranch } from '../engine/chess-logic.js';
import {
  resolvePlayerColor,
  evaluatePositionZeroTurnState,
  computeInitialGroundTurnConfig
} from '../engine/game-loop.js';
import { getCourseById } from '../data/courses.js';
import { userProgress } from '../storage/user-progress.js';
import { renderModeDeck } from './mode-selector.js';
import { EvalBarController } from './eval-bar.js';
import { lineCompleteModal } from './line-complete-modal.js';
import { modeDialogModal } from './mode-lock-modal.js';
import { soundManager } from '../engine/sound-manager.js';
import { DrillDeckController } from '../engine/drill-controller.js';
import { resolveInitialLearnLineIndex, LearnQueueController } from '../engine/learn-controller.js';
import { boardSyncController } from '../hardware/board-sync-controller.js';
import { LED_COLOR } from '../hardware/chessnut-move.js';

/**
 * Strips all emoji characters from a string for crisp, pure text rendering.
 */
export function stripEmojis(str) {
  if (!str) return '';
  return str.replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{1F1E6}-\u{1F1FF}]/gu, '').trim();
}

function escapeOptionHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class TrainerView {
  constructor() {
    this.currentCourse = null;
    this.currentSubCourse = null;
    this.currentLine = null;
    this.moveIndex = 0;
    const ChessCtor = typeof Chess === 'function' ? Chess : globalThis.Chess;
    this.game = new ChessCtor();
    this.board = null;
    this.toastTimer = null;
    
    // Blind streak game mode state
    this.isBlindStreak = false;
    this.isStreakFailedLocked = false;
    this.currentMode = 'learn'; // 'learn' | 'practice' | 'drill' | 'arena'
    this.streakScore = 0;
    this.blindPool = [];

    // Active CPU turn, glide animation guard & async session token
    this.isBlackAnimating = false;
    this.opponentMoveTimeout = null;
    this.blindNextLineTimer = null;
    this.blindEndTimer = null;
    this._sessionToken = 0;
    this._resizeFrame = null;

    // Multi-Premove Ordered Queue State Engine
    this.premoveQueue = []; // Ordered array of { from, to, promo }

    // Auto-advance 2-second progression loop state
    this.autoAdvanceTimer = null;
    this.autoAdvanceInterval = null;
    this.autoAdvanceSecondsRemaining = 0;
    this.isAutoAdvancing = false;
    this.lineQueue = [];
    this.completedInLoop = new Set();
    this.currentAttemptRegistered = false;
    this.sessionAttempts = 0;
    this.drillDeckController = new DrillDeckController();
    this.learnQueueController = new LearnQueueController();
    this.evalBar = new EvalBarController('#eval-bar', {
      onEvalChange: (evalData) => lineCompleteModal.updateEval(evalData)
    });
    this.lineCompletePopupTimer = null;
    this.isAllMasteredReviewPass = false;

    // Unified move execution alias
    this.attemptMove = this.handleUserMove.bind(this);
    boardSyncController.attachTrainer(this);
  }

  /**
   * Returns true when rendered on smartphone viewports (< 768px).
   */
  isMobileViewport() {
    return typeof window !== 'undefined' && window.innerWidth <= 767;
  }

  /**
   * Registers an attempt for the active line and updates session metrics telemetry.
   * Prevents duplicate attempt inflation during the same line run unless forced.
   * @param {boolean} force
   */
  registerLineAttempt(force = false) {
    if (!this.currentLine || !this.currentLine.id) return;
    if (this.currentAttemptRegistered && !force) return;

    this.currentAttemptRegistered = true;
    this.sessionAttempts = (this.sessionAttempts || 0) + 1;
    userProgress.recordAttempt(this.currentLine.id);
  }

  /**
   * Determines active player color ('white' | 'black') based on current repertoire line/course.
   */
  getPlayerColor() {
    return resolvePlayerColor(this.currentLine, this.currentSubCourse, this.currentCourse);
  }


  /**
   * Returns all lines in the active Sub-Course marked as completed/mastered in Learn Mode.
   */
  getLearnedLines() {
    const activePool = this.currentSubCourse || this.currentCourse;
    if (!activePool || !activePool.lines) return [];
    return activePool.lines.filter(line => {
      if (line.mastered === true || line.completedInLearn === true) return true;
      return userProgress.isLineCompleted(line);
    });
  }

  /**
   * Returns active pool of lines for current training mode.
   * Strictly filters to learned lines when in Practice Mode.
   */
  getActivePoolLines() {
    if (this.currentMode === 'practice') {
      return this.getLearnedLines();
    }
    const activePool = this.currentSubCourse || this.currentCourse;
    return activePool && activePool.lines ? activePool.lines : [];
  }

  /**
   * Initializes the non-repeating line progression queue for the active mode's line pool.
   */
  initLineQueue() {
    const poolLines = this.getActivePoolLines();
    if (!poolLines || poolLines.length === 0) {
      this.lineQueue = [];
      return;
    }

    // Build array of uncompleted line indices in the active pool loop
    this.lineQueue = [];
    poolLines.forEach((line, index) => {
      if (!this.completedInLoop.has(line.id)) {
        this.lineQueue.push(index);
      }
    });

    // If all lines have been completed in this loop, reset loop memory to allow a new loop
    if (this.lineQueue.length === 0) {
      this.completedInLoop.clear();
      this.lineQueue = poolLines.map((_, index) => index);
    }
  }

  /**
   * Retrieves the next available line index in strictly linear sequential order (0 -> 1 -> 2 -> 3...).
   * Advances deterministically to currentLineIndex + 1 without erratic back-tracking or rogue resets.
   * @returns {number} Next sequential line index, or -1 when all lines in the pool are completed.
   */
  getNextLineIndexFromQueue() {
    const poolLines = this.getActivePoolLines();
    if (!poolLines || poolLines.length === 0) {
      return -1;
    }

    // In Learn Mode (when not on an explicit review pass of an already mastered module):
    // Strictly advance to the next unlearned / uncompleted line in the sub-module.
    if (this.currentMode === 'learn' && !this.isAllMasteredReviewPass) {
      const nextUnlearnedIdx = this.learnQueueController.getNextUnlearnedLineIndex(
        poolLines,
        this.currentLine?.id,
        userProgress,
        this.completedInLoop
      );
      return nextUnlearnedIdx;
    }

    // Check if all lines in the active pool have been completed in this session
    if (this.completedInLoop.size >= poolLines.length) {
      return -1;
    }

    // Current line index within the active pool
    const currentIdx = poolLines.findIndex(l => l.id === this.currentLine?.id);

    // 1. Strict linear progression: next immediate sequential line
    const candidateIdx = currentIdx >= 0 ? currentIdx + 1 : 0;

    // Advance to next sequential line if within bounds and not already completed
    if (candidateIdx < poolLines.length && !this.completedInLoop.has(poolLines[candidateIdx].id)) {
      this.lineQueue = this.lineQueue.filter(idx => idx !== candidateIdx);
      return candidateIdx;
    }

    // 2. Check forward sequentially for any remaining uncompleted line
    if (candidateIdx < poolLines.length) {
      for (let i = candidateIdx; i < poolLines.length; i++) {
        if (!this.completedInLoop.has(poolLines[i].id)) {
          this.lineQueue = this.lineQueue.filter(idx => idx !== i);
          return i;
        }
      }
    }

    // 3. Loop back to check if any earlier skipped lines remain
    for (let i = 0; i < poolLines.length; i++) {
      if (!this.completedInLoop.has(poolLines[i].id)) {
        this.lineQueue = this.lineQueue.filter(idx => idx !== i);
        return i;
      }
    }

    // All lines in the active pool have been completed
    return -1;
  }

  /**
   * Cancels any active 2-second auto-advance timers and resets state.
   */
  cancelAutoAdvance() {
    if (this.autoAdvanceTimer) {
      clearTimeout(this.autoAdvanceTimer);
      this.autoAdvanceTimer = null;
    }
    if (this.autoAdvanceInterval) {
      clearInterval(this.autoAdvanceInterval);
      this.autoAdvanceInterval = null;
    }
    this.isAutoAdvancing = false;
    this.autoAdvanceSecondsRemaining = 0;
  }

  /**
   * Advances explicitly to the next line in the active queue (invoked by the Line Complete modal).
   */
  advanceToNextLine() {
    this.cancelAutoAdvance();
    const poolLines = this.getActivePoolLines();
    const nextIndex = this.getNextLineIndexFromQueue();

    if (nextIndex >= 0 && poolLines && poolLines[nextIndex]) {
      const nextLine = poolLines[nextIndex];
      $('#variation-select').val(nextIndex);
      this.loadLine(nextLine, this.currentMode);
      if (!this.isMobileViewport()) {
        this.showToast(`Loaded next line: ${stripEmojis(nextLine.name)}`, 'success');
      }
      return;
    }

    // All lines in this pool/module completed; restart review loop cleanly
    this.completedInLoop.clear();
    this.initLineQueue();
    if (this.currentMode === 'learn') {
      this.isAllMasteredReviewPass = true;
      this.renderVariationDropdown();
      this.renderModeDeckPanel();
    }
    if (poolLines && poolLines.length > 0) {
      $('#variation-select').val(0);
      this.loadLine(poolLines[0], this.currentMode);
    }
    this.showToast(
      this.currentMode === 'practice' ? 'Starting fresh Recall pass!' : 'Chapter Mastered! Starting review pass.',
      'success'
    );
  }

  /**
   * Starts 2-second auto-advance countdown upon completing an opening line in Learn or Practice mode.
   */
  triggerAutoAdvance() {
    this.cancelAutoAdvance();
    this.isAutoAdvancing = true;
    this.autoAdvanceSecondsRemaining = 2;

    const updateCountdownText = () => {
      const msg = `Line Completed! Next line loading in ${this.autoAdvanceSecondsRemaining}s...`;
      $('#commentary-text').html(`<strong>${msg}</strong>`);
      this.showToast(msg, 'success');
    };

    updateCountdownText();

    this.autoAdvanceInterval = setInterval(() => {
      this.autoAdvanceSecondsRemaining -= 1;
      if (this.autoAdvanceSecondsRemaining > 0) {
        updateCountdownText();
      }
    }, 1000);

    this.autoAdvanceTimer = setTimeout(() => {
      this.cancelAutoAdvance();

      const poolLines = this.getActivePoolLines();
      const nextIndex = this.getNextLineIndexFromQueue();
      if (nextIndex >= 0 && poolLines && poolLines[nextIndex]) {
        const nextLine = poolLines[nextIndex];
        
        // Synchronize variation dropdown UI selection
        $('#variation-select').val(nextIndex);

        // Load new line starting position with clean state reset
        this.loadLine(nextLine, this.currentMode);
        this.showToast(`Auto-advanced to: ${stripEmojis(nextLine.name)}`, 'success');
      } else {
        // Pool loop completed!
        this.completedInLoop.clear();
        this.initLineQueue();
        if (this.currentMode === 'learn') {
          this.isAllMasteredReviewPass = true;
          this.renderVariationDropdown();
          this.renderModeDeckPanel();
        }
        const finishMsg = this.currentMode === 'practice'
          ? "Recall Session Completed! You have reviewed all your studied repertoire lines."
          : "Chapter Mastered! You have completed all repertoire lines in this chapter.";
        $('#commentary-text').html(`<strong>${finishMsg}</strong>`);
        this.showToast(this.currentMode === 'practice' ? "Recall Session Completed!" : "Chapter Mastered!", 'success');
      }
    }, 2000);
  }

  /**
   * Evaluates if the active player faces an ambiguous branching point and conditionally applies pulsing visual hints.
   * Runs universally across ALL training modes (Learn, Practice, Drill, Arena) and both sides (White & Black).
   */
  checkAndApplyAmbiguityHint() {
    if (!this.currentLine || this.moveIndex >= this.currentLine.moves.length) return;
    const playerColor = this.getPlayerColor();
    if (this.game.turn() !== playerColor[0]) return;

    const activePool = this.currentSubCourse || this.currentCourse;
    const subCourseLines = activePool ? (activePool.lines || []) : [];
    const moveHistory = this.game.history();

    const isAmbiguous = isAmbiguousBranch(
      this.currentLine,
      this.moveIndex,
      subCourseLines,
      moveHistory,
      playerColor
    );

    if (isAmbiguous) {
      const expected = this.currentLine.moves[this.moveIndex];
      if (expected && this.board && typeof this.board.highlightAmbiguity === 'function') {
        this.board.highlightAmbiguity(expected.from, expected.to);
      }
    }
  }

  /**
   * Multi-Premove Management Engine: queues, clears, and renders ordered premove chains.
   * Premoves are visualized via distinct red square highlights across the chain.
   */
  queuePremove(from, to, promo = 'q') {
    this.premoveQueue = [{ from, to, promo: promo || 'q' }];
    if (this.board && typeof this.board.setPremove === 'function') {
      this.board.setPremove(from, to);
    }
  }

  renderPremoveHighlights() {
    if (!this.board) return;
    if (this.premoveQueue.length > 0 && typeof this.board.highlightPremove === 'function') {
      const move = this.premoveQueue[0];
      if (move && move.from) {
        this.board.highlightPremove(move.from, move.to);
      }
    }
  }

  clearPremove() {
    this.premoveQueue = [];
    if (this.board && typeof this.board.clearPremove === 'function') {
      this.board.clearPremove();
    }
  }

  hasPremoveQueued() {
    return Boolean(
      (this.premoveQueue && this.premoveQueue.length > 0) ||
      (this.board && typeof this.board.hasPremove === 'function' && this.board.hasPremove())
    );
  }

  /**
   * Synchronizes Chessground state (turn, movable colors, and legal destination moves)
   * directly with the underlying chess.js game state and player perspective.
   */
  syncBoardState() {
    if (!this.board) return;
    const playerColor = this.getPlayerColor();
    const isUserTurn = (this.game.turn() === playerColor[0]) && !this.isBlackAnimating;
    const dests = isUserTurn ? calculateLegalDests(this.game) : new Map();
    const activeTurnColor = this.game.turn() === 'w' ? 'white' : 'black';
    if (typeof this.board.syncTurnAndDests === 'function') {
      this.board.syncTurnAndDests(activeTurnColor, dests, playerColor);
    } else {
      this.board.setTurn(activeTurnColor, playerColor);
      this.board.setDests(dests, playerColor);
    }
  }

  /**
   * Dispatches move events triggered natively by Chessground.
   * Maps tap-to-move and drag-and-drop actions directly into the repertoire game loop.
   */
  handleBoardMove(orig, dest, metadata) {
    const playerColor = this.getPlayerColor();
    const isOpponentTurn = (this.game.turn() !== playerColor[0]) || this.isBlackAnimating;
    if (isOpponentTurn) {
      this.queuePremove(orig, dest);
      return;
    }
    this.clearPremove();
    this.handleUserMove(orig, dest);
  }

  /**
   * Dispatches a verified legal move detected from a connected physical e-board
   * through the exact same validation, sound, eval, commentary, and progress pipeline.
   */
  handlePhysicalBoardMove(orig, dest, promoPiece = 'q') {
    this.clearPremove();
    return this.handleUserMove(orig, dest, promoPiece || 'q', false, true);
  }

  /**
   * Safely mounts and configures the Chessground board instance.
   * If the board is already mounted and active in the DOM, reconfigures it in place
   * to eliminate teardown flickers and asynchronous race conditions.
   *
   * @param {string} [fenPosition='start']
   * @param {Function} [onReady=null]
   */
  rebindBoard(fenPosition = 'start', onReady = null) {
    // Explicitly hide catalog/dashboard views so the study view board mounts immediately
    $('#dashboard-view, #subcourse-view').addClass('hidden').removeClass('active');
    $('#study-view').removeClass('hidden').addClass('active');

    const boardEl = document.getElementById('board');
    const playerColor = this.getPlayerColor();
    const initialFen = fenPosition || 'start';

    // If board instance already exists and is properly mounted in the DOM, reuse it directly
    if (this.board && boardEl && boardEl.querySelector('.cg-wrap')) {
      this.board.setFen(initialFen);
      this.board.setOrientation(playerColor);
      this.board.setLastMove(null, null);
      this.board.clearCustomHighlights();
      this.syncBoardState();
      this.initControls();
      if (typeof onReady === 'function') {
        onReady();
      }
      return;
    }

    if (boardEl) {
      boardEl.innerHTML = '';
    }

    if (this.board && typeof this.board.destroy === 'function') {
      try { this.board.destroy(); } catch (e) {}
    }
    this.board = null;

    let attempts = 0;
    const mountBoard = () => {
      const boardWrapper = document.getElementById('board-wrapper');
      const targetBoardEl = document.getElementById('board');

      // Ensure layout dimensions are non-zero before initializing Chessground instance
      if ((!boardWrapper || boardWrapper.clientWidth === 0 || !targetBoardEl) && attempts < 20) {
        attempts++;
        requestAnimationFrame(mountBoard);
        return;
      }

      const isUserTurn = (this.game.turn() === playerColor[0]) && !this.isBlackAnimating;

      this.board = createChessgroundBoard('#board', {
        fen: initialFen,
        orientation: playerColor,
        turnColor: this.game.turn() === 'w' ? 'white' : 'black',
        movableColor: playerColor,
        dests: isUserTurn ? calculateLegalDests(this.game) : new Map(),
        animationDuration: APP_CONFIG.blackMoveSpeed || 300,
        onMove: (orig, dest, metadata) => {
          this.handleBoardMove(orig, dest, metadata);
        },
        onPremoveSet: (orig, dest) => {
          this.queuePremove(orig, dest);
        },
        onPremoveUnset: () => {
          this.clearPremove();
        }
      });

      requestAnimationFrame(() => {
        if (this.board && typeof this.board.resize === 'function') {
          this.board.resize();
        }
      });

      this.bindResizeObserver();

      if (typeof onReady === 'function') {
        onReady();
      }
    };

    requestAnimationFrame(mountBoard);
    this.initControls();
  }


  bindResizeObserver() {
    if (this._resizeObserverBound) return;
    this._resizeObserverBound = true;

    if (typeof window !== 'undefined' && window.ResizeObserver) {
      this.resizeObserver = new ResizeObserver(() => {
        if (this.board && typeof this.board.resize === 'function') {
          requestAnimationFrame(() => {
            if (this.board && typeof this.board.resize === 'function') {
              this.board.resize();
            }
          });
        }
      });
      const boardWrapper = document.getElementById('board-wrapper');
      if (boardWrapper) {
        this.resizeObserver.observe(boardWrapper);
      }
      const boardContainer = document.getElementById('board-container');
      if (boardContainer) {
        this.resizeObserver.observe(boardContainer);
      }
    }

    if (typeof window !== 'undefined') {
      $(window)
        .off('resize.trainer orientationchange.trainer')
        .on('resize.trainer orientationchange.trainer', () => {
          if (this._resizeFrame) return;
          this._resizeFrame = requestAnimationFrame(() => {
            this._resizeFrame = null;
            if (this.board && typeof this.board.resize === 'function') {
              this.board.resize();
            }
          });
        });
    }
  }


  initControls() {
    $('#btn-start, #btn-reset, #btn-action-reset, #btn-desktop-reset').off('click').on('click', () => this.resetDrill());
    $('#btn-hint, #btn-action-hint, #btn-desktop-hint').off('click').on('click', () => this.requestHint());
    $('#btn-flip, #btn-action-flip, #btn-desktop-flip').off('click').on('click', () => {
      if (this.board) {
        this.board.flip();
        if (this.evalBar && typeof this.board.getOrientation === 'function') {
          this.evalBar.setOrientation(this.board.getOrientation());
        }
      }
    });

    $('#btn-action-mode').off('click').on('click', (e) => {
      e.stopPropagation();
      this.openModePopover();
    });

    $('#mode-popover-close').off('click').on('click', () => {
      this.closeModePopover();
    });

    // Close mode popover when clicking overlay backdrop outside the card
    $('#mode-popover-overlay').off('click').on('click', (e) => {
      if ($(e.target).is('#mode-popover-overlay')) {
        this.closeModePopover();
      }
    });

    // Close popover on Esc key
    $(document).off('keydown.modePopover').on('keydown.modePopover', (e) => {
      if (e.key === 'Escape' && !$('#mode-popover-overlay').hasClass('hidden')) {
        this.closeModePopover();
      }
    });

    $('#btn-prev').off('click').on('click', () => this.stepPrev());
    $('#btn-next').off('click').on('click', () => this.stepNext());
  }

  openModePopover() {
    const activePool = this.currentSubCourse || this.currentCourse;
    renderModeDeck('mode-popover-deck-container', activePool, userProgress, (selectedMode) => {
      this.selectMode(selectedMode);
    }, this.currentMode, true);
    $('#mode-popover-overlay').removeClass('hidden');
  }

  closeModePopover() {
    $('#mode-popover-overlay').addClass('hidden');
  }

  /**
   * Unified training mode switcher for both desktop mode deck and mobile popover modal.
   */
  selectMode(selectedMode) {
    const activePool = this.currentSubCourse || this.currentCourse;
    this.cancelAutoAdvance();
    lineCompleteModal.close();
    modeDialogModal.close();
    this.isStreakFailedLocked = false;
    this.currentMode = selectedMode;
    this.completedInLoop.clear();
    this.closeModePopover();

    const modeLabels = {
      learn: 'Study',
      practice: 'Recall',
      drill: 'Sharpen',
      arena: 'Spar'
    };
    $('#bottom-mode-label').text(modeLabels[selectedMode] || 'Mode');
    $('#coach-mode-badge').text(modeLabels[selectedMode] || 'Active');

    if (selectedMode === 'drill' || selectedMode === 'arena') {
      this.startBlindStreak(activePool, selectedMode);
    } else if (selectedMode === 'practice') {
      this.isBlindStreak = false;
      const learned = this.getLearnedLines();
      this.initLineQueue();
      this.renderVariationDropdown();

      if (learned.length === 0) {
        this.renderPracticeEmptyState();
      } else {
        const lineToLoad = learned.find(l => l.id === this.currentLine?.id) || learned[0];
        this.loadLine(lineToLoad, 'practice');
      }
    } else {
      // Learn mode: deterministically prioritize first unlearned line using shared helper
      this.isBlindStreak = false;
      this.initLineQueue();
      const subLines = (activePool && activePool.lines) ? activePool.lines : [];
      const targetIndex = resolveInitialLearnLineIndex(subLines, userProgress);
      this.isAllMasteredReviewPass = this.learnQueueController.isModuleFullyMastered(subLines, userProgress);

      let lineToLoad = null;
      if (this.currentLine && !this.learnQueueController.isLineMastered(this.currentLine, userProgress) && subLines.some(l => l.id === this.currentLine.id)) {
        lineToLoad = this.currentLine;
      } else if (subLines[targetIndex]) {
        lineToLoad = subLines[targetIndex];
      } else {
        lineToLoad = subLines[0] || null;
      }

      if (lineToLoad) {
        this.loadLine(lineToLoad, 'learn');
      } else {
        this.resetDrill();
      }

      this.renderVariationDropdown();
    }

    this.renderModeDeckPanel();
  }

  /**
   * Cancels all pending async timers (auto-advance, opponent delay, blind streak transitions).
   */
  clearPendingTimers() {
    this.cancelAutoAdvance();
    if (this.opponentMoveTimeout) {
      clearTimeout(this.opponentMoveTimeout);
      this.opponentMoveTimeout = null;
    }
    if (this.blindNextLineTimer) {
      clearTimeout(this.blindNextLineTimer);
      this.blindNextLineTimer = null;
    }
    if (this.blindEndTimer) {
      clearTimeout(this.blindEndTimer);
      this.blindEndTimer = null;
    }
    if (this.lineCompletePopupTimer) {
      clearTimeout(this.lineCompletePopupTimer);
      this.lineCompletePopupTimer = null;
    }
  }

  /**
   * Cleans up active training session timers, streaks, and premoves upon route exit.
   */
  teardownActiveSession() {
    this._sessionToken++;
    this.clearPendingTimers();
    lineCompleteModal.close();
    modeDialogModal.close();
    if (this.evalBar) {
      this.evalBar.cancelPending();
    }
    this.isBlackAnimating = false;
    this.clearPremove();
    this.isBlindStreak = false;
    this.isStreakFailedLocked = false;
    this.streakScore = 0;
    this.currentMode = 'learn';
    this.isAllMasteredReviewPass = false;
    this.completedInLoop.clear();
    this.drillDeckController.reset();
    this.closeModePopover();
    $('#mobile-streak-bar').addClass('hidden');
    $('#board').css('pointer-events', '');
  }

  /**
   * Loads a Sub-Course module into the trainer view with isolated line pools.
   * Deterministically resets the training mode to default 'learn' on every sub-module entry.
   */
  loadSubCourse(subCourse, lineIndex = null, parentCourse = null) {
    this._sessionToken++;
    this.clearPendingTimers();
    lineCompleteModal.close();
    modeDialogModal.close();
    this.isStreakFailedLocked = false;
    this.isBlackAnimating = false;
    this.clearPremove();

    // Deterministically enforce reset to default 'learn' mode upon entering any sub-module
    this.isBlindStreak = false;
    this.isStreakFailedLocked = false;
    this.streakScore = 0;
    this.currentMode = 'learn';
    this.completedInLoop.clear();
    this.drillDeckController.reset();
    this.currentSubCourse = subCourse;
    this.currentCourse = parentCourse || (subCourse ? getCourseById(subCourse.courseId) : null);
    if (this.evalBar) {
      this.evalBar.preload();
    }

    if (!subCourse || !subCourse.lines || subCourse.lines.length === 0) return;

    // Resolve target line index in Learn Mode:
    // If a specific lineIndex > 0 was explicitly passed, respect it;
    // Otherwise, deterministically find the first unlearned/uncompleted line.
    let targetIndex = 0;
    if (typeof lineIndex === 'number' && lineIndex > 0 && lineIndex < subCourse.lines.length) {
      targetIndex = lineIndex;
    } else {
      targetIndex = resolveInitialLearnLineIndex(subCourse.lines, userProgress);
    }

    this.isAllMasteredReviewPass = this.learnQueueController.isModuleFullyMastered(subCourse.lines, userProgress);

    this.initLineQueue();

    // Synchronize UI labels for default Study mode
    $('#bottom-mode-label').text('Study');
    $('#coach-mode-badge').text(this.isAllMasteredReviewPass ? 'Review Pass' : 'Study');

    // Mount and load the initial resolved line FIRST so currentLine is set
    this.loadLine(subCourse.lines[targetIndex], 'learn');

    // Synchronize UI components (variation dropdown, deck panel) with currentLine accurately populated
    this.renderVariationDropdown();
    this.renderModeDeckPanel();
  }


  loadCourse(course, lineIndex = null) {
    if (course && course.subCourses && course.subCourses.length > 0) {
      this.loadSubCourse(course.subCourses[0], lineIndex, course);
      return;
    }
    this.loadSubCourse(course, lineIndex, course);
  }

  renderVariationDropdown() {
    const $select = $('#variation-select');
    if (!$select.length) return;

    const poolLines = this.getActivePoolLines();

    if (this.currentMode === 'practice' && poolLines.length === 0) {
      $select.html('<option value="" disabled selected>No studied lines unlocked</option>');
      return;
    }

    const optionsHtml = [];
    for (let index = 0; index < poolLines.length; index++) {
      const line = poolLines[index];
      const isCompleted = userProgress.isLineCompleted(line);
      const cleanName = escapeOptionHtml(stripEmojis(line.name));
      const label = `${cleanName} ${isCompleted ? '(Mastered)' : '(New)'}`;
      optionsHtml.push(`<option value="${index}">${label}</option>`);
    }
    $select.html(optionsHtml.join(''));

    if (this.currentLine) {
      const currentIdx = poolLines.findIndex(l => l.id === this.currentLine.id);
      if (currentIdx >= 0) {
        $select.val(currentIdx);
      }
    }

    $select.off('change').on('change', (e) => {
      const idx = parseInt($(e.target).val(), 10);
      const currentActiveLines = this.getActivePoolLines();
      if (!isNaN(idx) && currentActiveLines[idx]) {
        this.loadLine(currentActiveLines[idx], this.currentMode);
      }
    });
  }

  renderModeDeckPanel() {
    const activePool = this.currentSubCourse || this.currentCourse;
    renderModeDeck('trainer-mode-deck-container', activePool, userProgress, (selectedMode) => {
      this.selectMode(selectedMode);
    }, this.currentMode);

    renderModeDeck('mode-popover-deck-container', activePool, userProgress, (selectedMode) => {
      this.selectMode(selectedMode);
    }, this.currentMode, true);

    const modeLabels = {
      learn: 'Study',
      practice: 'Recall',
      drill: 'Sharpen',
      arena: 'Spar'
    };
    $('#bottom-mode-label').text(modeLabels[this.currentMode] || 'Mode');
    $('#coach-mode-badge').text(modeLabels[this.currentMode] || 'Active');
  }

  /**
   * Displays clean empty state card inside Practice Mode when 0 lines are learned.
   */
  renderPracticeEmptyState() {
    this.cancelAutoAdvance();
    this.isBlindStreak = false;
    this.currentLine = null;
    this.rebindBoard('start');

    $('#active-line-category').text('RECALL MODE');
    $('#active-line-title').text('No Studied Lines Available');
    $('#line-name').text('No Studied Lines Yet');
    $('#line-eco').text('Recall Mode Locked');
    $('#line-description').text('Recall Mode is dedicated to testing lines you have already completed in Study Mode.');

    $('#turn-indicator').html('<span class="turn-dot white"></span><span>Complete lines in Study Mode to unlock Recall!</span>');

    const emptyStateHtml = `
      <div class="empty-state-card practice-empty-state">
        <span class="empty-state-icon">📖</span>
        <h4>No Studied Lines Yet</h4>
        <p>Complete lines in Study Mode to unlock them for Recall!</p>
        <button id="btn-switch-to-learn" class="card-action-btn primary" style="width: auto; padding: 0.5rem 1.2rem; margin-top: 0.4rem;">
          Switch to Study Mode &rarr;
        </button>
      </div>
    `;
    $('#commentary-text').html(emptyStateHtml);

    $('#btn-switch-to-learn').off('click').on('click', () => {
      this.currentMode = 'learn';
      this.renderModeDeckPanel();
      const activePool = this.currentSubCourse || this.currentCourse;
      const subLines = (activePool && activePool.lines) ? activePool.lines : [];
      if (subLines.length > 0) {
        const lineIdx = resolveInitialLearnLineIndex(subLines, userProgress);
        this.isAllMasteredReviewPass = this.learnQueueController.isModuleFullyMastered(subLines, userProgress);
        this.loadLine(subLines[lineIdx], 'learn');
      }
      this.renderVariationDropdown();
    });

    $('#progress-label').text('Lines Mastered: 0 / 0');
    $('#progress-percent').text('0% Mastered');
    $('#progress-bar').css('width', '0%');

    $('#stat-lines').text('0/0');
    $('#stat-accuracy').text('100%');
    $('#stat-attempts').text('0');

    $('#move-history').html('<span class="empty-history">Recall mode requires at least one completed line in Study Mode.</span>');
    $('#line-step-tree').html('<p class="card-body-text" style="font-style: italic;">No studied variations in this chapter yet.</p>');
    $('#btn-prev').prop('disabled', true);
    $('#btn-next').prop('disabled', true);
  }

  /**
   * Universal training session initializer for all modes (Learn, Practice, Drill, Arena).
   * Robustly manages player perspective, board orientation, move 0 turn handshake,
   * and automated CPU opening move execution for Black defense repertoires.
   */
  initTrainingSession(targetLine = null, options = {}) {
    const sessionToken = ++this._sessionToken;
    this.clearPendingTimers();
    lineCompleteModal.close();
    modeDialogModal.close();
    this.isStreakFailedLocked = false;
    this.isBlackAnimating = false;
    this.clearPremove();
    $('#board').css('pointer-events', '');

    if (targetLine) {
      this.currentLine = processLineData(targetLine);
      if (this.currentLine && this.currentLine.courseId && !this.currentCourse) {
        this.currentCourse = getCourseById(this.currentLine.courseId);
      }
    }

    if (!this.currentLine) return;

    const playerColor = this.getPlayerColor();
    this.game.reset();
    this.moveIndex = 0;

    if (this.evalBar) {
      this.evalBar.setOrientation(playerColor);
      this.evalBar.reset();
      this.evalBar.updateForPosition(this.game.fen(), this.game);
    }

    const onBoardReady = () => {
      if (sessionToken !== this._sessionToken) return;
      if (this.board) {
        this.board.setFen('start');
        this.board.setOrientation(playerColor);
        this.board.setLastMove(null, null);
        this.board.clearCustomHighlights();
      }
      this.clearHighlights();

      this.currentAttemptRegistered = false;
      if (this.currentLine) {
        this.registerLineAttempt();
      }

      this.updateUI();

      if (!this.isMobileViewport()) {
        if (options.isBlind) {
          const lineUnit = this.streakScore === 1 ? 'Line' : 'Lines';
          this.showToast(`Blind Streak Active! Current Streak: ${this.streakScore} ${lineUnit}`, 'success');
        } else {
          this.showToast(`Line loaded: ${stripEmojis(this.currentLine.name || 'Opening Line')}`, 'success');
        }
      }

      // Turn Handshake at Position 0:
      // When training Black defenses (playerColor === 'black'), position 0 is White's turn ('w').
      // The board locks Black's input and immediately triggers the CPU to execute White's first move!
      const turnState = evaluatePositionZeroTurnState(playerColor, this.game);

      if (turnState.shouldTriggerOpponentFirstMove && this.currentLine.moves && this.currentLine.moves.length > 0) {
        this.isBlackAnimating = true;
        // Lock player input: movable color is black, but dests is empty Map and turnColor is white
        this.syncBoardState();

        const firstMoveDelay = boardSyncController.isMoveBoardConnected()
          ? 45
          : (APP_CONFIG.blackDelayMs || 300);
        this.opponentMoveTimeout = setTimeout(() => {
          this.opponentMoveTimeout = null;
          if (sessionToken !== this._sessionToken) return;
          this.playOpponentMove();
        }, firstMoveDelay);
      } else {
        this.isBlackAnimating = false;
        this.syncBoardState();
        boardSyncController.syncToFen(this.game.fen(), { reason: 'line-start' });
      }
    };

    if (!this.board || !document.querySelector('#board .cg-wrap')) {
      this.rebindBoard('start', onBoardReady);
    } else {
      onBoardReady();
    }
  }

  /**
   * Starts a drill for the specified line or current line in the active pool.
   */
  startDrill(targetLine = null) {
    if (this.isBlindStreak) {
      this.pickNextBlindLine();
      return;
    }
    const lineToStart = targetLine || this.currentLine;
    this.initTrainingSession(lineToStart, { isBlind: false });
  }

  loadLine(rawLine, mode = 'learn') {
    this.cancelAutoAdvance();
    this.isBlindStreak = false;
    this.currentMode = mode;

    if (!rawLine) {
      if (mode === 'practice' && this.getLearnedLines().length === 0) {
        this.renderPracticeEmptyState();
      }
      return;
    }

    this.initTrainingSession(rawLine, { isBlind: false });
  }

  /**
   * Starts Blind Streak mode exclusively isolated to the active sub-course line pool.
   * In Drill Mode, utilizes the Fisher-Yates round-robin deck cycle for mastered lines.
   */
  startBlindStreak(subCourse, mode) {
    this.cancelAutoAdvance();
    this.isBlindStreak = true;
    this.currentMode = mode;
    this.streakScore = 0;

    const activePool = subCourse || this.currentSubCourse || this.currentCourse;
    if (subCourse) {
      this.currentSubCourse = subCourse;
      if (subCourse.courseId && !this.currentCourse) {
        this.currentCourse = getCourseById(subCourse.courseId);
      }
    }

    if (mode === 'drill') {
      this.drillDeckController.startDeck(activePool, userProgress);
      const progressInfo = this.drillDeckController.getProgressInfo();
      if (progressInfo.isFallback) {
        this.showToast('Exploration Mode: No mastered lines yet. Shuffling all chapter lines!', 'warning');
      } else if (!this.isMobileViewport()) {
        this.showToast(`Sharpen Mode Started • Round 1 (${progressInfo.total} Mastered Lines)`, 'success');
      }
    } else {
      const lines = activePool ? (activePool.lines || []) : [];
      this.blindPool = lines;
      if (this.blindPool.length === 0) {
        this.showToast('No lines available for this mode in this sub-course yet.', 'error');
        this.isBlindStreak = false;
        this.currentMode = 'learn';
        this.renderModeDeckPanel();
        this.resetDrill();
        return;
      }
    }

    this.pickNextBlindLine();
  }

  pickNextBlindLine() {
    this.cancelAutoAdvance();
    this.currentAttemptRegistered = false;

    const activePool = this.currentSubCourse || this.currentCourse;

    if (this.currentMode === 'drill') {
      const drillItem = this.drillDeckController.popNextLine(activePool, userProgress);
      if (!drillItem || !drillItem.line) {
        this.showToast('No lines available for Sharpen Mode!', 'error');
        this.isBlindStreak = false;
        this.currentMode = 'learn';
        this.renderModeDeckPanel();
        this.resetDrill();
        return;
      }

      if (drillItem.isNewRound) {
        this.showToast(`Round ${drillItem.round} Started! Fresh Mastered Line Shuffle.`, 'success');
      }

      this.initTrainingSession(drillItem.line, { isBlind: true });
      return;
    }

    // Arena Mode or generic blind mode
    if (!this.blindPool || this.blindPool.length === 0) {
      const lines = activePool ? (activePool.lines || []) : [];
      this.blindPool = lines;
    }

    if (!this.blindPool || this.blindPool.length === 0) {
      this.showToast('No lines available for this mode in this sub-course yet.', 'error');
      this.isBlindStreak = false;
      this.currentMode = 'learn';
      this.renderModeDeckPanel();
      this.resetDrill();
      return;
    }

    const randomIndex = Math.floor(Math.random() * this.blindPool.length);
    const rawLine = this.blindPool[randomIndex];
    this.initTrainingSession(rawLine, { isBlind: true });
  }

  resetDrill() {
    this.currentAttemptRegistered = false;
    if (this.isBlindStreak) {
      this.streakScore = 0;
      if (this.currentMode === 'drill') {
        const activePool = this.currentSubCourse || this.currentCourse;
        this.drillDeckController.startDeck(activePool, userProgress);
      }
      this.pickNextBlindLine();
      return;
    }
    this.initTrainingSession(this.currentLine, { isBlind: false });
  }

  /**
   * STRICT MOVE EXECUTION & FAILURE PENALTY ENGINE
   * Validates user move strictly against the target repertoire line.
   * If incorrect, registers failure penalty immediately and reverts board position.
   */
  handleUserMove(fromSquare, toSquare, promoPiece = 'q', isPremove = false, isPhysicalMove = false) {
    if (!this.currentLine || this.moveIndex >= this.currentLine.moves.length) return null;

    // In Sharpen / Spar, once a mistake ended the streak, lock line continuation until Retry / Back to Study
    if (this.isStreakFailedLocked) {
      if (isPhysicalMove) {
        boardSyncController.onWrongPhysicalMove({
          attemptedFrom: fromSquare,
          attemptedTo: toSquare,
          revertFen: this.game.fen(),
          isBlindStreak: true
        });
        if (!modeDialogModal.isOpen && modeDialogModal.canReopen) {
          modeDialogModal.reopen();
        }
      }
      return null;
    }

    if (this.board) {
      this.board.clearCustomHighlights();
    }

    // Ensure active attempt is captured upon user move submission
    if (!this.currentAttemptRegistered && this.currentLine) {
      this.registerLineAttempt();
    }

    const currentMoveIndex = this.moveIndex;
    const expected = this.currentLine.moves[currentMoveIndex];

    // 1. Verify move validity in chess.js
    let testMove = null;
    try {
      testMove = this.game.move({
        from: fromSquare,
        to: toSquare,
        promotion: promoPiece || 'q'
      });
    } catch (e) {
      testMove = null;
    }

    if (!testMove) {
      this.clearHighlights();
      if (this.board) {
        this.board.setFen(this.game.fen());
        if (!this.isBlindStreak && expected) {
          this.board.highlightHint(expected.from, expected.to);
        }
      }
      soundManager.playWrongMove();
      this.triggerErrorShake();

      if (isPhysicalMove) {
        boardSyncController.onWrongPhysicalMove({
          attemptedFrom: fromSquare,
          attemptedTo: toSquare,
          expectedFrom: expected ? expected.from : undefined,
          expectedTo: expected ? expected.to : undefined,
          revertFen: this.game.fen(),
          isBlindStreak: this.isBlindStreak
        });
      }

      if (this.isBlindStreak) {
        userProgress.recordMistake(this.currentLine.id);
        this.onBlindStreakEnd();
        return null;
      }

      this.showToast(
        expected ? `Illegal move! Expected ${expected.san}. Try again!` : 'Illegal move!',
        'error'
      );
      this.syncBoardState();
      return null;
    }

    // 2. Strict validation against expected repertoire move for the active line
    if (testMove.san !== expected.san) {
      // Revert incorrect move on chess board
      this.game.undo();
      this.clearHighlights();
      if (this.board) {
        this.board.setFen(this.game.fen());
        if (!this.isBlindStreak) {
          this.board.highlightHint(expected.from, expected.to);
        }
      }
      soundManager.playWrongMove();
      this.triggerErrorShake();

      // Ensure attempt was captured before recording mistake penalty
      if (!this.currentAttemptRegistered && this.currentLine) {
        this.registerLineAttempt();
      }

      // Record mistake penalty in progress metrics
      userProgress.recordMistake(this.currentLine.id);

      // Flash red LEDs and robotically return misplaced physical piece to expected position
      if (isPhysicalMove) {
        boardSyncController.onWrongPhysicalMove({
          attemptedFrom: fromSquare,
          attemptedTo: toSquare,
          expectedFrom: expected.from,
          expectedTo: expected.to,
          revertFen: this.game.fen(),
          isBlindStreak: this.isBlindStreak
        });
      }

      // In blind streak modes (Sharpen/Spar), terminate the run immediately (cannot continue line)
      if (this.isBlindStreak) {
        this.onBlindStreakEnd();
        return null;
      }

      // In Study / Recall modes, show failure notification and allow immediate retry after piece returns
      this.showToast(`Incorrect move! Expected ${expected.san}. Try again!`, 'error');
      this.syncBoardState();
      return null;
    }

    // 3. Move is correct: advance index and update board
    this.moveIndex++;
    soundManager.playMoveSound(testMove);
    if (this.evalBar) {
      this.evalBar.updateForPosition(this.game.fen(), this.game);
    }

    if (this.board) {
      if (isPremove || isPhysicalMove) {
        // Premove or physical board move: execute hardware-accelerated piece glide onto target
        this.board.move(testMove.from, testMove.to);
      }
      // Resync FEN only on special moves (castling, promotion, en-passant) to avoid DOM teardown flicker
      if (testMove.flags && (testMove.flags.includes('k') || testMove.flags.includes('q') || testMove.flags.includes('p') || testMove.flags.includes('e'))) {
        this.board.setFen(this.game.fen());
      }
    }
    const playerColor = this.getPlayerColor();
    const isLineFinished = this.moveIndex >= this.currentLine.moves.length;
    const willTriggerOpponentReply = !isLineFinished && (this.game.turn() !== playerColor[0]);

    // Only emit a separate user-move LED BLE packet when no opponent auto-move is about to fire;
    // otherwise playBlackResponse sends setAutoMove + LEDs immediately without BLE queue contention.
    if (isPhysicalMove && (!willTriggerOpponentReply || !boardSyncController.isMoveBoardConnected())) {
      boardSyncController.onCorrectUserMove(testMove.from, testMove.to);
    }
    this.triggerSuccessGlow();
    requestAnimationFrame(() => this.updateUI());

    if (isLineFinished) {
      if (!isPhysicalMove) {
        boardSyncController.syncToFen(this.game.fen(), {
          reason: 'user-final-web-move',
          leds: { [testMove.to]: LED_COLOR.GREEN }
        });
      }
      this.isBlackAnimating = false;
      this.clearPremove();
      this.syncBoardState();
      $('#board').css('pointer-events', '');
      this.onLineComplete();
      return testMove;
    }

    if (willTriggerOpponentReply) {
      const sessionToken = this._sessionToken;
      this.isBlackAnimating = true;
      this.syncBoardState();
      if (this.opponentMoveTimeout) clearTimeout(this.opponentMoveTimeout);
      const replyDelayMs = (isPhysicalMove || boardSyncController.isMoveBoardConnected())
        ? 40
        : (APP_CONFIG.blackDelayMs || 300);
      this.opponentMoveTimeout = setTimeout(() => {
        this.opponentMoveTimeout = null;
        if (sessionToken !== this._sessionToken) return;
        this.playOpponentMove();
      }, replyDelayMs);
    }
    return testMove;
  }

  /**
   * Alias for executing the automated opponent response move across any repertoire side.
   */
  playOpponentMove() {
    this.playBlackResponse();
  }

  /**
   * Executes opponent response with a smooth, hardware-accelerated piece glide.
   * Handover to player and premove execution occurs instantaneously (0ms) upon animation completion
   * without intermediate board redraws or synchronous thread blocking.
   */
  playBlackResponse() {
    if (!this.currentLine || this.moveIndex >= this.currentLine.moves.length) {
      this.isBlackAnimating = false;
      this.clearPremove();
      this.syncBoardState();
      return;
    }

    const sessionToken = this._sessionToken;
    this.isBlackAnimating = true;

    const oppMoveData = this.currentLine.moves[this.moveIndex];
    this.game.move(oppMoveData.san);
    this.moveIndex++;
    soundManager.playMoveSound(oppMoveData);
    if (this.evalBar) {
      this.evalBar.updateForPosition(this.game.fen(), this.game);
    }
    boardSyncController.syncToFen(this.game.fen(), {
      reason: 'opponent-move',
      leds: {
        [oppMoveData.from]: LED_COLOR.BLUE,
        [oppMoveData.to]: LED_COLOR.GREEN
      },
      clearLedsAfterMs: 1400
    });

    const playerColor = this.getPlayerColor();
    const oppName = playerColor === 'white' ? 'Black' : 'White';
    const oppDot = playerColor === 'white' ? 'black' : 'white';
    $('#turn-indicator').html(`<span class="turn-dot ${oppDot}"></span><span>${oppName} Responding...</span>`);

    // Hardware-accelerated piece glide with Chessground
    if (this.board) {
      this.board.move(oppMoveData.from, oppMoveData.to);
    }

    // Precalculate legal move destinations in parallel during piece animation
    // only if no premove is currently queued
    let precomputedDests = null;
    if (!this.hasPremoveQueued()) {
      precomputedDests = calculateLegalDests(this.game);
    }

    const onComplete = () => {
      // Abort stale animation completion if the user reset, switched lines, or exited view
      if (sessionToken !== this._sessionToken) return;

      // 1. Resync FEN only if a multi-piece special move occurred (castling or promotion)
      if (this.board && (oppMoveData.san.includes('O-O') || oppMoveData.san.includes('='))) {
        this.board.setFen(this.game.fen());
      }

      // Handover CPU animation lock
      this.isBlackAnimating = false;

      // 2. ZERO-LATENCY PREMOVE EXECUTION (0ms Handshake)
      // Check immediately for queued premove to bypass intermediate DOM redraws & dest calculations
      if (this.hasPremoveQueued()) {
        const nextPremove = (this.premoveQueue && this.premoveQueue.length > 0)
          ? this.premoveQueue.shift()
          : (this.board && this.board.getPremove() ? { from: this.board.getPremove()[0], to: this.board.getPremove()[1] } : null);

        this.clearPremove();

        if (nextPremove && this.currentLine && this.moveIndex < this.currentLine.moves.length) {
          const executed = this.handleUserMove(nextPremove.from, nextPremove.to, nextPremove.promo || 'q', true);
          if (executed) {
            // Premove successfully executed! handleUserMove has seamlessly transitioned state
            // and queued the next opponent response or completed the line.
            return;
          }
        }
      }

      // 3. If NO premove was queued (or premove was invalid):
      // Hand control back to the user by synchronizing turn and legal dests in a single batch
      const activeTurn = this.game.turn() === 'w' ? 'white' : 'black';
      const dests = precomputedDests || calculateLegalDests(this.game);
      if (this.board && typeof this.board.syncTurnAndDests === 'function') {
        this.board.syncTurnAndDests(activeTurn, dests, playerColor);
      } else {
        this.syncBoardState();
      }

      // 4. Asynchronously refresh peripheral UI decks (commentary, move tree) outside frame budget
      requestAnimationFrame(() => {
        if (sessionToken === this._sessionToken) this.updateUI();
      });

      if (this.moveIndex >= this.currentLine.moves.length) {
        this.isBlackAnimating = false;
        this.clearPremove();
        this.syncBoardState();
        this.onLineComplete();
        return;
      }

      if (this.game.turn() !== playerColor[0]) {
        this.isBlackAnimating = true;
        this.syncBoardState();
        if (this.opponentMoveTimeout) clearTimeout(this.opponentMoveTimeout);
        this.opponentMoveTimeout = setTimeout(() => {
          this.opponentMoveTimeout = null;
          if (sessionToken !== this._sessionToken) return;
          this.playOpponentMove();
        }, APP_CONFIG.blackDelayMs || 300);
      }
    };

    if (this.board && typeof this.board.onAnimationComplete === 'function') {
      this.board.onAnimationComplete(onComplete, (APP_CONFIG.blackMoveSpeed || 400) + 120);
    } else {
      setTimeout(onComplete, APP_CONFIG.blackMoveSpeed || 400);
    }
  }


  requestHint() {
    if (!this.currentLine || this.moveIndex >= this.currentLine.moves.length) return;
    const expected = this.currentLine.moves[this.moveIndex];
    this.clearHighlights();

    if (this.board) {
      this.board.highlightHint(expected.from, expected.to);
    }
    boardSyncController.showHintLeds(expected.from, expected.to);

    if (!this.isBlindStreak) {
      this.showToast(`Hint: Play ${expected.piece.toUpperCase()} to ${expected.to} (${expected.san})`, 'success');
    } else {
      this.showToast(`Hint: Target square is ${expected.to}`, 'success');
    }
  }

  onLineComplete() {
    this.isBlackAnimating = false;
    $('#board').css('pointer-events', '');

    const completeToken = this._sessionToken;
    setTimeout(() => {
      if (completeToken === this._sessionToken) {
        soundManager.playLineComplete();
      }
    }, 160);

    // Ensure attempt was registered for completed line
    if (!this.currentAttemptRegistered && this.currentLine) {
      this.registerLineAttempt();
    }

    if (this.isBlindStreak) {
      this.streakScore++;
      const scopeId = this.currentSubCourse?.id || this.currentCourse?.id || null;
      const streakMode = this.currentMode === 'arena' ? 'arena' : 'drill';
      const { best, isNewRecord } = userProgress.recordBestStreak(scopeId, streakMode, this.streakScore);
      const lineUnit = this.streakScore === 1 ? 'Line' : 'Lines';
      const recordTag = isNewRecord && this.streakScore > 1 ? ` · New Best (${best})!` : '';
      if (this.currentMode === 'drill') {
        const info = this.drillDeckController.getProgressInfo();
        this.showToast(`Line Cleared! Round ${info.round} (${info.index}/${info.total})${recordTag}`, 'success');
      } else {
        this.showToast(`Line Cleared! Survival Streak: ${this.streakScore} ${lineUnit}${recordTag}`, 'success');
      }
      this.updateUI();
      const sessionToken = this._sessionToken;
      if (this.blindNextLineTimer) clearTimeout(this.blindNextLineTimer);
      const nextBlindDelayMs = boardSyncController.isMoveBoardConnected() ? 550 : 1000;
      this.blindNextLineTimer = setTimeout(() => {
        this.blindNextLineTimer = null;
        if (sessionToken !== this._sessionToken) return;
        this.pickNextBlindLine();
      }, nextBlindDelayMs);
      return;
    }

    userProgress.markCompleted(this.currentLine.id, this.currentLine.totalHalfMoves / 2);
    if (this.currentLine) {
      this.completedInLoop.add(this.currentLine.id);
    }

    this.renderVariationDropdown();
    this.renderModeDeckPanel();
    this.triggerSuccessGlow();
    this.updateUI();

    // Show interactive Line Complete summary modal in Learn & Practice modes
    // (replaces automatic 2-second skip so the user can review coach takeaway & final evaluation)
    if (this.currentMode === 'learn' || this.currentMode === 'practice') {
      const completedLine = this.currentLine;
      const lineStat = completedLine ? userProgress.getLineStat(completedLine.id) : null;
      const accuracy = lineStat && typeof lineStat.accuracy === 'number' ? lineStat.accuracy : 100;
      const totalHalfMoves = completedLine ? completedLine.totalHalfMoves : 0;
      const finalSummary = completedLine
        ? (completedLine.annotations?.[totalHalfMoves]
          || completedLine.fullAnnotation
          || completedLine.annotations?.[totalHalfMoves - 1]
          || 'Line completed! Review the final piece placement and central control.')
        : 'Line completed!';

      const nextIndex = this.getNextLineIndexFromQueue();
      const hasNextLine = nextIndex >= 0;
      const modalTitle = hasNextLine
        ? 'Line Mastered!'
        : (this.currentMode === 'practice' ? 'Recall Complete!' : 'Chapter Mastered!');

      if (this.lineCompletePopupTimer) clearTimeout(this.lineCompletePopupTimer);
      this.lineCompletePopupTimer = setTimeout(() => {
        this.lineCompletePopupTimer = null;
        if (completeToken !== this._sessionToken) return;
        lineCompleteModal.open({
          title: modalTitle,
          lineName: stripEmojis(completedLine ? completedLine.name : 'Opening Variation'),
          coachSummary: stripEmojis(finalSummary),
          evalData: this.evalBar ? this.evalBar.lastEval : null,
          accuracy,
          hasNextLine,
          nextLabel: hasNextLine ? 'Next Line' : (this.currentMode === 'practice' ? 'Recall Again' : 'Review Chapter'),
          onNextLine: () => this.advanceToNextLine(),
          onChangeMode: () => this.openModePopover(),
          onReplay: () => this.resetDrill()
        });
      }, 320);
    } else {
      this.showToast(`Line Mastered! 100% Complete!`, 'success');
    }
  }

  onBlindStreakEnd() {
    this.isStreakFailedLocked = true;
    const finalScore = this.streakScore;
    const scopeId = this.currentSubCourse?.id || this.currentCourse?.id || null;
    const streakMode = this.currentMode === 'arena' ? 'arena' : 'drill';
    const bestStreak = Math.max(finalScore, userProgress.getBestStreak(scopeId, streakMode));
    if (finalScore > 0 && scopeId) {
      userProgress.recordBestStreak(scopeId, streakMode, finalScore);
    }
    this.streakScore = 0;
    this.updateUI();
    if (this.currentMode === 'drill') {
      const activePool = this.currentSubCourse || this.currentCourse;
      this.drillDeckController.startDeck(activePool, userProgress);
    }
    this.triggerErrorShake();
    // Freeze board input after streak failure so inspecting & tapping cleanly reopens the dialog
    if (this.board && typeof this.board.syncTurnAndDests === 'function') {
      const playerColor = this.getPlayerColor();
      const activeTurn = this.game.turn() === 'w' ? 'white' : 'black';
      this.board.syncTurnAndDests(activeTurn, new Map(), playerColor);
    }
    if (!this.isMobileViewport()) {
      const lineUnit = finalScore === 1 ? 'Line' : 'Lines';
      this.showToast(`Streak Ended! Final Score: ${finalScore} ${lineUnit} (Best: ${bestStreak}).`, 'error');
    }

    const sessionToken = this._sessionToken;
    if (this.blindEndTimer) clearTimeout(this.blindEndTimer);
    this.blindEndTimer = setTimeout(() => {
      this.blindEndTimer = null;
      if (sessionToken !== this._sessionToken) return;
      modeDialogModal.openStreakEnded({
        finalScore,
        bestStreak,
        onRetry: () => {
          this.streakScore = 0;
          if (this.currentMode === 'drill') {
            const activePool = this.currentSubCourse || this.currentCourse;
            this.drillDeckController.startDeck(activePool, userProgress);
          }
          this.pickNextBlindLine();
        },
        onBackToLearn: () => {
          this.currentMode = 'learn';
          this.renderModeDeckPanel();
          const activePool = this.currentSubCourse || this.currentCourse;
          const subLines = (activePool && activePool.lines) ? activePool.lines : [];
          if (subLines.length > 0) {
            const lineIdx = resolveInitialLearnLineIndex(subLines, userProgress);
            this.isAllMasteredReviewPass = this.learnQueueController.isModuleFullyMastered(subLines, userProgress);
            this.loadLine(subLines[lineIdx], 'learn');
          }
          this.renderVariationDropdown();
        }
      });
    }, 360);
  }

  stepPrev() {
    this._sessionToken++;
    this.clearPendingTimers();
    lineCompleteModal.close();
    modeDialogModal.close();
    this.isStreakFailedLocked = false;
    this.isBlackAnimating = false;
    if (this.moveIndex > 0) {
      this.moveIndex--;
      if (this.game.history().length > 0) this.game.undo();
      if (this.board) {
        this.board.position(this.game.fen());
        this.board.setLastMove(null, null);
      }
      if (this.evalBar) {
        this.evalBar.updateForPosition(this.game.fen(), this.game);
      }
      boardSyncController.syncToFen(this.game.fen(), { reason: 'step-prev' });
      this.syncBoardState();
      this.updateUI();
    }
  }

  stepNext() {
    this._sessionToken++;
    this.clearPendingTimers();
    this.isBlackAnimating = false;
    if (this.currentLine && this.moveIndex < this.currentLine.moves.length) {
      const nextM = this.currentLine.moves[this.moveIndex];
      this.game.move(nextM.san);
      this.moveIndex++;
      soundManager.playMoveSound(nextM);
      if (this.board) {
        this.board.position(this.game.fen());
        this.board.setLastMove(nextM.from, nextM.to);
      }
      if (this.evalBar) {
        this.evalBar.updateForPosition(this.game.fen(), this.game);
      }
      boardSyncController.syncToFen(this.game.fen(), { reason: 'step-next' });
      this.syncBoardState();
      this.updateUI();
    }
  }

  updateUI() {
    if (!this.currentLine) {
      if (this.currentMode === 'practice' && this.getLearnedLines().length === 0) {
        this.renderPracticeEmptyState();
      }
      return;
    }

    const rawSubTitle = this.currentSubCourse ? stripEmojis(this.currentSubCourse.category || this.currentSubCourse.title) : 'Main Line';
    const subTitle = (this.currentSubCourse && this.currentSubCourse.chapterNumber)
      ? `Chapter ${this.currentSubCourse.chapterNumber} · ${rawSubTitle}`
      : rawSubTitle;
    const activePool = this.currentSubCourse || this.currentCourse;
    const subCourseLines = activePool ? (activePool.lines || []) : [];
    const playerColor = this.getPlayerColor();

    const $mobileStreakBar = $('#mobile-streak-bar');
    const streakScopeId = this.currentSubCourse?.id || this.currentCourse?.id || null;
    const activeStreakMode = this.currentMode === 'arena' ? 'arena' : 'drill';
    const bestStreak = Math.max(this.streakScore, userProgress.getBestStreak(streakScopeId, activeStreakMode));

    if (this.isBlindStreak) {
      if (this.currentMode === 'drill') {
        const progressInfo = this.drillDeckController.getProgressInfo();
        $('#active-line-category').text(`SHARPEN MODE • ${progressInfo.label}`);
        $('#active-line-title').text(
          progressInfo.isFallback
            ? 'Exploration Round (0 Mastered Lines)'
            : 'Mastered Deck Shuffle'
        );
        if ($mobileStreakBar.length) {
          $('#mobile-streak-mode').text(`Sharpen · R${progressInfo.round} (${progressInfo.index}/${progressInfo.total})`);
          $('#mobile-streak-count').text(`${this.streakScore}`);
          $('#mobile-streak-best').text(`Best ${bestStreak}`);
          $mobileStreakBar.removeClass('hidden');
        }
      } else {
        $('#active-line-category').text('SPAR MODE');
        $('#active-line-title').text('Full Chapter Survival');
        if ($mobileStreakBar.length) {
          $('#mobile-streak-mode').text('Spar · Survival');
          $('#mobile-streak-count').text(`${this.streakScore}`);
          $('#mobile-streak-best').text(`Best ${bestStreak}`);
          $mobileStreakBar.removeClass('hidden');
        }
      }
      $('#line-name').text('??? Hidden Line');
      $('#line-eco').text('Blind Recall Test');
      const sideLabel = playerColor === 'black' ? "Black's defense" : "White's repertoire";
      $('#line-description').text(`Identify and execute the correct ${sideLabel} moves without knowing the line name beforehand!`);
      const lineUnit = this.streakScore === 1 ? 'Line' : 'Lines';
      $('#stat-lines').text(`${this.streakScore} ${lineUnit}`);
    } else {
      if ($mobileStreakBar.length) {
        $mobileStreakBar.addClass('hidden');
      }
      if (this.currentMode === 'learn') {
        $('#active-line-category').text(subTitle);
        $('#active-line-title').text(stripEmojis(this.currentLine ? this.currentLine.name : 'Discover New Lines'));
        
        let subCompletedCount = 0;
        subCourseLines.forEach(l => {
          if (userProgress.isLineCompleted(l)) subCompletedCount++;
        });
        $('#stat-lines').text(`${subCompletedCount}/${subCourseLines.length}`);
      } else if (this.currentMode === 'practice') {
        $('#active-line-category').text('RECALL MODE');
        $('#active-line-title').text(stripEmojis(this.currentLine ? this.currentLine.name : 'Recall Studied Lines'));
        
        const learnedLines = this.getLearnedLines();
        const completedLearnedCount = this.completedInLoop.size;
        const totalLearnedCount = learnedLines.length;
        $('#stat-lines').text(`${completedLearnedCount}/${totalLearnedCount}`);
      } else {
        $('#active-line-category').text(subTitle);
        $('#active-line-title').text(stripEmojis(this.currentLine.name));
      }
      $('#line-name').text(stripEmojis(this.currentLine.name));
      $('#line-eco').text(stripEmojis(this.currentLine.eco));
      $('#line-description').text(stripEmojis(this.currentLine.fullAnnotation));
    }

    // Reactive Session Stats Card (#stats-card: Accuracy, Completed, Attempts)
    const currentLineStat = this.currentLine ? userProgress.getLineStat(this.currentLine.id) : null;
    const currentLineAttempts = currentLineStat ? (currentLineStat.attempts || 0) : 0;
    const subAttempts = userProgress.getSubCourseAttempts(subCourseLines);
    const displayAttempts = subAttempts > 0 ? subAttempts : (this.sessionAttempts || currentLineAttempts);
    const $statAttempts = $('#stat-attempts');
    $statAttempts.text(displayAttempts);
    if (typeof $statAttempts.attr === 'function') {
      $statAttempts.attr('title', `Sub-Course Attempts: ${subAttempts} (This variation: ${currentLineAttempts})`);
    }

    const subAccuracy = userProgress.getSubCourseAccuracy(subCourseLines);
    const lineAccuracy = currentLineStat && currentLineStat.accuracy !== undefined ? currentLineStat.accuracy : 100;
    const displayAccuracy = subAccuracy !== undefined ? subAccuracy : lineAccuracy;
    const $statAcc = $('#stat-accuracy');
    $statAcc.text(`${displayAccuracy}%`);
    if (typeof $statAcc.attr === 'function') {
      $statAcc.attr('title', `Sub-Course Avg: ${subAccuracy}% (This variation: ${lineAccuracy}%)`);
    }

    // Calculate line-based progress metrics across the active Sub-Course session
    if (this.isBlindStreak) {
      if (this.currentMode === 'drill') {
        const progressInfo = this.drillDeckController.getProgressInfo();
        const deckPercent = progressInfo.total > 0
          ? Math.round((progressInfo.index / progressInfo.total) * 100)
          : 0;
        $('#progress-label').text(`Deck Progress: Line ${progressInfo.index} / ${progressInfo.total} (Round ${progressInfo.round})`);
        $('#progress-percent').text(`${deckPercent}% · Best ${bestStreak}`);
        $('#progress-bar').css('width', `${deckPercent}%`);
      } else {
        const lineUnit = this.streakScore === 1 ? 'Line' : 'Lines';
        $('#progress-label').text(`Survival Streak: ${this.streakScore} ${lineUnit}`);
        $('#progress-percent').text(`Best ${bestStreak} ${bestStreak === 1 ? 'Line' : 'Lines'}`);
        const streakPercent = Math.min(100, this.streakScore * 20);
        $('#progress-bar').css('width', `${streakPercent}%`);
      }
    } else if (this.currentMode === 'practice') {
      const learnedLines = this.getLearnedLines();
      const completedPracticeLines = this.completedInLoop.size;
      const totalLearnedLines = learnedLines.length;
      const practicePercent = totalLearnedLines > 0 ? Math.round((completedPracticeLines / totalLearnedLines) * 100) : 0;

      $('#progress-label').text(`Lines Mastered: ${completedPracticeLines} / ${totalLearnedLines}`);
      $('#progress-percent').text(`${practicePercent}% Mastered`);
      $('#progress-bar').css('width', `${practicePercent}%`);
    } else {
      // Learn mode / standard mode
      let completedLines = 0;
      subCourseLines.forEach(l => {
        if (userProgress.isLineCompleted(l)) completedLines++;
      });
      const totalSubCourseLines = subCourseLines.length;
      const progressPercent = totalSubCourseLines > 0 ? Math.round((completedLines / totalSubCourseLines) * 100) : 0;

      $('#progress-label').text(`Lines Mastered: ${completedLines} / ${totalSubCourseLines}`);
      $('#progress-percent').text(`${progressPercent}% Mastered`);
      $('#progress-bar').css('width', `${progressPercent}%`);
    }

    const isPlayerTurn = this.game.turn() === playerColor[0];

    if (isPlayerTurn) {
      const dot = playerColor === 'white' ? 'white' : 'black';
      const capName = playerColor === 'white' ? 'White' : 'Black';
      $('#turn-indicator').html(`<span class="turn-dot ${dot}"></span><span>Your Turn: ${capName}</span>`);
      // Evaluate and trigger on-board ambiguity hint across all training modes
      this.checkAndApplyAmbiguityHint();
    } else {
      const oppDot = playerColor === 'white' ? 'black' : 'white';
      const oppName = playerColor === 'white' ? 'Black' : 'White';
      $('#turn-indicator').html(`<span class="turn-dot ${oppDot}"></span><span>${oppName} Responding...</span>`);
      clearAmbiguityHints('#board');
    }

    let commentary = '';
    if (this.isAutoAdvancing) {
      commentary = `Line Completed! Next line loading in ${this.autoAdvanceSecondsRemaining}s...`;
    } else if (this.isBlindStreak) {
      const lineUnit = this.streakScore === 1 ? 'Line' : 'Lines';
      const sideLabel = playerColor === 'black' ? "Black's defense" : "White's repertoire";
      if (this.currentMode === 'drill') {
        const progressInfo = this.drillDeckController.getProgressInfo();
        if (progressInfo.isFallback) {
          commentary = `Sharpening in <strong>Exploration Mode</strong> (no mastered lines yet). Master lines in Study Mode to unlock randomized tactical streaks!`;
        } else {
          commentary = `Round ${progressInfo.round} • Line ${progressInfo.index} of ${progressInfo.total} (Non-repeating shuffle). Complete ${sideLabel} move without mistakes!`;
        }
      } else {
        commentary = `Survival Streak: <strong>${this.streakScore} ${lineUnit}</strong>. Complete ${sideLabel} line without mistakes!`;
      }
    } else {
      commentary = this.currentLine.annotations[this.moveIndex] || this.currentLine.annotations[this.moveIndex - 1] || this.currentLine.fullAnnotation;
      if (this.moveIndex >= this.currentLine.totalHalfMoves) {
        const finalSummary = this.currentLine.annotations[this.currentLine.totalHalfMoves];
        commentary = finalSummary
          ? `Line Complete! ${finalSummary}`
          : "Line Complete! You've mastered all moves in this repertoire variation.";
      }
    }

    $('#commentary-text').html(stripEmojis(commentary));

    const commentaryScroll = document.getElementById('commentary-scroll-container');
    if (commentaryScroll) {
      commentaryScroll.scrollTop = 0;
    }


    const $select = $('#variation-select');
    if ($select.length && this.currentLine) {
      const currentIdx = subCourseLines.findIndex(l => l.id === this.currentLine.id);
      if (currentIdx >= 0 && $select.val() != currentIdx) {
        $select.val(currentIdx);
      }
    }

    this.renderMoveHistory();
    this.renderStepTree();

    const modeLabels = {
      learn: this.isAllMasteredReviewPass ? 'Review Pass' : 'Study',
      practice: 'Recall',
      drill: 'Sharpen Streak',
      arena: 'Spar Survival'
    };
    $('#coach-mode-badge').text(modeLabels[this.currentMode] || 'Study');
    const bottomLabels = {
      learn: 'Study',
      practice: 'Recall',
      drill: 'Sharpen',
      arena: 'Spar'
    };
    $('#bottom-mode-label').text(bottomLabels[this.currentMode] || 'Mode');

    $('#btn-prev').prop('disabled', this.moveIndex <= 0);
    $('#btn-next').prop('disabled', this.moveIndex >= this.currentLine.totalHalfMoves);
  }

  renderMoveHistory() {
    const $history = $('#move-history');
    $history.empty();

    if (this.moveIndex === 0) {
      $history.html('<span class="empty-history">No moves played yet. Make the first move!</span>');
      return;
    }

    let html = '';
    for (let i = 0; i < this.moveIndex; i += 2) {
      const moveNum = Math.floor(i / 2) + 1;
      const wMove = this.currentLine.moves[i] ? this.currentLine.moves[i].san : '';
      const bMove = (i + 1 < this.moveIndex && this.currentLine.moves[i + 1]) ? this.currentLine.moves[i + 1].san : '';

      html += `
        <div class="history-pair">
          <span class="move-num">${moveNum}.</span>
          <span class="move-ply ${i === this.moveIndex - 1 ? 'active' : ''}">${wMove}</span>
          ${bMove ? `<span class="move-ply ${i + 1 === this.moveIndex - 1 ? 'active' : ''}">${bMove}</span>` : ''}
        </div>
      `;
    }
    $history.html(html);
  }

  renderStepTree() {
    const $tree = $('#line-step-tree');
    if (!$tree.length || !this.currentLine) return;
    $tree.empty();

    if (this.isBlindStreak) {
      $tree.html('<p class="card-body-text" style="font-style: italic;">Full sequence tree hidden in Blind Streak mode.</p>');
      return;
    }

    let html = '';
    for (let i = 0; i < this.currentLine.moves.length; i += 2) {
      const stepIdx = Math.floor(i / 2) + 1;
      const wSan = this.currentLine.moves[i] ? this.currentLine.moves[i].san : '';
      const bSan = this.currentLine.moves[i + 1] ? this.currentLine.moves[i + 1].san : '';

      const isCompleted = i + 1 < this.moveIndex;
      const isCurrent = i === this.moveIndex || i + 1 === this.moveIndex;

      let rowClass = 'tree-step-row';
      if (isCompleted) rowClass += ' completed';
      if (isCurrent) rowClass += ' current';

      const statusSymbol = isCompleted ? 'OK' : (isCurrent ? 'NOW' : 'NEXT');

      html += `
        <div class="${rowClass}">
          <span class="tree-step-idx">${stepIdx}.</span>
          <span class="tree-step-moves">${wSan} ${bSan}</span>
          <span class="tree-step-status">${statusSymbol}</span>
        </div>
      `;
    }
    $tree.html(html);
  }

  clearHighlights() {
    if (this.board && typeof this.board.clearCustomHighlights === 'function') {
      this.board.clearCustomHighlights();
      if (!this.hasPremoveQueued() && typeof this.board.clearPremove === 'function') {
        this.board.clearPremove();
      }
    }
  }

  highlightSquares(from, to) {
    if (this.board && typeof this.board.setLastMove === 'function') {
      this.board.setLastMove(from, to);
    }
  }

  triggerSuccessGlow() {
    const $glow = $('#board-glow');
    $glow.removeClass('error').addClass('active correct');
    setTimeout(() => $glow.removeClass('active correct'), 700);
  }

  triggerErrorShake() {
    const $glow = $('#board-glow');
    const $wrapper = $('#board-wrapper');

    $glow.removeClass('correct').addClass('active error');
    $wrapper.addClass('neumorphic-shake');

    setTimeout(() => {
      $glow.removeClass('active error');
      $wrapper.removeClass('neumorphic-shake');
    }, 600);
  }

  showToast(message, type) {
    const $toast = $('#status-toast');
    const cleanMsg = stripEmojis(message);
    $('#toast-message').text(cleanMsg);
    $toast.removeClass('hidden success error').addClass(type || 'success');
    $('#toast-icon').addClass('hidden').empty();

    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => $toast.addClass('hidden'), APP_CONFIG.toastDurationMs);
  }
}
