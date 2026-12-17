/* ============================================================
   DASHBOARD VIEW (COURSE CATALOG & SIDE-BASED FILTERING)
   ============================================================ */

import { COURSES, prefetchCourse } from '../data/courses.js';
import { generateMiniBoardHTML } from '../engine/board-renderer.js';
import { userProgress } from '../storage/user-progress.js';

const courseSearchCache = new WeakMap();

function getCourseSearchHaystack(course) {
  if (!course) return '';
  if (typeof course.searchIndex === 'string' && course.searchIndex.length > 0) {
    return course.searchIndex;
  }
  const cached = courseSearchCache.get(course);
  if (cached !== undefined) return cached;

  const parts = [];
  if (course.title) parts.push(course.title);
  if (course.subtitle) parts.push(course.subtitle);
  if (course.category) parts.push(course.category);
  if (course.description) parts.push(course.description);

  const collectLine = (line) => {
    if (!line) return;
    if (line.name) parts.push(line.name);
    if (line.shortName) parts.push(line.shortName);
    if (line.category) parts.push(line.category);
    if (line.description) parts.push(line.description);
    if (line.fullAnnotation) parts.push(line.fullAnnotation);
    if (line.tag) parts.push(line.tag);
    if (line.punishmentTag) parts.push(line.punishmentTag);
    if (Array.isArray(line.tags)) parts.push(line.tags.join(' '));
    if (line.annotations && typeof line.annotations === 'object') {
      for (const val of Object.values(line.annotations)) {
        if (val) parts.push(val);
      }
    }
  };

  if (Array.isArray(course.subCourses)) {
    for (let i = 0; i < course.subCourses.length; i++) {
      const sub = course.subCourses[i];
      if (!sub) continue;
      if (sub.title) parts.push(sub.title);
      if (sub.description) parts.push(sub.description);
      if (Array.isArray(sub.lines)) {
        for (let j = 0; j < sub.lines.length; j++) collectLine(sub.lines[j]);
      }
    }
  }
  if (Array.isArray(course.lines)) {
    for (let j = 0; j < course.lines.length; j++) collectLine(course.lines[j]);
  }

  const haystack = parts.join(' ').toLowerCase();
  courseSearchCache.set(course, haystack);
  return haystack;
}

/**
 * Pure helper function to test if a course matches a search query.
 * Uses precomputed searchIndex for O(1) instant filtering across 55+ courses,
 * with automatic fallback indexing for custom or dynamically constructed course objects.
 * @param {Object} course
 * @param {string} query
 * @returns {boolean}
 */
export function matchesCourseQuery(course, query) {
  if (!course) return false;
  if (!query || !query.trim()) return true;
  const q = query.toLowerCase().trim();
  return getCourseSearchHaystack(course).includes(q);
}

/**
 * Renders the main Course Catalog grid filtered by repertoire side ('white' | 'black') and optional search query.
 * @param {Function} onSelectCourse - Callback invoked when a course card is selected
 * @param {'white' | 'black'} activeColorFilter - Selected side filter
 * @param {Function} onSwitchFilter - Optional callback to switch filter programmatically
 * @param {string} [searchQuery=''] - Real-time search query
 * @param {Function} [onClearSearch=null] - Callback to clear search query
 */
export function renderDashboard(onSelectCourse, activeColorFilter = 'white', onSwitchFilter = null, searchQuery = '', onClearSearch = null) {
  const $grid = $('#course-grid');
  if (!$grid.length) return;
  $grid.empty();

  // Update section title text according to active repertoire filter
  const $sectionTitle = $('#catalog-section-title');
  if ($sectionTitle.length) {
    $sectionTitle.text(
      activeColorFilter === 'black'
        ? 'Black Defenses & Counter-Attacks'
        : 'Master White Opening Repertoires'
    );
  }

  // Filter courses safely by side ('white' vs 'black')
  const courseList = Array.isArray(COURSES) ? COURSES : [];
  let filteredCourses = courseList.filter(course => {
    if (!course) return false;
    const side = course.side || 'white';
    return side === activeColorFilter;
  });

  // Filter by search query if active
  const isSearchActive = Boolean(searchQuery && searchQuery.trim().length > 0);
  if (isSearchActive) {
    filteredCourses = filteredCourses.filter(course => matchesCourseQuery(course, searchQuery));
  }

  // Empty state handling when no courses match the filter or search
  if (filteredCourses.length === 0) {
    if (isSearchActive) {
      const sanitizedQuery = $('<div>').text(searchQuery).html();
      const emptySearchHTML = `
        <div class="empty-state-card empty-search-card" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">
            <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="color: var(--text-muted);">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </div>
          <h4>No openings found for "${sanitizedQuery}"</h4>
          <p>Try searching for a different opening name, variation, or tactical tag like "Gambit", "Fork", or "Greek Gift".</p>
          <button id="btn-clear-search-empty" class="card-action-btn" style="width: auto; padding: 0.6rem 1.4rem; margin-top: 0.5rem; display: inline-flex; align-items: center; gap: 0.5rem;">
            <span>Clear Search</span>
          </button>
        </div>
      `;
      $grid.append(emptySearchHTML);

      $('#btn-clear-search-empty').off('click').on('click', function (e) {
        e.stopPropagation();
        if (typeof onClearSearch === 'function') {
          onClearSearch();
        }
      });
      return;
    }

    const emptyStateHTML = `
      <div class="empty-state-card empty-repertoire-card" style="grid-column: 1 / -1;">
        <div class="empty-state-icon">${activeColorFilter === 'black' ? '♚' : '♔'}</div>
        <h4>${activeColorFilter === 'black' ? 'Black Defenses Coming Soon!' : 'White Openings Coming Soon!'}</h4>
        <p>
          ${
            activeColorFilter === 'black'
              ? 'Black Defenses coming soon! Master White Openings in the meantime.'
              : 'White opening master lines are currently being prepared. Explore our Black defenses in the meantime!'
          }
        </p>
        <button id="btn-switch-repertoire" class="card-action-btn" style="width: auto; padding: 0.6rem 1.4rem; margin-top: 0.5rem; display: inline-flex; align-items: center; gap: 0.5rem;">
          <span>${activeColorFilter === 'black' ? 'Explore White Openings &rarr;' : 'Explore Black Defenses &rarr;'}</span>
        </button>
      </div>
    `;
    $grid.append(emptyStateHTML);

    $('#btn-switch-repertoire').off('click').on('click', function (e) {
      e.stopPropagation();
      if (typeof onSwitchFilter === 'function') {
        onSwitchFilter(activeColorFilter === 'black' ? 'white' : 'black');
      }
    });

    return;
  }

  // Pre-build O(1) index map and batch all course cards into a single DOM write
  const courseIndexMap = new Map();
  for (let i = 0; i < courseList.length; i++) {
    if (courseList[i] && courseList[i].id) {
      courseIndexMap.set(courseList[i].id, i);
    }
  }

  const cardsHtmlParts = [];

  // Render course cards for filtered repertoires with resilient error handling
  filteredCourses.forEach((course) => {
    try {
      const originalCourseIndex = courseIndexMap.has(course.id)
        ? courseIndexMap.get(course.id)
        : courseList.indexOf(course);
      let completedCount = 0;
      let totalLines = 0;

      // Safe calculation of completed lines and total lines (supports lazy-loaded lineIds)
      if (course.subCourses && Array.isArray(course.subCourses)) {
        course.subCourses.forEach(sub => {
          if (!sub) return;
          const items = (Array.isArray(sub.lines) && sub.lines.length > 0)
            ? sub.lines
            : (Array.isArray(sub.lineIds) ? sub.lineIds : []);
          totalLines += items.length;
          for (let i = 0; i < items.length; i++) {
            const line = items[i];
            if (!line) continue;
            try {
              if (userProgress && typeof userProgress.isLineCompleted === 'function') {
                if (userProgress.isLineCompleted(line)) completedCount++;
              } else if (userProgress && typeof userProgress.getLineStat === 'function') {
                const lineId = typeof line === 'string' ? line : line.id;
                const stat = userProgress.getLineStat(lineId);
                if (stat && stat.completed) completedCount++;
              }
            } catch (err) {
              console.warn('[DashboardView] Progress calculation warning for line:', line, err);
            }
          }
        });
      } else if (course.lines && Array.isArray(course.lines)) {
        totalLines = course.lines.length;
        course.lines.forEach(line => {
          if (!line) return;
          try {
            if (userProgress && typeof userProgress.isLineCompleted === 'function') {
              if (userProgress.isLineCompleted(line)) completedCount++;
            } else if (userProgress && typeof userProgress.getLineStat === 'function') {
              const stat = userProgress.getLineStat(line.id);
              if (stat && stat.completed) completedCount++;
            }
          } catch (err) {
            console.warn('[DashboardView] Progress calculation warning for line:', line.id, err);
          }
        });
      }

      const subCount = (course.subCourses && Array.isArray(course.subCourses)) ? course.subCourses.length : 0;
      const percent = totalLines > 0 ? Math.round((completedCount / totalLines) * 100) : 0;

      let miniBoardHTML = '';
      try {
        miniBoardHTML = generateMiniBoardHTML(course.previewFEN);
      } catch (boardErr) {
        console.warn('[DashboardView] Board preview render error for course:', course.id, boardErr);
        miniBoardHTML = '<div class="mini-board-grid"></div>';
      }

      cardsHtmlParts.push(`
        <div class="course-card" data-course-index="${originalCourseIndex}" data-course-id="${course.id || ''}">
          <div class="card-top-preview card-preview-board">
            <span class="course-badge">${course.category || 'Repertoire'}</span>
            ${miniBoardHTML}
          </div>
          <div class="course-card-info">
            <h4>${course.title || 'Untitled Course'}</h4>
            <p class="card-subtitle" style="font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.35rem;">
              ${course.subtitle || ''}
            </p>
            <p>${course.description || ''}</p>
          </div>
          <div class="course-progress-block">
            <div class="course-progress-header">
              <span>Progress (${completedCount}/${totalLines} Lines • ${subCount} Modules)</span>
              <span>${percent}%</span>
            </div>
            <div class="course-progress-track">
              <div class="course-progress-fill" style="width: ${percent}%"></div>
            </div>
          </div>
          <button class="card-action-btn view-course-btn" data-course-index="${originalCourseIndex}">
            <span>Explore Sub-Courses &rarr;</span>
          </button>
        </div>
      `);
    } catch (courseRenderErr) {
      console.error('[DashboardView] Failed to render course card:', course, courseRenderErr);
      cardsHtmlParts.push(`
        <div class="course-card" data-course-id="${(course && course.id) || 'course'}">
          <div class="course-card-info">
            <h4>${(course && course.title) || 'Opening Repertoire'}</h4>
            <p>${(course && course.description) || 'Master your opening lines with structured practice.'}</p>
          </div>
        </div>
      `);
    }
  });

  // Single batched DOM insertion to eliminate per-card layout thrashing
  $grid.html(cardsHtmlParts.join(''));

  // Event delegation on grid container: single listener instead of N*2 listeners + instant hover prefetch
  $grid.off('click.courseSelect mouseenter.coursePrefetch touchstart.coursePrefetch');

  $grid.on('mouseenter.coursePrefetch', '.course-card', function () {
    const idx = $(this).data('course-index');
    if (idx !== undefined && courseList[idx]) {
      prefetchCourse(courseList[idx]);
    }
  });

  // Use passive touchstart so mobile scrolling is never delayed by non-passive jQuery touch listeners
  const gridEl = $grid[0];
  if (gridEl) {
    if (gridEl._passivePrefetchHandler) {
      gridEl.removeEventListener('touchstart', gridEl._passivePrefetchHandler);
    }
    gridEl._passivePrefetchHandler = (evt) => {
      const card = evt.target && evt.target.closest ? evt.target.closest('.course-card') : null;
      if (!card) return;
      const idx = Number(card.getAttribute('data-course-index'));
      if (!Number.isNaN(idx) && courseList[idx]) {
        prefetchCourse(courseList[idx]);
      }
    };
    gridEl.addEventListener('touchstart', gridEl._passivePrefetchHandler, { passive: true });
  }

  $grid.on('click.courseSelect', '.course-card, .view-course-btn', function (e) {
    e.stopPropagation();
    const idx = $(this).data('course-index');
    if (idx !== undefined && onSelectCourse && courseList[idx]) {
      onSelectCourse(courseList[idx]);
    }
  });
}
