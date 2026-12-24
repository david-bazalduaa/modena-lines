/* ============================================================
   MAIN APPLICATION ENTRY POINT & 3-LEVEL ROUTER (DOM ISOLATION)
   ============================================================ */

import { COURSES, getAllLines, ensureSubCourseLoaded, prefetchCourse } from './data/courses.js';
import { APP_CONFIG, PAYPAL_DONATE_URL } from './config/settings.js';
import { userProgress } from './storage/user-progress.js';
import { authService } from './services/auth-service.js';
import { authModal, renderHeaderAuth } from './ui/auth-modal.js';
import { supportModal } from './ui/support-modal.js';
import { bluetoothModal } from './ui/bluetooth-modal.js';
import { HeaderView } from './ui/header-view.js';
import { renderDashboard } from './ui/dashboard-view.js';
import { CatalogSearchController } from './ui/catalog-search.js';
import { renderSubCourseHub } from './ui/subcourse-view.js';
import { TrainerView } from './ui/trainer-view.js';

class App {
  constructor() {
    this.currentView = 'catalog'; // 'catalog' | 'subcourse' | 'study'
    this.activeColorFilter = 'white'; // 'white' | 'black'
    this.selectedCourse = null;
    this.selectedSubCourse = null;
    this.trainer = new TrainerView();
    this.allLines = getAllLines();
    this.headerView = null;
    this.searchController = null;
    this._navToken = 0;
    this._progressUpdateFrame = null;
  }

  scheduleProgressRefresh(includeView = true) {
    if (this._progressUpdateFrame) return;
    const dispatch = () => {
      this._progressUpdateFrame = null;
      this.updateHeaderMetrics();
      if (includeView) {
        this.refreshCurrentView();
      }
    };
    if (typeof requestAnimationFrame !== 'undefined') {
      this._progressUpdateFrame = requestAnimationFrame(dispatch);
    } else {
      this._progressUpdateFrame = setTimeout(dispatch, 0);
    }
  }

  init() {
    this.initHeader();
    this.updateHeaderMetrics();
    this.initNavigation();
    this.initSearch();
    this.initAuth();

    // Subscribe to progress changes from local or cloud synchronization
    // Batch and frame-pace metric aggregations across the entire catalog
    userProgress.subscribe(() => {
      this.scheduleProgressRefresh(true);
    });

    // Listen to real-time line mastery events for frame-paced header pill updates
    window.addEventListener('line-mastered', () => {
      this.scheduleProgressRefresh(false);
    });

    // Default initial route: render Level 1 Course Catalog View on both desktop & mobile
    this.showCatalogView();

    console.log('Modena Lines 3-Level Navigation Router & Cloud Sync Initialized!');
  }

  initHeader() {
    this.headerView = new HeaderView({
      initialFilter: this.activeColorFilter,
      onFilterChange: (newFilter) => {
        this.activeColorFilter = newFilter;
        this.showCatalogView();
      }
    });

    // Configure Support / Donate button to open in-app Support Modal
    $('#btn-donate').off('click').on('click', (e) => {
      e.preventDefault();
      supportModal.open();
    });

    // Initialize Chessnut Move Web Bluetooth top-bar button and control popover
    bluetoothModal.init();
  }

  initAuth() {
    // Render initial auth deck
    renderHeaderAuth('#header-auth-container', authService.getCurrentUser(), () => {
      authModal.open('signin');
    });

    // Listen to reactive auth state transitions
    authService.onAuthStateChanged((user) => {
      renderHeaderAuth('#header-auth-container', user, () => {
        authModal.open('signin');
      });
      this.updateHeaderMetrics();
      this.refreshCurrentView();
    });
  }

  initNavigation() {
    // Level 1 Nav shortcuts
    $('#brand-home, #nav-catalog-btn-bottom').off('click').on('click', () => {
      this.showCatalogView();
    });

    // Level 2 Nav shortcut from bottom bar
    $('#nav-subcourse-btn-bottom').off('click').on('click', () => {
      if (this.selectedCourse) {
        this.showSubCourseHub(this.selectedCourse);
      } else if (COURSES.length > 0) {
        this.showSubCourseHub(COURSES[0]);
      } else {
        this.showCatalogView();
      }
    });
  }

  refreshCurrentView() {
    if (this.currentView === 'catalog') {
      const query = this.searchController ? this.searchController.getQuery() : '';
      renderDashboard(
        (targetCourse) => {
          this.showSubCourseHub(targetCourse);
        },
        this.activeColorFilter,
        (targetFilter) => {
          if (this.headerView) {
            this.headerView.setActiveFilter(targetFilter, true);
          }
        },
        query,
        () => {
          if (this.searchController) {
            this.searchController.setQuery('', true);
          }
        }
      );
    } else if (this.currentView === 'subcourse' && this.selectedCourse) {
      renderSubCourseHub(
        this.selectedCourse,
        userProgress,
        (targetSubCourse) => {
          this.startSubCourse(targetSubCourse);
        },
        () => {
          this.showCatalogView();
        }
      );
    } else if (this.currentView === 'study' && this.trainer && this.trainer.currentSubCourse) {
      if (typeof this.trainer.updateLineVariationSelector === 'function') {
        this.trainer.updateLineVariationSelector();
      }
      if (typeof this.trainer.renderModeDeckPanel === 'function') {
        this.trainer.renderModeDeckPanel();
      }
      if (typeof this.trainer.updateUI === 'function') {
        this.trainer.updateUI();
      }
    }
  }

  updateHeaderMetrics() {
    this.allLines = getAllLines();
    const metrics = userProgress.recalculateMetrics(this.allLines);
    if (this.headerView && typeof this.headerView.updateProgressMetrics === 'function') {
      this.headerView.updateProgressMetrics(metrics);
    } else {
      $('#header-accuracy').text(metrics.overallAccuracy + '%');
      $('#header-completed').text(`${metrics.completedCount}/${metrics.totalCount}`);
    }

    $('#dash-total-mastered').text(metrics.completedCount);
    $('#dash-avg-accuracy').text(metrics.overallAccuracy + '%');
    
    const streak = metrics.dailyStreak || 0;
    const streakUnit = streak === 1 ? 'Day' : 'Days';
    $('#dash-daily-streak-num').text(`${streak} ${streakUnit}`);
    $('#dash-total-drills').text(metrics.attemptsTotal);

    // Guard against clobbering the active sub-module stats card when training in study view
    if (this.currentView !== 'study') {
      $('#stat-lines').text(`${metrics.completedCount}/${metrics.totalCount}`);
    } else if (this.trainer && typeof this.trainer.updateUI === 'function') {
      this.trainer.updateUI();
    }
  }

  /**
   * LEVEL 1: MAIN CATALOG VIEW (/catalog)
   */
  showCatalogView() {
    this._navToken++;
    this.currentView = 'catalog';
    if (this.trainer && typeof this.trainer.teardownActiveSession === 'function') {
      this.trainer.teardownActiveSession();
    }
    $('body').removeClass('study-active');
    $('#mobile-trainer-toolbar').addClass('hidden');

    // Hide Level 2 Sub-Course Hub & Level 3 Study View
    $('#subcourse-view').addClass('hidden').removeClass('active');
    $('#study-view').addClass('hidden').removeClass('active');

    // Show Level 1 Dashboard Catalog
    $('#dashboard-view').removeClass('hidden').addClass('active');

    this.updateHeaderMetrics();
    const query = this.searchController ? this.searchController.getQuery() : '';
    renderDashboard(
      (targetCourse) => {
        this.showSubCourseHub(targetCourse);
      },
      this.activeColorFilter,
      (targetFilter) => {
        if (this.headerView) {
          this.headerView.setActiveFilter(targetFilter, true);
        }
      },
      query,
      () => {
        if (this.searchController) {
          this.searchController.setQuery('', true);
        }
      }
    );
  }

  initSearch() {
    this.searchController = new CatalogSearchController({
      debounceMs: 150,
      onSearch: () => {
        if (this.currentView !== 'catalog') {
          this.showCatalogView();
        } else {
          this.refreshCurrentView();
        }
      },
      onOpenMobile: () => {
        if (this.currentView !== 'catalog') {
          this.showCatalogView();
        }
      }
    });
  }

  /**
   * LEVEL 2: SUB-COURSE SELECTION HUB (/course/:courseId)
   */
  showSubCourseHub(course) {
    this._navToken++;
    this.currentView = 'subcourse';
    if (this.trainer && typeof this.trainer.teardownActiveSession === 'function') {
      this.trainer.teardownActiveSession();
    }
    $('body').removeClass('study-active');
    $('#mobile-trainer-toolbar').addClass('hidden');

    this.selectedCourse = course || (COURSES.length > 0 ? COURSES[0] : null);

    if (!this.selectedCourse) {
      this.showCatalogView();
      return;
    }

    // Prefetch the selected course's line chunks immediately so Level 3 opens in 0ms
    prefetchCourse(this.selectedCourse);

    // Hide Level 1 Catalog & Level 3 Study View
    $('#dashboard-view').addClass('hidden').removeClass('active');
    $('#study-view').addClass('hidden').removeClass('active');

    // Show Level 2 Sub-Course Hub
    $('#subcourse-view').removeClass('hidden').addClass('active');


    this.updateHeaderMetrics();
    renderSubCourseHub(
      this.selectedCourse,
      userProgress,
      (targetSubCourse) => {
        this.startSubCourse(targetSubCourse);
      },
      () => {
        this.showCatalogView();
      }
    );
  }

  /**
   * LEVEL 3: INTERACTIVE STUDY BOARD VIEW (/study/:subCourseId)
   */
  async showStudyView(subCourse = null) {
    const navToken = ++this._navToken;
    this.currentView = 'study';
    $('body').addClass('study-active');
    $('#mobile-trainer-toolbar').removeClass('hidden');

    // Completely hide Level 1 and Level 2 views
    $('#dashboard-view').addClass('hidden').removeClass('active');
    $('#subcourse-view').addClass('hidden').removeClass('active');

    // Show Study Board
    $('#study-view').removeClass('hidden').addClass('active');

    let targetSub = subCourse;
    if (!targetSub && !this.trainer.currentSubCourse) {
      if (COURSES.length > 0 && COURSES[0].subCourses && COURSES[0].subCourses.length > 0) {
        this.selectedCourse = COURSES[0];
        targetSub = COURSES[0].subCourses[0];
      }
    }

    if (targetSub) {
      this.selectedSubCourse = targetSub;
      if (!targetSub.lines || targetSub.lines.length === 0) {
        $('#commentary-text').text('Loading repertoire lines...');
        try {
          await ensureSubCourseLoaded(targetSub);
        } catch (err) {
          console.error('[App] Failed to load sub-course lines:', err);
          if (navToken === this._navToken) {
            $('#commentary-text').text('Unable to load repertoire lines. Please try again.');
          }
          return;
        }
        // Guard against user navigating away while the chunk was loading
        if (navToken !== this._navToken || this.currentView !== 'study') {
          return;
        }
      }
      this.trainer.loadSubCourse(targetSub, null, this.selectedCourse);
    } else if (this.trainer.board) {
      setTimeout(() => this.trainer.board.resize(), 50);
    }

    this.updateHeaderMetrics();
  }

  startSubCourse(subCourse) {
    this.showStudyView(subCourse);
  }

  startCourseDrill(course) {
    this.showSubCourseHub(course);
  }

  async startBlindStreakMode(subCourse, mode) {
    await this.showStudyView(subCourse);
    if (this.currentView === 'study' && this.selectedSubCourse === subCourse) {
      this.trainer.startBlindStreak(subCourse, mode);
      this.updateHeaderMetrics();
    }
  }
}

$(document).ready(() => {
  const app = new App();
  app.init();
  window.appInstance = app;
});
