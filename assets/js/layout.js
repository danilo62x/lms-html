/* ===== LMS layout (three shells) + shared component library =====
   Renders a PUBLIC shell (navbar + footer) for the marketing/catalog site, an APP
   shell (sidebar + topbar, guarded) for the student area, or a BLANK shell for auth
   and 404. Chooses by <body data-shell="public|app|blank">. Exposes UI.* render
   helpers (courseCard, ratingStars, priceTag, levelPill, progressBar, kpiCard,
   curriculumAccordion, videoPlayer, lessonSidebar, quizQuestion, tabs, modal, badge,
   pagination, emptyState, toast, ...) and wires global theme/lang/menu handlers.
   Mirrors the React layouts. */
(function (global) {
  const SHELL = (document.body.getAttribute('data-shell') || 'public').toLowerCase();

  function t(key, opts) {
    return global.I18n ? global.I18n.t(key, opts) : key;
  }
  function tArr(key) {
    return global.I18n ? global.I18n.tArr(key) : [];
  }
  function lang() {
    return global.I18n ? global.I18n.getLang() : 'pt-BR';
  }
  function fmtPrice(v) {
    return Data.formatPrice(v, lang());
  }
  function fmtCompact(v) {
    return Data.formatCompact(v, lang());
  }
  function fmtHours(v) {
    return Data.formatHours(v, lang());
  }
  function fmtDuration(v) {
    return Data.formatDuration(v);
  }
  function fmtDate(v) {
    return Data.formatDate(v, lang());
  }
  function fromNow(v) {
    return Data.fromNow(v, lang());
  }

  const LANGS = global.I18n ? global.I18n.LANGUAGES : [{ code: 'pt-BR', flag: '🇧🇷', label: 'Português' }];

  // Load shared scripts once (pwa).
  (function loadScriptsOnce() {
    ['assets/js/pwa.js'].forEach((src) => {
      if (!document.querySelector(`script[src="${src}"]`)) {
        const sc = document.createElement('script');
        sc.src = src;
        document.head.appendChild(sc);
      }
    });
  })();

  // ============================================================
  // Generic helpers
  // ============================================================
  function langMenu() {
    return LANGS.map(
      (l) =>
        `<button type="button" class="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 ${
          l.code === lang() ? 'font-medium text-brand-600' : 'text-body'
        }" data-action="set-lang" data-lang="${l.code}"><span>${l.flag}</span> ${l.label}${
          l.code === lang() ? icon('check', { size: 14, className: 'ml-auto' }) : ''
        }</button>`
    ).join('');
  }
  function langDropdown(id) {
    return (
      `<div class="relative" id="${id}"><button type="button" data-action="toggle-lang" data-menu="#${id}-menu" aria-label="${t(
        'common.theme'
      )}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-base hover:bg-gray-50 dark:hover:bg-gray-800">${
        LANGS.find((l) => l.code === lang()).flag
      }</button><div id="${id}-menu" class="surface-card absolute right-0 mt-3 w-44 rounded-xl border py-1 shadow-theme-lg hidden z-50">${langMenu()}</div></div>`
    );
  }

  function avatar(src, name, size) {
    const dims = { sm: 'h-9 w-9 text-xs', md: 'h-11 w-11 text-sm', xl: 'h-16 w-16 text-lg' };
    const cls = dims[size] || dims.md;
    if (src) return `<img src="${src}" alt="${name || ''}" class="${cls} shrink-0 rounded-full object-cover"/>`;
    const initials = (name || '?')
      .split(' ')
      .slice(0, 2)
      .map((w) => (w[0] || '').toUpperCase())
      .join('');
    return `<span class="flex shrink-0 items-center justify-center rounded-full bg-brand-500 font-semibold text-white ${cls}">${initials}</span>`;
  }

  const BADGE_COLORS = {
    success: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
    warning: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500',
    error: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400',
    gray: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  };
  function badge(label, color) {
    color = color || 'gray';
    return `<span class="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
      BADGE_COLORS[color] || BADGE_COLORS.gray
    }">${label}</span>`;
  }

  // levelPill(level) — beginner/intermediate/advanced
  const LEVEL_STYLES = {
    beginner: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
    intermediate: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500',
    advanced: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
  };
  function levelPill(level) {
    return `<span class="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
      LEVEL_STYLES[level] || LEVEL_STYLES.beginner
    }">${t('level.' + level)}</span>`;
  }

  // ratingStars(rating, {size, showValue, count, className})
  function star(size, filled) {
    return (
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${
        filled ? 0 : 1.5
      }"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
    );
  }
  function ratingStars(rating, opts) {
    opts = opts || {};
    const size = opts.size || 16;
    const pct = Math.max(0, Math.min(100, (rating / 5) * 100));
    const empty = [0, 1, 2, 3, 4].map(() => star(size, false)).join('');
    const full = [0, 1, 2, 3, 4].map(() => star(size, true)).join('');
    return (
      `<span class="inline-flex items-center gap-1.5 ${opts.className || ''}">` +
      `<span class="relative inline-block" style="width:${size * 5}px;height:${size}px" aria-hidden="true">` +
      `<span class="absolute inset-0 flex text-gray-300 dark:text-gray-600">${empty}</span>` +
      `<span class="absolute inset-0 flex overflow-hidden text-warning-400" style="width:${pct}%">${full}</span>` +
      `</span>` +
      (opts.showValue ? `<span class="text-sm font-medium text-heading">${rating.toFixed(1)}</span>` : '') +
      (opts.count != null ? `<span class="text-sm text-muted">(${opts.count})</span>` : '') +
      `</span>`
    );
  }

  // priceTag(price, priceOld, {size, showBadge})
  const PRICE_SIZE = { sm: 'text-base', md: 'text-lg', lg: 'text-3xl' };
  function priceTag(price, priceOld, opts) {
    opts = opts || {};
    const sz = PRICE_SIZE[opts.size] || PRICE_SIZE.md;
    if (price === 0) return `<span class="font-bold text-success-600 dark:text-success-500 ${sz}">${t('common.free')}</span>`;
    const pct = Data.discountPercent(price, priceOld);
    return (
      `<div class="flex flex-wrap items-baseline gap-2">` +
      `<span class="font-bold text-heading ${sz}">${fmtPrice(price)}</span>` +
      (priceOld && priceOld > price ? `<span class="text-sm text-muted line-through">${fmtPrice(priceOld)}</span>` : '') +
      (opts.showBadge && pct > 0
        ? `<span class="rounded-full bg-error-50 px-2 py-0.5 text-xs font-semibold text-error-600 dark:bg-error-500/15 dark:text-error-500">-${pct}%</span>`
        : '') +
      `</div>`
    );
  }

  // progressBar(value, {size, showLabel, label})
  function progressBar(value, opts) {
    opts = opts || {};
    const h = opts.size === 'sm' ? 'h-1.5' : 'h-2.5';
    return (
      `<div>` +
      (opts.showLabel
        ? `<div class="mb-1.5 flex items-center justify-between text-xs text-muted"><span>${opts.label || ''}</span><span class="font-medium text-heading">${value}%</span></div>`
        : '') +
      `<div class="${h} w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800"><div class="h-full rounded-full bg-brand-500 transition-[width]" style="width:${value}%"></div></div>` +
      `</div>`
    );
  }

  const KPI_ACCENT = {
    brand: 'bg-brand-50 text-brand-500 dark:bg-brand-500/15',
    success: 'bg-success-50 text-success-600 dark:bg-success-500/15',
    warning: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
    info: 'bg-blue-light-50 text-blue-light-500 dark:bg-blue-light-500/15',
  };
  function kpiCard(o) {
    return (
      `<div class="surface-card rounded-2xl border p-5">` +
      `<span class="flex h-11 w-11 items-center justify-center rounded-xl ${KPI_ACCENT[o.accent] || KPI_ACCENT.brand}">${icon(o.icon, { size: 22 })}</span>` +
      `<p class="mt-4 text-sm text-muted">${o.title}</p>` +
      `<p class="mt-1 text-2xl font-bold text-heading">${o.value}</p>` +
      `</div>`
    );
  }

  function emptyState(o) {
    o = o || {};
    return (
      `<div class="flex flex-col items-center justify-center py-16 text-center">` +
      `<span class="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon(o.icon || 'folder', { size: 28 })}</span>` +
      `<h3 class="mt-5 text-lg font-semibold text-heading">${o.title || ''}</h3>` +
      (o.description ? `<p class="mt-2 max-w-sm text-sm text-muted">${o.description}</p>` : '') +
      (o.action ? `<div class="mt-6">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function breadcrumb(items) {
    const lis = items
      .map((item, i) => {
        const last = i === items.length - 1;
        const content =
          item.href && !last
            ? `<a href="${item.href}" class="text-muted transition hover:text-brand-600 dark:hover:text-brand-400">${item.label}</a>`
            : `<span ${last ? 'aria-current="page"' : ''} class="${last ? 'font-medium' : 'text-muted'}">${item.label}</span>`;
        const sep = !last ? icon('chevron-right', { size: 14, className: 'opacity-60' }) : '';
        return `<li class="flex items-center gap-1.5">${content}${sep}</li>`;
      })
      .join('');
    return `<nav aria-label="Breadcrumb"><ol class="flex flex-wrap items-center gap-1.5 text-sm">${lis}</ol></nav>`;
  }

  function pageHeader(o) {
    return (
      `<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">` +
      `<div>` +
      (o.crumbs && o.crumbs.length ? `<div class="mb-2">${breadcrumb(o.crumbs)}</div>` : '') +
      `<h1 class="text-2xl font-bold text-heading">${o.title}</h1>` +
      (o.subtitle ? `<p class="mt-1 text-sm text-muted">${o.subtitle}</p>` : '') +
      `</div>` +
      (o.action ? `<div class="shrink-0">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function switchToggle(checked, attrs) {
    return (
      `<button type="button" role="switch" aria-checked="${!!checked}" ${attrs || ''} class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
        checked ? 'bg-brand-500' : 'bg-gray-300 dark:bg-gray-700'
      }"><span class="inline-block h-4 w-4 transform rounded-full bg-white shadow-theme-xs transition ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }"></span></button>`
    );
  }

  // courseCard(course, {layout}) — 'grid' (default) | 'list'
  function courseCard(course, opts) {
    opts = opts || {};
    const layout = opts.layout || 'grid';
    const instructor = Data.getInstructor(course.instructorId);
    const cover = Data.courseCover(course.slug);
    const lessons = Data.totalLessons(course);
    const href = `curso.html?slug=${course.slug}`;
    const meta =
      `<div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">` +
      `<span class="inline-flex items-center gap-1">${icon('clock', { size: 13 })} ${fmtHours(course.hours)}</span>` +
      `<span class="inline-flex items-center gap-1">${icon('list', { size: 13 })} ${t('course.lessonsCount', { count: lessons })}</span>` +
      `</div>`;

    if (layout === 'list') {
      return (
        `<a href="${href}" class="surface-card group flex flex-col gap-4 rounded-2xl border p-4 transition hover:shadow-theme-md sm:flex-row">` +
        `<div class="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800 sm:w-56"><img src="${cover}" alt="${course.title}" loading="lazy" class="h-full w-full object-cover"/></div>` +
        `<div class="flex flex-1 flex-col">` +
        `<div class="flex items-center gap-2">${levelPill(course.level)}${
          course.bestseller
            ? `<span class="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">${t('common.bestseller')}</span>`
            : ''
        }</div>` +
        `<h3 class="mt-2 font-semibold text-heading group-hover:text-brand-600">${course.title}</h3>` +
        `<p class="mt-1 line-clamp-2 text-sm text-muted">${course.subtitle}</p>` +
        (instructor ? `<p class="mt-2 text-xs text-muted">${t('common.by')} ${instructor.name}</p>` : '') +
        `<div class="mt-2">${meta}</div>` +
        `<div class="mt-auto flex items-center justify-between pt-3">${ratingStars(course.rating, { count: course.reviewsCount, size: 14, showValue: true })}${priceTag(course.price, course.priceOld, { size: 'sm' })}</div>` +
        `</div></a>`
      );
    }

    return (
      `<a href="${href}" class="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md">` +
      `<div class="relative aspect-video overflow-hidden bg-gray-100 dark:bg-gray-800">` +
      `<img src="${cover}" alt="${course.title}" loading="lazy" class="h-full w-full object-cover transition duration-500 group-hover:scale-105"/>` +
      `<div class="absolute left-3 top-3 flex flex-col gap-1.5">` +
      (course.isNew ? `<span class="rounded-full bg-success-500 px-2.5 py-1 text-xs font-semibold text-white">${t('common.new')}</span>` : '') +
      (course.bestseller && !course.isNew ? `<span class="rounded-full bg-brand-500 px-2.5 py-1 text-xs font-semibold text-white">${t('common.bestseller')}</span>` : '') +
      `</div>` +
      (course.price === 0
        ? `<span class="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-success-600 shadow-theme-sm backdrop-blur dark:bg-gray-dark/90">${t('common.free')}</span>`
        : '') +
      `</div>` +
      `<div class="flex flex-1 flex-col p-4">` +
      `<div class="flex items-center justify-between gap-2">${levelPill(course.level)}${ratingStars(course.rating, { size: 13, showValue: true })}</div>` +
      `<h3 class="mt-2.5 line-clamp-2 font-semibold text-heading group-hover:text-brand-600">${course.title}</h3>` +
      (instructor ? `<p class="mt-1 text-xs text-muted">${t('common.by')} ${instructor.name}</p>` : '') +
      `<div class="mt-2.5">${meta}</div>` +
      `<div class="mt-auto pt-3">${priceTag(course.price, course.priceOld, { size: 'sm' })}</div>` +
      `</div></a>`
    );
  }

  // categoryCard(category)
  const CAT_ACCENT = {
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400',
    success: 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500',
    warning: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-warning-500',
    error: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
  };
  function categoryCard(category) {
    const count = Data.courses.filter((c) => c.category === category.slug).length;
    return (
      `<a href="categoria.html?slug=${category.slug}" class="surface-card group flex items-start gap-4 rounded-2xl border p-5 transition hover:-translate-y-0.5 hover:shadow-theme-md">` +
      `<span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${CAT_ACCENT[category.color] || CAT_ACCENT.brand}">${icon(category.icon, { size: 24 })}</span>` +
      `<div><h3 class="font-semibold text-heading group-hover:text-brand-600">${t('categories.' + category.key + '.name')}</h3>` +
      `<p class="mt-0.5 text-sm text-muted">${t('categories.' + category.key + '.description')}</p>` +
      `<p class="mt-2 text-xs font-medium text-brand-600">${count} ${t('common.courses').toLowerCase()}</p></div></a>`
    );
  }

  // curriculumAccordion(course, {enrolled, completed:Set, activeLessonId, linkMode})
  // linkMode: when true, unlocked lessons link to the player.
  const TYPE_ICON = { video: 'eye', text: 'type', quiz: 'help' };
  function curriculumAccordion(course, opts) {
    opts = opts || {};
    const enrolled = !!opts.enrolled;
    const completed = opts.completed || new Set();
    const blocks = course.modules
      .map((module, mi) => {
        const isOpen = mi === 0;
        const moduleMinutes = module.lessons.reduce((s, l) => s + l.duration, 0);
        const lessons = module.lessons
          .map((lesson) => {
            const unlocked = enrolled || lesson.preview;
            const isDone = completed.has(lesson.id);
            const isActive = opts.activeLessonId === lesson.id;
            const clickable = unlocked && opts.linkMode;
            const inner =
              `<span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                isDone ? 'bg-success-500 text-white' : 'bg-gray-100 text-muted dark:bg-gray-800'
              }">${icon(isDone ? 'check' : TYPE_ICON[lesson.type], { size: 13, strokeWidth: 2.2 })}</span>` +
              `<span class="flex-1 truncate ${isActive ? 'font-medium text-brand-600 dark:text-brand-400' : 'text-body'}">${lesson.title}</span>` +
              (lesson.preview && !enrolled
                ? `<span class="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">${t('course.preview')}</span>`
                : '') +
              `<span class="text-xs text-muted">${fmtDuration(lesson.duration)}</span>` +
              (!unlocked ? icon('lock', { size: 14, className: 'text-gray-400' }) : '');
            const cls = `flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition ${
              isActive ? 'bg-brand-50 dark:bg-brand-500/10' : clickable ? 'hover:bg-gray-50 dark:hover:bg-gray-800/50' : 'cursor-default'
            }`;
            if (clickable) {
              return `<li><a href="app-aula.html?slug=${course.slug}&aula=${lesson.id}" class="${cls}">${inner}</a></li>`;
            }
            return `<li><div class="${cls}">${inner}</div></li>`;
          })
          .join('');
        return (
          `<div class="surface-card overflow-hidden rounded-xl border" data-accordion>` +
          `<button type="button" data-accordion-toggle class="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-gray-50 dark:hover:bg-gray-800/50">` +
          `<div class="flex items-center gap-3">${icon('chevron-down', { size: 18, className: 'text-muted transition ' + (isOpen ? '' : '-rotate-90') })}` +
          `<div><p class="text-sm font-semibold text-heading">${mi + 1}. ${module.title}</p>` +
          `<p class="text-xs text-muted">${module.lessons.length} ${t('common.lessons')} • ${fmtDuration(moduleMinutes)}</p></div></div></button>` +
          `<ul data-accordion-body class="divide-themed border-t border-themed ${isOpen ? '' : 'hidden'}">${lessons}</ul>` +
          `</div>`
        );
      })
      .join('');
    return `<div class="space-y-3">${blocks}</div>`;
  }

  // videoPlayer(courseSlug, title, isVideo)
  function videoPlayer(courseSlug, title, isVideo) {
    if (!isVideo) {
      return (
        `<div class="surface-card rounded-2xl border p-6 md:p-10"><article class="max-w-none">` +
        `<h2 class="text-xl font-bold text-heading">${title}</h2>` +
        `<p class="mt-4 leading-relaxed text-body">${t('player.lessonContentText')}</p>` +
        `<p class="mt-4 leading-relaxed text-body">${t('player.lessonContentText')}</p>` +
        `</article></div>`
      );
    }
    const poster = Data.courseCover(courseSlug, 1280, 720);
    return (
      `<div class="relative aspect-video w-full overflow-hidden rounded-2xl bg-black" data-video-wrap>` +
      `<video data-video class="h-full w-full" poster="${poster}" preload="none" src="${Data.SAMPLE_VIDEO}"></video>` +
      `<button type="button" data-video-play class="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/40 text-white transition hover:bg-gray-900/50">` +
      `<span class="flex h-20 w-20 items-center justify-center rounded-full bg-white/20 backdrop-blur"><span class="flex h-16 w-16 items-center justify-center rounded-full bg-brand-500"><svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" class="ml-1"><polygon points="6 4 20 12 6 20 6 4"/></svg></span></span>` +
      `<span class="mt-4 max-w-sm px-4 text-center text-sm font-medium">${title}</span>` +
      `<span class="mt-1 flex items-center gap-1 text-xs text-white/70">${icon('info', { size: 13 })} ${t('player.videoNote')}</span>` +
      `</button></div>`
    );
  }

  // quizQuestion(question, selectedId) — a single multiple-choice card body
  function quizQuestion(question, selectedId) {
    const opts = question.options
      .map((o) => {
        const active = selectedId === o.id;
        return (
          `<li><button type="button" data-quiz-option="${o.id}" class="flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
            active ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-themed hover:border-brand-300'
          }">` +
          `<span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
            active ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-muted'
          }">${o.id.toUpperCase()}</span>` +
          `<span class="${active ? 'font-medium text-heading' : 'text-body'}">${o.text}</span></button></li>`
        );
      })
      .join('');
    return (
      `<div class="surface-card rounded-2xl border p-6"><p class="text-lg font-semibold text-heading">${question.prompt}</p>` +
      `<ul class="mt-5 space-y-3">${opts}</ul></div>`
    );
  }

  // tabs(items, active) — items: [{label, icon}]. Panels rendered by caller via onTabChange.
  function tabs(items, active) {
    active = active || 0;
    const heads = items
      .map(
        (it, i) =>
          `<button type="button" data-tab="${i}" class="flex items-center gap-2 whitespace-nowrap border-b-2 px-1 pb-3 text-sm font-medium transition ${
            i === active ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-transparent text-muted hover:text-heading'
          }">${it.icon ? icon(it.icon, { size: 16 }) : ''}${it.label}</button>`
      )
      .join('');
    return `<div data-tabs><div class="flex gap-6 overflow-x-auto border-b border-themed no-scrollbar">${heads}</div><div data-tab-panel class="pt-6"></div></div>`;
  }

  // pagination(page, totalPages) — emits data-page buttons; page handler re-renders.
  function pagination(page, totalPages) {
    if (totalPages <= 1) return '';
    const btn = (label, target, disabled, active) =>
      `<button type="button" data-page="${target}" ${disabled ? 'disabled' : ''} class="flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-medium transition disabled:opacity-40 ${
        active ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:text-heading'
      }">${label}</button>`;
    const nums = [];
    for (let i = 1; i <= totalPages; i++) nums.push(btn(String(i), i, false, i === page));
    return (
      `<div class="flex flex-wrap items-center justify-center gap-2">` +
      btn(icon('chevron-left', { size: 16 }), page - 1, page <= 1, false) +
      nums.join('') +
      btn(icon('chevron-right', { size: 16 }), page + 1, page >= totalPages, false) +
      `</div>`
    );
  }

  // modal(id, opts) — opts: { title, body, size }. Hidden by default.
  const MODAL_SIZE = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-3xl' };
  function modal(id, opts) {
    opts = opts || {};
    return (
      `<div id="${id}" class="fixed inset-0 z-[80] hidden" data-modal>` +
      `<div class="absolute inset-0 bg-gray-900/50" data-modal-close></div>` +
      `<div class="relative flex min-h-full items-center justify-center p-4"><div class="surface-card w-full ${
        MODAL_SIZE[opts.size] || MODAL_SIZE.md
      } rounded-2xl border shadow-theme-xl">` +
      (opts.title
        ? `<div class="flex items-center justify-between border-b border-themed px-6 py-4"><h2 class="text-lg font-semibold text-heading">${opts.title}</h2><button type="button" data-modal-close class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-heading">${icon('x', { size: 20 })}</button></div>`
        : `<button type="button" data-modal-close class="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-muted hover:text-heading dark:bg-gray-dark/80">${icon('x', { size: 20 })}</button>`) +
      `<div class="px-6 py-5" data-modal-body>${opts.body || ''}</div>` +
      `</div></div></div>`
    );
  }
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }
  function closeModal(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.classList.add('hidden');
  }

  // ============================================================
  // Chrome: public navbar / footer
  // ============================================================
  function renderNavbar() {
    const dark = UIState.get().darkMode;
    const isAuth = Auth.isAuthenticated();
    const here = window.location.pathname.split('/').pop() || 'index.html';
    const navLink = (href, label) => {
      const active = href === here;
      return `<a href="${href}" class="rounded-lg px-3 py-2 text-sm font-medium transition ${active ? 'text-brand-600 dark:text-brand-400' : 'text-body hover:text-heading'}">${label}</a>`;
    };
    const cats = Data.categories
      .map(
        (c) =>
          `<a href="categoria.html?slug=${c.slug}" class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-body transition hover:bg-gray-50 hover:text-brand-600 dark:hover:bg-gray-800">${icon(c.icon, { size: 18, className: 'text-brand-500' })}${t('categories.' + c.key + '.name')}</a>`
      )
      .join('');
    const authCta = isAuth
      ? `<a href="app.html" class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">${icon('dashboard', { size: 16 })}<span class="hidden sm:inline">${t('common.myCourses')}</span></a>`
      : `<a href="login.html" class="hidden h-10 items-center rounded-lg px-3 text-sm font-medium text-body transition hover:text-heading sm:flex">${t('common.login')}</a><a href="registro.html" class="flex h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">${t('common.register')}</a>`;

    return (
      `<div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:gap-6 lg:px-8">` +
      `<button type="button" data-action="toggle-mobile-menu" class="flex h-10 w-10 items-center justify-center rounded-lg text-body lg:hidden" aria-label="Menu">${icon('menu', { size: 22 })}</button>` +
      `<a href="index.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-lg font-bold text-white shadow-theme-md">E</span><span class="hidden text-lg font-bold text-heading sm:block">${t('brand')}</span></a>` +
      `<div class="relative hidden lg:block" id="tx-cats"><button type="button" data-action="toggle-menu" data-menu="#tx-cats-menu" class="flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-body transition hover:text-heading">${icon('grid', { size: 16 })}${t('common.categories')}${icon('chevron-down', { size: 14 })}</button><div id="tx-cats-menu" class="surface-card absolute left-0 z-30 mt-2 w-64 rounded-xl border p-2 shadow-theme-lg hidden">${cats}</div></div>` +
      `<form data-search class="hidden flex-1 lg:block"><div class="relative mx-auto max-w-md"><span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">${icon('search', { size: 18 })}</span><input type="search" data-search-input placeholder="${t('common.searchPlaceholder')}" class="h-11 w-full rounded-full border border-themed bg-gray-50 pl-11 pr-4 text-sm text-body placeholder:text-muted outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"/></div></form>` +
      `<nav class="ml-auto hidden items-center gap-1 lg:flex">${navLink('cursos.html', t('common.courses'))}${navLink('sobre.html', t('common.about'))}${navLink('contato.html', t('common.contact'))}</nav>` +
      `<div class="ml-auto flex items-center gap-1 sm:gap-2 lg:ml-2">` +
      `<button type="button" data-action="toggle-dark" aria-label="${t('common.theme')}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${icon(dark ? 'sun' : 'moon', { size: 18 })}</button>` +
      langDropdown('tx-lang') +
      authCta +
      `</div></div>` +
      `<div id="tx-mobile-menu" class="surface-card border-t border-themed lg:hidden hidden"><div class="space-y-4 px-4 py-4 sm:px-6">` +
      `<form data-search><div class="relative"><span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">${icon('search', { size: 18 })}</span><input type="search" data-search-input placeholder="${t('common.searchPlaceholder')}" class="h-11 w-full rounded-full border border-themed bg-gray-50 pl-11 pr-4 text-sm text-body outline-none dark:bg-gray-900"/></div></form>` +
      `<nav class="flex flex-col gap-1"><a href="cursos.html" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t('common.courses')}</a>${Data.categories
        .map((c) => `<a href="categoria.html?slug=${c.slug}" class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${icon(c.icon, { size: 18, className: 'text-brand-500' })}${t('categories.' + c.key + '.name')}</a>`)
        .join('')}<a href="sobre.html" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t('common.about')}</a><a href="contato.html" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t('common.contact')}</a>${
        isAuth ? '' : `<a href="login.html" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t('common.login')}</a>`
      }</nav></div></div>`
    );
  }

  function renderFooter() {
    const year = new Date().getFullYear();
    const explore = Data.categories
      .slice(0, 5)
      .map((c) => `<li><a href="categoria.html?slug=${c.slug}" class="text-sm text-muted transition hover:text-brand-600">${t('categories.' + c.key + '.name')}</a></li>`)
      .join('');
    const company = [['common.about', 'sobre.html'], ['footer.careers', '#'], ['footer.press', '#'], ['footer.blog', '#']]
      .map((l) => `<li><a href="${l[1]}" class="text-sm text-muted transition hover:text-brand-600">${t(l[0])}</a></li>`)
      .join('');
    const support = ['footer.help', 'footer.faq', 'footer.terms', 'footer.privacy']
      .map((k) => `<li><a href="#" class="text-sm text-muted transition hover:text-brand-600">${t(k)}</a></li>`)
      .join('');
    const social = ['globe', 'mail', 'users', 'star']
      .map((ic) => `<a href="#" aria-label="${ic}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted transition hover:bg-gray-50 hover:text-brand-600 dark:hover:bg-gray-800">${icon(ic, { size: 18 })}</a>`)
      .join('');
    return (
      `<div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">` +
      `<div class="grid grid-cols-2 gap-8 md:grid-cols-5">` +
      `<div class="col-span-2"><div class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-lg font-bold text-white shadow-theme-md">E</span><span class="text-lg font-bold text-heading">${t('brand')}</span></div>` +
      `<p class="mt-4 max-w-xs text-sm text-muted">${t('footer.tagline')}</p><div class="mt-5 flex gap-2">${social}</div></div>` +
      `<div><h3 class="text-sm font-semibold text-heading">${t('footer.explore')}</h3><ul class="mt-4 space-y-3">${explore}</ul></div>` +
      `<div><h3 class="text-sm font-semibold text-heading">${t('footer.company')}</h3><ul class="mt-4 space-y-3">${company}</ul></div>` +
      `<div><h3 class="text-sm font-semibold text-heading">${t('footer.support')}</h3><ul class="mt-4 space-y-3">${support}</ul></div>` +
      `</div>` +
      `<div class="mt-12 grid gap-4 rounded-2xl border border-themed bg-gray-50 p-6 dark:bg-gray-900/40 md:grid-cols-2 md:items-center">` +
      `<div><h3 class="text-base font-semibold text-heading">${t('home.newsletterTitle')}</h3><p class="mt-1 text-sm text-muted">${t('home.newsletterDesc')}</p></div>` +
      `<form data-newsletter class="flex gap-2"><input type="email" data-newsletter-input placeholder="${t('home.newsletterPlaceholder')}" class="h-11 flex-1 rounded-lg border border-themed bg-white px-4 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"/><button type="submit" class="h-11 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">${t('home.newsletterCta')}</button></form></div>` +
      `<div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row"><p class="text-sm text-muted">© ${year} ${t('brand')}. ${t('footer.rights')}</p><a href="#" class="text-sm font-medium text-brand-600 hover:text-brand-700">${t('footer.becomeInstructor')} →</a></div>` +
      `</div>`
    );
  }

  // ============================================================
  // Chrome: app sidebar / topbar
  // ============================================================
  const APP_SECTIONS = [
    {
      titleKey: 'appNav.main',
      items: [
        { href: 'app.html', labelKey: 'appNav.dashboard', icon: 'dashboard' },
        { href: 'app-meus-cursos.html', labelKey: 'appNav.myCourses', icon: 'package', badge: true },
        { href: 'app-certificados.html', labelKey: 'appNav.certificates', icon: 'shield-check' },
      ],
    },
    {
      titleKey: 'appNav.account',
      items: [
        { href: 'app-perfil.html', labelKey: 'appNav.profile', icon: 'user' },
        { href: 'cursos.html', labelKey: 'appNav.browse', icon: 'search' },
      ],
    },
  ];

  function renderSidebar() {
    const collapsed = UIState.get().sidebarCollapsed;
    const here = window.location.pathname.split('/').pop() || 'app.html';
    const enrolledN = Enrollment.getAll().length;
    const navCls = (active) =>
      `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${collapsed ? 'justify-center' : ''} ${
        active ? 'is-sidebar-active' : 'is-sidebar-inactive'
      }`;
    const sections = APP_SECTIONS.map(
      (section) =>
        `<nav>${collapsed ? '' : `<h3 class="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider">${t(section.titleKey)}</h3>`}<ul class="flex flex-col gap-1">${section.items
          .map(
            (item) =>
              `<li><a href="${item.href}" class="${navCls(item.href === here)}" ${collapsed ? `title="${t(item.labelKey)}"` : ''}>${icon(item.icon, { size: 20 })}${
                collapsed
                  ? ''
                  : `<span class="flex-1">${t(item.labelKey)}</span>${
                      item.badge && enrolledN > 0
                        ? `<span class="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">${enrolledN}</span>`
                        : ''
                    }`
              }</a></li>`
          )
          .join('')}</ul></nav>`
    ).join('');

    return (
      `<div class="flex items-center pt-7 pb-6 ${collapsed ? 'justify-center' : 'justify-between'}">` +
      `<a href="app.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white shadow-theme-sm"><span class="font-bold">E</span></span>${
        collapsed ? '' : `<span data-brand-text class="text-lg font-semibold">${t('brand')}</span>`
      }</a>` +
      (collapsed
        ? ''
        : `<button type="button" data-action="toggle-sidebar" class="is-sidebar-inactive hidden h-8 w-8 items-center justify-center rounded-lg border border-themed lg:flex" title="${t('appNav.collapse')}">${icon('chevron-right', { size: 14, className: 'rotate-180' })}</button>`) +
      `</div>` +
      `<div class="flex flex-col gap-5 overflow-y-auto no-scrollbar pb-4">${sections}</div>` +
      `<div class="mt-auto space-y-3 border-t border-themed py-4">` +
      (collapsed
        ? ''
        : `<div class="rounded-xl bg-brand-50 p-4 dark:bg-brand-500/10"><p class="text-sm font-semibold text-heading">${t('home.cta.title')}</p><a href="cursos.html" class="mt-3 flex h-9 w-full items-center justify-center rounded-lg bg-brand-500 text-xs font-medium text-white transition hover:bg-brand-600">${t('appNav.browse')}</a></div>`) +
      `<button type="button" data-action="logout" class="${navCls(false)} w-full" ${collapsed ? `title="${t('appNav.logout')}"` : ''}>${icon('logout', { size: 20 })}${collapsed ? '' : `<span>${t('appNav.logout')}</span>`}</button>` +
      `</div>`
    );
  }

  function renderTopbar() {
    const dark = UIState.get().darkMode;
    const user = Auth.getUser();
    const NOTIFS = [
      { text: 'Nova aula disponível em React do Zero ao Avançado', time: 'Há 10 min', read: false },
      { text: 'Você ganhou a conquista "Aprendiz veloz"', time: 'Há 1 hora', read: false },
      { text: 'Lembrete: continue o curso de UI/UX Design', time: 'Ontem', read: true },
    ];
    const notifs = NOTIFS.map(
      (n) =>
        `<li class="flex gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800"><span class="mt-1.5 flex h-2 w-2 shrink-0 rounded-full ${
          n.read ? 'bg-gray-300' : 'bg-brand-500'
        }"></span><div class="flex-1"><p class="text-sm text-body">${n.text}</p><p class="mt-0.5 text-xs text-muted">${n.time}</p></div></li>`
    ).join('');

    return (
      `<div class="flex flex-grow items-center justify-between gap-4 px-4 py-3 md:px-6 2xl:px-10">` +
      `<div class="flex items-center gap-3">` +
      `<button type="button" data-action="toggle-sidebar-responsive" class="flex h-10 w-10 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="Toggle sidebar">${icon('menu', { size: 20 })}</button>` +
      `<div class="hidden md:block"><div class="relative"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">${icon('search', { size: 18 })}</span><input type="text" placeholder="${t('appNav.searchPlaceholder')}" class="h-10 w-[260px] rounded-lg border border-themed bg-gray-50 pl-10 pr-4 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900 xl:w-[340px]"/></div></div>` +
      `</div>` +
      `<div class="flex items-center gap-2">` +
      langDropdown('tx-app-lang') +
      `<button type="button" data-action="toggle-dark" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('common.theme')}">${icon(dark ? 'sun' : 'moon', { size: 18 })}</button>` +
      `<div class="relative" id="tx-notif"><button type="button" data-action="toggle-menu" data-menu="#tx-notif-menu" class="relative flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('appNav.notifications')}">${icon('bell', { size: 18 })}<span class="absolute top-1.5 right-1.5 flex h-2 w-2"><span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-error-400 opacity-75"></span><span class="relative inline-flex h-2 w-2 rounded-full bg-error-500"></span></span></button><div id="tx-notif-menu" class="surface-card absolute right-0 mt-3 w-80 rounded-xl border shadow-theme-lg hidden z-50"><div class="flex items-center justify-between border-b border-themed px-4 py-3"><p class="text-sm font-semibold text-heading">${t('appNav.notifications')}</p></div><ul class="max-h-72 divide-themed overflow-y-auto">${notifs}</ul></div></div>` +
      `<div class="relative" id="tx-profile"><button type="button" data-action="toggle-menu" data-menu="#tx-profile-menu" class="ml-1 flex items-center gap-3"><span class="hidden text-right lg:block"><span class="block text-sm font-medium text-heading">${
        (user && user.name) || 'Aluno'
      }</span><span class="block text-xs text-muted">${(user && user.headline) || '—'}</span></span>${avatar(user && user.avatar, (user && user.name) || '?', 'sm')}${icon('chevron-down', { size: 16, className: 'text-muted' })}</button><div id="tx-profile-menu" class="surface-card absolute right-0 mt-3 w-56 rounded-xl border shadow-theme-lg hidden z-50"><div class="border-b border-themed px-4 py-3"><p class="text-sm font-medium text-heading">${
        (user && user.name) || 'Aluno'
      }</p><p class="text-xs text-muted">${(user && user.email) || ''}</p></div><ul class="py-1"><li><a href="app-perfil.html" class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800">${icon('user', { size: 16 })} ${t('appNav.profile')}</a></li><li><a href="app-certificados.html" class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800">${icon('shield-check', { size: 16 })} ${t('appNav.certificates')}</a></li></ul><div class="border-t border-themed py-1"><button type="button" data-action="logout" class="flex w-full items-center gap-2 px-4 py-2 text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10">${icon('logout', { size: 16 })} ${t('appNav.logout')}</button></div></div></div>` +
      `</div></div>`
    );
  }

  // ============================================================
  // Toasts
  // ============================================================
  const TOAST_STYLES = {
    success: { border: 'border-success-200 dark:border-success-500/30', icon: 'check-circle', color: 'text-success-500' },
    error: { border: 'border-error-200 dark:border-error-500/30', icon: 'x', color: 'text-error-500' },
    warning: { border: 'border-warning-200 dark:border-warning-500/30', icon: 'bell', color: 'text-warning-500' },
    info: { border: 'border-blue-light-200 dark:border-blue-light-500/30', icon: 'bell', color: 'text-blue-light-500' },
  };
  function notify(message, type, duration) {
    type = type || 'info';
    duration = duration || 4000;
    const s = TOAST_STYLES[type] || TOAST_STYLES.info;
    const stack = document.getElementById('tx-toast-stack');
    if (!stack) {
      console.log('[notify]', message);
      return;
    }
    const el = document.createElement('div');
    el.className = 'pointer-events-auto flex w-80 items-start gap-3 rounded-lg border bg-white p-4 shadow-theme-md dark:bg-gray-dark ' + s.border;
    el.innerHTML =
      '<span class="' + s.color + '">' + icon(s.icon, { size: 20 }) + '</span>' +
      '<div class="flex-1"><p class="text-sm font-medium text-heading">' + message + '</p></div>' +
      '<button type="button" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">' + icon('x', { size: 16 }) + '</button>';
    el.querySelector('button').addEventListener('click', () => el.remove());
    stack.appendChild(el);
    setTimeout(() => el.remove(), duration);
  }

  // ============================================================
  // DOM update helpers
  // ============================================================
  function updateNavbar() {
    const el = document.getElementById('tx-navbar');
    if (el) el.innerHTML = renderNavbar();
  }
  function updateFooter() {
    const el = document.getElementById('tx-footer');
    if (el) el.innerHTML = renderFooter();
  }
  function updateSidebar() {
    const el = document.getElementById('tx-sidebar');
    if (!el) return;
    el.style.width = UIState.get().sidebarCollapsed ? '90px' : '280px';
    el.innerHTML = renderSidebar();
  }
  function updateTopbar() {
    const el = document.getElementById('tx-topbar');
    if (el) el.innerHTML = renderTopbar();
  }
  function updateSidebarMobile() {
    const el = document.getElementById('tx-sidebar');
    const overlay = document.getElementById('tx-sidebar-overlay');
    if (!el) return;
    const open = UIState.get().sidebarMobileOpen;
    el.classList.toggle('translate-x-0', open);
    el.classList.toggle('-translate-x-full', !open);
    if (overlay) overlay.classList.toggle('hidden', !open);
  }

  // ============================================================
  // Event delegation
  // ============================================================
  function closeAllMenus(except) {
    document.querySelectorAll('[id$="-menu"]').forEach((m) => {
      if (m !== except) m.classList.add('hidden');
    });
  }

  function handleClick(e) {
    const trigger = e.target.closest(
      '[data-action], [data-tab], [data-modal-close], [data-accordion-toggle], [data-page], [data-video-play]'
    );

    if (
      !trigger ||
      ((trigger.getAttribute('data-action') || '').indexOf('toggle-menu') === -1 &&
        trigger.getAttribute('data-action') !== 'toggle-lang')
    ) {
      closeAllMenus();
    }
    if (!trigger) return;

    if (trigger.hasAttribute('data-tab')) {
      const wrap = trigger.closest('[data-tabs]');
      if (wrap && typeof global.onTabChange === 'function') global.onTabChange(Number(trigger.getAttribute('data-tab')), wrap);
      return;
    }

    if (trigger.hasAttribute('data-accordion-toggle')) {
      const item = trigger.closest('[data-accordion]');
      const body = item.querySelector('[data-accordion-body]');
      const chev = trigger.querySelector('svg');
      if (body) body.classList.toggle('hidden');
      if (chev) chev.classList.toggle('-rotate-90');
      return;
    }

    if (trigger.hasAttribute('data-video-play')) {
      const wrap = trigger.closest('[data-video-wrap]');
      const video = wrap && wrap.querySelector('[data-video]');
      if (video) {
        video.setAttribute('controls', '');
        trigger.remove();
        setTimeout(() => video.play().catch(() => {}), 0);
      }
      return;
    }

    if (trigger.hasAttribute('data-page')) {
      if (typeof global.onPageChange === 'function') global.onPageChange(Number(trigger.getAttribute('data-page')));
      return;
    }

    if (trigger.hasAttribute('data-modal-close')) {
      closeModal(trigger.closest('[data-modal]'));
      return;
    }

    const action = trigger.getAttribute('data-action');
    switch (action) {
      case 'toggle-dark':
        UIState.toggleDarkMode();
        if (SHELL === 'app') updateTopbar();
        else updateNavbar();
        if (typeof global.onThemeChange === 'function') global.onThemeChange();
        break;
      case 'toggle-lang':
      case 'toggle-menu': {
        e.stopPropagation();
        const sel = trigger.getAttribute('data-menu');
        const menu = sel && document.querySelector(sel);
        closeAllMenus(menu);
        if (menu) menu.classList.toggle('hidden');
        break;
      }
      case 'set-lang':
        e.stopPropagation();
        closeAllMenus();
        if (global.I18n) global.I18n.setLang(trigger.getAttribute('data-lang'));
        break;
      case 'toggle-mobile-menu':
        document.getElementById('tx-mobile-menu')?.classList.toggle('hidden');
        break;
      case 'toggle-sidebar':
        UIState.toggleSidebar();
        updateSidebar();
        break;
      case 'toggle-sidebar-responsive':
        if (window.innerWidth < 1024) UIState.toggleSidebarMobile();
        else {
          UIState.toggleSidebar();
          updateSidebar();
        }
        break;
      case 'close-sidebar-mobile':
        UIState.toggleSidebarMobile(false);
        break;
      case 'logout':
        Auth.logout();
        window.location.href = 'login.html';
        break;
    }
  }

  function handleSubmit(e) {
    const search = e.target.closest('[data-search]');
    if (search) {
      e.preventDefault();
      const input = search.querySelector('[data-search-input]');
      const q = input ? input.value.trim() : '';
      window.location.href = q ? `busca.html?q=${encodeURIComponent(q)}` : 'cursos.html';
      return;
    }
    const news = e.target.closest('[data-newsletter]');
    if (news) {
      e.preventDefault();
      const input = news.querySelector('[data-newsletter-input]');
      if (input && input.value.trim()) {
        notify(t('home.newsletterSuccess'), 'success');
        input.value = '';
      }
    }
  }

  // ============================================================
  // Shells
  // ============================================================
  function buildPublicShell(inner) {
    return (
      `<div class="flex min-h-screen flex-col" style="background-color:var(--tx-body-bg)">` +
      `<header id="tx-navbar" class="surface-header sticky top-0 z-40 border-b border-themed"></header>` +
      `<main id="tx-main" class="flex-1">${inner}</main>` +
      `<footer id="tx-footer" class="border-t border-themed bg-white dark:bg-gray-dark"></footer>` +
      `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildAppShell(inner) {
    return (
      `<div class="flex h-screen overflow-hidden" style="background-color:var(--tx-body-bg)">` +
      `<aside id="tx-sidebar" class="surface-sidebar fixed left-0 top-0 z-50 flex h-screen flex-col overflow-y-hidden border-r px-4 transition-transform duration-300 -translate-x-full lg:static lg:translate-x-0" style="width:280px"></aside>` +
      `<div id="tx-sidebar-overlay" class="fixed inset-0 z-40 bg-gray-900/50 lg:hidden hidden" data-action="close-sidebar-mobile"></div>` +
      `<div class="relative flex flex-1 flex-col overflow-x-hidden overflow-y-auto">` +
      `<header id="tx-topbar" class="surface-header sticky top-0 z-30 flex w-full border-b"></header>` +
      `<main class="flex-1"><div class="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">${inner}</div></main>` +
      `</div>` +
      `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildBlankShell(inner) {
    return inner + `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>`;
  }

  function init() {
    const app = document.getElementById('app');
    if (!app) return;

    if (SHELL === 'app' || document.body.getAttribute('data-guard') === 'true') {
      if (!Auth.requireAuth()) return;
    }

    const inner = app.innerHTML;
    if (SHELL === 'app') app.outerHTML = buildAppShell(inner);
    else if (SHELL === 'blank') app.outerHTML = buildBlankShell(inner);
    else app.outerHTML = buildPublicShell(inner);

    global.UIToast = notify;
    global.notify = notify;

    const renderChrome = () => {
      if (SHELL === 'app') {
        updateSidebar();
        updateTopbar();
        updateSidebarMobile();
      } else if (SHELL === 'public') {
        updateNavbar();
        updateFooter();
      }
    };
    renderChrome();

    document.addEventListener('i18n:changed', () => {
      renderChrome();
      if (typeof global.renderPage === 'function') global.renderPage();
    });

    if (global.Enrollment) Enrollment.subscribe(() => SHELL === 'app' && updateSidebar());
    UIState.subscribe(() => {
      if (SHELL === 'app') updateSidebarMobile();
    });

    document.addEventListener('click', handleClick);
    document.addEventListener('submit', handleSubmit);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllMenus();
        document.querySelectorAll('[data-modal]:not(.hidden)').forEach((m) => m.classList.add('hidden'));
        if (UIState.get().sidebarMobileOpen) UIState.toggleSidebarMobile(false);
      }
    });

    if (global.I18n) global.I18n.whenReady(() => typeof global.renderPage === 'function' && global.renderPage());
    else if (typeof global.renderPage === 'function') global.renderPage();
  }

  global.UI = {
    t,
    tArr,
    lang,
    fmtPrice,
    fmtCompact,
    fmtHours,
    fmtDuration,
    fmtDate,
    fromNow,
    icon,
    notify,
    avatar,
    badge,
    levelPill,
    ratingStars,
    priceTag,
    progressBar,
    kpiCard,
    emptyState,
    breadcrumb,
    pageHeader,
    switchToggle,
    courseCard,
    categoryCard,
    curriculumAccordion,
    videoPlayer,
    quizQuestion,
    tabs,
    pagination,
    modal,
    openModal,
    closeModal,
  };
  global.Layout = { init, updateSidebar, updateTopbar, updateNavbar, updateFooter };

  if (document.getElementById('app')) init();
  else document.addEventListener('DOMContentLoaded', init);
})(window);
