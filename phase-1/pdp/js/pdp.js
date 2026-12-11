// phase-1/pdp/js/pdp.js  (Week 2, Day 6 roadmap code)

// ---------- Accordion ----------
const accordion = document.querySelector('[data-accordion]');

if (accordion) {
  const triggers = accordion.querySelectorAll('.accordion-trigger');

  const setPanel = (trigger, open) => {
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    trigger.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const wasOpen = trigger.getAttribute('aria-expanded') === 'true';
      triggers.forEach((t) => setPanel(t, false)); // close all
      if (!wasOpen) setPanel(trigger, true); // then open the clicked one
    });
  });
}

// ---------- Quantity ----------
const MIN_QTY = 1;
const MAX_QTY = 10;
const qtyInput = document.querySelector('#qty');
const minusBtn = document.querySelector('[data-qty-minus]');
const plusBtn = document.querySelector('[data-qty-plus]');

const clampQty = (value) => {
  const n = parseInt(value, 10);
  if (Number.isNaN(n)) return MIN_QTY;
  return Math.min(MAX_QTY, Math.max(MIN_QTY, n));
};

const setQty = (value) => {
  const qty = clampQty(value);
  qtyInput.value = qty;
  minusBtn.disabled = qty <= MIN_QTY;
  plusBtn.disabled = qty >= MAX_QTY;
};

if (qtyInput) {
  minusBtn.addEventListener('click', () => setQty(Number(qtyInput.value) - 1));
  plusBtn.addEventListener('click', () => setQty(Number(qtyInput.value) + 1));
  qtyInput.addEventListener('change', () => setQty(qtyInput.value));
  setQty(qtyInput.value); // sync the button states on page load
}

// ---------- Mobile menu ----------
const menuToggle = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('#mobile-nav');

const setMenu = (open) => {
  menuToggle.setAttribute('aria-expanded', String(open));
  mobileNav.hidden = !open;
  document.body.classList.toggle('menu-open', open);
};

if (menuToggle && mobileNav) {
  menuToggle.addEventListener('click', () => {
    setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !mobileNav.hidden) {
      setMenu(false);
      menuToggle.focus();
    }
  });
}
