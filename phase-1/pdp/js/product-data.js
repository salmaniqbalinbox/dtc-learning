// =========================================================
// product-data.js : shared by every PDP script. LOADS FIRST.
// (Shopify prints the product data into the page once, the same way)
// =========================================================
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

// Data check: warns in the Console if a variant is missing something
product.variants.forEach((v) => {
  if (!v.id || !v.size || !v.colour || v.price == null) {
    console.warn('Variant with missing data:', v);
  }
});

// Shared settings
const SUBSCRIBE_DISCOUNT = 0.15;      // subscribe & save: 15% off
const FREE_SHIPPING_THRESHOLD = 50;   // free shipping from $50

// Shared helper: never shows "$NaN"
const formatPrice = (amount) => {
  const n = Number(amount);
  return Number.isFinite(n) ? `$${n.toFixed(2)}` : 'Price unavailable';
};
