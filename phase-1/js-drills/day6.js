const products = [
  {
    id: 1,
    title: "Hydrating Serum",
    price: 29,
    inStock: true,
    tags: ["skin", "bestseller"],
  },
  { id: 2, title: "Night Cream", price: 45, inStock: false, tags: ["skin"] },
  { id: 3, title: "Lip Balm", price: 9, inStock: true, tags: ["lips"] },
  {
    id: 4,
    title: "Cleanser",
    price: 22,
    inStock: true,
    tags: ["skin", "bestseller"],
  },
];

const titles = products.map((p) => p.title);
const cheapInStock = products.filter((p) => p.inStock && p.price < 30);
const cleanser = products.find((p) => p.id === 4);
const formatPrice = (amount) => `$${amount.toFixed(2)}`;
const bestsellers = products
  .filter((p) => p.tags.includes("bestseller"))
  .map((p) => p.title);
console.log(titles, cheapInStock, cleanser, formatPrice(29), bestsellers);

const list = document.querySelector("#product-list");
products.forEach((p) => {
  const li = document.createElement("li");
  li.textContent = `${p.title} — ${formatPrice(p.price)}${p.inStock ? "" : " (Sold out)"}`;
  list.append(li);
});

// 2. In-stock products under $30 (filter)
// 3. The product with id 4 (find)
// 4. formatPrice(29) returns '$29.00'
// 5. Titles of bestsellers only (filter, then map)
// 6. Render each product into #product-list as "Title — $29.00", adding " (Sold out)" when needed
