const categories=[
{name:'Fruits',icon:'🍎',bg:'#fff1dc'},
{name:'Vegetables',icon:'🥦',bg:'#eaf6df'},
{name:'Dairy',icon:'🥛',bg:'#edf3ff'},
{name:'Snacks',icon:'🍿',bg:'#fff0df'},
{name:'Bakery',icon:'🥐',bg:'#f5ebda'},
{name:'Beverages',icon:'🧃',bg:'#ffe6ea'}
];

const products=[
{name:'Fresh Strawberries',unit:'250 g',price:149,old:199,emoji:'🍓',category:'Fruits',tag:'10% OFF'},
{name:'Banana Robusta',unit:'1 kg',price:62,old:75,emoji:'🍌',category:'Fruits',tag:'SAVE ₹13'},
{name:'Farm Tomatoes',unit:'500 g',price:38,old:45,emoji:'🍅',category:'Vegetables',tag:'FRESH'},
{name:'Green Capsicum',unit:'250 g',price:44,old:55,emoji:'🫑',category:'Vegetables',tag:'NEW'},
{name:'Amul Gold Milk',unit:'1 litre',price:68,old:72,emoji:'🥛',category:'Dairy',tag:'BESTSELLER'},
{name:'Greek Yogurt',unit:'400 g',price:89,old:110,emoji:'🥣',category:'Dairy',tag:'12% OFF'},
{name:'Salted Popcorn',unit:'70 g',price:55,old:65,emoji:'🍿',category:'Snacks',tag:'QUICK BITE'},
{name:'Chocolate Cookies',unit:'150 g',price:99,old:120,emoji:'🍪',category:'Bakery',tag:'15% OFF'},
{name:'Orange Juice',unit:'1 litre',price:110,old:125,emoji:'🧃',category:'Beverages',tag:'FRESH'},
{name:'Sourdough Bread',unit:'400 g',price:85,old:95,emoji:'🍞',category:'Bakery',tag:'HOT'},
{name:'Avocado',unit:'2 pieces',price:180,old:220,emoji:'🥑',category:'Fruits',tag:'PREMIUM'},
{name:'Fresh Spinach',unit:'250 g',price:30,old:38,emoji:'🥬',category:'Vegetables',tag:'ORGANIC'}
];

let cart={};
let activeCategory='All';

const categoryList=document.queryElementById('categoryList');
const productGrid=document.getElementById('productGrid');
const filterPills=document.getElementById('filterPills');

function renderCategories(){
  categoryList.innerHTML=categories.map(c=>`<button class="category-card" style="--cat-bg:${c.bg}" data-category="${c.name}"><span>${c.icon}</span>${c.name}</button>`).join('');
  document.querySelectorAll('.category-card').forEach(button=>button.addEventListener('click',()=>setCategory(button.dataset.category)));
}

function renderFilters(){
  const filters=['All',...categories.map(c=>c.name)];
  filterPills.innerHTML=filters.map(f=>`<button class="${f===activeCategory?'active':''}" data-filter="${f}">${f}</button>`).join('');
  document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>setCategory(button.dataset.filter)));
}

function setCategory(category){
  activeCategory=category;
  renderFilters();
  renderProducts();
  document.getElementById('products').scrollIntoView({behavior:'smooth'});
}

function renderProducts(){
  const search=document.getElementById('searchInput').value.trim().toLowerCase();
  const filtered=products.filter(p=>
    (activeCategory==='All'||p.category===activeCategory)&&
    (!search||p.name.toLowerCase().includes(search)||p.category.toLowerCase().includes(search))
  );
  document.getElementById('emptyState').hidden=filtered.length>0;
  productGrid.innerHTML=filtered.map(p=>{
    const qty=cart[p.name]||0;
    return `<article class="product-card">
      <span class="delivery-tag">⚡ 10 MINS</span>
      <div class="product-image">${p.emoji}</div>
      <h3>${p.name}</h3>
      <span class="unit">${p.unit}</span>
      <div class="price-row">
        <div><strong>₹${p.price}</strong><span class="old">₹${p.old}</span></div>
        ${qty?`<div class="quantity"><button data-action="minus" data-name="${p.name}" aria-label="Remove">−</button><b>${qty}</b><button data-action="plus" data-name="${p.name}" aria-label="Add">+</button></div>`:`<button class="add-button" data-action="plus" data-name="${p.name}">ADD</button>`}
      </div>
    </article>`;
  }).join('');
}

function updateCart(){
  const entries=Object.entries(cart).filter(([,qty])=>qty>0);
  const cartItems=document.getElementById('cartItems');
  let total=0,count=0;
  cartItems.innerHTML=entries.map(([name,qty])=>{
    const product=products.find(p=>p.name===name);
    total+=product.price*qty;count+=qty;
    return `<div class="cart-row"><div class="cart-emoji">${product.emoji}</div><div class="cart-row-info"><strong>${name}</strong><span>${product.unit} · ₹${product.price*qty}</span></div><div class="quantity"><button data-cart-action="minus" data-name="${name}">−</button><b>${qty}</b><button data-cart-action="plus" data-name="${name}">+</button></div></div>`;
  }).join('')||'<p class="empty-state">Your cart is empty</p>';
  document.getElementById('cartTotal').textContent=`₹${total}`;
  document.getElementById('cartLabel').innerHTML=`<strong>My Cart</strong><small>${count} item${count===1?'':'s'} · ₹${total}</small>`;
}

function changeQuantity(name,delta){
  cart[name]=(cart[name]||0)+delta;
  if(cart[name]<=0)delete cart[name];
  renderProducts();updateCart();
  if(delta>0)showToast();
}

function showToast(){
  const toast=document.getElementById('toast');
  toast.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),900);
}

const drawer=document.getElementById('cartDrawer');
const overlay=document.getElementById('overlay');
function toggleCart(open){drawer.classList.toggle('open',open);overlay.classList.toggle('open',open);drawer.setAttribute('aria-hidden',String(!open))}

document.addEventListener('click',event=>{
  const add=event.target.closest('[data-action]');
  if(add)changeQuantity(add.dataset.name,add.dataset.action==='plus'?1:-1);
  const cartAction=event.target.closest('[data-cart-action]');
  if(cartAction)changeQuantity(cartAction.dataset.name,cartAction.dataset.cartAction==='plus'?1:-1);
});
document.getElementById('searchInput').addEventListener('input',renderProducts);
document.getElementById('cartButton').addEventListener('click',()=>toggleCart(true));
document.getElementById('closeCart').addEventListener('click',()=>toggleCart(false));
overlay.addEventListener('click',()=>toggleCart(false));
document.querySelectorAll('[data-scroll]').forEach(button=>button.addEventListener('click',()=>document.getElementById(button.dataset.scroll).scrollIntoView({behavior:'smooth'})));
document.getElementById('viewAll').addEventListener('click',()=>setCategory('All'));
document.addEventListener('keydown',event=>{if(event.key==='/'&&document.activeElement.tagName!=='INPUT'){event.prevent;document.getElementById('searchInput').focus()}if(event.key==='Escape')toggleCart(false)});

renderCategories();renderFilters();renderProducts();updateCart();
