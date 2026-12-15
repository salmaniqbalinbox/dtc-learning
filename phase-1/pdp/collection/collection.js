// =========================================================
// collection.js : load products from JSON and draw the grid (Day 9)
// Pipeline: fetch once -> keep in allProducts -> renderGrid()
// =========================================================
const grid = document.querySelector('#product-grid');
const inStockOnly = document.querySelector('#in-stock-only');
const countEl = document.querySelector('[data-product-count]');
const money = (n) => `$${Number(n).toFixed(2)}`;
let allProducts = [];

// One product -> one card (same classes as your Week 1 card CSS)
const cardHTML = (p) => `
  <li>
    <article class="product-card">
      <div class="product-card__media">
        <img class="product-card__img" src="${p.image}" alt="${p.title}" width="600" height="600" loading="lazy">
        ${p.available ? (p.compareAt ? '<span class="badge">Sale</span>' : '') : '<span class="badge badge--sold-out">Sold out</span>'}
      </div>
      <div class="product-card__body">
        <h3 class="product-card__title">
          <a class="product-card__link" href="${p.url}">${p.title}</a>
        </h3>
        <p class="price">
          <span class="${p.compareAt ? 'price__sale' : ''}">${money(p.price)}</span>
          ${p.compareAt ? `<s class="price__compare">${money(p.compareAt)}</s>` : ''}
        </p>
      </div>
    </article>
  </li>`;

function renderGrid() {
  const list = inStockOnly.checked ? allProducts.filter((p) => p.available) : allProducts;
  grid.innerHTML = list.map(cardHTML).join('');
  if (countEl) countEl.textContent = `${list.length} products`;
}

async function loadProducts() {
  grid.innerHTML = '<li>Loading products…</li>';
  try {
    const response = await fetch('../data/products.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`); // fetch does NOT fail on 404 by itself
    allProducts = await response.json();
    renderGrid();
  } catch (error) {
    console.error('Could not load products:', error);
    grid.innerHTML = '<li>Sorry, products could not be loaded. Please refresh.</li>';
  }
}

inStockOnly.addEventListener('change', renderGrid); // filter re-renders from memory, no new fetch
loadProducts();
