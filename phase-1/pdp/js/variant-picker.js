// =========================================================
// variant-picker.js : size + colour selector (Day 7)
// Pattern: state -> getSelectedVariant() -> render()
// Images are handled by gallery.js (it listens for variant:change)
// =========================================================

// ---------- Data (in Week 3, Shopify hands you this) ----------
const product = {
  title: 'Vitamin C Serum',
  variants: [
    { id: 101, size: '15ml', colour: 'Amber',         price: 24, compareAt: 30,   image: 'img/15-amber.jpg', available: true },
    { id: 102, size: '15ml', colour: 'Forest green',  price: 26, compareAt: null, image: 'img/15-green.jpg', available: true },
    { id: 103, size: '15ml', colour: 'Frosted glass', price: 26, compareAt: null, image: 'img/15-frost.jpg', available: true },
    { id: 104, size: '30ml', colour: 'Amber',         price: 38, compareAt: 48,   image: 'img/30-amber.jpg', available: true },
    { id: 105, size: '30ml', colour: 'Forest green',  price: 40, compareAt: null, image: 'img/30-green.jpg', available: false },
    { id: 106, size: '30ml', colour: 'Frosted glass', price: 40, compareAt: null, image: 'img/30-frost.jpg', available: true },
    { id: 107, size: '60ml', colour: 'Amber',         price: 64, compareAt: 80,   image: 'img/60-amber.jpg', available: false },
    { id: 108, size: '60ml', colour: 'Forest green',  price: 66, compareAt: null, image: 'img/60-green.jpg', available: true },
  ],
};
// There is no 60ml / Frosted glass. That combination is impossible.

// Data check (Break 2): warns in the Console if a variant is missing something
product.variants.forEach((v) => {
  if (!v.id || !v.size || !v.colour || v.price == null) {
    console.warn('Variant with missing data:', v);
  }
});

const state = { size: '15ml', colour: 'Amber' }; // what the customer has picked

const priceEl = document.querySelector('#price');
const compareEl = document.querySelector('#compare-price');
const atc = document.querySelector('#atc');
const optionButtons = document.querySelectorAll('[data-option]');

// Break 2 fix: never show "$NaN"
const formatPrice = (amount) => {
  const n = Number(amount);
  return Number.isFinite(n) ? `$${n.toFixed(2)}` : 'Price unavailable';
};

const findVariant = (size, colour) =>
  product.variants.find((v) => v.size === size && v.colour === colour);

function getSelectedVariant() {
  return findVariant(state.size, state.colour);
}

function renderOptions() {
  optionButtons.forEach((btn) => {
    const { option, value } = btn.dataset;
    const selected = state[option] === value;
    btn.classList.toggle('active', selected);
    btn.setAttribute('aria-pressed', String(selected));

    if (option === 'colour') {
      // Colours depend on the chosen size
      const match = findVariant(state.size, value);
      btn.disabled = !match; // impossible combination
      btn.classList.toggle('sold-out', Boolean(match) && !match.available);
    } else {
      // A size is sold out only if every colour of it is sold out
      const ofSize = product.variants.filter((v) => v.size === value);
      btn.classList.toggle('sold-out', ofSize.every((v) => !v.available));
    }
  });

  document.querySelectorAll('[data-selected-label]').forEach((el) => {
    el.textContent = state[el.dataset.selectedLabel];
  });
}

// ---------- Fake stock check (Break 3: race condition fixed) ----------
const stockMsg = document.querySelector('#stock-msg');
let stockRequest = 0;

function checkStock(variant) {
  if (!stockMsg) return;
  const thisRequest = ++stockRequest; // ticket number for this click
  stockMsg.textContent = 'Checking stock…';
  const delay = 200 + Math.random() * 1000; // fake network: 0.2 to 1.2 seconds
  setTimeout(() => {
    if (thisRequest !== stockRequest) return; // a newer click happened, ignore this old answer
    stockMsg.textContent = variant.available ? `${variant.size} / ${variant.colour}: in stock` : 'Sold out';
  }, delay);
}

// ---------- Draw everything from state ----------
function render() {
  renderOptions();
  const variant = getSelectedVariant();

  if (!variant) {
    priceEl.textContent = 'Unavailable';
    compareEl.hidden = true;
    atc.disabled = true;
    atc.textContent = 'Unavailable';
    return;
  }

  priceEl.textContent = formatPrice(variant.price);
  compareEl.hidden = !variant.compareAt;
  if (variant.compareAt) compareEl.textContent = formatPrice(variant.compareAt);

  atc.disabled = !variant.available;
  atc.textContent = variant.available ? 'Add to cart' : 'Sold out';

  const url = new URL(location);
  url.searchParams.set('variant', variant.id);
  history.replaceState(null, '', url);

  checkStock(variant);

  // Tell other scripts (gallery, sticky bar) which variant is selected
  document.dispatchEvent(new CustomEvent('variant:change', { detail: variant }));
}

optionButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const { option, value } = btn.dataset;
    state[option] = value; // 1. update the choice

    // Picked 60ml while Frosted glass was selected? Switch to a colour that exists.
    if (!getSelectedVariant()) {
      const fallback =
        product.variants.find((v) => v.size === state.size && v.available) ||
        product.variants.find((v) => v.size === state.size);
      if (fallback) state.colour = fallback.colour;
    }
    render(); // 2. redraw everything
  });
});

render(); // draw the correct state on page load
