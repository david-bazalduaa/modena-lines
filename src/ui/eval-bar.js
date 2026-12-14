/* ============================================================
   VERTICAL EVALUATION BAR UI CONTROLLER
   Neumorphic slate/white vertical bar smoothly reflecting
   live position advantage (+0.2, -1.5, M3) and board orientation.
   ============================================================ */

import {
  evalToWhitePercent,
  formatEvalLabel,
  getAdvantageSide,
  getImmediateEval,
  resolvePositionEval,
  ensureStaticEvalsLoaded
} from '../engine/eval-service.js';

export class EvalBarController {
  constructor(selector = '#eval-bar', options = {}) {
    this.selector = selector;
    this.orientation = 'white'; // 'white' | 'black'
    this.lastEval = { type: 'score', score: 20 };
    this.onEvalChange = typeof options.onEvalChange === 'function' ? options.onEvalChange : null;
    this._requestId = 0;
    this._abortController = null;
  }

  _getElements() {
    if (typeof document === 'undefined') return null;
    const root = document.querySelector(this.selector);
    if (!root) return null;
    return {
      root,
      whiteFill: root.querySelector('.eval-bar-white'),
      topLabel: root.querySelector('.eval-label-top'),
      bottomLabel: root.querySelector('.eval-label-bottom')
    };
  }

  /**
   * Preloads the lazy static position-evals table when entering Study View.
   */
  preload() {
    ensureStaticEvalsLoaded();
  }

  /**
   * Aligns bar fill direction with current chessboard orientation.
   * @param {'white'|'black'} orientation
   */
  setOrientation(orientation) {
    const normalized = orientation === 'black' ? 'black' : 'white';
    if (this.orientation === normalized) return;
    this.orientation = normalized;
    this.render(this.lastEval);
  }

  /**
   * Resets to standard starting position evaluation (+0.2).
   */
  reset() {
    this.cancelPending();
    this.lastEval = { type: 'score', score: 20 };
    this.render(this.lastEval);
  }

  cancelPending() {
    this._requestId++;
    if (this._abortController) {
      try { this._abortController.abort(); } catch (e) {}
      this._abortController = null;
    }
  }

  /**
   * Updates the evaluation bar for the given FEN and chess.js instance.
   * Applies static/local evaluations instantaneously and resolves cloud fallback asynchronously.
   * @param {string} fen
   * @param {Object|null} [chessGame=null]
   */
  updateForPosition(fen, chessGame = null) {
    if (!fen) return;
    this.cancelPending();
    const reqId = this._requestId;

    const immediate = getImmediateEval(fen, chessGame);
    if (immediate) {
      this.lastEval = immediate;
      this.render(immediate);
      return;
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    this._abortController = controller;

    resolvePositionEval(fen, chessGame, controller ? controller.signal : null)
      .then((resolved) => {
        if (reqId !== this._requestId) return;
        if (resolved) {
          this.lastEval = resolved;
          this.render(resolved);
          if (this.onEvalChange) this.onEvalChange(resolved);
        }
      })
      .catch(() => {});
  }

  /**
   * Renders fill height, orientation class, and advantaged-side score label.
   * @param {Object|null} evalData
   */
  render(evalData) {
    const els = this._getElements();
    if (!els) return;

    const data = evalData || this.lastEval || { type: 'score', score: 20 };
    const whitePct = evalToWhitePercent(data);
    const label = formatEvalLabel(data);
    const advSide = getAdvantageSide(data);
    const isFlipped = this.orientation === 'black';

    els.root.classList.toggle('eval-flipped', isFlipped);
    els.root.setAttribute('aria-label', `Position evaluation ${label}`);
    els.root.setAttribute('title', `Evaluation: ${label}`);

    if (els.whiteFill) {
      els.root.style.setProperty('--eval-white-pct', `${whitePct}%`);
    }

    // Place label on the advantaged side's end (bottom for White when normal, top when flipped)
    const showOnBottom = isFlipped ? (advSide === 'black') : (advSide === 'white');
    if (els.topLabel && els.bottomLabel) {
      if (showOnBottom) {
        els.topLabel.textContent = '';
        els.bottomLabel.textContent = label;
      } else {
        els.topLabel.textContent = label;
        els.bottomLabel.textContent = '';
      }
    }
  }
}
