/* ============================================================
   CHESS SOUND EFFECTS ENGINE (WEB AUDIO API + AUTOPLAY UNLOCK)
   Plays crisp move, capture, check, checkmate, castle, promotion,
   wrong-move, and line-complete feedback with zero lag.
   ============================================================ */

const SOUND_PREF_KEY = 'modena_lines_sound_enabled';
const UNLOCK_EVENTS = ['pointerdown', 'keydown', 'touchstart', 'click'];

const SOUND_FILES = {
  move: 'sounds/move.wav',
  capture: 'sounds/capture.wav',
  check: 'sounds/check.wav',
  checkmate: 'sounds/checkmate.wav',
  castle: 'sounds/castle.wav',
  promotion: 'sounds/promotion.wav',
  lineComplete: 'sounds/line-complete.mp3'
};

function resolveAssetUrl(relPath) {
  const base = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL)
    ? import.meta.env.BASE_URL
    : './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${relPath.replace(/^\/+/, '')}`;
}

/**
 * Classifies a chess move object or SAN string into its audio cue key.
 * @param {string|Object} moveOrSan
 * @returns {'checkmate'|'check'|'castle'|'promotion'|'capture'|'move'}
 */
export function classifyMoveSound(moveOrSan) {
  const san = typeof moveOrSan === 'string'
    ? moveOrSan.trim()
    : (moveOrSan && typeof moveOrSan.san === 'string' ? moveOrSan.san.trim() : '');

  if (!san) return 'move';
  if (san.includes('#')) return 'checkmate';
  if (san.includes('+')) return 'check';
  if (san.startsWith('O-O') || san.startsWith('0-0')) return 'castle';
  if (san.includes('=')) return 'promotion';
  if (san.includes('x')) return 'capture';
  return 'move';
}

class SoundManager {
  constructor() {
    this.ctx = null;
    this.buffers = new Map();
    this.loading = new Map();
    this.unlocked = false;
    this.userInteracted = false;
    this.enabled = this._loadEnabledPref();
    this._bindUnlockListeners();
  }

  _loadEnabledPref() {
    try {
      if (typeof localStorage !== 'undefined') {
        return localStorage.getItem(SOUND_PREF_KEY) !== 'false';
      }
    } catch (e) {}
    return true;
  }

  isEnabled() {
    return this.enabled;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(SOUND_PREF_KEY, String(this.enabled));
      }
    } catch (e) {}
  }

  _bindUnlockListeners() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const handleFirstGesture = () => {
      this.userInteracted = true;
      this.unlock();
      for (const evt of UNLOCK_EVENTS) {
        window.removeEventListener(evt, handleFirstGesture, { capture: true });
      }
    };

    for (const evt of UNLOCK_EVENTS) {
      window.addEventListener(evt, handleFirstGesture, { capture: true, once: true, passive: true });
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    });
  }

  /**
   * Creates and unlocks AudioContext on the first user interaction, then preloads audio buffers.
   */
  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
      } catch (e) {
        return;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.unlocked) {
      this.unlocked = true;
      try {
        const silent = this.ctx.createBufferSource();
        silent.start(0);
        silent.stop(0);
      } catch (e) {}
      this._preloadAll();
    }
  }

  _preloadAll() {
    for (const key of Object.keys(SOUND_FILES)) {
      this._loadBuffer(key).catch(() => {});
    }
  }

  async _loadBuffer(key) {
    if (this.buffers.has(key)) return this.buffers.get(key);
    if (!this.ctx || !SOUND_FILES[key]) return null;
    if (this.loading.has(key)) return this.loading.get(key);

    const url = resolveAssetUrl(SOUND_FILES[key]);
    const promise = fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((arr) => (arr && this.ctx ? this.ctx.decodeAudioData(arr) : null))
      .then((decoded) => {
        if (decoded) this.buffers.set(key, decoded);
        this.loading.delete(key);
        return decoded;
      })
      .catch(() => {
        this.loading.delete(key);
        return null;
      });

    this.loading.set(key, promise);
    return promise;
  }

  _playBuffer(key, volume = 0.85) {
    if (!this.enabled || !this.userInteracted) return;
    if (!this.ctx) this.unlock();
    if (!this.ctx) return;

    if (this.ctx.state === 'interrupted' || this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const playDecoded = (buffer) => {
      if (!buffer || !this.ctx) return;
      try {
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        gain.gain.value = volume;
        source.buffer = buffer;
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.start(0);
      } catch (e) {}
    };

    const cached = this.buffers.get(key);
    if (cached) {
      playDecoded(cached);
    } else {
      this._loadBuffer(key).then((buf) => {
        if (buf) playDecoded(buf);
      });
    }
  }

  /**
   * Plays the appropriate chess sound for a legal move (move, capture, check, castle, promotion, checkmate).
   * @param {string|Object} moveOrSan
   */
  playMoveSound(moveOrSan) {
    const key = classifyMoveSound(moveOrSan);
    this._playBuffer(key, 0.85);
  }

  /**
   * Plays subtle synthesized low double-thud feedback for an incorrect or illegal move.
   */
  playWrongMove() {
    if (!this.enabled || !this.userInteracted) return;
    if (!this.ctx) this.unlock();
    if (!this.ctx) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    try {
      const now = this.ctx.currentTime;
      const playTone = (startTime, freq, duration) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.78, startTime + duration);
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(0.18, startTime + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + duration + 0.01);
      };

      playTone(now, 195, 0.085);
      playTone(now + 0.095, 148, 0.11);
    } catch (e) {}
  }

  /**
   * Plays line completion celebration chime.
   */
  playLineComplete() {
    this._playBuffer('lineComplete', 0.8);
  }
}

export const soundManager = new SoundManager();
