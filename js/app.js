const PRODUCTS = [
  { id: "silk-slip", name: "Bias Linen Dress", category: "Dresses", price: 84000, fabric: "Washed linen · Sand", featured: true, tone: "linear-gradient(160deg, #c2b59f, #706451)" },
  { id: "camp-shirt", name: "Aurelle Camp Shirt", category: "Tops", price: 58000, fabric: "100% linen · Ivory", featured: true, tone: "linear-gradient(160deg, #b5ab98, #665f52)" },
  { id: "pleat-trouser", name: "Wide Pleat Trouser", category: "Trousers", price: 76000, fabric: "Tropical wool · Charcoal", featured: true, tone: "linear-gradient(160deg, #525356, #232426)" },
  { id: "wrap-top", name: "Tie-Waist Poplin Top", category: "Tops", price: 52000, fabric: "Crisp cotton · Slate", featured: false, tone: "linear-gradient(160deg, #697d91, #313e4b)" },
  { id: "column-dress", name: "Sleeveless Column Dress", category: "Dresses", price: 94000, fabric: "Cotton-silk · Espresso", featured: false, tone: "linear-gradient(160deg, #5c4b43, #271f1c)" },
  { id: "drawcord-trouser", name: "Relaxed Drawcord Trouser", category: "Trousers", price: 68000, fabric: "Cotton-linen · Olive", featured: false, tone: "linear-gradient(160deg, #687058, #343a2b)" }
];

const PAGES = [
  ["index.html", "Home"],
  ["shop.html", "Shop"],
  ["lookbook.html", "Lookbook"],
  ["about.html", "About"],
  ["contact.html", "Contact"]
];

const SIZES = ["S", "M", "L", "XL"];
const BAG_KEY = "aurelle_fashion_bag_v1";
const selectedSize = Object.fromEntries(PRODUCTS.map((p) => [p.id, "M"]));
let activeCategory = "All";

const money = (n) => "₦" + n.toLocaleString("en-NG");
const loadBag = () => JSON.parse(localStorage.getItem(BAG_KEY) || "[]");
const saveBag = (bag) => localStorage.setItem(BAG_KEY, JSON.stringify(bag));

function injectChrome() {
  const current = location.pathname.split("/").pop() || "index.html";
  const header = document.getElementById("siteHeader");
  const footer = document.getElementById("siteFooter");

  header.innerHTML = `
    <div class="container nav">
      <a href="index.html" class="brand">aurelle-fashion</a>
      <nav class="nav-links" aria-label="Primary">
        ${PAGES.map(([href, label]) => `<a href="${href}" class="${current === href ? "active" : ""}">${label}</a>`).join("")}
      </nav>
      <button class="bag-btn" id="openBag" type="button">Bag (<span id="bagCount">0</span>)</button>
    </div>
  `;

  footer.innerHTML = `
    <div class="container footer-row">
      <span>© 2026 aurelle-fashion · Victoria Island, Lagos</span>
      <span>Developer and designed by zevrionis</span>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", `
    <div class="backdrop" id="bagBackdrop" aria-hidden="true">
      <aside class="drawer" aria-label="Shopping bag">
        <div class="drawer-head">
          <strong>Your bag</strong>
          <button id="closeBag" type="button">Close</button>
        </div>
        <div class="bag-items" id="bagItems"></div>
        <div class="drawer-foot">
          <div class="total-row">
            <span>Subtotal</span>
            <span id="bagSubtotal">₦0</span>
          </div>
          <button class="cta" id="checkoutBtn" type="button">Proceed to payment</button>
          <p class="meta" id="checkoutNote">Connect Paystack or Flutterwave on your server.</p>
        </div>
      </aside>
    </div>
  `);
}

function renderCatalog(grid) {
  const featuredOnly = grid.dataset.featured === "true";
  const list = PRODUCTS.filter((p) => {
    if (featuredOnly) return p.featured;
    return activeCategory === "All" || p.category === activeCategory;
  });

  grid.innerHTML = list.map((p) => `
    <article class="card">
      <div class="swatch-photo" style="background:${p.tone}">
        <span>${p.category}</span>
        <span>3:4 photo</span>
      </div>
      <div class="card-body">
        <div class="title-row">
          <span>${p.name}</span>
          <span>${money(p.price)}</span>
        </div>
        <p class="meta">${p.fabric}</p>
        <div class="sizes" role="group" aria-label="Select size for ${p.name}">
          ${SIZES.map((s) => `
            <button type="button" class="size-btn ${selectedSize[p.id] === s ? "active" : ""}" data-size-for="${p.id}" data-size="${s}">${s}</button>
          `).join("")}
        </div>
        <button type="button" class="add-btn" data-add="${p.id}">Add size ${selectedSize[p.id]}</button>
      </div>
    </article>
  `).join("");
}

function renderBag() {
  const bag = loadBag();
  const count = bag.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  document.getElementById("bagCount").textContent = count;
  document.getElementById("bagSubtotal").textContent = money(subtotal);

  const box = document.getElementById("bagItems");
  if (!bag.length) {
    box.innerHTML = `<p class="meta">Your bag is empty.</p>`;
    return;
  }

  box.innerHTML = bag.map((item, idx) => `
    <div class="bag-item">
      <div>
        <strong>${item.name}</strong>
        <div class="meta">Size ${item.size} · ${money(item.price)}</div>
      </div>
      <div class="qty-row">
        <button class="qty-btn" type="button" data-delta="-1" data-idx="${idx}">-</button>
        <span>${item.qty}</span>
        <button class="qty-btn" type="button" data-delta="1" data-idx="${idx}">+</button>
      </div>
    </div>
  `).join("");
}

function setDrawer(open) {
  const backdrop = document.getElementById("bagBackdrop");
  backdrop.classList.toggle("open", open);
  backdrop.setAttribute("aria-hidden", String(!open));
}

injectChrome();
renderBag();

const grid = document.getElementById("productGrid");
if (grid) {
  renderCatalog(grid);
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.cat;
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderCatalog(grid);
    });
  });

  grid.addEventListener("click", (e) => {
    const sizeBtn = e.target.closest("[data-size-for]");
    if (sizeBtn) {
      selectedSize[sizeBtn.dataset.sizeFor] = sizeBtn.dataset.size;
      renderCatalog(grid);
      return;
    }

    const addBtn = e.target.closest("[data-add]");
    if (!addBtn) return;

    const product = PRODUCTS.find((p) => p.id === addBtn.dataset.add);
    const size = selectedSize[product.id];
    const bag = loadBag();
    const existing = bag.find((item) => item.id === product.id && item.size === size);
    if (existing) existing.qty += 1;
    else bag.push({ id: product.id, name: product.name, price: product.price, size, qty: 1 });

    saveBag(bag);
    renderBag();
    setDrawer(true);
  });
}

document.getElementById("openBag").addEventListener("click", () => setDrawer(true));
document.getElementById("closeBag").addEventListener("click", () => setDrawer(false));
document.getElementById("bagBackdrop").addEventListener("click", (e) => {
  if (e.target.id === "bagBackdrop") setDrawer(false);
});

document.getElementById("bagItems").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-delta]");
  if (!btn) return;
  const bag = loadBag();
  const idx = Number(btn.dataset.idx);
  bag[idx].qty += Number(btn.dataset.delta);
  if (bag[idx].qty <= 0) bag.splice(idx, 1);
  saveBag(bag);
  renderBag();
});

document.getElementById("checkoutBtn").addEventListener("click", () => {
  const bag = loadBag();
  const note = document.getElementById("checkoutNote");
  if (!bag.length) {
    note.textContent = "Add at least one piece first.";
    return;
  }
  const total = bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  note.textContent = `Demo ready: initialize a ${money(total)} payment session on your server.`;
});

const contactForm = document.getElementById("contactForm");
if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    document.getElementById("contactStatus").textContent = "Inquiry captured in demo mode. Wire this form to email or a backend endpoint.";
    contactForm.reset();
  });
}
