const products = [
  {id:1,name:'ไส้กรองน้ำมันเครื่อง',category:'เครื่องยนต์',code:'DC-ENG-001',price:280,tag:'ขายดี',image:'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=700&q=80'},
  {id:2,name:'ผ้าเบรกหน้า รุ่นมาตรฐาน',category:'ระบบเบรก',code:'DC-BRK-014',price:690,tag:'แนะนำ',image:'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=700&q=80'},
  {id:3,name:'โช้คอัพแก๊ส',category:'ช่วงล่าง',code:'DC-SUS-025',price:1450,tag:'คุณภาพดี',image:'https://images.unsplash.com/photo-1504222490345-c075b6008014?auto=format&fit=crop&w=700&q=80'},
  {id:4,name:'น้ำมันเครื่องดีเซล 5W-30',category:'ของเหลว',code:'DC-OIL-008',price:520,tag:'ยอดนิยม',image:'https://images.unsplash.com/photo-1635784063384-3b0b3a7f4b6b?auto=format&fit=crop&w=700&q=80'},
  {id:5,name:'ใบปัดน้ำฝนแบบไร้โครง',category:'อุปกรณ์ทั่วไป',code:'DC-ACC-031',price:190,tag:'คุ้มค่า',image:'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=700&q=80'},
  {id:6,name:'คอมเพรสเซอร์แอร์รถยนต์',category:'ระบบแอร์',code:'DC-AC-011',price:2350,tag:'แนะนำ',image:'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=700&q=80'},
  {id:7,name:'จานเบรกหน้า',category:'ระบบเบรก',code:'DC-BRK-019',price:1250,tag:'คุณภาพดี',image:'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=700&q=80'},
  {id:8,name:'หัวเทียนเครื่องยนต์',category:'เครื่องยนต์',code:'DC-ENG-017',price:350,tag:'ขายดี',image:'https://images.unsplash.com/photo-1504222490345-c075b6008014?auto=format&fit=crop&w=700&q=80'}
];

const productGrid = document.getElementById('product-grid');
const searchInput = document.getElementById('search-input');
const activeFilter = document.getElementById('active-filter');
const emptyState = document.getElementById('empty-state');
const cart = new Map();
let selectedCategory = 'ทั้งหมด';
let searchTerm = '';
let sortMode = 'featured';

const money = value => new Intl.NumberFormat('th-TH').format(value);

function renderProducts(){
  let list = products.filter(p => (selectedCategory === 'ทั้งหมด' || p.category === selectedCategory) && `${p.name} ${p.category} ${p.code}`.toLowerCase().includes(searchTerm.toLowerCase()));
  if(sortMode === 'low') list.sort((a,b)=>a.price-b.price);
  if(sortMode === 'high') list.sort((a,b)=>b.price-a.price);
  productGrid.innerHTML = list.map(p => `
    <article class="product-card">
      <div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy"><span class="product-badge">${p.tag}</span></div>
      <div class="product-info">
        <p class="product-category">${p.category}</p><h3>${p.name}</h3><div class="product-code">รหัสสินค้า: ${p.code}</div>
        <div class="product-bottom"><span class="price">฿${money(p.price)}</span><button class="add-button" data-add="${p.id}" aria-label="เพิ่ม ${p.name} ลงตะกร้า">+</button></div>
      </div>
    </article>`).join('');
  emptyState.hidden = list.length !== 0;
  activeFilter.textContent = `พบสินค้า ${list.length} รายการ${selectedCategory !== 'ทั้งหมด' ? ` · หมวดหมู่: ${selectedCategory}` : ''}${searchTerm ? ` · คำค้นหา: ${searchTerm}` : ''}`;
}

function updateCart(){
  const count = [...cart.values()].reduce((sum,item)=>sum+item.qty,0);
  const total = [...cart.values()].reduce((sum,item)=>sum+item.price*item.qty,0);
  document.getElementById('cart-count').textContent = count;
  document.getElementById('cart-total').textContent = `฿${money(total)}`;
  const cartItems = document.getElementById('cart-items');
  if(cart.size === 0){cartItems.innerHTML='<p class="cart-empty">ยังไม่มีสินค้าในตะกร้า</p>';return;}
  cartItems.innerHTML = [...cart.values()].map(item=>`
    <div class="cart-row"><div><h4>${item.name}</h4><small>฿${money(item.price)} / ชิ้น</small><div class="qty-controls"><button data-qty="${item.id}" data-change="-1" aria-label="ลดจำนวน">−</button><b>${item.qty}</b><button data-qty="${item.id}" data-change="1" aria-label="เพิ่มจำนวน">+</button><button class="remove-item" data-remove="${item.id}">ลบ</button></div></div><strong>฿${money(item.price*item.qty)}</strong></div>`).join('');
}

function showToast(message){
  const toast=document.getElementById('toast');toast.textContent=message;toast.classList.add('show');
  clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),2200);
}

function openCart(){document.getElementById('cart-drawer').classList.add('open');document.getElementById('cart-drawer').setAttribute('aria-hidden','false');document.getElementById('drawer-backdrop').classList.add('show');}
function closeCart(){document.getElementById('cart-drawer').classList.remove('open');document.getElementById('cart-drawer').setAttribute('aria-hidden','true');document.getElementById('drawer-backdrop').classList.remove('show');}

productGrid.addEventListener('click',event=>{
  const button=event.target.closest('[data-add]');if(!button)return;
  const product=products.find(p=>p.id===Number(button.dataset.add));
  if(!cart.has(product.id))cart.set(product.id,{...product,qty:0});
  cart.get(product.id).qty++;updateCart();showToast(`เพิ่ม ${product.name} ลงตะกร้าแล้ว`);
});

document.getElementById('cart-items').addEventListener('click',event=>{
  const qtyButton=event.target.closest('[data-qty]');
  const removeButton=event.target.closest('[data-remove]');
  if(removeButton){cart.delete(Number(removeButton.dataset.remove));updateCart();return;}
  if(qtyButton){const id=Number(qtyButton.dataset.qty);const item=cart.get(id);item.qty+=Number(qtyButton.dataset.change);if(item.qty<=0)cart.delete(id);updateCart();}
});

document.getElementById('category-grid').addEventListener('click',event=>{
  const button=event.target.closest('[data-category]');if(!button)return;
  selectedCategory=button.dataset.category;
  document.querySelectorAll('.category-card').forEach(card=>card.classList.toggle('selected',card===button));
  renderProducts();document.getElementById('products').scrollIntoView({behavior:'smooth'});
});

document.getElementById('search-form').addEventListener('submit',event=>{event.preventDefault();searchTerm=searchInput.value.trim();renderProducts();document.getElementById('products').scrollIntoView({behavior:'smooth'});});
searchInput.addEventListener('input',()=>{if(searchInput.value.trim()===''){searchTerm='';renderProducts();}});
document.getElementById('sort-select').addEventListener('change',event=>{sortMode=event.target.value;renderProducts();});
document.getElementById('open-cart').addEventListener('click',openCart);
document.getElementById('close-cart').addEventListener('click',closeCart);
document.getElementById('drawer-backdrop').addEventListener('click',closeCart);
document.getElementById('checkout-button').addEventListener('click',()=>{if(cart.size===0){showToast('กรุณาเลือกสินค้าก่อนสั่งซื้อ');return;}showToast('นี่คือเว็บไซต์ตัวอย่าง ยังไม่รองรับการชำระเงินจริง');});
document.getElementById('year').textContent=new Date().getFullYear();
renderProducts();updateCart();
