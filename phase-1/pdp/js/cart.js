// =========================================================
// cart.js : mini cart saved in localStorage (Day 9)
// The cart stores only { id, qty, subscribe }. Prices are always looked up fresh.
// =========================================================
const CART_KEY = 'dtc-cart';
const cartToggle = document.querySelector('.cart-toggle');
const cartDropdown = document.querySelector('#cart-dropdown');
const cartCountEl = document.querySelector('[data-cart-count]');
const itemsEl = document.querySelector('[data-cart-items]');
const totalEl = document.querySelector('[data-cart-total]');
const shippingEl = document.querySelector('[data-cart-shipping]');
const progressEl = document.querySelector('[data-cart-progress]');
const cartAtcBtn = document.querySelector('#atc');

const findVariantById = (id) => product.variants.find((v) => v.id === id);

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return []; // corrupted data: start fresh rather than crash
  }
}

// Drop items whose variant no longer exists (e.g. a product was deleted)
let cart = loadCart().filter((item) => findVariantById(item.id));
let currentVariant = null;

const unitPrice = (item) => {
  const v = findVariantById(item.id);
  return item.subscribe ? v.price * (1 - SUBSCRIBE_DISCOUNT) : v.price;
};

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart)); // objects -> text on the way in
  renderCart();
}

function addToCart(id, qty, subscribe) {
  const existing = cart.find((item) => item.id === id && item.subscribe === subscribe);
  if (existing) existing.qty = Math.min(10, existing.qty + qty);
  else cart.push({ id, qty, subscribe });
  saveCart();
}

function renderCart() {
  // reduce: walk the array carrying a running total
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + unitPrice(item) * item.qty, 0);
  cartCountEl.textContent = count;
  cartCountEl.hidden = count === 0;
  totalEl.textContent = formatPrice(subtotal);

  itemsEl.innerHTML = cart.length === 0
    ? '<li>Your cart is empty.</li>'
    : cart.map((item, index) => {
        const v = findVariantById(item.id);
        return `<li class="cart-item">
          <img src="${v.image}" alt="" width="56" height="56">
          <div><strong>${product.title}</strong>
            <span>${v.size} / ${v.colour}${item.subscribe ? ' · Every 30 days' : ''}</span>
            <span>Qty ${item.qty} · ${formatPrice(unitPrice(item) * item.qty)}</span></div>
          <button type="button" class="cart-remove" data-remove-index="${index}">Remove</button>
        </li>`;
      }).join('');

  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
  shippingEl.textContent = remaining > 0
    ? `You're ${formatPrice(remaining)} away from free shipping`
    : "You've unlocked free shipping!";
  progressEl.style.width = `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`;
}

const setCartOpen = (open) => {
  cartDropdown.hidden = !open;
  cartToggle.setAttribute('aria-expanded', String(open));
};

cartToggle.addEventListener('click', () => setCartOpen(cartDropdown.hidden));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setCartOpen(false); });

// One listener for every Remove button, now and future (event delegation)
itemsEl.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-remove-index]');
  if (!btn) return;
  cart.splice(Number(btn.dataset.removeIndex), 1);
  saveCart();
});

// Radio: remember which variant is selected
document.addEventListener('variant:change', (event) => { currentVariant = event.detail; });

cartAtcBtn.addEventListener('click', () => {
  if (!currentVariant || !currentVariant.available) return;
  const qty = Number(document.querySelector('#qty').value) || 1;
  addToCart(currentVariant.id, qty, Boolean(currentVariant.subscribe));
  setCartOpen(true);
});

renderCart();
