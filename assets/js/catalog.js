/* ===== Catalog view — filter sidebar + sort + grid/list + pagination =====
   Shared by cursos.html, categoria.html and busca.html. Mirrors React CatalogView.
   Usage: Catalog.mount('#catalog', { source, initialFilters, hideCategory }). */
(function (global) {
  const PER_PAGE = 9;
  const LEVELS = ['beginner', 'intermediate', 'advanced'];
  const SORTS = [
    ['relevance', 'catalog.sort.relevance'],
    ['popular', 'catalog.sort.popular'],
    ['newest', 'catalog.sort.newest'],
    ['rating', 'catalog.sort.rating'],
    ['price-asc', 'catalog.sort.priceAsc'],
    ['price-desc', 'catalog.sort.priceDesc'],
  ];

  function mount(selector, opts) {
    const root = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (!root) return;
    const t = UI.t, icon = UI.icon;
    const hideCategory = !!opts.hideCategory;
    const source = opts.source;

    const state = {
      filters: Object.assign({}, opts.initialFilters || {}),
      sort: 'relevance',
      page: 1,
      view: 'grid',
      mobileFilters: false,
    };

    function check(label, checked, attrs) {
      return (
        '<label class="flex cursor-pointer items-center gap-2.5 text-sm text-body"><input type="checkbox" ' +
        (checked ? 'checked ' : '') + attrs + ' class="h-4 w-4 rounded border-themed accent-brand-500"/>' + label + '</label>'
      );
    }
    function radio(name, label, checked, attrs) {
      return (
        '<label class="flex cursor-pointer items-center gap-2.5 text-sm text-body"><input type="radio" name="' + name + '" ' +
        (checked ? 'checked ' : '') + attrs + ' class="h-4 w-4 border-themed accent-brand-500"/>' + label + '</label>'
      );
    }
    function section(title, body) {
      return '<div class="border-b border-themed py-5 first:pt-0 last:border-0"><h3 class="mb-3 text-sm font-semibold text-heading">' + title + '</h3><div class="space-y-2.5">' + body + '</div></div>';
    }

    function filterSidebar() {
      const f = state.filters;
      let html =
        '<aside class="surface-card rounded-2xl border p-5" data-filters><div class="mb-3 flex items-center justify-between"><h2 class="flex items-center gap-2 text-base font-semibold text-heading">' +
        icon('sliders', { size: 18 }) + ' ' + t('common.filters') + '</h2><button type="button" data-filter-clear class="text-xs font-medium text-brand-600 hover:text-brand-700">' + t('catalog.filters.clearAll') + '</button></div>';

      if (!hideCategory) {
        let body = check(t('common.viewAll'), !f.category, 'data-cat=""');
        body += Data.categories.map((c) => check(t('categories.' + c.key + '.name'), f.category === c.slug, 'data-cat="' + c.slug + '"')).join('');
        html += section(t('catalog.filters.category'), body);
      }
      html += section(t('catalog.filters.level'), LEVELS.map((lvl) => check(t('level.' + lvl), (f.levels || []).includes(lvl), 'data-level="' + lvl + '"')).join(''));
      html += section(t('catalog.filters.price'), check(t('catalog.filters.free'), (f.pricing || []).includes('free'), 'data-pricing="free"') + check(t('catalog.filters.paid'), (f.pricing || []).includes('paid'), 'data-pricing="paid"'));
      html += section(
        t('catalog.filters.rating'),
        [4.5, 4, 3.5].map((r) => '<label class="flex cursor-pointer items-center gap-2.5 text-sm text-body"><input type="radio" name="rating" ' + (f.minRating === r ? 'checked ' : '') + 'data-rating="' + r + '" class="h-4 w-4 border-themed accent-brand-500"/><span class="flex items-center gap-1">' + icon('star', { size: 14, className: 'text-warning-400' }) + t('catalog.filters.ratingMin', { n: r }) + '</span></label>').join('')
      );
      const durs = [
        [t('catalog.filters.anyDuration'), ''],
        [t('catalog.filters.short'), '8'],
        [t('catalog.filters.medium'), '20'],
        [t('catalog.filters.long'), '999'],
      ];
      html += section(t('catalog.filters.duration'), durs.map((d) => radio('duration', d[0], String(f.maxHours == null ? '' : f.maxHours) === d[1], 'data-dur="' + d[1] + '"')).join(''));
      html += '</aside>';
      return html;
    }

    function sortDropdown() {
      const cur = SORTS.find((s) => s[0] === state.sort) || SORTS[0];
      return (
        '<div class="relative" id="tx-sort"><button type="button" data-action="toggle-menu" data-menu="#tx-sort-menu" class="flex h-10 items-center gap-2 rounded-lg border border-themed px-3.5 text-sm font-medium text-body transition hover:text-heading">' +
        '<span class="text-muted">' + t('catalog.sortBy') + ':</span><span class="text-heading">' + t(cur[1]) + '</span>' + icon('chevron-down', { size: 16, className: 'text-muted' }) + '</button>' +
        '<div id="tx-sort-menu" class="surface-card absolute right-0 z-20 mt-2 w-52 rounded-xl border py-1 shadow-theme-lg hidden">' +
        SORTS.map((s) => '<button type="button" data-sort="' + s[0] + '" class="flex w-full items-center justify-between px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 ' + (s[0] === state.sort ? 'font-medium text-brand-600' : 'text-body') + '">' + t(s[1]) + (s[0] === state.sort ? icon('check', { size: 14 }) : '') + '</button>').join('') +
        '</div></div>'
      );
    }

    function render() {
      const filtered = Data.sortCourses(Data.filterCourses(source, state.filters), state.sort);
      const totalPages = Math.ceil(filtered.length / PER_PAGE) || 1;
      if (state.page > totalPages) state.page = totalPages;
      const start = (state.page - 1) * PER_PAGE;
      const pageItems = filtered.slice(start, start + PER_PAGE);

      const grid = pageItems.length
        ? '<div class="' + (state.view === 'grid' ? 'grid gap-5 sm:grid-cols-2 xl:grid-cols-3' : 'flex flex-col gap-4') + '">' + pageItems.map((c) => UI.courseCard(c, { layout: state.view })).join('') + '</div>'
        : UI.emptyState({ icon: 'search', title: t('catalog.empty'), description: t('catalog.emptyDesc') });

      const toolbar =
        '<div class="mb-5 flex flex-wrap items-center justify-between gap-3"><p class="text-sm text-muted">' + t('catalog.showing', { count: pageItems.length, total: filtered.length }) + '</p>' +
        '<div class="flex items-center gap-2"><button type="button" data-mobile-filters class="flex h-10 items-center gap-2 rounded-lg border border-themed px-3.5 text-sm font-medium text-body lg:hidden">' + icon('sliders', { size: 16 }) + ' ' + t('common.filters') + '</button>' +
        '<div class="hidden items-center rounded-lg border border-themed sm:flex"><button type="button" data-view="grid" class="flex h-10 w-10 items-center justify-center rounded-l-lg ' + (state.view === 'grid' ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15' : 'text-muted') + '" aria-label="Grid">' + icon('grid', { size: 18 }) + '</button>' +
        '<button type="button" data-view="list" class="flex h-10 w-10 items-center justify-center rounded-r-lg ' + (state.view === 'list' ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15' : 'text-muted') + '" aria-label="List">' + icon('list', { size: 18 }) + '</button></div>' +
        sortDropdown() + '</div></div>';

      const pager = totalPages > 1 ? '<div class="mt-10">' + UI.pagination(state.page, totalPages) + '</div>' : '';

      root.innerHTML =
        '<div class="grid gap-8 lg:grid-cols-[280px_1fr]"><div class="hidden lg:block">' + filterSidebar() + '</div>' +
        '<div>' + toolbar + grid + pager + '</div></div>' +
        (state.mobileFilters
          ? '<div class="fixed inset-0 z-[70] lg:hidden" data-mobile-drawer><div class="absolute inset-0 bg-gray-900/50" data-close-drawer></div><div class="absolute inset-y-0 left-0 w-80 max-w-[85%] overflow-y-auto bg-white p-4 dark:bg-gray-dark"><div class="mb-3 flex items-center justify-between"><h2 class="text-base font-semibold text-heading">' + t('common.filters') + '</h2><button type="button" data-close-drawer class="text-muted">' + icon('x', { size: 22 }) + '</button></div>' + filterSidebar() + '</div></div>'
          : '');
    }

    function patch(p) {
      state.filters = Object.assign({}, state.filters, p);
      state.page = 1;
      render();
    }
    function toggleArray(key, value) {
      const arr = (state.filters[key] || []).slice();
      const i = arr.indexOf(value);
      if (i >= 0) arr.splice(i, 1);
      else arr.push(value);
      patch({ [key]: arr });
    }

    // expose pagination + sort hooks for layout.js delegation
    global.onPageChange = function (p) {
      state.page = p;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    root.addEventListener('click', function (e) {
      const sortBtn = e.target.closest('[data-sort]');
      if (sortBtn) {
        state.sort = sortBtn.getAttribute('data-sort');
        render();
        return;
      }
      const view = e.target.closest('[data-view]');
      if (view) {
        state.view = view.getAttribute('data-view');
        render();
        return;
      }
      if (e.target.closest('[data-mobile-filters]')) {
        state.mobileFilters = true;
        render();
        return;
      }
      if (e.target.closest('[data-close-drawer]')) {
        state.mobileFilters = false;
        render();
        return;
      }
      if (e.target.closest('[data-filter-clear]')) {
        state.filters = hideCategory ? { category: (opts.initialFilters || {}).category } : {};
        state.page = 1;
        render();
        return;
      }
    });

    root.addEventListener('change', function (e) {
      const el = e.target;
      if (el.hasAttribute('data-cat')) return patch({ category: el.getAttribute('data-cat') || undefined });
      if (el.hasAttribute('data-level')) return toggleArray('levels', el.getAttribute('data-level'));
      if (el.hasAttribute('data-pricing')) return toggleArray('pricing', el.getAttribute('data-pricing'));
      if (el.hasAttribute('data-rating')) {
        const r = Number(el.getAttribute('data-rating'));
        return patch({ minRating: state.filters.minRating === r ? undefined : r });
      }
      if (el.hasAttribute('data-dur')) {
        const v = el.getAttribute('data-dur');
        return patch({ maxHours: v === '' ? undefined : Number(v) });
      }
    });

    render();
  }

  global.Catalog = { mount };
})(window);
