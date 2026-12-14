/* ============================================================
   SUB-COURSE & CHAPTER SELECTION HUB VIEW (LEVEL 2 ROUTER VIEW)
   ============================================================ */

import { generateMiniBoardHTML } from '../engine/board-renderer.js';

let activeFilterCourseId = null;
let activeChapterCategory = 'all';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderSubCourseHub(course, userProgress, onSelectSubCourse, onBackToCatalog) {
  if (!course) return;

  const $grid = $('#subcourse-grid');
  if (!$grid.length) return;
  $grid.empty();

  // Reset category filter whenever navigating to a different opening
  if (activeFilterCourseId !== course.id) {
    activeFilterCourseId = course.id;
    activeChapterCategory = 'all';
  }

  try {
    // Populate hero section
    $('#subcourse-hero-title').text(course.title || 'Course Chapters');
    $('#subcourse-hero-desc').text(course.description || '');

    const subCourses = Array.isArray(course.subCourses) ? course.subCourses : [];
    let totalCourseLines = 0;
    let totalCourseMastered = 0;

    // Single pass to compute per-chapter and overall mastery stats (supports lazy-loaded lineIds)
    const subStats = subCourses.map((sub) => {
      if (!sub) return { total: 0, completed: 0 };
      const items = (Array.isArray(sub.lines) && sub.lines.length > 0)
        ? sub.lines
        : (Array.isArray(sub.lineIds) ? sub.lineIds : []);
      let subCompletedCount = 0;
      for (let i = 0; i < items.length; i++) {
        const line = items[i];
        if (!line) continue;
        try {
          const lineId = typeof line === 'string' ? line : line.id;
          if (userProgress && typeof userProgress.isLineCompleted === 'function'
            ? userProgress.isLineCompleted(line)
            : (userProgress && userProgress.getLineStat(lineId).completed)) {
            subCompletedCount++;
          }
        } catch (e) {
          // ignore
        }
      }
      totalCourseLines += items.length;
      totalCourseMastered += subCompletedCount;
      return { total: items.length, completed: subCompletedCount };
    });

    const percentOverall = totalCourseLines > 0 ? Math.round((totalCourseMastered / totalCourseLines) * 100) : 0;
    const chapterUnit = subCourses.length === 1 ? 'Chapter' : 'Chapters';

    $('#subcourse-total-mastered').text(totalCourseMastered);
    $('#subcourse-modules-count').text(subCourses.length);
    $('#subcourse-overall-progress').text(percentOverall + '%');
    $('#subcourse-avg-accuracy').text(percentOverall + '%');
    $('#subcourse-grid-badge').text(`${subCourses.length} ${chapterUnit}`);

    // Build optional Neumorphic category filter pill bar for larger openings (5+ chapters, 2+ categories)
    const categoryCounts = new Map();
    subCourses.forEach((sub) => {
      const cat = (sub && sub.category) ? sub.category : 'Repertoire';
      categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
    });

    const $filterBar = $('#subcourse-filter-bar');
    const showFilters = subCourses.length >= 5 && categoryCounts.size >= 2;
    if (activeChapterCategory !== 'all' && !categoryCounts.has(activeChapterCategory)) {
      activeChapterCategory = 'all';
    }

    const renderFilteredCards = () => {
      const cardsHtmlParts = [];
      subCourses.forEach((subCourse, idx) => {
        if (!subCourse) return;
        const cat = subCourse.category || 'Repertoire';
        if (showFilters && activeChapterCategory !== 'all' && cat !== activeChapterCategory) {
          return;
        }
        try {
          const { total: subTotalLines, completed: subCompletedCount } = subStats[idx];
          const subPercent = subTotalLines > 0 ? Math.round((subCompletedCount / subTotalLines) * 100) : 0;
          const chapterNum = subCourse.chapterNumber || (idx + 1);

          let miniBoardHTML = '';
          try {
            miniBoardHTML = generateMiniBoardHTML(subCourse.previewFEN);
          } catch (e) {
            miniBoardHTML = '<div class="mini-board-grid"></div>';
          }

          cardsHtmlParts.push(`
            <div class="course-card subcourse-card" data-subcourse-id="${escapeHtml(subCourse.id)}">
              <div class="card-top-preview card-preview-board">
                <span class="chapter-number-badge">Ch. ${chapterNum}</span>
                <span class="course-badge">${escapeHtml(cat)}</span>
                ${miniBoardHTML}
              </div>
              <div class="course-card-info">
                <h4>${escapeHtml(subCourse.title || `Chapter ${chapterNum}`)}</h4>
                <p class="card-subtitle" style="font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.35rem;">
                  ${escapeHtml(subCourse.subtitle || '')}
                </p>
                <p>${escapeHtml(subCourse.description || '')}</p>
              </div>
              <div class="course-progress-block">
                <div class="course-progress-header">
                  <span>Progress (${subCompletedCount}/${subTotalLines} Lines Mastered)</span>
                  <span>${subPercent}%</span>
                </div>
                <div class="course-progress-track">
                  <div class="course-progress-fill" style="width: ${subPercent}%"></div>
                </div>
              </div>
              <button class="card-action-btn view-subcourse-btn" data-subcourse-id="${escapeHtml(subCourse.id)}">
                <span>Train Chapter &rarr;</span>
              </button>
            </div>
          `);
        } catch (subErr) {
          console.error('[SubCourseView] Error rendering subcourse card:', subErr);
        }
      });

      $grid.html(cardsHtmlParts.join(''));
    };

    if ($filterBar.length) {
      if (showFilters) {
        const pills = [
          `<button type="button" class="chapter-filter-pill ${activeChapterCategory === 'all' ? 'active' : ''}" data-chapter-cat="all" role="tab" aria-selected="${activeChapterCategory === 'all'}">All <span class="chapter-pill-count">${subCourses.length}</span></button>`
        ];
        categoryCounts.forEach((count, cat) => {
          const isActive = activeChapterCategory === cat;
          pills.push(
            `<button type="button" class="chapter-filter-pill ${isActive ? 'active' : ''}" data-chapter-cat="${escapeHtml(cat)}" role="tab" aria-selected="${isActive}">${escapeHtml(cat)} <span class="chapter-pill-count">${count}</span></button>`
          );
        });
        $filterBar.html(pills.join('')).removeClass('hidden');

        $filterBar.off('click.chapterFilter').on('click.chapterFilter', '.chapter-filter-pill', function () {
          const selected = $(this).attr('data-chapter-cat') || 'all';
          if (selected === activeChapterCategory) return;
          activeChapterCategory = selected;
          $filterBar.find('.chapter-filter-pill').removeClass('active').attr('aria-selected', 'false');
          $(this).addClass('active').attr('aria-selected', 'true');
          renderFilteredCards();
        });
      } else {
        $filterBar.empty().addClass('hidden');
      }
    }

    renderFilteredCards();

    // Bind Back Button
    $('#btn-back-to-catalog').off('click').on('click', () => {
      if (onBackToCatalog) onBackToCatalog();
    });

    // Bind Card Click Events via delegation
    $grid.off('click.subSelect').on('click.subSelect', '.view-subcourse-btn, .subcourse-card', function (e) {
      e.stopPropagation();
      const subId = $(this).data('subcourse-id');
      const matchedSub = subCourses.find(s => s && s.id === subId);
      if (matchedSub && onSelectSubCourse) {
        onSelectSubCourse(matchedSub);
      }
    });
  } catch (err) {
    console.error('[SubCourseView] Hub render failed:', err);
  }
}
