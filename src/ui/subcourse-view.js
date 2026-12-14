/* ============================================================
   SUB-COURSE SELECTION HUB VIEW (LEVEL 2 ROUTER VIEW)
   ============================================================ */

import { generateMiniBoardHTML } from '../engine/board-renderer.js';

export function renderSubCourseHub(course, userProgress, onSelectSubCourse, onBackToCatalog) {
  if (!course) return;

  const $grid = $('#subcourse-grid');
  if (!$grid.length) return;
  $grid.empty();

  try {
    // Populate hero section
    $('#subcourse-hero-title').text(course.title || 'Course Modules');
    $('#subcourse-hero-desc').text(course.description || '');

    const subCourses = Array.isArray(course.subCourses) ? course.subCourses : [];
    let totalCourseLines = 0;
    let totalCourseMastered = 0;

    // Single pass to compute per-subcourse and overall mastery stats (supports lazy-loaded lineIds)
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

    $('#subcourse-total-mastered').text(totalCourseMastered);
    $('#subcourse-modules-count').text(subCourses.length);
    $('#subcourse-overall-progress').text(percentOverall + '%');
    $('#subcourse-avg-accuracy').text(percentOverall + '%');
    $('#subcourse-grid-badge').text(`${subCourses.length} Sub-Course Modules`);

    // Render Sub-Course Cards in a single batched DOM update
    const cardsHtmlParts = [];
    subCourses.forEach((subCourse, idx) => {
      try {
        const { total: subTotalLines, completed: subCompletedCount } = subStats[idx];
        const subPercent = subTotalLines > 0 ? Math.round((subCompletedCount / subTotalLines) * 100) : 0;

        let miniBoardHTML = '';
        try {
          miniBoardHTML = generateMiniBoardHTML(subCourse.previewFEN);
        } catch (e) {
          miniBoardHTML = '<div class="mini-board-grid"></div>';
        }

        cardsHtmlParts.push(`
          <div class="course-card subcourse-card" data-subcourse-id="${subCourse.id || ''}">
            <div class="card-top-preview card-preview-board">
              <span class="course-badge">${subCourse.category || 'Repertoire'}</span>
              ${miniBoardHTML}
            </div>
            <div class="course-card-info">
              <h4>${subCourse.title || 'Sub-Course Module'}</h4>
              <p class="card-subtitle" style="font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.35rem;">
                ${subCourse.subtitle || ''}
              </p>
              <p>${subCourse.description || ''}</p>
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
            <button class="card-action-btn view-subcourse-btn" data-subcourse-id="${subCourse.id || ''}">
              <span>Train Sub-Course Module &rarr;</span>
            </button>
          </div>
        `);
      } catch (subErr) {
        console.error('[SubCourseView] Error rendering subcourse card:', subErr);
      }
    });

    $grid.html(cardsHtmlParts.join(''));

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
