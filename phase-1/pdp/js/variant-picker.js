// ---------- Data (in Week 3, Shopify hands you this) ----------
const product = {
  title: "Vitamin C Serum",
  variants: [
    {
      id: 101,
      size: "15ml",
      colour: "Amber",
      price: 24,
      compareAt: 30,
      image: "img/15-amber.jpg",
      available: true,
    },
    {
      id: 102,
      size: "15ml",
      colour: "Forest green",
      price: 26,
      compareAt: null,
      image: "img/15-green.jpg",
      available: true,
    },
    {
      id: 103,
      size: "15ml",
      colour: "Frosted glass",
      price: 26,
      compareAt: null,
      image: "img/15-frost.jpg",
      available: true,
    },
    {
      id: 104,
      size: "30ml",
      colour: "Amber",
      price: 38,
      compareAt: 48,
      //image: "img/30-amber.jpg",
      image: "img/nope.jpg",
      available: true,
    },
    {
      id: 105,
      size: "30ml",
      colour: "Forest green",
      price: 40,
      compareAt: null,
      image: "img/30-green.jpg",
      available: false,
    },
    {
      id: 106,
      size: "30ml",
      colour: "Frosted glass",
      price: 40,
      compareAt: null,
      image: "img/30-frost.jpg",
      available: true,
    },
    {
      id: 107,
      size: "60ml",
      colour: "Amber",
      price: 64,
      compareAt: 80,
      image: "img/60-amber.jpg",
      available: false,
    },
    {
      id: 108,
      size: "60ml",
      colour: "Forest green",
      price: 66,
      compareAt: null,
      image: "img/60-green.jpg",
      available: true,
    },
  ],
};
// There is no 60ml / Frosted glass. That combination is impossible.

const state = { size: "15ml", colour: "Amber" }; // what the customer has picked

const priceEl = document.querySelector("#price");
const compareEl = document.querySelector("#compare-price");
const mainImg = document.querySelector("#main-img");
const FALLBACK_IMAGE = "img/15-amber.jpg";
mainImg.addEventListener("error", () => {
  if (!mainImg.src.endsWith(FALLBACK_IMAGE)) mainImg.src = FALLBACK_IMAGE; // swap in a safe image
});
const atc = document.querySelector("#atc");
const optionButtons = document.querySelectorAll("[data-option]");

//const formatPrice = (amount) => `$${Number(amount).toFixed(2)}`;
const formatPrice = (amount) => {
  const n = Number(amount);
  return Number.isFinite(n) ? `$${n.toFixed(2)}` : "Price unavailable";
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
    btn.classList.toggle("active", selected);
    btn.setAttribute("aria-pressed", String(selected));

    if (option === "colour") {
      const match = findVariant(state.size, value);
      btn.disabled = !match; // impossible combo
      btn.classList.toggle("sold-out", Boolean(match) && !match.available);
    } else {
      const ofSize = product.variants.filter((v) => v.size === value);
      btn.classList.toggle(
        "sold-out",
        ofSize.every((v) => !v.available),
      );
    }
  });

  document.querySelectorAll("[data-selected-label]").forEach((el) => {
    el.textContent = state[el.dataset.selectedLabel];
  });
}

function render() {
  renderOptions();
  const variant = getSelectedVariant();
  mainImg.src = variant.image || FALLBACK_IMAGE;

  if (!variant) {
    priceEl.textContent = "Unavailable";
    compareEl.hidden = true;
    atc.disabled = true;
    atc.textContent = "Unavailable";
    return;
  }

  priceEl.textContent = formatPrice(variant.price);
  compareEl.hidden = !variant.compareAt;
  if (variant.compareAt) compareEl.textContent = formatPrice(variant.compareAt);

  mainImg.src = variant.image;
  mainImg.alt = `${product.title}, ${variant.size}, ${variant.colour}`;

  atc.disabled = !variant.available;
  atc.textContent = variant.available ? "Add to cart" : "Sold out";

  const url = new URL(location);
  url.searchParams.set("variant", variant.id);
  history.replaceState(null, "", url);

  const stockMsg = document.querySelector("#stock-msg");

  let stockRequest = 0;

  function checkStock(variant) {
    const thisRequest = ++stockRequest; // ticket number for this click
    stockMsg.textContent = "Checking stock…";
    const delay = 200 + Math.random() * 1000;
    setTimeout(() => {
      if (thisRequest !== stockRequest) return; // a newer click happened, so ignore this old answer
      stockMsg.textContent = variant.available
        ? `${variant.size} / ${variant.colour}: in stock`
        : "Sold out";
    }, delay);
  }

  checkStock(variant);

  document.dispatchEvent(
    new CustomEvent("variant:change", { detail: variant }),
  );
}

optionButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const { option, value } = btn.dataset;
    state[option] = value; // 1. update the choice

    if (!getSelectedVariant()) {
      // picked 60ml while Frosted glass? switch colour
      const fallback =
        product.variants.find((v) => v.size === state.size && v.available) ||
        product.variants.find((v) => v.size === state.size);
      if (fallback) state.colour = fallback.colour;
    }
    render(); // 2. redraw everything
  });
});

render(); // draw the correct state on page load
