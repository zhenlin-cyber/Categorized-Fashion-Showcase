document.addEventListener('DOMContentLoaded', () => {
  try {
  console.log('search.js initializing');
  const searchIcon = document.querySelector('.search-icon');

  // If this page does not have a product grid, hide the search icon
  // and disable the search functionality (on-page filtering only).
  if (!document.getElementById('product-grid')) {
    if (searchIcon) searchIcon.style.display = 'none';
    console.log('search.js: no product grid present; search disabled on this page');
    return;
  }

  const overlay = document.createElement('div');
  overlay.className = 'search-overlay';
  overlay.innerHTML = `
    <div class="search-box" role="dialog" aria-modal="true">
      <input id="site-search" class="search-input" placeholder="Search products by name..." aria-label="Search products">
      <button class="search-reset" id="search-reset">Clear</button>
      <button class="search-apply" id="search-apply">Search</button>
      <div id="search-results" style="margin-top:12px; width:100%"></div>
    </div>
  `;
  document.body.appendChild(overlay);

  const input = overlay.querySelector('#site-search');
  const resetBtn = overlay.querySelector('#search-reset');
  const applyBtn = overlay.querySelector('#search-apply');

  function openSearch() {
    overlay.classList.add('visible');
    input.focus();
    input.select();
    console.log('search: opened overlay');
  }
  function closeSearch() {
    // Keep the filtered state on the page when the overlay is closed.
    overlay.classList.remove('visible');
  }

  // Attach both direct and delegated click handlers to be robust
  if (searchIcon) {
    searchIcon.addEventListener('click', openSearch);
  }
  document.body.addEventListener('click', (e) => {
    const icon = e.target.closest && e.target.closest('.search-icon');
    if (icon) openSearch();
  });
  // 'Apply & Close' (large) runs filter then closes overlay; 'Clear' resets filters.
  if (applyBtn) applyBtn.addEventListener('click', (ev) => {
    ev && ev.preventDefault();
    const q = input.value.trim();
    const qLower = q.toLowerCase();
    if (!qLower) { resetFilter(); closeSearch(); return; }
    filterProducts(qLower);
    closeSearch();
  });
  if (resetBtn) resetBtn.addEventListener('click', (ev) => { ev.preventDefault(); resetFilter(); input.focus(); });
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeSearch();
  });

  function getProductItems() {
    const grid = document.getElementById('product-grid');
    return grid ? Array.from(grid.querySelectorAll('.product-item')) : [];
  }
  function filterProducts(query) {
    const items = getProductItems();
    const q = (query || '').trim().toLowerCase();
    console.log('search: filterProducts', { query: q, itemsCount: items.length });
    if (!q) {
      items.forEach(i => i.style.display = '');
      updateOnPageCount(items.length);
      return;
    }
    items.forEach(i => {
      const nameEl = i.querySelector('.product-name');
      const name = nameEl ? nameEl.textContent.toLowerCase() : '';
      i.style.display = name.includes(q) ? '' : 'none';
    });
    const visible = items.filter(i => i.style.display !== 'none');
    console.log('search: visible on page', visible.length);
    updateOnPageCount(visible.length);
  }

  function updateOnPageCount(n) {
    let counter = overlay.querySelector('#search-counter');
    if (!counter) {
      counter = document.createElement('div');
      counter.id = 'search-counter';
      counter.style.color = '#ddd';
      counter.style.fontSize = '13px';
      counter.style.marginLeft = '8px';
      counter.style.minWidth = '120px';
      overlay.querySelector('.search-box').appendChild(counter);
    }
    counter.textContent = `On-page matches: ${n}`;
  }
  // (Site-wide search removed) Search now operates as an on-page filter only.

  function resetFilter() {
    filterProducts('');
    input.value = '';
  }

  // small search button removed; large Search (doneBtn) handles apply+close

  input.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
      const q = input.value.trim();
      const qLower = q.toLowerCase();
      if (!qLower) { resetFilter(); return; }
      filterProducts(qLower);
      // close overlay after Enter-triggered search, preserving results
      closeSearch();
      return;
    }
    if (e.key === 'Escape') { closeSearch(); return; }
    // live behavior: if this page has no product grid, auto-navigate on >=2 chars
    if (input.value.length >= 2) {
      const qLower = input.value.trim().toLowerCase();
      filterProducts(qLower);
    }
    if (input.value.length === 0) resetFilter();
  });

  // Site-wide index/fetch removed — search is on-page only.
  } catch (err) {
    console.error('search.js error', err);
  }
});
