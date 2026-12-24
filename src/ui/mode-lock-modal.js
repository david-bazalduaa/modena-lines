/* ============================================================
   NEUMORPHIC MODE LOCK & STREAK SUMMARY MODAL
   Replaces native browser alert()/confirm() dialogs with a
   clean, theme-matched modal for locked modes (Arena / Drill)
   and blind streak run results.
   ============================================================ */

const REOPEN_IGNORE_SELECTOR = [
  '#app-header',
  '#mode-dialog-overlay',
  '#line-complete-overlay',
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

export class ModeDialogModal {
  constructor() {
    this.isOpen = false;
    this._onPrimary = null;
    this._onSecondary = null;
    this._lastConfig = null;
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
    if (typeof document === 'undefined' || !this._lastConfig || !this._lastConfig.reopenOnTap) return;
    this._clearReopenListener();
    this._awaitingReopenTap = true;

    // Defer binding slightly so the dismiss tap/click does not immediately reopen the popup
    this._reopenAttachTimer = setTimeout(() => {
      this._reopenAttachTimer = null;
      if (!this._awaitingReopenTap || this.isOpen || !this._lastConfig) return;
      document.addEventListener('pointerup', this._onStudyTapReopen, true);
    }, 60);
  }

  _onStudyTapReopen = (e) => {
    if (!this._awaitingReopenTap || this.isOpen || !this._lastConfig) {
      this._clearReopenListener();
      return;
    }
    const target = e.target;
    if (!target || typeof target.closest !== 'function') return;

    // Only reopen when interacting inside #study-view and NOT on navigation/action controls
    if (!target.closest('#study-view')) return;
    if (target.closest(REOPEN_IGNORE_SELECTOR)) return;

    this._clearReopenListener();
    this.reopen();
  };

  _bindEvents() {
    if (this._eventsBound || typeof $ === 'undefined') return;
    this._eventsBound = true;

    const dismissModal = () => this.dismiss();

    $('#mode-dialog-close').off('click.modeDialog').on('click.modeDialog', dismissModal);

    $('#mode-dialog-overlay').off('click.modeDialog').on('click.modeDialog', (e) => {
      if ($(e.target).is('#mode-dialog-overlay')) {
        dismissModal();
      }
    });

    $('#btn-md-primary').off('click.modeDialog').on('click.modeDialog', () => {
      const cb = this._onPrimary;
      this.close();
      if (typeof cb === 'function') cb();
    });

    $('#btn-md-secondary').off('click.modeDialog').on('click.modeDialog', () => {
      const cb = this._onSecondary;
      this.close();
      if (typeof cb === 'function') cb();
    });

    $(document).off('keydown.modeDialog').on('keydown.modeDialog', (e) => {
      if (!this.isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        dismissModal();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const cb = this._onPrimary;
        this.close();
        if (typeof cb === 'function') cb();
      }
    });
  }

  /**
   * Opens a Neumorphic lock popup for Drill or Arena mode with live mastery progress.
   * @param {Object} opts
   * @param {'arena'|'drill'} opts.modeId
   * @param {number} opts.learnedCount
   * @param {number} opts.totalCount
   * @param {Function} [opts.onGoToLearn]
   */
  openLockedMode({ modeId, learnedCount = 0, totalCount = 0, onGoToLearn = null }) {
    const isArena = modeId === 'arena';
    const remaining = isArena ? Math.max(0, totalCount - learnedCount) : Math.max(0, 1 - learnedCount);
    const pct = isArena
      ? (totalCount > 0 ? Math.round((learnedCount / totalCount) * 100) : 0)
      : (learnedCount >= 1 ? 100 : 0);

    const title = isArena ? 'Spar Mode Locked' : 'Sharpen Mode Locked';
    const subtitle = isArena ? 'Full Chapter Survival' : 'Blind Tactical Streak';
    const message = isArena
      ? `Complete 100% of all lines in this chapter to unlock Spar Mode. You have ${remaining} ${remaining === 1 ? 'line' : 'lines'} remaining.`
      : 'Complete at least 1 line in Study Mode to unlock Sharpen Mode and start blind tactical streaks.';

    this.open({
      icon: isArena ? 'shield-lock' : 'lock',
      title,
      subtitle,
      message,
      progress: {
        label: isArena ? `Mastery Progress (${learnedCount}/${totalCount})` : `Unlock Progress (${Math.min(learnedCount, 1)}/1)`,
        percent: pct
      },
      primaryLabel: 'Go to Study Mode',
      secondaryLabel: 'Close',
      onPrimary: onGoToLearn,
      onSecondary: null
    });
  }

  /**
   * Opens a Neumorphic modal when a Sharpen/Spar survival streak ends.
   * @param {Object} opts
   * @param {number} opts.finalScore
   * @param {number} [opts.bestStreak=0]
   * @param {Function} [opts.onRetry]
   * @param {Function} [opts.onBackToLearn]
   */
  openStreakEnded({ finalScore = 0, bestStreak = 0, onRetry = null, onBackToLearn = null }) {
    const lineUnit = finalScore === 1 ? 'Line' : 'Lines';
    const bestVal = Math.max(finalScore, bestStreak || 0);
    const subtitle = bestVal > 0
      ? `Final Score: ${finalScore} ${lineUnit} · Best: ${bestVal}`
      : `Final Score: ${finalScore} ${lineUnit} Completed`;
    this.open({
      icon: 'flame',
      title: 'Streak Ended',
      subtitle,
      message: 'Your streak has been reset to 0 after that mistake. Ready to jump straight into a fresh run or review in Study Mode?',
      progress: null,
      primaryLabel: 'Start New Streak',
      secondaryLabel: 'Back to Study',
      onPrimary: onRetry,
      onSecondary: onBackToLearn,
      reopenOnTap: true
    });
  }

  open(config = {}) {
    if (typeof $ === 'undefined') return;
    const $overlay = $('#mode-dialog-overlay');
    if (!$overlay.length) return;

    this._clearReopenListener();
    this._bindEvents();
    this._lastConfig = { ...config };
    this._onPrimary = config.onPrimary || null;
    this._onSecondary = config.onSecondary || null;

    const icons = {
      'shield-lock': '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><rect x="9" y="11" width="6" height="5" rx="1"></rect><path d="M10 11V9a2 2 0 1 1 4 0v2"></path></svg>',
      lock: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>',
      flame: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>'
    };

    $('#mode-dialog-icon').html(icons[config.icon] || icons.lock);
    $('#mode-dialog-title').text(config.title || 'Mode Locked');
    $('#mode-dialog-subtitle').text(config.subtitle || '');
    $('#mode-dialog-message').text(config.message || '');

    const $progressWrap = $('#mode-dialog-progress');
    if (config.progress) {
      $('#mode-dialog-progress-label').text(config.progress.label);
      $('#mode-dialog-progress-pct').text(`${config.progress.percent}%`);
      $('#mode-dialog-progress-fill').css('width', `${config.progress.percent}%`);
      $progressWrap.removeClass('hidden');
    } else {
      $progressWrap.addClass('hidden');
    }

    $('#btn-md-primary-label').text(config.primaryLabel || 'Continue');
    $('#btn-md-secondary-label').text(config.secondaryLabel || 'Close');

    this.isOpen = true;
    $overlay.removeClass('hidden');
  }

  /**
   * Reopens a dismissed modal (e.g., Streak Ended) with its preserved configuration.
   */
  reopen() {
    if (!this._lastConfig) return;
    this.open(this._lastConfig);
  }

  /**
   * Dismisses the modal temporarily. When reopenOnTap is enabled (Streak Ended),
   * arms a tap/click listener inside #study-view so the user can inspect the board
   * and tap anywhere to bring the dialog back.
   */
  dismiss() {
    if (!this._lastConfig || !this._lastConfig.reopenOnTap) {
      this.close();
      return;
    }
    this.isOpen = false;
    if (typeof $ !== 'undefined') {
      $('#mode-dialog-overlay').addClass('hidden');
    }
    this._armReopenListener();
  }

  close() {
    this._clearReopenListener();
    this._lastConfig = null;
    this.isOpen = false;
    this._onPrimary = null;
    this._onSecondary = null;
    if (typeof $ === 'undefined') return;
    $('#mode-dialog-overlay').addClass('hidden');
  }
}

export const modeDialogModal = new ModeDialogModal();
