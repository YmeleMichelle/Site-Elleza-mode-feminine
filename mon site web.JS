// script.js - panier simple avec localStorage
const CART_KEY = 'ellezaCart';

// Helpers
function loadCart(){
  const raw = localStorage.getItem(CART_KEY);
  return raw ? JSON.parse(raw) : [];
}
function saveCart(cart){
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}
function updateCartCount(){
  const cart = loadCart();
  const countEl = document.getElementById('cart-count');
  if(countEl) countEl.textContent = cart.length;
}

function showToast(message, duration = 2000){
  const toast = document.getElementById('toast');
  if(!toast) return;
  toast.textContent = message;
  toast.style.display = 'block';
  setTimeout(()=>{ toast.style.display = 'none'; }, duration);
}

// Ajouter un produit (on stocke un petit objet)
function addToCartObj(product){
  const cart = loadCart();
  cart.push(product);
  saveCart(cart);
  updateCartCount();
  showToast(`${product.name} ajouté au panier`);
  renderCart(); // si modal ouvert, met à jour l'affichage
}

// Remove by index
function removeFromCart(index){
  const cart = loadCart();
  cart.splice(index,1);
  saveCart(cart);
  updateCartCount();
  renderCart();
}

// Clear cart
function clearCart(){
  localStorage.removeItem(CART_KEY);
  updateCartCount();
  renderCart();
}

// Render cart inside modal
function renderCart(){
  const itemsEl = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  if(!itemsEl || !totalEl) return;
  const cart = loadCart();
  itemsEl.innerHTML = '';
  let total = 0;
  cart.forEach((it, idx) => {
    const li = document.createElement('li');
    li.className = 'cart-item';
    li.innerHTML = `
      <img src="${it.image || 'images/product-placeholder.jpg'}" alt="${it.name}">
      <div style="flex:1">
        <div style="font-weight:600">${it.name}</div>
        <div style="font-size:0.9rem;color:#666">${it.price.toFixed(2)} €</div>
      </div>
      <button class="remove-item" data-index="${idx}" aria-label="Supprimer">✕</button>
    `;
    itemsEl.appendChild(li);
    total += Number(it.price);
  });
  totalEl.textContent = total.toFixed(2) + ' €';
  if(cart.length === 0){
    itemsEl.innerHTML = '<li>Votre panier est vide.</li>';
  }
}

/* ---------- DOM event bindings ---------- */
document.addEventListener('DOMContentLoaded', function(){
  updateCartCount();
  renderCart();

  // Add to cart buttons (event delegation)
  document.body.addEventListener('click', function(e){
    // Ajouter au panier depuis une carte
    if(e.target.matches('.add-to-cart')){
      const btn = e.target;
      const id = btn.dataset.id || Date.now().toString();
      const name = btn.dataset.name || "Produit";
      const price = parseFloat(btn.dataset.price) || 0;
      // Optional: image attribute if available (use same filename pattern)
      const image = btn.dataset.image || (`images/${id}.jpg`);
      addToCartObj({id, name, price, image});
    }

    // Supprimer un item depuis le panier
    if(e.target.matches('.remove-item')){
      const idx = parseInt(e.target.dataset.index, 10);
      removeFromCart(idx);
    }
  });

  // Cart modal open/close
  const cartBtn = document.getElementById('cart-btn');
  const cartModal = document.getElementById('cart-modal');
  const closeCart = document.getElementById('close-cart');
  const cartOverlay = document.getElementById('cart-overlay');
  const clearBtn = document.getElementById('clear-cart');

  function openCart(){
    cartModal.classList.add('show');
    cartModal.setAttribute('aria-hidden','false');
    renderCart();
  }
  function closeCartFn(){
    cartModal.classList.remove('show');
    cartModal.setAttribute('aria-hidden','true');
  }

  if(cartBtn) cartBtn.addEventListener('click', openCart);
  if(closeCart) closeCart.addEventListener('click', closeCartFn);
  if(cartOverlay) cartOverlay.addEventListener('click', closeCartFn);
  if(clearBtn) clearBtn.addEventListener('click', function(){
    if(confirm('Vider le panier ?')) clearCart();
  });

  // Mobile nav toggle
  const navToggle = document.getElementById('nav-toggle');
  const mainNav = document.getElementById('main-nav');
  if(navToggle && mainNav){
    navToggle.addEventListener('click', function(){
      mainNav.classList.toggle('show');
    });
  }
});
