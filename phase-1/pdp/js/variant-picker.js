// =========================================================
// variant-picker.js : size + colour + subscribe & save
// Pattern: state -> getSelectedVariant() -> render()
// Data (product, formatPrice, SUBSCRIBE_DISCOUNT) comes from product-data.js
// =========================================================
const state = { size: '15ml', colour: 'Amber', subscribe: false }; // what the customer picked

const priceEl = document.querySelector('#price');
const compareEl = document.querySelector('#compare-price');
const atc = document.querySelector('#atc');
const onceEl = document.querySelector('[data-price-once]');
const subEl = document.querySelector('[data-price-sub]');
const optionButtons = document.querySelectorAll('[data-option]');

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
      const match = findVariant(state.size, value);
      btn.disabled = !match; // impossible combination
      btn.classList.toggle('sold-out', Boolean(match) && !match.available);
    } else {
      const ofSize = product.variants.filter((v) => v.size === value);
      btn.classList.toggle('sold-out', ofSize.every((v) => !v.available));
    }
  });

  document.querySelectorAll('[data-selected-label]').forEach((el) => {
    el.textContent = state[el.dataset.selectedLabel];
  });
}

// ---------- Fake stock check (race condition fixed with a ticket number) ----------
const stockMsg = document.querySelector('#stock-msg');
let stockRequest = 0;

function checkStock(variant) {
  if (!stockMsg) return;
  const thisRequest = ++stockRequest;
  stockMsg.textContent = 'Checking stock…';
  const delay = 200 + Math.random() * 1000;
  setTimeout(() => {
    if (thisRequest !== stockRequest) return; // an older answer: ignore it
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

  // Prices: one-time vs subscribe & save
  const subPrice = variant.price * (1 - SUBSCRIBE_DISCOUNT);
  const unitPrice = state.subscribe ? subPrice : variant.price;
  priceEl.textContent = formatPrice(unitPrice);
  if (onceEl) onceEl.textContent = formatPrice(variant.price);
  if (subEl) subEl.textContent = formatPrice(subPrice);

  compareEl.hidden = !variant.compareAt;
  if (variant.compareAt) compareEl.textContent = formatPrice(variant.compareAt);

  atc.disabled = !variant.available;
  atc.textContent = variant.available ? 'Add to cart' : 'Sold out';

  const url = new URL(location);
  url.searchParams.set('variant', variant.id);
  history.replaceState(null, '', url);

  checkStock(variant);

  // Broadcast: gallery, sticky bar and cart all listen for this
  document.dispatchEvent(new CustomEvent('variant:change', {
    detail: { ...variant, unitPrice, subscribe: state.subscribe }, // spread: copy variant + add 2 fields
  }));
}

// ---------- Listeners ----------
optionButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const { option, value } = btn.dataset;
    state[option] = value;

    // Picked 60ml while Frosted glass was selected? Switch to a colour that exists.
    if (!getSelectedVariant()) {
      const fallback =
        product.variants.find((v) => v.size === state.size && v.available) ||
        product.variants.find((v) => v.size === state.size);
      if (fallback) state.colour = fallback.colour;
    }
    render();
  });
});

document.querySelectorAll('input[name="purchase"]').forEach((radio) => {
  radio.addEventListener('change', () => {
    state.subscribe = radio.value === 'subscribe';
    render();
  });
});

// ---------- Preselect from the URL (?variant=104) ----------
const requestedId = Number(new URLSearchParams(location.search).get('variant'));
const requested = product.variants.find((v) => v.id === requestedId);
if (requested) {
  state.size = requested.size;
  state.colour = requested.colour;
}

render(); // draw the correct state on page load
