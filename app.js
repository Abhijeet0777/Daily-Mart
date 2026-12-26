const cards = [...document.querySelectorAll('.card')];
const products = new Map(cards.map(card => {
  const name = card.querySelector('h2').textContent;
  return [name, { price: Number(card.querySelector('span').textContent.replace('₹', '')), card }];
}));
let cart = {};
try {
  const saved = JSON.parse(localStorage.getItem('daily-mart-cart') || '{}');
  for (const [name, qty] of Object.entries(saved || {})) {
    if (products.has(name) && Number.isSafeInteger(qty) && qty > 0 && qty <= 999) cart[name] = qty;
  }
} catch { /* Storage may be unavailable. */ }
const money = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
function renderCart() {
  const list = document.querySelector('#cartItems');
  list.replaceChildren();
  let count = 0, total = 0;
  for (const [name, qty] of Object.entries(cart)) {
    count += qty; total += products.get(name).price * qty;
    const li = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = `${name} × ${qty} · ${money(products.get(name).price * qty)}`;
    const remove = document.createElement('button');
    remove.type = 'button'; remove.textContent = 'Remove one';
    remove.setAttribute('aria-label', `Remove one ${name}`);
    remove.addEventListener('click', () => {
      if (--cart[name] === 0) delete cart[name];
      renderCart();
    });
    li.append(label, remove); list.append(li);
  }
  document.querySelector('#cartSummary').textContent = `${count} item${count === 1 ? '' : 's'} · ${money(total)}`;
  document.querySelector('#clearCart').disabled = count === 0;
  try { localStorage.setItem('daily-mart-cart', JSON.stringify(cart)); } catch { /* Session still works. */ }
}
for (const [name, { card }] of products) {
  card.querySelector('button').addEventListener('click', () => {
    cart[name] = Math.min((cart[name] || 0) + 1, 999);
    renderCart();
  });
}
document.querySelector('#searchInput').addEventListener('input', event => {
  const query = event.target.value.trim().toLowerCase();
  let matches = 0;
  for (const [name, { card }] of products) {
    card.hidden = !name.toLowerCase().includes(query);
    if (!card.hidden) matches++;
  }
  document.querySelector('#noResults').hidden = matches !== 0;
});
document.querySelector('#clearCart').addEventListener('click', () => { cart = {}; renderCart(); });
renderCart();
