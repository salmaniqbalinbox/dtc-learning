// =========================================================
// sticky-atc.js : sticky Add to cart bar on phones (Day 8)
// =========================================================
const bar = document.querySelector('#sticky-atc');
const mainAtc = document.querySelector('#atc');

if (bar && mainAtc) {
  const stickyBtn = bar.querySelector('[data-sticky-btn]');
  const stickyVariant = bar.querySelector('[data-sticky-variant]');
  const stickyPrice = bar.querySelector('[data-sticky-price]');

  const setVisible = (visible) => {
    bar.classList.toggle('visible', visible);
    bar.inert = !visible; // hidden bar can't be tabbed into or read out
  };
  setVisible(false);

  new IntersectionObserver(([entry]) => {
    // Show only when the main button is out of view AND above us (we've scrolled past it)
    const scrolledPast = !entry.isIntersecting && entry.boundingClientRect.top < 0;
    setVisible(scrolledPast);
  }).observe(mainAtc);

  // Mirror the selected variant
  document.addEventListener('variant:change', (event) => {
    const v = event.detail;
    stickyVariant.textContent = `${v.size} / ${v.colour}`;
    stickyPrice.textContent = formatPrice(v.unitPrice); // includes the subscribe discount
    stickyBtn.disabled = !v.available;
    stickyBtn.textContent = v.available ? 'Add to cart' : 'Sold out';
  });

  // One source of truth: the sticky button just presses the real one
  stickyBtn.addEventListener('click', () => mainAtc.click());
}
