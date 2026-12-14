// =========================================================
// gallery.js : thumbnails + arrows (desktop), swipe + dots (phones),
// mouse drag, and scroll-to-variant-image (Day 8)
// =========================================================
const gallery = document.querySelector('[data-gallery]');

if (gallery) {
  const track = gallery.querySelector('.gallery-track');
  const slides = [...track.querySelectorAll('.gallery-slide')];
  const prevBtn = gallery.querySelector('.gallery-arrow.prev');
  const nextBtn = gallery.querySelector('.gallery-arrow.next');
  const thumbsWrap = gallery.querySelector('.gallery-thumbs');
  const dotsWrap = gallery.querySelector('.gallery-dots');
  let current = 0;

  // Build one thumbnail and one dot per slide
  slides.forEach((slide, i) => {
    const img = slide.querySelector('img');

    const thumb = document.createElement('button');
    thumb.type = 'button';
    thumb.className = 'thumb';
    thumb.setAttribute('aria-label', `Show image ${i + 1} of ${slides.length}`);
    thumb.innerHTML = `<img src="${img.getAttribute('src')}" alt="" width="72" height="72">`;
    thumb.addEventListener('click', () => goTo(i));
    thumbsWrap.append(thumb);

    const dot = document.createElement('span');
    dot.className = 'gallery-dot';
    dotsWrap.append(dot);
  });

  const thumbs = [...thumbsWrap.children];
  const dots = [...dotsWrap.children];

  function goTo(index) {
    const i = Math.max(0, Math.min(slides.length - 1, index));
    track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
  }

  function setActive(i) {
    current = i;
    thumbs.forEach((t, n) => {
      t.classList.toggle('active', n === i);
      t.setAttribute('aria-current', String(n === i));
    });
    dots.forEach((d, n) => d.classList.toggle('active', n === i));
    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === slides.length - 1;
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  // Let the browser tell us which slide is mostly in view
  const slideObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(slides.indexOf(entry.target));
    });
  }, { root: track, threshold: 0.6 });
  slides.forEach((slide) => slideObserver.observe(slide));

  // Keyboard: focus the gallery with Tab, then use the arrow keys
  track.tabIndex = 0;
  track.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); goTo(current + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(current - 1); }
  });

  // Desktop: drag with the mouse (touch already swipes natively)
  let dragging = false;
  let dragStartX = 0;
  let dragStartScroll = 0;

  track.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse') return;
    dragging = true;
    dragStartX = event.clientX;
    dragStartScroll = track.scrollLeft;
    track.classList.add('dragging');
    track.setPointerCapture(event.pointerId);
  });

  track.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    track.scrollLeft = dragStartScroll - (event.clientX - dragStartX);
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    track.classList.remove('dragging');
    goTo(Math.round(track.scrollLeft / track.clientWidth)); // settle on the nearest slide
  };
  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);

  // Picking a variant scrolls to that variant's image
  document.addEventListener('variant:change', (event) => {
    const variant = event.detail;
    const index = slides.findIndex((slide) => slide.dataset.image === variant.image);
    if (index !== -1) goTo(index);
  });

  setActive(0);
}
