const variants = [
  {
    id: 101,
    size: "15 ml",
    price: 24,
    compareAt: 30,
    image: "img/15-amber.jpg",
    available: true,
  },
  {
    id: 102,
    size: "30 ml",
    price: 38,
    compareAt: 48,
    image: "img/30-amber.jpg",
    available: true,
  },
  {
    id: 103,
    size: "60 ml",
    price: 64,
    compareAt: 80,
    image: "img/60-amber.jpg",
    available: false,
  },
];

document.querySelectorAll("[data-size]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const v = variants.find((x) => x.size === btn.dataset.size);
    document.querySelector("#price").textContent = `$${v.price}`;

    // NEW: the crossed-out "was" price
    const compare = document.querySelector("#compare-price");
    compare.hidden = !v.compareAt; // hide it if there's no compareAt
    if (v.compareAt) compare.textContent = `$${v.compareAt}`; // otherwise show it

    document.querySelector("#main-img").src = v.image;
    const atc = document.querySelector("#atc");
    atc.disabled = !v.available;
    atc.textContent = v.available ? "Add to cart" : "Sold out";
    document
      .querySelectorAll("[data-size]")
      .forEach((b) => b.classList.toggle("active", b === btn));
    const url = new URL(location);
    url.searchParams.set("variant", v.id);
    history.replaceState(null, "", url);
  });
});
