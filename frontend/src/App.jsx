import React, { useEffect, useMemo, useState } from 'react'
import {
  Search, ShoppingBag, Sparkles, Clock3, Star, Plus, Minus, X, ArrowRight,
  Leaf, Flame, ChefHat, PackageCheck, Utensils, SlidersHorizontal, Heart,
  MapPin, Phone, Trash2, Pencil, LayoutDashboard, ChevronRight, CheckCircle2
} from 'lucide-react'
import { getFoods, getOrders, placeOrder, recommend, createFood, updateFood, deleteFood, getAdminDashboard, updateOrderStatus } from './api'

const money = n => `₹${Number(n).toFixed(0)}`
const categories = ['All', 'Popular', 'Burgers', 'Pizza', 'Bowls', 'Asian', 'Healthy', 'Sides', 'Desserts', 'Drinks']
const emptyForm = { name:'', description:'', category:'Bowls', price:199, imageUrl:'', rating:4.5, prepMinutes:20, vegetarian:true, popular:false, available:true, tags:'' }

export default function App() {
  const [foods,setFoods] = useState([])
  const [orders,setOrders] = useState([])
  const [dashboard,setDashboard] = useState(null)
  const [loading,setLoading] = useState(true)
  const [error,setError] = useState('')
  const [active,setActive] = useState('All')
  const [search,setSearch] = useState('')
  const [cart,setCart] = useState({})
  const [panel,setPanel] = useState('')
  const [toast,setToast] = useState('')
  const [aiPrompt,setAiPrompt] = useState('')
  const [aiResult,setAiResult] = useState(null)
  const [aiLoading,setAiLoading] = useState(false)
  const [checkout,setCheckout] = useState({customerName:'',phone:'',address:''})
  const [placing,setPlacing] = useState(false)
  const [form,setForm] = useState(emptyForm)
  const [editing,setEditing] = useState(null)

  async function load() {
    try { setLoading(true); const [f,o] = await Promise.all([getFoods(),getOrders()]); setFoods(f); setOrders(o); setError('') }
    catch(e) { setError('Cannot connect to the local backend. Start Spring Boot and check MySQL settings.'); }
    finally { setLoading(false) }
  }
  useEffect(()=>{load()},[])
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),2600);return()=>clearTimeout(t)},[toast])

  const visible = useMemo(()=>foods.filter(f=>{
    const matchCat = active==='All' || (active==='Popular'?f.popular:f.category===active)
    const q=search.toLowerCase()
    return matchCat && (!q || `${f.name} ${f.description} ${f.tags||''}`.toLowerCase().includes(q))
  }),[foods,active,search])
  const cartItems = Object.entries(cart).map(([id,qty])=>({food:foods.find(f=>f.id===Number(id)),qty})).filter(x=>x.food)
  const count = cartItems.reduce((s,x)=>s+x.qty,0)
  const subtotal = cartItems.reduce((s,x)=>s+x.food.price*x.qty,0)
  const delivery = subtotal===0 || subtotal>=499 ? 0 : 29
  const total = subtotal+delivery

  function add(id){setCart(c=>({...c,[id]:(c[id]||0)+1}));setToast('Added to your bag')}
  function change(id,d){setCart(c=>{const n={...c},v=(n[id]||0)+d;if(v<=0)delete n[id];else n[id]=v;return n})}
  async function askAI(e){e.preventDefault();if(!aiPrompt.trim())return;setAiLoading(true);try{setAiResult(await recommend(aiPrompt))}catch{setToast('AI assistant is unavailable right now')}finally{setAiLoading(false)}}
  async function submitOrder(e){
    e.preventDefault(); if(!cartItems.length)return
    setPlacing(true)
    try{
      const order=await placeOrder({...checkout,items:cartItems.map(x=>({foodId:x.food.id,quantity:x.qty}))})
      setCart({});setPanel('success');setOrders(o=>[order,...o]);setCheckout({customerName:'',phone:'',address:''})
    }catch(e){setToast('Could not place order. Check your details and backend.')}
    finally{setPlacing(false)}
  }
  async function openDashboard(){setPanel('dashboard');try{setDashboard(await getAdminDashboard())}catch{setToast('Could not load admin dashboard')}}
  async function changeOrderStatus(id,status){try{const updated=await updateOrderStatus(id,status);setOrders(all=>all.map(o=>o.id===id?updated:o));setDashboard(await getAdminDashboard());setToast('Order status updated')}catch{setToast('Could not update order status')}}
  function openAdmin(food=null){setEditing(food?.id||null);setForm(food?{...food}:emptyForm);setPanel('admin')}
  async function saveFood(e){e.preventDefault();try{if(editing)await updateFood(editing,form);else await createFood(form);await load();setPanel('');setToast(editing?'Menu item updated':'New dish added')}catch{setToast('Could not save menu item')}}
  async function removeFood(id){if(!confirm('Delete this menu item?'))return;try{await deleteFood(id);await load();setToast('Menu item removed')}catch{setToast('Could not delete item')}}

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><Utensils size={19}/></span><span>foodie<span className="brand-dot">.</span><small>GOOD FOOD, GOOD MOOD</small></span></a>
      <nav className="desktop-nav"><a className="nav-active" href="#menu">Discover</a><a href="#how">How it works</a><button onClick={()=>setPanel('orders')}>My orders</button></nav>
      <div className="top-actions"><button className="admin-link" onClick={openDashboard}>Admin Dashboard</button><button className="bag-button" onClick={()=>setPanel('cart')}><ShoppingBag size={18}/><span>Bag</span><b>{count}</b></button></div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line"></span> FRESHLY MADE, JUST FOR YOU</div>
          <h1>Good food.<br/><em>Great mood.</em></h1>
          <p>Crave it. Tap it. Love it. Discover feel-good food made fresh and delivered to your door.</p>
          <div className="hero-buttons"><a className="primary-btn" href="#menu">Explore menu <ArrowRight size={17}/></a><button className="text-btn" onClick={()=>document.getElementById('ai')?.scrollIntoView({behavior:'smooth'})}><Sparkles size={17}/> Ask our AI chef</button></div>
          <div className="hero-proof"><div className="avatar-stack"><i>🥑</i><i>🍔</i><i>🍕</i></div><div><strong>4.9/5</strong><span>Loved by foodies everywhere</span></div><div className="proof-divider"></div><div><strong>25 min</strong><span>Average delivery</span></div></div>
        </div>
        <div className="hero-visual"><div className="hero-image-wrap"><img src="https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=1200" alt="Fresh colorful food bowl"/><div className="image-sticker"><span>✦</span><strong>Made with<br/>goodness</strong></div></div><div className="floating-note"><span className="note-icon"><Leaf size={18}/></span><div><b>Fresh ingredients</b><small>Always. No shortcuts.</small></div><CheckCircle2 size={18} className="note-check"/></div><div className="hero-orbit"></div></div>
      </section>

      <section className="benefit-strip" id="how"><div><span><ChefHat/></span><b>Chef-crafted</b><small>Made fresh to order</small></div><div><span><Leaf/></span><b>Feel-good food</b><small>Fresh, quality ingredients</small></div><div><span><Clock3/></span><b>Quick delivery</b><small>At your door in ~25 min</small></div><div><span><Heart/></span><b>Made with love</b><small>A little joy in every bite</small></div></section>

      <section className="menu-section" id="menu">
        <div className="section-heading"><div><div className="eyebrow">THE GOOD STUFF</div><h2>Find your <em>happy plate.</em></h2><p>Made fresh. Packed with flavour. Always worth the bite.</p></div><div className="menu-search"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search dishes, ingredients..."/><SlidersHorizontal size={17}/></div></div>
        <div className="category-row">{categories.map(c=><button key={c} className={active===c?'category active':'category'} onClick={()=>setActive(c)}>{c==='Popular'&&<Flame size={14}/>} {c}</button>)}</div>
        {error&&<div className="error-banner">{error} <button onClick={load}>Retry</button></div>}
        {loading?<div className="loading">Preparing the menu<span>•••</span></div>:<div className="food-grid">{visible.map(f=><FoodCard key={f.id} food={f} onAdd={add} onAdmin={()=>openAdmin(f)}/>)}</div>}
        {!loading&&!visible.length&&<div className="empty-state">No dishes found. Try another search or category.</div>}
      </section>

      <section className="ai-section" id="ai"><div className="ai-decoration">✳</div><div className="ai-copy"><div className="eyebrow light">A LITTLE FOOD MAGIC</div><h2>Not sure what<br/>you're <em>craving?</em></h2><p>Tell our AI chef what you're in the mood for. We'll find your next favourite from the menu.</p><div className="ai-tags"><span>🌶️ Something spicy</span><span>🥗 Light & healthy</span><span>💸 Under ₹200</span></div></div><div className="ai-card"><div className="ai-card-top"><div className="ai-avatar"><Sparkles size={20}/></div><div><b>Chef Foodie</b><small>Your personal food guide</small></div><span className="online-dot"></span></div><div className="chat-bubble">Hey there! 👋 Tell me what you're craving and I'll find something delicious.</div><form onSubmit={askAI} className="ai-input"><input value={aiPrompt} onChange={e=>setAiPrompt(e.target.value)} placeholder="e.g. spicy vegetarian under ₹200..."/><button disabled={aiLoading}>{aiLoading?'...':<ArrowRight size={18}/>}</button></form>{aiResult&&<div className="ai-answer"><p>{aiResult.message}</p><div className="ai-picks">{aiResult.recommendations?.map(f=><button key={f.id} onClick={()=>{add(f.id);document.getElementById('menu')?.scrollIntoView({behavior:'smooth'})}}><span>{f.name}</span><b>{money(f.price)} +</b></button>)}</div></div>}<div className="ai-powered">✦ {aiResult?.mode==='GROQ'?'GROQ AI · MENU-GROUNDED':'BUILT-IN SMART MATCHING · LOCAL MODE'}</div></div></section>

      <section className="bottom-cta"><div><span className="cta-spark">✦</span><h2>Your next favourite<br/><em>is one tap away.</em></h2></div><button className="primary-btn" onClick={()=>document.getElementById('menu')?.scrollIntoView({behavior:'smooth'})}>Order something lovely <ArrowRight size={17}/></button></section>
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Utensils size={17}/></span><span>foodie<span className="brand-dot">.</span><small>GOOD FOOD, GOOD MOOD</small></span></a><span>Fresh food. Happy people. © 2026 Foodie.</span><span>Made for your cravings <span className="heart">♥</span></span></footer>

    {panel&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setPanel('')}}>
      <aside className={`drawer ${panel==='success'?'success-drawer':''}`}>
        <div className="drawer-head"><div><span className="eyebrow">FOODIE / {panel.toUpperCase()}</span><h3>{panel==='cart'?'Your bag':panel==='checkout'?'Almost there!':panel==='orders'?'Your orders':panel==='admin'?'Menu studio':panel==='dashboard'?'Admin overview':'Order confirmed'}</h3></div><button className="icon-button" onClick={()=>setPanel('')}><X/></button></div>
        {panel==='dashboard'&&<div className="drawer-content dashboard-content">
          <p className="admin-note">Local admin overview. This demo dashboard is not protected by login yet; do not expose it publicly.</p>
          <div className="dashboard-stats">
            <div><small>Total orders</small><strong>{dashboard?.totalOrders??'—'}</strong></div>
            <div><small>Today's orders</small><strong>{dashboard?.todayOrders??'—'}</strong></div>
            <div><small>Recorded revenue</small><strong>{dashboard?money(dashboard.revenue):'—'}</strong></div>
            <div><small>Menu items</small><strong>{dashboard?.foodCount??foods.length}</strong></div>
          </div>
          <div className="dashboard-heading"><b>Order management</b><button type="button" onClick={()=>openAdmin()}>Manage menu</button></div>
          {orders.length?orders.map(o=><div className="admin-order" key={o.id}><div><b>Order #{o.id}</b><small>{o.customerName} · {money(o.total)}</small></div><select value={o.status} onChange={e=>changeOrderStatus(o.id,e.target.value)}><option value="CONFIRMED">Confirmed</option><option value="PREPARING">Preparing</option><option value="OUT_FOR_DELIVERY">Out for delivery</option><option value="DELIVERED">Delivered</option><option value="CANCELLED">Cancelled</option></select></div>):<p className="admin-note">No orders yet.</p>}
          <button className="primary-btn full" type="button" onClick={async()=>{await load();try{setDashboard(await getAdminDashboard())}catch{}}}>Refresh dashboard</button>
        </div>}
        {panel==='cart'&&<><div className="drawer-content">{cartItems.length?cartItems.map(({food,qty})=><div className="cart-row" key={food.id}><img src={food.imageUrl} alt=""/><div className="cart-info"><b>{food.name}</b><small>{money(food.price)}</small><div className="qty-control"><button onClick={()=>change(food.id,-1)}><Minus size={13}/></button><span>{qty}</span><button onClick={()=>change(food.id,1)}><Plus size={13}/></button></div></div><strong>{money(food.price*qty)}</strong></div>):<div className="empty-cart"><ShoppingBag size={35}/><h4>Your bag is taking a nap.</h4><p>Add something delicious to wake it up.</p><button className="primary-btn" onClick={()=>setPanel('')}>Explore menu</button></div>}</div>{cartItems.length>0&&<div className="drawer-bottom"><div className="bill-line"><span>Subtotal</span><b>{money(subtotal)}</b></div><div className="bill-line"><span>Delivery</span><b>{delivery?money(delivery):'FREE'}</b></div><div className="bill-line total"><span>Total</span><b>{money(total)}</b></div><button className="primary-btn full" onClick={()=>setPanel('checkout')}>Continue to checkout <ArrowRight size={17}/></button><small className="free-delivery">{subtotal>=499?'You unlocked free delivery!':'Free delivery on orders above ₹499'}</small></div>}</>}
        {panel==='checkout'&&<form className="checkout-form" onSubmit={submitOrder}><div className="checkout-summary"><span>Order total</span><strong>{money(total)}</strong></div><label>Your name<input required value={checkout.customerName} onChange={e=>setCheckout({...checkout,customerName:e.target.value})} placeholder="e.g. Aditi Sharma"/></label><label>Phone number<input required pattern="[0-9+ -]{10,15}" value={checkout.phone} onChange={e=>setCheckout({...checkout,phone:e.target.value})} placeholder="10-digit mobile number"/></label><label>Delivery address<textarea required rows="3" value={checkout.address} onChange={e=>setCheckout({...checkout,address:e.target.value})} placeholder="House / street / area / city"/></label><div className="payment-note">💳 Payment at delivery · Demo checkout</div><button disabled={placing} className="primary-btn full">{placing?'Placing order...':<>Place my order <ArrowRight size={17}/></>}</button></form>}
        {panel==='success'&&<div className="success-content"><div className="success-icon"><PackageCheck size={40}/></div><h2>It's official.<br/><em>Good food is coming!</em></h2><p>Your order has been placed successfully. The kitchen is getting to work.</p><div className="success-detail">Order #{orders[0]?.id||'—'} <span>·</span> {money(orders[0]?.total||total)}</div><button className="primary-btn full" onClick={()=>setPanel('orders')}>View my orders</button><button className="text-btn centered" onClick={()=>setPanel('')}>Back to menu</button></div>}
        {panel==='orders'&&<div className="drawer-content">{orders.length?orders.map(o=><div className="order-card" key={o.id}><div className="order-top"><b>Order #{o.id}</b><span className="status-pill">{o.status}</span></div><small>{o.createdAt?.replace('T',' ').slice(0,16)||'Just now'}</small><div className="order-items">{o.items?.map(i=><span key={i.id}>{i.quantity} × {i.foodName}</span>)}</div><div className="order-total"><span>Total paid at delivery</span><b>{money(o.total)}</b></div></div>):<div className="empty-cart"><PackageCheck size={35}/><h4>No orders yet</h4><p>Your delicious journey starts here.</p></div>}</div>}
        {panel==='admin'&&<form className="checkout-form admin-form" onSubmit={saveFood}><p className="admin-note">Local demo admin · Add or update dishes in your MySQL menu.</p><label>Dish name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Description<textarea required rows="2" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><div className="form-two"><label>Category<input required value={form.category} onChange={e=>setForm({...form,category:e.target.value})}/></label><label>Price (₹)<input type="number" min="1" required value={form.price} onChange={e=>setForm({...form,price:Number(e.target.value)})}/></label></div><label>Image URL<input value={form.imageUrl} onChange={e=>setForm({...form,imageUrl:e.target.value})}/></label><label>Tags<input value={form.tags||''} onChange={e=>setForm({...form,tags:e.target.value})} placeholder="spicy, paneer, healthy"/></label><div className="form-checks"><label><input type="checkbox" checked={form.vegetarian} onChange={e=>setForm({...form,vegetarian:e.target.checked})}/> Vegetarian</label><label><input type="checkbox" checked={form.popular} onChange={e=>setForm({...form,popular:e.target.checked})}/> Popular</label></div><button className="primary-btn full">{editing?'Save changes':'Add to menu'}</button>{editing&&<button type="button" className="delete-btn" onClick={()=>removeFood(editing)}><Trash2 size={15}/> Delete this dish</button>}<div className="admin-list"><b>Current menu</b>{foods.map(f=><div key={f.id}><span>{f.name}</span><button type="button" onClick={()=>openAdmin(f)}><Pencil size={14}/></button></div>)}</div></form>}
      </aside>
    </div>}
    {toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
  </div>
}

function FoodCard({food,onAdd,onAdmin}){
  return <article className="food-card"><div className="food-photo"><img src={food.imageUrl} alt={food.name} loading="lazy"/>{food.popular&&<span className="popular-badge"><Flame size={12}/> FAN FAVOURITE</span>}<button className="quick-add" onClick={()=>onAdd(food.id)} aria-label={`Add ${food.name}`}><Plus size={19}/></button></div><div className="food-details"><div className="food-meta"><span>{food.category}</span><span className="rating"><Star size={13} fill="currentColor"/> {food.rating}</span></div><h3>{food.name}</h3><p>{food.description}</p><div className="food-bottom"><strong>{money(food.price)}</strong><span><Clock3 size={13}/> {food.prepMinutes} min</span></div></div></article>
}
