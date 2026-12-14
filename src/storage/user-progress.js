/* ============================================================
   USER PROGRESS MANAGER WITH REPOSITORY PATTERN & CLOUD SYNC
   ============================================================ */

import { progressRepository, reconcileProgressStates } from './progress-repository.js';
import { authService } from '../services/auth-service.js';

class UserProgress {
  constructor() {
    this.currentUser = null;
    this.changeListeners = [];
    this._lastRevalidation = 0;

    // Initialize with local cache first for instant synchronous startup
    this.state = progressRepository.loadFromLocalStorage(null);

    // Bind multi-tab storage synchronization and mobile lifecycle listeners
    this.initLifecycleListeners();

    // Hook into authentication state changes for cloud sync & migration
    authService.onAuthStateChanged(async (user) => {
      this.currentUser = user;
      try {
        if (user) {
          // Authenticated: merge any guest/local progress with Cloud Firestore
          const cloudState = await progressRepository.mergeLocalWithCloud(user);
          if (cloudState) {
            this.state = cloudState;
            this.notifySubscribers();
          }

          // Attach real-time snapshot listener for multi-device synchronization
          progressRepository.subscribeToRemoteProgress(user, (remoteReconciledState) => {
            this.state = remoteReconciledState;
            this.notifySubscribers();
          });
        } else {
          // Logged out: teardown remote snapshot listener and flush pending cloud state
          progressRepository.unsubscribeRemoteProgress();
          await progressRepository.flushCloudSave();

          // Reset to isolated guest local storage
          this.state = progressRepository.loadFromLocalStorage(null);
          this.notifySubscribers();
        }
      } catch (err) {
        console.warn('[UserProgress] Auth state transition error:', err);
        this.state = progressRepository.loadFromLocalStorage(user);
        this.notifySubscribers();
      }
    });
  }

  /**
   * Sets up cross-tab storage events and mobile foreground revalidation listeners.
   */
  initLifecycleListeners() {
    if (typeof window === 'undefined') return;

    // Cross-Tab Synchronization via Storage Event
    window.addEventListener('storage', (event) => {
      const activeKey = progressRepository.getStorageKey(this.currentUser);
      if (event.key === activeKey && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (parsed && typeof parsed === 'object' && parsed.lineStats) {
            this.state = reconcileProgressStates(this.state, parsed);
            this.notifySubscribers();
          }
        } catch (e) {
          console.warn('[UserProgress] Cross-tab storage parse error:', e);
        }
      }
    });

    // Mobile Safari & Desktop tab revalidation on focus, visibility change, and online events
    const handleResume = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }
      this.revalidateState();
    };

    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('focus', handleResume);
    window.addEventListener('pageshow', handleResume);
    window.addEventListener('online', handleResume);
  }

  /**
   * Revalidates progress state from Cloud or LocalStorage on app resume.
   * Throttled to at most once per second.
   */
  async revalidateState() {
    const now = Date.now();
    if (this._lastRevalidation && now - this._lastRevalidation < 1000) {
      return;
    }
    this._lastRevalidation = now;

    try {
      if (this.currentUser) {
        const cloudState = await progressRepository.loadProgress(this.currentUser);
        if (cloudState) {
          this.state = reconcileProgressStates(this.state, cloudState);
          progressRepository.saveToLocalStorage(this.state, this.currentUser);
          this.notifySubscribers();
        }
      } else {
        const localState = progressRepository.loadFromLocalStorage(null);
        this.state = reconcileProgressStates(this.state, localState);
        this.notifySubscribers();
      }
    } catch (err) {
      console.warn('[UserProgress] Lifecycle revalidation error:', err);
    }
  }

  /**
   * Subscribe to progress state changes (e.g., after cloud sync).
   * @param {Function} callback (state) => void
   * @returns {Function} Unsubscribe function
   */
  subscribe(callback) {
    if (typeof callback === 'function') {
      this.changeListeners.push(callback);
    }
    return () => {
      this.changeListeners = this.changeListeners.filter(fn => fn !== callback);
    };
  }

  notifySubscribers() {
    this.changeListeners.forEach(fn => {
      try {
        fn(this.state);
      } catch (err) {
        console.error('[UserProgress] Subscriber notification error:', err);
      }
    });
  }

  /**
   * Dispatches persistence to repository with debounced or immediate cloud save.
   * @param {Object} options { immediate: boolean }
   */
  save(options = {}) {
    progressRepository.saveProgress(this.state, this.currentUser, options);
  }

  /**
   * Internal write helper: ensures a mutable stat entry exists in state.lineStats.
   */
  _ensureLineStat(lineId) {
    if (!this.state.lineStats[lineId]) {
      this.state.lineStats[lineId] = {
        completed: false,
        attempts: 0,
        accuracy: 100,
        mistakes: 0
      };
    }
    return this.state.lineStats[lineId];
  }

  /**
   * Pure read-only accessor for line stats. Does NOT pollute state.lineStats
   * with empty records when inspecting unplayed lines across the 3,500+ line catalog.
   */
  getLineStat(lineId) {
    const existing = lineId ? this.state.lineStats[lineId] : null;
    if (existing) {
      return existing;
    }
    return {
      completed: false,
      attempts: 0,
      accuracy: 100,
      mistakes: 0
    };
  }

  /**
   * Evaluates and updates the daily practice streak based on calendar activity.
   * @param {boolean} [skipSave=false] - Skip standalone save when caller persists immediately after.
   */
  checkAndUpdateDailyStreak(skipSave = false) {
    if (!this.state.streakData) {
      this.state.streakData = {
        currentDailyStreak: 0,
        lastActiveDate: null
      };
    }

    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    
    const yDate = new Date();
    yDate.setDate(yDate.getDate() - 1);
    const yesterday = `${yDate.getFullYear()}-${String(yDate.getMonth() + 1).padStart(2, '0')}-${String(yDate.getDate()).padStart(2, '0')}`;

    const last = this.state.streakData.lastActiveDate;

    if (!last) {
      this.state.streakData.currentDailyStreak = 1;
      this.state.streakData.lastActiveDate = today;
    } else if (last === today) {
      if (this.state.streakData.currentDailyStreak === 0) {
        this.state.streakData.currentDailyStreak = 1;
      }
    } else if (last === yesterday) {
      this.state.streakData.currentDailyStreak = (this.state.streakData.currentDailyStreak || 0) + 1;
      this.state.streakData.lastActiveDate = today;
    } else {
      // More than 1 day elapsed: reset streak
      this.state.streakData.currentDailyStreak = 1;
      this.state.streakData.lastActiveDate = today;
    }

    this.state.updatedAt = new Date().toISOString();
    if (!skipSave) {
      this.save();
    }
    return this.state.streakData.currentDailyStreak;
  }

  getDailyStreak() {
    if (!this.state.streakData || !this.state.streakData.lastActiveDate) {
      return 0;
    }

    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    
    const yDate = new Date();
    yDate.setDate(yDate.getDate() - 1);
    const yesterday = `${yDate.getFullYear()}-${String(yDate.getMonth() + 1).padStart(2, '0')}-${String(yDate.getDate()).padStart(2, '0')}`;

    const last = this.state.streakData.lastActiveDate;
    if (last === today || last === yesterday) {
      return this.state.streakData.currentDailyStreak || 0;
    }
    return 0;
  }

  recordAttempt(lineId) {
    const nowIso = new Date().toISOString();
    const st = this._ensureLineStat(lineId);
    st.attempts = (st.attempts || 0) + 1;
    st.lastAttemptedAt = nowIso;
    st.updatedAt = nowIso;

    this.state.totalAttempts = (this.state.totalAttempts || 0) + 1;
    this.state.updatedAt = nowIso;

    this.checkAndUpdateDailyStreak(true);
    this.save();
    this.notifySubscribers();
  }

  getLineAttempts(lineId) {
    if (!lineId) return 0;
    const st = this.state.lineStats[lineId];
    return st ? (st.attempts || 0) : 0;
  }

  getSubCourseAttempts(subCourseLines = []) {
    if (!Array.isArray(subCourseLines) || subCourseLines.length === 0) return 0;
    let total = 0;
    for (let i = 0; i < subCourseLines.length; i++) {
      const item = subCourseLines[i];
      const lineId = typeof item === 'string' ? item : (item && item.id);
      if (!lineId) continue;
      const st = this.state.lineStats[lineId];
      if (st && st.attempts) total += st.attempts;
    }
    return total;
  }

  getSubCourseAccuracy(subCourseLines = []) {
    if (!Array.isArray(subCourseLines) || subCourseLines.length === 0) return 100;
    let sum = 0;
    let count = 0;
    for (let i = 0; i < subCourseLines.length; i++) {
      const item = subCourseLines[i];
      const lineId = typeof item === 'string' ? item : (item && item.id);
      if (!lineId) continue;
      const st = this.state.lineStats[lineId];
      if (st && (st.attempts > 0 || st.completed)) {
        sum += (st.accuracy !== undefined ? st.accuracy : 100);
        count++;
      }
    }
    return count > 0 ? Math.round(sum / count) : 100;
  }

  getTotalAttempts() {
    return this.state.totalAttempts || 0;
  }

  /**
   * Read-only getter for highest Drill or Arena streak achieved in a sub-course (or course).
   * @param {string} scopeId - subCourse.id (or course.id fallback)
   * @param {'drill'|'arena'} [mode='drill']
   * @returns {number}
   */
  getBestStreak(scopeId, mode = 'drill') {
    if (!scopeId || !this.state.bestStreaks) return 0;
    const entry = this.state.bestStreaks[scopeId];
    if (!entry || typeof entry !== 'object') return 0;
    return Number(entry[mode === 'arena' ? 'arena' : 'drill']) || 0;
  }

  /**
   * Updates highest Drill or Arena streak for a sub-course when the new streak beats the record.
   * @param {string} scopeId
   * @param {'drill'|'arena'} mode
   * @param {number} streak
   * @returns {{ best: number, isNewRecord: boolean }}
   */
  recordBestStreak(scopeId, mode = 'drill', streak = 0) {
    const key = mode === 'arena' ? 'arena' : 'drill';
    const numericStreak = Math.max(0, Math.floor(Number(streak) || 0));
    if (!scopeId) return { best: numericStreak, isNewRecord: false };

    const currentBest = this.getBestStreak(scopeId, key);
    if (numericStreak <= currentBest) {
      return { best: currentBest, isNewRecord: false };
    }

    if (!this.state.bestStreaks || typeof this.state.bestStreaks !== 'object') {
      this.state.bestStreaks = {};
    }
    if (!this.state.bestStreaks[scopeId] || typeof this.state.bestStreaks[scopeId] !== 'object') {
      this.state.bestStreaks[scopeId] = { drill: 0, arena: 0 };
    }
    this.state.bestStreaks[scopeId][key] = numericStreak;
    this.state.updatedAt = new Date().toISOString();
    this.save();
    return { best: numericStreak, isNewRecord: true };
  }

  recordMistake(lineId) {
    const nowIso = new Date().toISOString();
    const st = this._ensureLineStat(lineId);
    st.mistakes = (st.mistakes || 0) + 1;
    st.updatedAt = nowIso;
    this.state.updatedAt = nowIso;

    this.save();
    this.notifySubscribers();
  }

  isLineCompleted(line) {
    if (!line) return false;
    if (typeof line === 'string') {
      const st = this.state.lineStats[line];
      return Boolean(st && st.completed);
    }
    if (line.mastered === true || line.completedInLearn === true) return true;
    const st = this.state.lineStats[line.id];
    return Boolean(st && st.completed);
  }

  markCompleted(lineId, totalMoves) {
    const nowIso = new Date().toISOString();
    const st = this._ensureLineStat(lineId);
    st.completed = true;
    const mistakes = st.mistakes || 0;
    const moves = totalMoves && totalMoves > 0 ? totalMoves : 1;
    const acc = Math.max(0, Math.round(((moves - mistakes) / moves) * 100));
    st.accuracy = acc;
    st.mistakes = 0;
    st.lastCompletedAt = nowIso;
    st.updatedAt = nowIso;
    this.state.updatedAt = nowIso;

    this.checkAndUpdateDailyStreak(true);
    // Immediate save for line mastery to guarantee zero progress loss across devices
    this.save({ immediate: true });
    this.notifySubscribers();

    try {
      window.dispatchEvent(new CustomEvent('line-mastered', { detail: { lineId, accuracy: acc } }));
    } catch (e) {}
  }

  recalculateMetrics(allLines) {
    let completedCount = 0;
    let attemptsTotal = 0;
    let accSum = 0;
    let accCount = 0;

    const linesList = allLines || [];
    for (let i = 0; i < linesList.length; i++) {
      const line = linesList[i];
      const lineId = typeof line === 'string' ? line : (line && line.id);
      if (this.isLineCompleted(line)) completedCount++;

      const st = lineId ? this.state.lineStats[lineId] : null;
      if (st) {
        attemptsTotal += (st.attempts || 0);
        if (st.accuracy !== undefined && (st.attempts > 0 || st.completed)) {
          accSum += st.accuracy;
          accCount++;
        }
      }
    }

    this.state.completedCount = completedCount;
    this.state.totalAttempts = attemptsTotal;
    this.state.overallAccuracy = accCount > 0 ? Math.round(accSum / accCount) : 100;

    return {
      completedCount,
      totalCount: linesList.length,
      attemptsTotal,
      overallAccuracy: this.state.overallAccuracy,
      dailyStreak: this.getDailyStreak()
    };
  }
}

export const userProgress = new UserProgress();
