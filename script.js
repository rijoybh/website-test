'use strict';

// ─── Product Data ────────────────────────────────────
const COLOURS = [
  { id: 'pink',   label: 'Blossom Pink',    hex: '#f4a7b4' },
  { id: 'yellow', label: 'Sunlight Yellow', hex: '#f7d87c' },
  { id: 'blue',   label: 'Sky Blue',        hex: '#a3c4e8' },
];

const SIZES = ['S', 'M', 'L', 'XL'];

const PRODUCTS = [
  // ── Skirts ──────────────────────────────────────────
  {
    id: 'skirt-a',
    name: 'Sunburst Mini',
    type: 'skirt',
    typeLabel: 'Skirt',
    price: 58,
    garmentClass: 'skirt-a',
    desc: 'Pleated mini with a flirty flare — effortlessly day-to-night.',
  },
  {
    id: 'skirt-b',
    name: 'Cascade Maxi',
    type: 'skirt',
    typeLabel: 'Skirt',
    price: 72,
    garmentClass: 'skirt-b',
    desc: 'Flowing wrap maxi that moves beautifully with every step.',
  },
  {
    id: 'skirt-c',
    name: 'Classic A-Line',
    type: 'skirt',
    typeLabel: 'Skirt',
    price: 64,
    garmentClass: 'skirt-c',
    desc: 'A timeless silhouette that flatters every figure.',
  },
  // ── Tops ────────────────────────────────────────────
  {
    id: 'top-a',
    name: 'Soft Knit Crop',
    type: 'top',
    typeLabel: 'Top',
    price: 46,
    garmentClass: 'top-a',
    desc: 'Fine-knit crop with a relaxed feel — pairs with everything.',
  },
  {
    id: 'top-b',
    name: 'Draped Blouse',
    type: 'top',
    typeLabel: 'Top',
    price: 54,
    garmentClass: 'top-b',
    desc: 'Elegant drape detail for an effortlessly polished look.',
  },
  {
    id: 'top-c',
    name: 'Essential Fitted Tee',
    type: 'top',
    typeLabel: 'Top',
    price: 38,
    garmentClass: 'top-c',
    desc: 'The perfect fitted tee — clean lines, impeccable fit.',
  },
];

// ─── State ───────────────────────────────────────────
const state = {
  cart: [],
  selections: {},   // productId → { colour, size }
  filter: 'all',
};

// Initialise per-product selection defaults
PRODUCTS.forEach(p => {
  state.selections[p.id] = { colour: 'pink', size: null };
});

// ─── DOM refs ────────────────────────────────────────
const grid       = document.getElementById('productGrid');
const cartDrawer = document.getElementById('cartDrawer');
const cartOverlay= document.getElementById('cartOverlay');
const cartBtn    = document.getElementById('cartBtn');
const cartClose  = document.getElementById('cartClose');
const cartCount  = document.getElementById('cartCount');
const cartBody   = document.getElementById('cartBody');
const cartEmpty  = document.getElementById('cartEmpty');
const cartFooter = document.getElementById('cartFooter');
const cartTotal  = document.getElementById('cartTotal');
const toast      = document.getElementById('toast');

// ─── Render Products ─────────────────────────────────
function renderProducts() {
  grid.innerHTML = '';
  PRODUCTS.forEach(product => {
    const sel = state.selections[product.id];
    const card = buildCard(product, sel);
    grid.appendChild(card);
  });
  applyFilter(state.filter);
}

function buildCard(product, sel) {
  const card = document.createElement('div');
  card.className = 'product-card';
  card.dataset.type = product.type;
  card.dataset.colour = sel.colour;

  // Extra inner element for top-b drape, top-c neckline
  let garmentInner = '';
  if (product.garmentClass === 'top-b') garmentInner = '<div class="drape"></div>';
  if (product.garmentClass === 'top-c') garmentInner = '<div class="neckline"></div>';

  card.innerHTML = `
    <div class="product-card__visual bg--${sel.colour}">
      <div class="garment ${product.garmentClass} colour--${sel.colour}">${garmentInner}</div>
    </div>
    <div class="product-card__body">
      <div class="product-card__meta">
        <h3 class="product-card__name">${product.name}</h3>
        <span class="product-card__price">£${product.price}.00</span>
      </div>
      <p class="product-card__type">${product.typeLabel}</p>

      <p class="picker-label">Colour — <span class="selected-colour-label">${colourLabel(sel.colour)}</span></p>
      <div class="colour-picker">
        ${COLOURS.map(c => `
          <div
            class="colour-dot ${c.id === sel.colour ? 'selected' : ''}"
            style="background:${c.hex}"
            data-colour="${c.id}"
            data-product="${product.id}"
            title="${c.label}"
            role="button" tabindex="0" aria-label="${c.label}"
          ></div>
        `).join('')}
      </div>

      <p class="picker-label">Size ${sel.size ? '— ' + sel.size : ''}</p>
      <div class="size-picker">
        ${SIZES.map(s => `
          <button
            class="size-btn ${sel.size === s ? 'selected' : ''}"
            data-size="${s}"
            data-product="${product.id}"
          >${s}</button>
        `).join('')}
      </div>

      <button
        class="add-to-cart"
        data-product="${product.id}"
        ${!sel.size ? 'disabled' : ''}
      >${!sel.size ? 'Select a size' : 'Add to Bag'}</button>
    </div>
  `;

  // Colour dot events
  card.querySelectorAll('.colour-dot').forEach(dot => {
    dot.addEventListener('click', () => selectColour(product.id, dot.dataset.colour));
    dot.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') selectColour(product.id, dot.dataset.colour); });
  });

  // Size button events
  card.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', () => selectSize(product.id, btn.dataset.size));
  });

  // Add to cart
  card.querySelector('.add-to-cart').addEventListener('click', () => {
    addToCart(product.id);
  });

  return card;
}

function colourLabel(id) {
  return COLOURS.find(c => c.id === id)?.label || id;
}

// ─── Selection Handlers ──────────────────────────────
function selectColour(productId, colourId) {
  state.selections[productId].colour = colourId;
  refreshCard(productId);
}

function selectSize(productId, size) {
  state.selections[productId].size = size;
  refreshCard(productId);
}

function refreshCard(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  const oldCard = grid.querySelector(`[data-product-id="${productId}"]`) ||
    Array.from(grid.children).find(c => c.querySelector(`[data-product="${productId}"]`));

  if (!oldCard) return;

  const newCard = buildCard(product, state.selections[productId]);
  newCard.dataset.productId = productId;

  // Preserve filter visibility
  if (oldCard.classList.contains('hidden')) newCard.classList.add('hidden');

  grid.replaceChild(newCard, oldCard);
}

// ─── Filter ──────────────────────────────────────────
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.filter = btn.dataset.filter;
    applyFilter(state.filter);
  });
});

function applyFilter(filter) {
  grid.querySelectorAll('.product-card').forEach(card => {
    const matchType   = filter === 'all' || card.dataset.type === filter;
    const matchColour = !['pink','yellow','blue'].includes(filter) || card.dataset.colour === filter;
    card.classList.toggle('hidden', !(matchType && matchColour));
  });
}

// ─── Cart ────────────────────────────────────────────
function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  const sel = state.selections[productId];

  if (!sel.size) return;

  const existingIdx = state.cart.findIndex(
    i => i.productId === productId && i.colour === sel.colour && i.size === sel.size
  );

  if (existingIdx > -1) {
    state.cart[existingIdx].qty += 1;
  } else {
    state.cart.push({
      productId,
      name: product.name,
      type: product.typeLabel,
      colour: sel.colour,
      colourLabel: colourLabel(sel.colour),
      colourHex: COLOURS.find(c => c.id === sel.colour).hex,
      size: sel.size,
      price: product.price,
      qty: 1,
    });
  }

  renderCart();
  showToast(`${product.name} added to bag`);
}

function removeFromCart(idx) {
  state.cart.splice(idx, 1);
  renderCart();
}

function renderCart() {
  // Count
  const total = state.cart.reduce((s, i) => s + i.qty, 0);
  cartCount.textContent = total;
  cartCount.classList.toggle('visible', total > 0);

  // Body
  cartBody.querySelectorAll('.cart-item').forEach(el => el.remove());

  if (state.cart.length === 0) {
    cartEmpty.style.display = '';
    cartFooter.style.display = 'none';
    return;
  }

  cartEmpty.style.display = 'none';
  cartFooter.style.display = '';

  state.cart.forEach((item, idx) => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div class="cart-item__swatch" style="background:${item.colourHex}"></div>
      <div class="cart-item__info">
        <span class="cart-item__name">${item.name}</span>
        <span class="cart-item__meta">${item.type} · ${item.colourLabel} · Size ${item.size}${item.qty > 1 ? ' · Qty ' + item.qty : ''}</span>
        <button class="cart-item__remove" data-idx="${idx}">Remove</button>
      </div>
      <span class="cart-item__price">£${(item.price * item.qty).toFixed(2)}</span>
    `;
    el.querySelector('.cart-item__remove').addEventListener('click', () => removeFromCart(idx));
    cartBody.appendChild(el);
  });

  const sum = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  cartTotal.textContent = `£${sum.toFixed(2)}`;
}

// Cart open/close
function openCart() {
  cartDrawer.classList.add('open');
  cartOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  cartDrawer.classList.remove('open');
  cartOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

// ─── Toast ───────────────────────────────────────────
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

// ─── Nav scroll effect ───────────────────────────────
window.addEventListener('scroll', () => {
  document.getElementById('nav').classList.toggle('scrolled', window.scrollY > 10);
}, { passive: true });

// ─── Contact form ────────────────────────────────────
document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const success = document.getElementById('formSuccess');
  success.classList.add('visible');
  e.target.reset();
  setTimeout(() => success.classList.remove('visible'), 4000);
});

// ─── Init ────────────────────────────────────────────
renderProducts();
renderCart();
