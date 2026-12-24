/* ============================================================
   LINE COMPLETE MODAL CONTROLLER (COACH SUMMARY & NEXT ACTIONS)
   Displays final coach evaluation, positional takeaway, and
   explicit user controls (Next Line, Change Mode, Replay Line)
   so lines never auto-advance away before the learner finishes
   reading the conclusion.
   ============================================================ */

import { formatEvalLabel } from '../engine/eval-service.js';

/**
 * Produces a concise human-readable advantage tag from a structured evaluation.
 * @param {Object|null} evalData
 * @returns {string}
 */
export function describeEvalAdvantage(evalData) {
  if (!evalData) return 'Equal Position';
  if (evalData.type === 'checkmate') {
    return evalData.sideWhoCheckmated === 'b' ? 'Black Checkmates' : 'White Checkmates';
  }
  if (evalData.type === 'matein' && typeof evalData.matein === 'number') {
    return evalData.matein >= 0 ? 'White Forced Mate' : 'Black Forced Mate';
  }
  if (evalData.type === 'score' && typeof evalData.score === 'number') {
    const cp = evalData.score;
    if (cp >= 200) return 'Winning for White';
    if (cp >= 90) return 'Clear White Edge';
    if (cp >= 35) return 'Slight White Edge';
    if (cp <= -200) return 'Winning for Black';
    if (cp <= -90) return 'Clear Black Edge';
    if (cp <= -35) return 'Slight Black Edge';
    return 'Balanced Position';
  }
  return 'Equal Position';
}

const REOPEN_IGNORE_SELECTOR = [
  '#app-header',
  '#line-complete-overlay',
  '#mode-dialog-overlay',
  '#mode-popover-overlay',
  '#bluetooth-popover-overlay',
  '#auth-modal-overlay',
  '#support-modal-overlay',
  '#desktop-board-toolbar',
  '#mobile-trainer-toolbar',
  '#trainer-mode-deck-card',
  '#variation-select',
  'button',
  'a',
  'select',
  'input',
  'textarea'
].join(', ');

export class LineCompleteModal {
  constructor() {
    this.isOpen = false;
    this.callbacks = {};
    this._lastPayload = null;
    this._awaitingReopenTap = false;
    this._reopenAttachTimer = null;
    this._eventsBound = false;
  }

  _clearReopenListener() {
    this._awaitingReopenTap = false;
    if (this._reopenAttachTimer) {
      clearTimeout(this._reopenAttachTimer);
      this._reopenAttachTimer = null;
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('pointerup', this._onStudyTapReopen, true);
    }
  }

  _armReopenListener() {
    if (typeof document === 'undefined' || !this._lastPayload) return;
    this._clearReopenListener();
    this._awaitingReopenTap = true;

    // Defer binding by one tick so the dismiss tap/click itself does not immediately reopen the popup
    this._reopenAttachTimer = setTimeout(() => {
      this._reopenAttachTimer = null;
      if (!this._awaitingReopenTap || this.isOpen || !this._lastPayload) return;
      document.addEventListener('pointerup', this._onStudyTapReopen, true);
    }, 60);
  }

  _onStudyTapReopen = (e) => {
    if (!this._awaitingReopenTap || this.isOpen || !this._lastPayload) {
      this._clearReopenListener();
      return;
    }
    const target = e.target;
    if (!target || typeof target.closest !== 'function') return;

    // Only reopen when interacting inside #study-view and NOT on navigation/action controls
    if (typeof document !== 'undefined') {
      const modePopover = document.getElementById('mode-popover-overlay');
      const modeDialog = document.getElementById('mode-dialog-overlay');
      if ((modePopover && !modePopover.classList.contains('hidden')) ||
          (modeDialog && !modeDialog.classList.contains('hidden'))) {
        return;
      }
    }
    if (!target.closest('#study-view')) return;
    if (target.closest(REOPEN_IGNORE_SELECTOR)) return;

    this._clearReopenListener();
    this.reopen();
  };

  _bindEvents() {
    if (this._eventsBound || typeof $ === 'undefined') return;
    this._eventsBound = true;

    $('#line-complete-close').off('click.lineComplete').on('click.lineComplete', () => {
      this.dismiss();
    });

    $('#line-complete-overlay').off('click.lineComplete').on('click.lineComplete', (e) => {
      if ($(e.target).is('#line-complete-overlay')) {
        this.dismiss();
      }
    });

    $('#btn-lc-next').off('click.lineComplete').on('click.lineComplete', () => {
      const cb = this.callbacks.onNextLine;
      this.close();
      if (typeof cb === 'function') cb();
    });

    $('#btn-lc-mode').off('click.lineComplete').on('click.lineComplete', () => {
      const cb = this.callbacks.onChangeMode;
      // Preserve payload & tap-to-reopen so canceling Choose Mode does not strand the user on the final move
      this.dismiss();
      if (typeof cb === 'function') cb();
    });

    $('#btn-lc-replay').off('click.lineComplete').on('click.lineComplete', () => {
      const cb = this.callbacks.onReplay;
      this.close();
      if (typeof cb === 'function') cb();
    });

    $(document).off('keydown.lineComplete').on('keydown.lineComplete', (e) => {
      if (!this.isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        this.dismiss();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const cb = this.callbacks.onNextLine;
        this.close();
        if (typeof cb === 'function') cb();
      }
    });
  }

  /**
   * Opens the Line Complete modal populated with the final coach summary,
   * position evaluation, accuracy, and user action handlers.
   *
   * @param {Object} payload
   */
  open(payload = {}) {
    if (typeof $ === 'undefined') return;
    const $overlay = $('#line-complete-overlay');
    if (!$overlay.length) return;

    this._clearReopenListener();
    this._bindEvents();
    this._lastPayload = { ...payload };
    this.callbacks = {
      onNextLine: payload.onNextLine || null,
      onChangeMode: payload.onChangeMode || null,
      onReplay: payload.onReplay || null
    };

    const title = payload.title || 'Line Mastered!';
    const lineName = payload.lineName || 'Opening Variation';
    const summary = payload.coachSummary || 'You have completed all moves in this repertoire line cleanly.';
    const evalLabel = formatEvalLabel(payload.evalData);
    const evalDesc = describeEvalAdvantage(payload.evalData);
    const accuracy = typeof payload.accuracy === 'number' ? payload.accuracy : 100;
    const nextLabel = payload.nextLabel || (payload.hasNextLine !== false ? 'Next Line' : 'Review Module');

    $('#line-complete-title').text(title);
    $('#line-complete-subtitle').text(lineName);
    $('#lc-eval-score').text(evalLabel);
    $('#lc-eval-desc').text(evalDesc);
    $('#lc-accuracy-val').text(`${accuracy}%`);
    $('#lc-coach-summary').text(summary);
    $('#btn-lc-next-label').text(nextLabel);

    const summaryScroll = document.getElementById('lc-coach-summary-box');
    if (summaryScroll) {
      summaryScroll.scrollTop = 0;
    }

    this.isOpen = true;
    $overlay.removeClass('hidden');
  }

  /**
   * Reopens the dismissed Line Complete modal with the last completed line payload.
   */
  reopen() {
    if (!this._lastPayload) return;
    this.open(this._lastPayload);
  }

  /**
   * Dismisses the modal temporarily so the user can inspect the final board position,
   * and arms tap/click-to-reopen inside the study view.
   */
  dismiss() {
    this.isOpen = false;
    if (typeof $ !== 'undefined') {
      $('#line-complete-overlay').addClass('hidden');
    }
    this._armReopenListener();
  }

  /**
   * Updates the evaluation badge dynamically if an async cloud eval settles while open or dismissed.
   * @param {Object|null} evalData
   */
  updateEval(evalData) {
    if (!evalData) return;
    if (this._lastPayload) {
      this._lastPayload.evalData = evalData;
    }
    if (!this.isOpen || typeof $ === 'undefined') return;
    $('#lc-eval-score').text(formatEvalLabel(evalData));
    $('#lc-eval-desc').text(describeEvalAdvantage(evalData));
  }

  /**
   * Permanently closes and resets modal state (used on navigation, line change, or explicit action).
   */
  close() {
    this._clearReopenListener();
    this._lastPayload = null;
    this.isOpen = false;
    if (typeof $ === 'undefined') return;
    $('#line-complete-overlay').addClass('hidden');
  }
}

export const lineCompleteModal = new LineCompleteModal();
