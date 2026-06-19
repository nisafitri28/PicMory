/* PicMory Web Prototype
 * Vanilla HTML, CSS, and JavaScript.
 * Demo data is stored locally in the browser through localStorage.
 */

const STORAGE_KEY = 'picmory-web-state-v2';
const app = document.getElementById('app');
const galleryInput = document.getElementById('hidden-gallery-input');
const proofInput = document.getElementById('hidden-proof-input');
let currentRoute = 'splash';
let currentParams = {};
let activeModal = null;
let cameraStream = null;
let cameraFacing = 'user';
let cameraCaptures = [];
let cameraBusy = false;
let onboardingPage = 0;

const orderStatuses = [
  ['waitingPayment', 'Menunggu Pembayaran', '⏳'],
  ['paymentSuccess', 'Pembayaran Berhasil', '✅'],
  ['accepted', 'Pesanan Diterima', '📋'],
  ['printing', 'Sedang Dicetak', '🖨️'],
  ['packing', 'Sedang Dikemas', '📦'],
  ['shipped', 'Dikirim', '🚚'],
  ['completed', 'Selesai', '🎉'],
  ['cancelled', 'Dibatalkan', '❌'],
];

const shippingMethods = [
  { id: 'reg', courier: 'JNE', service: 'Reguler', estimate: '2-4 hari', price: 15000 },
  { id: 'exp', courier: 'J&T', service: 'Ekspres', estimate: '1-2 hari', price: 24000 },
  { id: 'sd', courier: 'GoSend', service: 'Same Day', estimate: '6-8 jam', price: 36000 },
];

const layouts = [
  { id:'polaroid', name:'1 Foto Polaroid', count:1, icon:'▣', aspect:.76 },
  { id:'double', name:'2 Foto', count:2, icon:'▤', aspect:.72 },
  { id:'triple', name:'3 Foto', count:3, icon:'☷', aspect:.65 },
  { id:'quad', name:'4 Foto', count:4, icon:'▦', aspect:.72 },
  { id:'six', name:'6 Foto', count:6, icon:'▦', aspect:.68 },
  { id:'strip', name:'Photostrip Vertikal', count:4, icon:'▥', aspect:.36 },
  { id:'square', name:'Square Collage', count:4, icon:'□', aspect:1 },
  { id:'card', name:'Photo Card', count:2, icon:'▣', aspect:.68 },
];

const premiumPlans = {
  monthly: {
    id:'monthly', name:'Bulanan', price:19000, durationDays:30,
    suffix:'/bulan', description:'Fleksibel dan dapat dihentikan kapan saja.'
  },
  yearly: {
    id:'yearly', name:'Tahunan', price:149000, durationDays:365,
    suffix:'/tahun', oldPrice:228000, badge:'Hemat 35%', description:'Pilihan paling hemat untuk satu tahun.'
  }
};

function seedFrames() {
  return [
    {id:'f1',name:'Blush Editorial',category:'Editorial',colors:['#E8A7B8','#FFF4F6'],accent:'#8C3F5B',emoji:'✦',pattern:'editorial',variant:'strip',premium:false,popular:true,seasonal:false,favorite:false,new:true,tags:['Soft','Modern']},
    {id:'f2',name:'Nordic Cloud',category:'Korean Style',colors:['#9FC6E7','#F3F8FC'],accent:'#3E6F96',emoji:'☁',pattern:'cloud',variant:'polaroid',premium:false,popular:true,seasonal:false,favorite:false,new:false,tags:['Clean','Korean']},
    {id:'f3',name:'Lavender Archive',category:'Couple',colors:['#9B87C8','#F5F1FB'],accent:'#58477E',emoji:'♥',pattern:'archive',variant:'collage',premium:true,popular:true,seasonal:false,favorite:false,new:false,tags:['Romantic','Premium']},
    {id:'f4',name:'Peach Ribbon Club',category:'Bestie',colors:['#F4A78F','#FFF2EC'],accent:'#A84F45',emoji:'⌁',pattern:'ribbon',variant:'strip',premium:false,popular:true,seasonal:false,favorite:false,new:true,tags:['Playful','Bestie']},
    {id:'f5',name:'Golden Birthday',category:'Birthday',colors:['#E7BD68','#FFF8E8'],accent:'#8F681B',emoji:'✷',pattern:'confetti',variant:'square',premium:false,popular:false,seasonal:false,favorite:false,new:false,tags:['Party','Warm']},
    {id:'f6',name:'Graduation Noir',category:'Graduation',colors:['#20242C','#F2E4B7'],accent:'#D7B75F',emoji:'◆',pattern:'noir',variant:'ticket',premium:true,popular:true,seasonal:false,favorite:false,new:true,tags:['Formal','Luxury']},
    {id:'f7',name:'Museum White',category:'Minimalist',colors:['#F5F3EF','#FFFFFF'],accent:'#232323',emoji:'·',pattern:'museum',variant:'polaroid',premium:false,popular:true,seasonal:false,favorite:false,new:false,tags:['Minimal','Timeless']},
    {id:'f8',name:'Analog 35',category:'Vintage',colors:['#7B5E4A','#F4E6CF'],accent:'#3D2D23',emoji:'35',pattern:'film',variant:'strip',premium:true,popular:true,seasonal:false,favorite:false,new:false,tags:['Film','Retro']},
    {id:'f9',name:'Bunny Soda Pop',category:'Cute',colors:['#F0A8C5','#FFF2F8'],accent:'#8E3F67',emoji:'♡',pattern:'bubble',variant:'square',premium:false,popular:false,seasonal:false,favorite:false,new:true,tags:['Cute','Pastel']},
    {id:'f10',name:'Ivory Vow',category:'Wedding',colors:['#E7DDC8','#FFFEFA'],accent:'#7A6847',emoji:'◇',pattern:'wedding',variant:'postcard',premium:true,popular:true,seasonal:false,favorite:false,new:false,tags:['Elegant','Wedding']},
    {id:'f11',name:'Classic Polaroid',category:'Polaroid',colors:['#F8F8F6','#FFFFFF'],accent:'#343434',emoji:'PM',pattern:'classic',variant:'polaroid',premium:false,popular:false,seasonal:false,favorite:false,new:false,tags:['Classic','Simple']},
    {id:'f12',name:'Midnight Spark',category:'Event',colors:['#1B2340','#D7E5FF'],accent:'#8FB5FF',emoji:'✦',pattern:'stars',variant:'ticket',premium:true,popular:true,seasonal:true,favorite:false,new:false,tags:['Night','Event']},
    {id:'f13',name:'Matcha Notes',category:'Aesthetic',colors:['#A8B99A','#F5F8EF'],accent:'#52664A',emoji:'葉',pattern:'paper',variant:'collage',premium:false,popular:true,seasonal:false,favorite:false,new:true,tags:['Calm','Journal']},
    {id:'f14',name:'Cherry Picnic',category:'Bestie',colors:['#D94F66','#FFF1F2'],accent:'#7B2536',emoji:'●',pattern:'gingham',variant:'square',premium:false,popular:false,seasonal:false,favorite:false,new:false,tags:['Picnic','Fun']},
    {id:'f15',name:'Monochrome Studio',category:'Editorial',colors:['#171717','#F5F5F3'],accent:'#111111',emoji:'M',pattern:'mono',variant:'postcard',premium:true,popular:true,seasonal:false,favorite:false,new:false,tags:['Bold','Editorial']},
    {id:'f16',name:'Ocean Postcard',category:'Travel',colors:['#4F91B8','#EAF7FB'],accent:'#245C78',emoji:'≈',pattern:'waves',variant:'postcard',premium:false,popular:false,seasonal:false,favorite:false,new:true,tags:['Travel','Fresh']},
    {id:'f17',name:'Sakura Diary',category:'Korean Style',colors:['#E6A8B5','#FFF5F7'],accent:'#965365',emoji:'花',pattern:'sakura',variant:'collage',premium:true,popular:true,seasonal:true,favorite:false,new:false,tags:['Sakura','Diary']},
    {id:'f18',name:'Y2K Chrome',category:'Aesthetic',colors:['#A9B7CE','#F7F8FC'],accent:'#43506A',emoji:'✧',pattern:'chrome',variant:'ticket',premium:true,popular:true,seasonal:false,favorite:false,new:true,tags:['Y2K','Chrome']},
    {id:'f19',name:'Botanical Press',category:'Botanical',colors:['#6F8A70','#F4F7EF'],accent:'#415642',emoji:'❧',pattern:'botanical',variant:'polaroid',premium:false,popular:false,seasonal:false,favorite:false,new:false,tags:['Nature','Organic']},
    {id:'f20',name:'Coffee Film Roll',category:'Vintage',colors:['#8B684D','#F7EBDD'],accent:'#4E3726',emoji:'C',pattern:'coffee',variant:'strip',premium:false,popular:false,seasonal:false,favorite:false,new:false,tags:['Coffee','Film']},
    {id:'f21',name:'Celestial Blue',category:'Couple',colors:['#5A6FA8','#EDF1FF'],accent:'#2C3E73',emoji:'☾',pattern:'celestial',variant:'square',premium:true,popular:false,seasonal:false,favorite:false,new:true,tags:['Moon','Dreamy']},
    {id:'f22',name:'Ramadan Glow',category:'Seasonal',colors:['#214D43','#F5E9C8'],accent:'#C6A75A',emoji:'☾',pattern:'ramadan',variant:'postcard',premium:false,popular:true,seasonal:true,favorite:false,new:false,tags:['Ramadan','Warm']},
    {id:'f23',name:'Eid Keepsake',category:'Seasonal',colors:['#5C806D','#FFF9E9'],accent:'#9D7D32',emoji:'✦',pattern:'eid',variant:'collage',premium:true,popular:false,seasonal:true,favorite:false,new:true,tags:['Eid','Family']},
    {id:'f24',name:'Corporate Clean',category:'Corporate',colors:['#294B70','#F2F6FA'],accent:'#17324D',emoji:'P',pattern:'corporate',variant:'ticket',premium:false,popular:false,seasonal:false,favorite:false,new:false,tags:['Brand','Professional']},
    {id:'f25',name:'Passport Stamps',category:'Travel',colors:['#C96A4A','#FFF4E8'],accent:'#77402E',emoji:'✈',pattern:'stamp',variant:'postcard',premium:true,popular:true,seasonal:false,favorite:false,new:true,tags:['Trip','Postcard']},
    {id:'f26',name:'Baby Blue Story',category:'Cute',colors:['#9DC5E4','#F4FAFF'],accent:'#3D7097',emoji:'✿',pattern:'storybook',variant:'polaroid',premium:false,popular:false,seasonal:false,favorite:false,new:false,tags:['Baby','Soft']},
    {id:'f27',name:'Festival Wristband',category:'Event',colors:['#7B4BC4','#FFF0D8'],accent:'#4D238B',emoji:'LIVE',pattern:'festival',variant:'ticket',premium:true,popular:false,seasonal:true,favorite:false,new:true,tags:['Music','Festival']},
    {id:'f28',name:'Varsity Club',category:'Event',colors:['#B63B46','#F7E9D3'],accent:'#6B1F27',emoji:'24',pattern:'varsity',variant:'square',premium:false,popular:false,seasonal:false,favorite:false,new:false,tags:['Sport','Club']},
    {id:'f29',name:'Terrazzo Joy',category:'Aesthetic',colors:['#D88F78','#FFF4ED'],accent:'#744337',emoji:'✺',pattern:'terrazzo',variant:'collage',premium:false,popular:false,seasonal:false,favorite:false,new:true,tags:['Colorful','Modern']},
    {id:'f30',name:'Royal Emerald',category:'Wedding',colors:['#164E48','#F4E8C7'],accent:'#C5A75B',emoji:'R',pattern:'royal',variant:'postcard',premium:true,popular:false,seasonal:false,favorite:false,new:true,tags:['Royal','Luxury']},
  ];
}

function seedProducts() {
  return [
    {id:'p1',name:'Photostrip',description:'Strip foto estetik untuk dompet, scrapbook, atau hadiah kecil.',emoji:'🎞️',sizes:['5 x 15 cm','6 x 18 cm'],papers:['Glossy 230 gsm','Matte 230 gsm'],price:12000,estimate:'1-2 hari kerja',active:true},
    {id:'p2',name:'Polaroid Print',description:'Cetak bergaya polaroid dengan ruang caption yang manis.',emoji:'🖼️',sizes:['8 x 10 cm','9 x 12 cm'],papers:['Matte 230 gsm','Premium textured'],price:18000,estimate:'1-2 hari kerja',active:true},
    {id:'p3',name:'Photo Card',description:'Photo card premium untuk koleksi, hadiah, dan event kecil.',emoji:'💌',sizes:['5.5 x 8.5 cm','6 x 9 cm'],papers:['Art carton 260 gsm','Laminasi doff'],price:22000,estimate:'2-3 hari kerja',active:true},
    {id:'p4',name:'Sticker Photo',description:'Sticker foto lucu untuk laptop, journal, dan hadiah.',emoji:'🌟',sizes:['A6','A5'],papers:['Sticker glossy','Sticker matte'],price:16000,estimate:'2-3 hari kerja',active:true},
    {id:'p5',name:'Mini Print Package',description:'Paket mini print berisi kombinasi photostrip dan polaroid.',emoji:'🎁',sizes:['Mini pack','Bestie pack'],papers:['Mixed premium paper'],price:39000,estimate:'2-4 hari kerja',active:true},
  ];
}

function defaultState() {
  return {
    onboardingDone: false,
    loggedIn: false,
    adminLoggedIn: false,
    profile: {name:'Alya Putri',shortName:'Alya',email:'alya@picmory.app',phone:'081234567890',photo:''},
    subscription: {status:'inactive',plan:null,startedAt:null,expiresAt:null,autoRenew:true,paymentMethod:'QRIS'},
    frames: seedFrames(),
    products: seedProducts(),
    selectedFrameId:'f1',
    selectedLayoutId:'strip',
    selectedPhotos:[],
    photoStyle:{filter:'natural',text:'Our Memories',sticker:'✨',background:'#fff8f5'},
    album:[],
    cart:[],
    addresses:[{id:'addr-1',recipient:'Alya Putri',phone:'081234567890',province:'DI Yogyakarta',city:'Kota Yogyakarta',district:'Gondokusuman',postalCode:'55221',fullAddress:'Jl. Kenangan Manis No. 18',note:'Titip ke satpam jika tidak ada orang.',primary:true}],
    selectedAddressId:'addr-1',
    selectedShippingId:'reg',
    selectedPayment:'QRIS',
    paymentProof:null,
    orders:[],
    notifications:[
      {id:'n1',title:'Selamat datang di PicMory',body:'Buat momen kecilmu jadi lebih berkesan dengan frame aesthetic pilihanmu.',createdAt:new Date().toISOString(),read:false},
      {id:'n2',title:'Frame baru tersedia',body:'Community Night hadir untuk event kecil dan aktivitas komunitas.',createdAt:new Date().toISOString(),read:false},
    ]
  };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return defaultState();
    const base = defaultState();
    return {...base, ...saved, profile:{...base.profile,...saved.profile}, subscription:{...base.subscription,...saved.subscription}, photoStyle:{...base.photoStyle,...saved.photoStyle}};
  } catch (error) {
    console.warn('State PicMory tidak dapat dibaca:', error);
    return defaultState();
  }
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('Penyimpanan browser penuh:', error);
    toast('Penyimpanan browser hampir penuh. Hapus beberapa foto album jika diperlukan.');
  }
}

function resetDemo() {
  if (!confirm('Reset semua data demo PicMory di browser ini?')) return;
  localStorage.removeItem(STORAGE_KEY);
  state = defaultState();
  navigate('login');
  toast('Data demo berhasil direset.');
}

function uid(prefix='id') { return `${prefix}-${Date.now()}-${Math.floor(Math.random()*9999)}`; }
function money(value) { return `Rp${Number(value || 0).toLocaleString('id-ID')}`; }
function dateTime(value) { return new Date(value).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'}); }
function dateOnly(value) { return new Date(value).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}); }
function e(value='') { return String(value).replace(/[&<>'"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#039;','"':'&quot;'}[ch])); }
function selectedFrame() { return state.frames.find(x=>x.id===state.selectedFrameId) || state.frames[0]; }
function selectedLayout() { return layouts.find(x=>x.id===state.selectedLayoutId) || layouts[5]; }
function selectedAddress() { return state.addresses.find(x=>x.id===state.selectedAddressId) || state.addresses[0]; }
function selectedShipping() { return shippingMethods.find(x=>x.id===state.selectedShippingId) || shippingMethods[0]; }
function getProduct(id) { return state.products.find(x=>x.id===id); }
function getMemory(id) { return state.album.find(x=>x.id===id); }
function getOrder(id) { return state.orders.find(x=>x.id===id); }
function statusMeta(key) { return orderStatuses.find(x=>x[0]===key) || orderStatuses[0]; }
function cartTotal() { return state.cart.reduce((sum,item)=>sum+(getProduct(item.productId)?.price||0)*item.qty,0); }
function cartCount() { return state.cart.reduce((sum,item)=>sum+item.qty,0); }
function unreadCount() { return state.notifications.filter(n=>!n.read).length; }
function isPremiumActive() {
  const subscription=state.subscription||{};
  if(subscription.status!=='active'||!subscription.expiresAt)return false;
  return new Date(subscription.expiresAt).getTime()>Date.now();
}
function premiumFrameLocked(frame){return Boolean(frame?.premium&&!isPremiumActive());}
function currentPremiumPlan(){return premiumPlans[state.subscription?.plan]||null;}
function premiumFrameCount(){return state.frames.filter(frame=>frame.premium).length;}
function premiumDaysLeft(){
  if(!isPremiumActive())return 0;
  return Math.max(1,Math.ceil((new Date(state.subscription.expiresAt).getTime()-Date.now())/86400000));
}
function premiumExpiryLabel(){return isPremiumActive()?dateOnly(state.subscription.expiresAt):'Belum aktif';}

function toast(message) {
  const root = document.getElementById('toast-root');
  const node = document.createElement('div');
  node.className = 'toast';
  node.textContent = message;
  root.appendChild(node);
  setTimeout(()=>node.remove(),3300);
}

function showModal(html, centered=false) {
  closeModal();
  activeModal = document.createElement('div');
  activeModal.className='modal-backdrop';
  activeModal.innerHTML=`<div class="modal ${centered?'centered':''}"><div class="modal-handle"></div>${html}</div>`;
  activeModal.addEventListener('click',ev=>{ if(ev.target===activeModal) closeModal(); });
  document.body.appendChild(activeModal);
}
function closeModal() { if(activeModal){ activeModal.remove(); activeModal=null; } }

function closeCamera() {
  if (cameraStream) cameraStream.getTracks().forEach(track=>track.stop());
  cameraStream=null;
  cameraBusy=false;
}

function navigate(route, params={}) {
  if (currentRoute==='camera' && route!=='camera') closeCamera();
  closeModal();
  currentRoute=route;
  currentParams=params;
  window.scrollTo({top:0,behavior:'instant'});
  render();
}

function topbar(title, options={}) {
  return `<div class="topbar">
    ${options.back===false?'':`<button class="back-btn" onclick="${options.backAction || `navigate('${options.back || 'home'}')`}">←</button>`}
    <h1>${e(title)}</h1>
    ${options.action || ''}
  </div>`;
}

function bottomNav(active='home') {
  return `<nav class="bottom-nav">
    ${navButton('home','⌂','Beranda',active)}
    ${navButton('album','▧','Album',active)}
    ${navButton('new-photo','＋','Buat Foto',active)}
    ${navButton('orders','☷','Pesanan',active)}
    ${navButton('profile','☺','Profil',active)}
  </nav>`;
}
function navButton(route,icon,label,active) { return `<button class="nav-btn ${active===route?'active':''}" onclick="navigate('${route}')"><span class="nav-icon">${icon}</span><span>${label}</span></button>`; }
function mobile(html, activeNav=null, screenClass='') { app.innerHTML=`<main class="mobile-shell"><section class="screen ${screenClass}">${html}</section>${activeNav?bottomNav(activeNav):''}</main>`; }

function frameStrip(frame, size='normal') {
  const variant=frame.variant||'strip';
  const slotCount={polaroid:1,square:4,ticket:2,postcard:1,collage:4,strip:4}[variant]||4;
  const tones=[frame.colors[1],'#DCE8F2','#F2D8DF','#E8E3F2'];
  return `<div class="frame-art frame-art-${size} frame-variant-${variant} pattern-${frame.pattern||'classic'}" style="--frame-main:${frame.colors[0]};--frame-soft:${frame.colors[1]};--frame-accent:${frame.accent||frame.colors[0]}">
    <span class="frame-deco deco-a"></span><span class="frame-deco deco-b"></span><span class="frame-deco deco-c"></span>
    <div class="frame-strip">
      <div class="frame-slots">${Array.from({length:slotCount},(_,i)=>`<div class="frame-slot slot-${i+1}" style="--slot-tone:${tones[i%tones.length]}"><span></span></div>`).join('')}</div>
      <div class="frame-watermark"><span>${e(frame.emoji||'✦')}</span><b>${e(frame.name.split(' ')[0])}</b><small>PicMory</small></div>
    </div>
  </div>`;
}
function frameCard(frame) {
  const locked=premiumFrameLocked(frame);
  return `<article class="frame-card ${locked?'premium-locked':''}" onclick="openFrame('${frame.id}')">
    <button class="fav-mini" aria-label="Favoritkan frame" onclick="event.stopPropagation();toggleFrameFavorite('${frame.id}')">${frame.favorite?'♥':'♡'}</button>
    ${locked?`<span class="frame-lock-badge">${uiIcon('lock',13)} PREMIUM</span>`:frame.premium?`<span class="frame-unlocked-badge">${uiIcon('crown',13)} AKTIF</span>`:''}
    <div class="frame-thumb" style="--thumb-soft:${frame.colors[1]};--thumb-main:${frame.colors[0]}">${frameStrip(frame)}</div>
    <div class="frame-card-body">
      <div class="row space-between frame-card-heading"><span class="frame-category">${e(frame.category)}</span>${frame.new?'<span class="new-dot">NEW</span>':''}</div>
      <h4>${e(frame.name)}</h4>
      <div class="frame-meta"><span class="pill ${frame.premium?'premium':'free'}">${frame.premium?(locked?'Premium':'Premium aktif'):'Gratis'}</span>${frame.tags?.[0]?`<span class="frame-tag">${e(frame.tags[0])}</span>`:''}</div>
    </div>
  </article>`;
}
function toggleFrameFavorite(id) { const f=state.frames.find(x=>x.id===id);if(!f)return;f.favorite=!f.favorite;saveState();render();toast(f.favorite?'Frame ditambahkan ke favorit.':'Frame dihapus dari favorit.'); }
function openFrame(id) { state.selectedFrameId=id;saveState();navigate('frame-detail',{id}); }

function compositionHTML(photos=state.selectedPhotos, frame=selectedFrame(), layout=selectedLayout(), style=state.photoStyle) {
  const layoutClass=layout.id==='strip'?'layout-strip':layout.id==='square'?'layout-square':layout.id==='card'?'layout-card':'';
  const used=Array.from({length:layout.count},(_,i)=>photos[i]||null);
  return `<div class="photo-composition ${layoutClass} filter-${style.filter} composition-pattern pattern-${frame.pattern||'classic'}" style="--frame-bg:${frame.colors[0]};--frame-soft:${frame.colors[1]};--frame-accent:${frame.accent||frame.colors[0]};background:${frame.colors[0]}">
    <span class="composition-deco deco-a"></span><span class="composition-deco deco-b"></span><span class="composition-deco deco-c"></span>
    <div class="composition-grid count-${layout.count}">
      ${used.map(photo=>`<div class="composition-photo" style="background:${style.background}">${photo?`<img src="${photo}" alt="Foto pilihan">`:'<span class="photo-placeholder">PIC</span>'}</div>`).join('')}
    </div>
    <div class="composition-footer"><div class="composition-text">${e(style.text || 'PicMory')}</div><small>${e(frame.name)}</small></div>
    <div class="composition-sticker">${e(style.sticker||frame.emoji||'')}</div>
  </div>`;
}

function render() {
  const routes={
    splash:renderSplash,onboarding:renderOnboarding,login:renderLogin,register:renderRegister,
    home:renderHome,frames:renderFrames,'frame-detail':renderFrameDetail,'new-photo':renderNewPhoto,
    layouts:renderLayouts,gallery:renderGallery,camera:renderCamera,preview:renderPreview,editor:renderEditor,
    album:renderAlbum,'memory-detail':renderMemoryDetail,products:renderProducts,'product-detail':renderProductDetail,
    cart:renderCart,addresses:renderAddresses,'address-form':renderAddressForm,shipping:renderShipping,
    confirm:renderConfirm,payment:renderPayment,'order-success':renderOrderSuccess,orders:renderOrders,
    'order-detail':renderOrderDetail,notifications:renderNotifications,profile:renderProfile,premium:renderPremium,'frame-favorites':renderFrameFavorites,
    'admin-login':renderAdminLogin,admin:renderAdmin,
  };
  (routes[currentRoute] || renderHome)();
}

function renderSplash() {
  mobile(`<div class="logo-stack">
    <div class="logo-polaroid"><div class="photo">📷</div><div class="caption">memories</div></div>
    <h1 style="font-size:38px;margin-bottom:8px">PicMory</h1>
    <p class="muted bold">Capture. Create. Keep the memory.</p>
    <div class="loader"></div>
  </div>`,null,'no-nav splash center');
  setTimeout(()=>navigate(state.onboardingDone?'login':'onboarding'),900);
}

function renderOnboarding() {
  const items=[
    ['📷','Photobox dari HP','Ambil foto estetik kapan saja tanpa perlu mencari studio photobox.'],
    ['🎀','Frame aesthetic pilihanmu','Temukan frame soft, cute, couple, graduation, sampai event dalam beberapa tap.'],
    ['🖼️','Simpan atau cetak kenangan','Unduh JPG ke galeri atau pesan cetak yang dikirim langsung ke alamatmu.'],
  ];
  const item=items[onboardingPage];
  mobile(`<div class="row space-between"><strong>PicMory</strong><button class="btn btn-sm btn-secondary" onclick="finishOnboarding()">Lewati</button></div>
    <div class="onboarding-art">${item[0]}</div>
    <div class="text-center"><h1>${item[1]}</h1><p class="muted">${item[2]}</p></div>
    <div class="dots">${items.map((_,i)=>`<span class="dot ${i===onboardingPage?'active':''}"></span>`).join('')}</div>
    <button class="btn btn-primary" onclick="nextOnboarding()">${onboardingPage===items.length-1?'♥ Mulai Sekarang':'Lanjut →'}</button>`,null,'no-nav');
}
function nextOnboarding(){ if(onboardingPage>=2)finishOnboarding();else{onboardingPage++;render();} }
function finishOnboarding(){ state.onboardingDone=true;saveState();navigate('login'); }

function renderLogin() {
  if(state.loggedIn) return navigate('home');
  mobile(`<div style="padding-top:24px" class="stack">
    <div><h1 style="font-size:36px;margin-bottom:7px">PicMory</h1><p class="muted">Masuk untuk menyimpan foto, mencetak kenangan, dan melihat status pesananmu.</p></div>
    <form class="stack" onsubmit="loginUser(event)">
      <div class="field"><label>Email</label><input id="login-email" class="input" type="email" value="alya@picmory.app" required></div>
      <div class="field"><label>Password</label><input id="login-password" class="input" type="password" value="picmory123" required></div>
      <button type="button" class="btn btn-sm btn-secondary" style="align-self:flex-end" onclick="toast('Tautan reset password akan dikirim ke email.')">Lupa password?</button>
      <button class="btn btn-primary">Masuk →</button>
    </form>
    <div class="text-center muted small">atau</div>
    <button class="btn btn-secondary" onclick="mockLogin('Google')">ⓖ Masuk dengan Google</button>
    <button class="btn btn-secondary" onclick="toast('Login nomor HP akan memakai OTP saat backend diintegrasikan.')">▣ Masuk dengan nomor HP</button>
    <button class="btn btn-tonal" onclick="navigate('register')">Belum punya akun? Daftar sekarang</button>
    <button class="btn btn-secondary" onclick="navigate('admin-login')">Masuk sebagai admin / supplier</button>
    <div class="notice">Akun demo pengguna: <b>alya@picmory.app</b> dengan password <b>picmory123</b>.</div>
  </div>`,null,'no-nav');
}
function loginUser(ev){ev.preventDefault();const email=document.getElementById('login-email').value.trim();const pass=document.getElementById('login-password').value;if(email==='alya@picmory.app'&&pass==='picmory123'){state.loggedIn=true;saveState();navigate('home');}else toast('Gunakan akun demo yang tersedia atau daftar akun baru.');}
function mockLogin(type){state.loggedIn=true;saveState();navigate('home');toast(`Login ${type} berhasil dalam mode demo.`);}

function renderRegister(){
  mobile(`${topbar('Daftar akun',{back:'login'})}<div class="stack">
    <p class="muted">Simpan album dan pantau pesanan cetak dalam satu aplikasi.</p>
    <form class="stack" onsubmit="registerUser(event)">
      <div class="field"><label>Nama lengkap</label><input id="reg-name" class="input" required></div>
      <div class="field"><label>Email</label><input id="reg-email" class="input" type="email" required></div>
      <div class="field"><label>Nomor HP</label><input id="reg-phone" class="input" required></div>
      <div class="field"><label>Password</label><input id="reg-password" class="input" type="password" minlength="6" required></div>
      <button class="btn btn-primary">Daftar dan Masuk</button>
    </form>
  </div>`,null,'no-nav');
}
function registerUser(ev){ev.preventDefault();state.profile.name=document.getElementById('reg-name').value.trim();state.profile.shortName=state.profile.name.split(' ')[0];state.profile.email=document.getElementById('reg-email').value.trim();state.profile.phone=document.getElementById('reg-phone').value.trim();state.loggedIn=true;saveState();navigate('home');toast('Akun demo berhasil dibuat.');}

function requireLogin(){if(!state.loggedIn){navigate('login');return false;}return true;}
function renderHome(){
  if(!requireLogin())return;
  const popular=state.frames.filter(f=>f.popular).slice(0,7);
  mobile(`<header class="home-header"><div><span class="eyebrow">PICMORY STUDIO</span><h2>Halo, ${e(state.profile.shortName)}</h2><span class="muted small">Abadikan cerita dalam desain yang terasa personal.</span></div>
    <div class="row"><button class="icon-btn relative" onclick="navigate('notifications')">◌${unreadCount()?`<span class="badge-count">${unreadCount()}</span>`:''}</button><button class="icon-btn relative" onclick="navigate('cart')">▢${cartCount()?`<span class="badge-count">${cartCount()}</span>`:''}</button></div></header>
    <div class="hero hero-premium section"><div class="hero-copy"><span class="hero-kicker">CREATE YOUR STORY</span><h1>Foto sederhana.<br>Hasil yang berkelas.</h1><p>Pilih frame eksklusif, atur layout, lalu simpan atau cetak langsung.</p><div class="row wrap"><button class="btn btn-primary btn-inline" onclick="navigate('new-photo')">Mulai membuat</button><button class="btn btn-glass btn-inline" onclick="navigate('frames')">Lihat koleksi</button></div></div><div class="hero-visual">${frameStrip(popular[0]||state.frames[0],'hero')}</div></div>
    ${isPremiumActive()?`<section class="premium-home-banner active" onclick="navigate('premium',{from:'home'})"><span class="premium-home-icon">${uiIcon('crown',22)}</span><div><small>PICMORY PREMIUM AKTIF</small><b>${e(currentPremiumPlan()?.name||'Premium')} · ${premiumDaysLeft()} hari tersisa</b><p>Semua frame premium sudah terbuka.</p></div><span class="premium-home-arrow">›</span></section>`:`<section class="premium-home-banner" onclick="navigate('premium',{from:'home'})"><span class="premium-home-icon">${uiIcon('crown',22)}</span><div><small>UPGRADE KE PREMIUM</small><b>Buka ${premiumFrameCount()} frame eksklusif</b><p>Tanpa watermark premium dan akses desain baru.</p></div><span class="premium-home-arrow">›</span></section>`}
    <div class="studio-stats"><div><b>${state.frames.length}+</b><span>Frame pilihan</span></div><div><b>10</b><span>Filter foto</span></div><div><b>JPG</b><span>Siap cetak</span></div></div>
    <div class="section-title"><div><span class="section-kicker">CURATED FOR YOU</span><h3>Koleksi pilihan</h3></div><button class="text-button" onclick="navigate('frames')">Lihat semua ›</button></div>
    <div class="frame-rail">${popular.map(f=>`<article class="frame-rail-card" onclick="openFrame('${f.id}')"><div class="frame-rail-preview" style="--thumb-soft:${f.colors[1]};--thumb-main:${f.colors[0]}">${frameStrip(f,'small')}</div><span>${e(f.category)}</span><b>${e(f.name)}</b></article>`).join('')}</div>
    <section class="section"><div class="section-title"><div><span class="section-kicker">QUICK START</span><h3>Buat dengan caramu</h3></div></div><div class="stack activity-stack">
      <div class="mode-card professional" onclick="navigate('layouts',{next:'camera'})"><span class="mode-index">01</span><span class="mode-icon">◉</span><div class="grow"><b>Quick Booth</b><div class="muted small">Kamera, countdown, dan beberapa pose otomatis.</div></div><span class="mode-arrow">↗</span></div>
      <div class="mode-card professional" onclick="startGalleryFlow()"><span class="mode-index">02</span><span class="mode-icon">▧</span><div class="grow"><b>Upload dari galeri</b><div class="muted small">Susun foto favorit menjadi satu komposisi.</div></div><span class="mode-arrow">↗</span></div>
      <div class="mode-card professional" onclick="navigate('frames')"><span class="mode-index">03</span><span class="mode-icon">◇</span><div class="grow"><b>Eksplorasi frame</b><div class="muted small">Temukan desain unik untuk setiap suasana.</div></div><span class="mode-arrow">↗</span></div>
    </div></section>
    <section class="section print-banner"><div><span class="section-kicker">PRINT SERVICE</span><h3>Jadikan kenangan lebih nyata</h3><p class="small muted">Photostrip, polaroid, photo card, dan sticker dengan pilihan bahan premium.</p><button class="text-button" onclick="navigate('products')">Jelajahi produk cetak ›</button></div><div class="print-symbol">P</div></section>`, 'home');
}

function renderFrames(){
  if(!requireLogin())return;
  const search=(currentParams.search||'').toLowerCase(); const category=currentParams.category||'Semua';
  const cats=['Semua','Premium','Gratis','Populer','Terbaru',...new Set(state.frames.map(f=>f.category))];
  const filtered=state.frames.filter(f=>(category==='Semua'||(category==='Premium'&&f.premium)||(category==='Gratis'&&!f.premium)||(category==='Populer'&&f.popular)||(category==='Terbaru'&&f.new)||f.category===category)&&(!search||`${f.name} ${f.category} ${(f.tags||[]).join(' ')}`.toLowerCase().includes(search))).sort((a,b)=>Number(b.popular)-Number(a.popular));
  mobile(`${topbar('Koleksi Frame',{back:'home',action:`<button class="icon-btn" onclick="navigate('frame-favorites')">♡</button>`})}
    <div class="collection-intro"><span class="eyebrow">30 DESIGNS, ONE STORY</span><h2>Temukan frame yang paling mewakili momenmu.</h2><p class="muted small">Setiap desain memiliki komposisi, pola, dan karakter visual yang berbeda.</p></div>
    <div class="search modern-search"><span>⌕</span><input class="input" placeholder="Cari nama, tema, atau gaya frame" value="${e(currentParams.search||'')}" oninput="filterFrames(this.value)"></div>
    <div class="category-scroll frame-categories">${cats.map(c=>`<button class="pill ${c===category?'active':''}" onclick="setFrameCategory('${e(c)}')">${e(c)}</button>`).join('')}</div>
    <div class="collection-summary"><span><b>${filtered.length}</b> frame ditemukan</span><span>${category==='Semua'?'Semua koleksi':e(category)}</span></div>
    ${filtered.length?`<div class="frame-grid">${filtered.map(frameCard).join('')}</div>`:`<div class="empty"><div class="emoji">◇</div><b>Frame tidak ditemukan</b><p>Coba gunakan kata kunci atau kategori lain.</p></div>`}`,null,'no-nav');
}
function filterFrames(value){currentParams.search=value;render();}
function setFrameCategory(category){currentParams.category=category;render();}

function renderFrameDetail(){
  const frame=state.frames.find(f=>f.id===(currentParams.id||state.selectedFrameId))||selectedFrame();
  state.selectedFrameId=frame.id;saveState();
  const locked=premiumFrameLocked(frame);
  const related=state.frames.filter(f=>f.id!==frame.id&&(f.category===frame.category||f.tags?.some(t=>frame.tags?.includes(t)))).slice(0,3);
  mobile(`${topbar('Detail Frame',{back:'frames',action:`<button class="icon-btn" onclick="toggleFrameFavorite('${frame.id}')">${frame.favorite?'♥':'♡'}</button>`})}
    <div class="frame-detail-stage ${locked?'locked-detail':''}" style="--detail-soft:${frame.colors[1]};--detail-main:${frame.colors[0]}">${frameStrip(frame,'detail')}<span class="detail-number">${String(state.frames.findIndex(f=>f.id===frame.id)+1).padStart(2,'0')}</span>${locked?`<div class="premium-detail-lock"><span>${uiIcon('crown',28)}</span><b>Frame Premium</b><small>Berlangganan untuk menggunakan desain ini</small></div>`:''}</div>
    <section class="frame-detail-copy"><span class="eyebrow">${e(frame.category)} COLLECTION</span><h1>${e(frame.name)}</h1><div class="row wrap">${(frame.tags||[]).map(t=>`<span class="pill">${e(t)}</span>`).join('')}<span class="pill ${frame.premium?'premium':'free'}">${frame.premium?(locked?'Premium terkunci':'Premium aktif'):'Gratis'}</span></div><p class="muted">Frame ini menggunakan gaya ${e(frame.tags?.[0]||frame.category).toLowerCase()} dengan komposisi ${e(frame.variant||'strip')} yang dibuat untuk hasil digital dan cetak.</p></section>
    <div class="color-spec"><div><span class="color-swatch" style="background:${frame.colors[0]}"></span><small>Main</small></div><div><span class="color-swatch" style="background:${frame.colors[1]}"></span><small>Canvas</small></div><div><span class="color-swatch" style="background:${frame.accent}"></span><small>Accent</small></div><div class="grow text-right"><small>Format</small><b>${e((frame.variant||'strip').toUpperCase())}</b></div></div>
    ${locked?`<div class="premium-lock-notice"><span>${uiIcon('crown',22)}</span><div><b>Termasuk PicMory Premium</b><p>Akses semua frame eksklusif, desain baru, dan hasil tanpa watermark premium.</p></div></div>`:''}
    <div class="stack section">${locked?`<button class="btn btn-premium" onclick="navigate('premium',{from:'frame-detail',frameId:'${frame.id}'})">${uiIcon('crown',18)} Buka dengan Premium</button><button class="btn btn-secondary" onclick="navigate('frames',{category:'Gratis'})">Pilih frame gratis</button>`:`<button class="btn btn-primary" onclick="navigate('new-photo')">Gunakan frame ini</button><button class="btn btn-secondary" onclick="navigate('layouts',{next:'gallery'})">Pilih layout dahulu</button>`}</div>
    ${related.length?`<section class="section"><div class="section-title"><h3>Frame serupa</h3></div><div class="frame-mini-grid">${related.map(f=>`<div class="frame-mini-card" onclick="openFrame('${f.id}')"><div style="--thumb-soft:${f.colors[1]};--thumb-main:${f.colors[0]}">${frameStrip(f,'tiny')}</div><b>${e(f.name)}</b>${premiumFrameLocked(f)?'<small class="mini-lock">Premium</small>':''}</div>`).join('')}</div></section>`:''}`,null,'no-nav');
}

function renderNewPhoto(){
  if(!requireLogin())return;
  if(premiumFrameLocked(selectedFrame()))return navigate('premium',{from:'new-photo',frameId:selectedFrame().id});
  mobile(`${topbar('Buat Foto Baru',{back:'home'})}<p class="muted">Pilih cara mengambil foto. Frame dan layout dapat diubah sebelum JPG disimpan.</p><div class="stack section">
    <div class="mode-card" onclick="navigate('layouts',{next:'camera'})"><span class="mode-icon">📷</span><div class="grow"><b>Quick Booth</b><div class="muted small">Countdown otomatis dan beberapa pose dari kamera.</div></div><span>›</span></div>
    <div class="mode-card" onclick="navigate('layouts',{next:'gallery'})"><span class="mode-icon">🖼️</span><div class="grow"><b>Upload dari Galeri</b><div class="muted small">Pilih beberapa foto yang sudah tersimpan.</div></div><span>›</span></div>
    <div class="mode-card" onclick="toast('Event Booth masih berupa placeholder pada prototipe web.')"><span class="mode-icon">🎪</span><div class="grow"><b>Event Booth</b><div class="muted small">Untuk QR event dan template khusus vendor.</div></div><span>›</span></div>
  </div><button class="btn btn-secondary" onclick="navigate('frames')">Pilih frame terlebih dahulu</button>`, 'new-photo');
}

function renderLayouts(){
  const next=currentParams.next||'camera';
  mobile(`${topbar('Pilih Layout',{back:'new-photo'})}<p class="muted">Sesuaikan jumlah foto dan format hasil yang ingin dibuat.</p><div class="grid-2 section">${layouts.map(l=>`<button class="layout-card ${state.selectedLayoutId===l.id?'active':''}" onclick="chooseLayout('${l.id}')"><div class="layout-icon">${l.icon}</div><b>${e(l.name)}</b><div class="muted small">${l.count} foto</div></button>`).join('')}</div><button class="btn btn-primary" onclick="navigate('${next}')">Lanjutkan →</button>`,null,'no-nav');
}
function chooseLayout(id){state.selectedLayoutId=id;state.selectedPhotos=[];saveState();render();}

function startGalleryFlow(){navigate('layouts',{next:'gallery'});}
function renderGallery(){
  const layout=selectedLayout();
  mobile(`${topbar('Upload dari Galeri',{back:'layouts'})}<div class="notice">Pilih ${layout.count} foto untuk layout <b>${e(layout.name)}</b>. Foto diproses hanya di browser perangkatmu dalam mode demo.</div>
    <div class="section"><button class="btn btn-primary" onclick="pickGallery()">🖼️ Pilih Foto dari Perangkat</button></div>
    <div class="grid-3">${Array.from({length:layout.count},(_,i)=>`<div class="capture-thumb" style="height:108px;background:#f6f1f4;color:#9b96a1;border-color:#e9e3e8">${state.selectedPhotos[i]?`<img src="${state.selectedPhotos[i]}">`:i+1}</div>`).join('')}</div>
    <div class="stack section"><button class="btn btn-primary" ${state.selectedPhotos.length<layout.count?'disabled':''} onclick="navigate('preview')">Lanjut ke Preview →</button><button class="btn btn-secondary" onclick="useDemoPhotos()">Gunakan Foto Demo</button></div>`,null,'no-nav');
}
function pickGallery(){galleryInput.value='';galleryInput.onchange=async()=>{const files=[...galleryInput.files].slice(0,selectedLayout().count);state.selectedPhotos=await Promise.all(files.map(file=>fileToCompressedDataURL(file)));saveState();render();};galleryInput.click();}
function useDemoPhotos(){state.selectedPhotos=Array.from({length:selectedLayout().count},(_,i)=>demoPhoto(i));saveState();render();toast('Foto demo ditambahkan.');}

function renderCamera(){
  const layout=selectedLayout();
  cameraCaptures=state.selectedPhotos.slice(0,layout.count);
  mobile(`${topbar('Kamera Photobox',{back:'layouts',action:`<button class="icon-btn" onclick="switchCamera()">⇄</button>`})}
    <div class="row space-between" style="margin-bottom:10px"><span class="pill premium">Pose ${Math.min(cameraCaptures.length+1,layout.count)} dari ${layout.count}</span><span class="small" style="color:rgba(255,255,255,.7)">${cameraCaptures.length}/${layout.count} tersimpan</span></div>
    <div id="camera-stage" class="camera-stage ${cameraFacing==='environment'?'back':''}"><video id="camera-video" autoplay playsinline muted></video><div id="camera-fallback" class="camera-fallback">Mengaktifkan kamera browser...</div><div id="camera-overlay"></div></div>
    <div id="thumb-row" class="thumbnail-row">${renderCaptureThumbs(layout.count)}</div>
    <div class="row"><button class="icon-btn" onclick="resetCameraCaptures()">↻</button><button class="btn btn-primary grow" onclick="cameraMainAction()">${cameraCaptures.length>=layout.count?'✓ Lihat Preview':cameraCaptures.length?'📷 Lanjutkan Pose':'📷 Mulai'}</button><button class="icon-btn" onclick="navigate('gallery')">▧</button></div>
    <div class="notice warning" style="margin-top:12px">Kamera browser memerlukan izin pengguna. Saat aplikasi dihosting, gunakan HTTPS. Jika kamera tidak tersedia, pilih galeri atau gunakan foto demo.</div>`,null,'dark no-nav');
  setTimeout(startCamera,50);
}
function renderCaptureThumbs(count){return Array.from({length:count},(_,i)=>`<button class="capture-thumb" onclick="retakePose(${i})">${cameraCaptures[i]?`<img src="${cameraCaptures[i]}">`:i+1}</button>`).join('');}
async function startCamera(){
  const video=document.getElementById('camera-video'); const fallback=document.getElementById('camera-fallback'); if(!video)return;
  closeCamera();
  try{
    if(!navigator.mediaDevices?.getUserMedia) throw new Error('Browser tidak menyediakan getUserMedia.');
    cameraStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:cameraFacing,width:{ideal:1280},height:{ideal:720}},audio:false});
    video.srcObject=cameraStream; await video.play(); fallback.style.display='none';
  }catch(error){fallback.innerHTML=`<div style="font-size:50px">🚫</div><b>Kamera belum dapat digunakan</b><p class="tiny">${e(error.message)}</p><button class="btn btn-secondary btn-inline" onclick="navigate('gallery')">Pilih dari galeri</button>`;}
}
async function switchCamera(){cameraFacing=cameraFacing==='user'?'environment':'user';renderCamera();}
async function cameraMainAction(){if(cameraCaptures.length>=selectedLayout().count){state.selectedPhotos=[...cameraCaptures];saveState();navigate('preview');return;}await captureSequence();}
async function captureSequence(){if(cameraBusy)return;cameraBusy=true;try{while(cameraCaptures.length<selectedLayout().count){const photo=await captureWithCountdown();if(!photo)break;cameraCaptures.push(photo);state.selectedPhotos=[...cameraCaptures];saveState();updateCameraUI();await delay(350);}}finally{cameraBusy=false;updateCameraUI();}}
async function captureWithCountdown(){const video=document.getElementById('camera-video');const overlay=document.getElementById('camera-overlay');const stage=document.getElementById('camera-stage');if(!video||!video.srcObject){toast('Kamera belum siap. Gunakan galeri atau foto demo.');return null;}for(let n=3;n>=1;n--){overlay.innerHTML=`<div class="camera-overlay"><span class="countdown">${n}</span></div>`;await delay(1000);}overlay.innerHTML='';stage.classList.add('flash');await delay(110);stage.classList.remove('flash');return captureVideoFrame(video);}
function captureVideoFrame(video){const canvas=document.createElement('canvas');canvas.width=720;canvas.height=Math.round(720*(video.videoHeight||720)/(video.videoWidth||1280));const ctx=canvas.getContext('2d');if(cameraFacing==='user'){ctx.translate(canvas.width,0);ctx.scale(-1,1);}ctx.drawImage(video,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',.8);}
function updateCameraUI(){if(currentRoute!=='camera')return;const row=document.getElementById('thumb-row');if(row)row.innerHTML=renderCaptureThumbs(selectedLayout().count);const button=document.querySelector('.camera-stage + .thumbnail-row + .row .btn');if(button)button.textContent=cameraCaptures.length>=selectedLayout().count?'✓ Lihat Preview':cameraCaptures.length?'📷 Lanjutkan Pose':'📷 Mulai';}
function resetCameraCaptures(){cameraCaptures=[];state.selectedPhotos=[];saveState();updateCameraUI();}
async function retakePose(index){if(!cameraCaptures[index]||cameraBusy)return;cameraBusy=true;try{const photo=await captureWithCountdown();if(photo){cameraCaptures[index]=photo;state.selectedPhotos=[...cameraCaptures];saveState();updateCameraUI();}}finally{cameraBusy=false;}}
function delay(ms){return new Promise(resolve=>setTimeout(resolve,ms));}

function renderPreview(){
  if(!state.selectedPhotos.length) return navigate('new-photo');
  mobile(`${topbar('Preview Hasil',{back:'layouts'})}<div class="preview-stage">${compositionHTML()}</div>
    <div class="stack section"><button class="btn btn-primary" onclick="saveJpg()">↓ Simpan JPG</button><button class="btn btn-secondary" onclick="ensureMemoryAndPrint()">🖨️ Cetak Foto</button></div>
    <div class="grid-2"><button class="btn btn-sm btn-tonal" onclick="navigate('new-photo')">Retake</button><button class="btn btn-sm btn-tonal" onclick="navigate('frames')">Ganti Frame</button><button class="btn btn-sm btn-tonal" onclick="navigate('editor')">Editor</button><button class="btn btn-sm btn-tonal" onclick="navigate('layouts',{next:'preview'})">Ganti Layout</button></div>`,null,'no-nav');
}
function renderEditor(){
  const style=state.photoStyle;
  mobile(`${topbar('Editor Foto',{back:'preview'})}<div class="preview-stage" id="editor-preview">${compositionHTML()}</div>
    <section class="section stack">
      <div><b>Filter</b><div class="category-scroll" style="margin-top:9px">${[['natural','Natural'],['soft','Soft'],['bright','Bright'],['warm','Warm'],['korean','Korean'],['vintage','Vintage'],['black-white','Black & White'],['film','Film'],['pastel','Pastel']].map(f=>`<button class="pill ${style.filter===f[0]?'active':''}" onclick="setPhotoStyle('filter','${f[0]}')">${f[1]}</button>`).join('')}</div></div>
      <div><b>Sticker</b><div class="category-scroll" style="margin-top:9px">${['✨','💗','🎀','🎓','🎂','🐰','⭐','😊','🌸',''].map(s=>`<button class="pill ${style.sticker===s?'active':''}" onclick="setPhotoStyle('sticker','${s}')">${s||'Tanpa sticker'}</button>`).join('')}</div></div>
      <div><b>Template teks</b><div class="category-scroll" style="margin-top:9px">${['Best Day Ever','My Moment','With You','Graduation Day','Birthday Girl','Our Memories'].map(t=>`<button class="pill ${style.text===t?'active':''}" onclick="setPhotoStyle('text','${t}')">${t}</button>`).join('')}</div></div>
      <div class="field"><label>Teks kustom</label><input class="input" value="${e(style.text)}" oninput="setPhotoStyle('text',this.value,false)"></div>
      <div><b>Warna background slot</b><div class="category-scroll" style="margin-top:9px">${['#fff8f5','#fde2e4','#cdb4db','#bde0fe','#ffc8a2','#ffffff','#eeeeee'].map(c=>`<button class="pill ${style.background===c?'active':''}" style="background:${c};color:#303038" onclick="setPhotoStyle('background','${c}')">${style.background===c?'✓':' '}</button>`).join('')}</div></div>
      <div class="grid-2"><button class="btn btn-secondary" onclick="resetStyle()">Reset</button><button class="btn btn-primary" onclick="navigate('preview')">Terapkan</button></div>
      <button class="btn btn-secondary" onclick="toast('Crop, geser posisi foto, undo, dan redo disiapkan sebagai kontrol lanjutan pada renderer produksi.')">Crop dan Adjust Posisi</button>
      <div class="notice">Crop presisi, drag posisi, adjust lanjutan, dan undo/redo penuh masih menjadi placeholder seperti pada versi prototipe awal.</div>
    </section>`,null,'no-nav');
}
function setPhotoStyle(key,value,rerender=true){state.photoStyle[key]=value;saveState();if(rerender)render();else{const preview=document.getElementById('editor-preview');if(preview)preview.innerHTML=compositionHTML();}}
function resetStyle(){state.photoStyle={filter:'natural',text:'Our Memories',sticker:'✨',background:'#fff8f5'};saveState();render();}

async function saveJpg(){
  if(premiumFrameLocked(selectedFrame()))return navigate('premium',{from:'preview',frameId:selectedFrame().id});
  toast('Menyusun JPG...');
  const memory=await createOrReuseMemory();
  downloadDataUrl(memory.jpg,`PicMory-${memory.id}.jpg`);
  showModal(`<div class="text-center"><div style="font-size:68px">🖼️</div><h2>JPG berhasil disimpan</h2><p class="muted">Foto masuk ke Album PicMory dan file JPG mulai diunduh oleh browser.</p><div class="stack"><button class="btn btn-primary" onclick="closeModal();navigate('album')">Buka Album</button><button class="btn btn-secondary" onclick="closeModal();navigate('products',{memoryId:'${memory.id}'})">Cetak Foto</button><button class="btn btn-secondary" onclick="toast('Bagikan memakai share sheet perangkat pada integrasi produksi.')">Bagikan</button></div></div>`,true);
}
async function ensureMemoryAndPrint(){if(premiumFrameLocked(selectedFrame()))return navigate('premium',{from:'preview',frameId:selectedFrame().id});const memory=await createOrReuseMemory();navigate('products',{memoryId:memory.id});}
async function createOrReuseMemory(){
  const jpg=await composeJpg(state.selectedPhotos,selectedFrame(),selectedLayout(),state.photoStyle);
  const memory={id:uid('memory'),createdAt:new Date().toISOString(),frameId:selectedFrame().id,layoutId:selectedLayout().id,style:{...state.photoStyle},jpg,favorite:false};
  state.album.unshift(memory);saveState();return memory;
}
function downloadDataUrl(url,filename){const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();}

function renderAlbum(){
  if(!requireLogin())return;
  mobile(`<div class="row space-between"><div><h2 style="margin-bottom:3px">Album PicMory</h2><span class="muted small">${state.album.length} kenangan tersimpan</span></div><button class="icon-btn" onclick="navigate('new-photo')">＋</button></div>
    <div class="section">${state.album.length?`<div class="album-grid">${state.album.map(memoryCard).join('')}</div>`:`<div class="empty"><div class="emoji">🖼️</div><b>Album masih kosong</b><p>Buat foto baru atau gunakan foto dari galeri.</p><button class="btn btn-primary" onclick="navigate('new-photo')">Buat Foto Baru</button></div>`}</div>`, 'album');
}
function memoryCard(m){return `<article class="memory-card" onclick="navigate('memory-detail',{id:'${m.id}'})"><div class="memory-preview"><img src="${m.jpg}" alt="Kenangan PicMory"></div><div class="row space-between" style="margin-top:8px"><div><b class="small">${e(state.frames.find(f=>f.id===m.frameId)?.name||'PicMory')}</b><div class="tiny muted">${dateOnly(m.createdAt)}</div></div><span>${m.favorite?'♥':'♡'}</span></div></article>`;}
function renderMemoryDetail(){
  const memory=getMemory(currentParams.id);if(!memory)return navigate('album');
  mobile(`${topbar('Detail Kenangan',{back:'album',action:`<button class="icon-btn" onclick="toggleMemoryFavorite('${memory.id}')">${memory.favorite?'♥':'♡'}</button>`})}<div class="preview-stage"><img src="${memory.jpg}" style="max-height:430px;border-radius:12px" alt="JPG PicMory"></div>
    <div class="card section"><b>${e(state.frames.find(f=>f.id===memory.frameId)?.name||'Frame PicMory')}</b><div class="muted small">Dibuat ${dateTime(memory.createdAt)}</div></div>
    <div class="stack"><button class="btn btn-primary" onclick="downloadDataUrl('${memory.jpg}','PicMory-${memory.id}.jpg')">↓ Download Ulang JPG</button><button class="btn btn-secondary" onclick="navigate('products',{memoryId:'${memory.id}'})">🖨️ Cetak Ulang</button><button class="btn btn-danger" onclick="deleteMemory('${memory.id}')">Hapus dari Album</button></div>`,null,'no-nav');
}
function toggleMemoryFavorite(id){const m=getMemory(id);if(!m)return;m.favorite=!m.favorite;saveState();render();toast(m.favorite?'Foto ditambahkan ke favorit.':'Foto dihapus dari favorit.');}
function deleteMemory(id){if(!confirm('Hapus foto dari Album PicMory?'))return;state.album=state.album.filter(m=>m.id!==id);state.cart=state.cart.filter(item=>item.memoryId!==id);saveState();navigate('album');toast('Foto dihapus dari album.');}

function renderProducts(){
  const memoryId=currentParams.memoryId||state.album[0]?.id;
  mobile(`${topbar('Produk Cetak',{back:memoryId?'memory-detail':'home',backAction:memoryId?`navigate('memory-detail',{id:'${memoryId}'})`:`navigate('home')`,action:`<button class="icon-btn relative" onclick="navigate('cart')">🛒${cartCount()?`<span class="badge-count">${cartCount()}</span>`:''}</button>`})}
    <p class="muted">Pilih produk cetak. Detail ukuran, jenis kertas, dan jumlah dapat diatur sebelum masuk keranjang.</p>
    <div class="stack section">${state.products.filter(p=>p.active).map(p=>`<div class="product-card" onclick="navigate('product-detail',{id:'${p.id}',memoryId:'${memoryId||''}'})"><div class="product-emoji">${p.emoji}</div><div class="grow"><b>${e(p.name)}</b><div class="small muted">Mulai ${money(p.price)}</div><div class="tiny muted">${e(p.estimate)}</div></div><span>›</span></div>`).join('')}</div>`,null,'no-nav');
}
function renderProductDetail(){
  const product=getProduct(currentParams.id); if(!product)return navigate('products'); const memoryId=currentParams.memoryId||state.album[0]?.id;
  mobile(`${topbar('Detail Produk',{back:'products',backAction:`navigate('products',{memoryId:'${memoryId||''}'})`})}<div class="card soft text-center"><div style="font-size:80px">${product.emoji}</div><h2>${e(product.name)}</h2><p class="muted small">${e(product.description)}</p><b class="text-primary">${money(product.price)}</b></div>
    <form class="stack section" onsubmit="addProductToCart(event,'${product.id}','${memoryId||''}')"><div class="field"><label>Ukuran</label><select id="product-size" class="select">${product.sizes.map(x=>`<option>${e(x)}</option>`).join('')}</select></div><div class="field"><label>Jenis kertas</label><select id="product-paper" class="select">${product.papers.map(x=>`<option>${e(x)}</option>`).join('')}</select></div><div class="field"><label>Jumlah</label><input id="product-qty" class="input" type="number" min="1" value="1"></div><div class="notice">Estimasi proses: <b>${e(product.estimate)}</b></div><button class="btn btn-primary">Tambah ke Keranjang</button></form>`,null,'no-nav');
}
async function addProductToCart(ev,productId,memoryId){ev.preventDefault();if(!memoryId){toast('Album masih kosong. Buat atau upload foto terlebih dahulu.');navigate('new-photo');return;}state.cart.push({id:uid('cart'),productId,memoryId,size:document.getElementById('product-size').value,paper:document.getElementById('product-paper').value,qty:Math.max(1,Number(document.getElementById('product-qty').value)||1)});saveState();navigate('cart');toast('Produk masuk ke keranjang.');}

function renderCart(){
  mobile(`${topbar('Keranjang',{back:'products'})}${state.cart.length?`<div class="stack">${state.cart.map(item=>{const p=getProduct(item.productId),m=getMemory(item.memoryId);return `<div class="card"><div class="row"><img src="${m?.jpg||''}" style="width:62px;height:76px;border-radius:10px;object-fit:cover"><div class="grow"><b>${e(p?.name||'Produk')}</b><div class="tiny muted">${e(item.size)} · ${e(item.paper)}</div><div class="small text-primary bold">${money((p?.price||0)*item.qty)}</div></div><button class="icon-btn" onclick="removeCart('${item.id}')">×</button></div><div class="row space-between" style="margin-top:11px"><span class="small muted">Jumlah</span><div class="qty"><button onclick="changeQty('${item.id}',-1)">−</button><b>${item.qty}</b><button onclick="changeQty('${item.id}',1)">+</button></div></div></div>`}).join('')}</div><div class="card section"><div class="row space-between"><b>Total produk</b><b>${money(cartTotal())}</b></div></div><button class="btn btn-primary" onclick="navigate('addresses',{from:'cart'})">Lanjut ke Alamat →</button>`:`<div class="empty"><div class="emoji">🛒</div><b>Keranjang masih kosong</b><p>Pilih produk cetak dari album fotomu.</p><button class="btn btn-primary" onclick="navigate('products')">Lihat Produk Cetak</button></div>`}`,null,'no-nav');
}
function changeQty(id,delta){const item=state.cart.find(x=>x.id===id);if(!item)return;item.qty=Math.max(1,item.qty+delta);saveState();render();}
function removeCart(id){state.cart=state.cart.filter(x=>x.id!==id);saveState();render();toast('Produk dihapus dari keranjang.');}

function renderAddresses(){
  const from=currentParams.from||'cart';
  mobile(`${topbar(from==='profile'?'Alamat Tersimpan':'Pilih Alamat',{back:from==='profile'?'profile':'cart',action:`<button class="icon-btn" onclick="navigate('address-form',{from:'${from}'})">＋</button>`})}<div class="stack">${state.addresses.map(a=>`<label class="card"><div class="row"><input type="radio" name="address" ${a.id===state.selectedAddressId?'checked':''} onchange="chooseAddress('${a.id}')"><div><b>${e(a.recipient)} ${a.primary?'<span class="pill free">Utama</span>':''}</b><div class="small muted">${e(a.phone)}</div><p class="small" style="margin:7px 0 0">${e(a.fullAddress)}, ${e(a.district)}, ${e(a.city)}, ${e(a.province)} ${e(a.postalCode)}</p></div></div></label>`).join('')}</div><div class="stack section"><button class="btn btn-secondary" onclick="navigate('address-form',{from:'${from}'})">＋ Tambah Alamat Baru</button>${from==='profile'?'':`<button class="btn btn-primary" onclick="navigate('shipping')">Pilih Pengiriman →</button>`}</div>`,null,'no-nav');
}
function chooseAddress(id){state.selectedAddressId=id;saveState();render();}
function renderAddressForm(){
  const from=currentParams.from||'cart';
  mobile(`${topbar('Tambah Alamat',{back:'addresses',backAction:`navigate('addresses',{from:'${from}'})`})}<form class="stack" onsubmit="saveAddress(event)">
    <div class="field"><label>Nama penerima</label><input id="addr-recipient" class="input" required></div><div class="field"><label>Nomor HP</label><input id="addr-phone" class="input" required></div><div class="field"><label>Provinsi</label><input id="addr-province" class="input" required></div><div class="field"><label>Kota / Kabupaten</label><input id="addr-city" class="input" required></div><div class="field"><label>Kecamatan</label><input id="addr-district" class="input" required></div><div class="field"><label>Kode pos</label><input id="addr-postal" class="input" required></div><div class="field"><label>Alamat lengkap</label><textarea id="addr-full" class="textarea" required></textarea></div><div class="field"><label>Catatan kurir</label><input id="addr-note" class="input"></div><label class="row"><input id="addr-primary" type="checkbox"> Jadikan alamat utama</label><button class="btn btn-primary">Simpan Alamat</button></form>`,null,'no-nav');
}
function saveAddress(ev){ev.preventDefault();const primary=document.getElementById('addr-primary').checked;if(primary)state.addresses.forEach(a=>a.primary=false);const a={id:uid('addr'),recipient:val('addr-recipient'),phone:val('addr-phone'),province:val('addr-province'),city:val('addr-city'),district:val('addr-district'),postalCode:val('addr-postal'),fullAddress:val('addr-full'),note:val('addr-note'),primary};state.addresses.push(a);state.selectedAddressId=a.id;saveState();navigate('addresses',{from:currentParams.from||'cart'});toast('Alamat berhasil disimpan.');}
function val(id){return document.getElementById(id)?.value.trim()||'';}

function renderShipping(){
  mobile(`${topbar('Pilih Pengiriman',{back:'addresses'})}<div class="stack">${shippingMethods.map(s=>`<label class="card"><div class="row"><input type="radio" name="shipping" ${s.id===state.selectedShippingId?'checked':''} onchange="chooseShipping('${s.id}')"><div class="grow"><b>${e(s.courier)} ${e(s.service)}</b><div class="small muted">Estimasi ${e(s.estimate)}</div></div><b>${money(s.price)}</b></div></label>`).join('')}</div><button class="btn btn-primary section" onclick="navigate('confirm')">Konfirmasi Pesanan →</button>`,null,'no-nav');
}
function chooseShipping(id){state.selectedShippingId=id;saveState();render();}
function orderGrandTotal(){return cartTotal()+selectedShipping().price+2000;}
function renderConfirm(){
  const a=selectedAddress(),s=selectedShipping();
  mobile(`${topbar('Konfirmasi Pesanan',{back:'shipping'})}<div class="stack"><div class="card"><b>Produk cetak</b><div class="divider"></div>${state.cart.map(i=>{const p=getProduct(i.productId);return `<div class="row space-between small"><span>${e(p?.name)} · ${i.qty}x</span><b>${money((p?.price||0)*i.qty)}</b></div>`}).join('')}</div>
    <div class="card"><b>Alamat penerima</b><p class="small muted" style="margin:8px 0 0">${e(a.recipient)} · ${e(a.phone)}<br>${e(a.fullAddress)}, ${e(a.district)}, ${e(a.city)}, ${e(a.province)} ${e(a.postalCode)}</p></div>
    <div class="card"><b>${e(s.courier)} ${e(s.service)}</b><div class="small muted">${e(s.estimate)}</div></div>
    <div class="card"><div class="row space-between small"><span>Total produk</span><b>${money(cartTotal())}</b></div><div class="row space-between small"><span>Ongkir</span><b>${money(s.price)}</b></div><div class="row space-between small"><span>Biaya layanan</span><b>${money(2000)}</b></div><div class="divider"></div><div class="row space-between"><b>Total pembayaran</b><h2 class="text-primary" style="margin:0">${money(orderGrandTotal())}</h2></div></div></div>
    <button class="btn btn-primary section" onclick="navigate('payment')">Bayar Sekarang →</button>`,null,'no-nav');
}

function renderPayment(){
  mobile(`${topbar('Pembayaran',{back:'confirm'})}<div class="card soft text-center"><span class="small muted">Total pembayaran</span><h1 class="text-primary" style="margin:7px 0">${money(orderGrandTotal())}</h1><span class="small">Pilih metode pembayaran demo.</span></div>
    <div class="stack section">${['QRIS','Transfer Bank','E-Wallet','Bayar Manual'].map(x=>`<label class="card"><div class="row"><input type="radio" name="payment" ${x===state.selectedPayment?'checked':''} onchange="choosePayment('${x}')"><b>${e(x)}</b></div></label>`).join('')}</div>
    <div class="card"><b>Upload bukti pembayaran</b><p class="small muted">Opsional untuk simulasi pembayaran manual.</p><button class="btn btn-secondary" onclick="pickProof()">⬆ Pilih Bukti Pembayaran</button><div id="proof-name" class="small text-success" style="margin-top:8px">${state.paymentProof?e(state.paymentProof.name):''}</div></div>
    <button class="btn btn-primary section" onclick="placeOrder()">Buat Pesanan</button>`,null,'no-nav');
}
function choosePayment(value){state.selectedPayment=value;saveState();render();}
function pickProof(){proofInput.value='';proofInput.onchange=()=>{const file=proofInput.files[0];if(!file)return;state.paymentProof={name:file.name,size:file.size};saveState();document.getElementById('proof-name').textContent=`${file.name} dipilih`;toast('Bukti pembayaran dipilih.');};proofInput.click();}
function placeOrder(){if(!state.cart.length)return navigate('cart');const now=new Date();const order={id:uid('order'),number:`PCM-${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}-${Math.floor(1000+Math.random()*8999)}`,createdAt:now.toISOString(),items:state.cart.map(x=>({...x})),address:{...selectedAddress()},shipping:{...selectedShipping()},payment:state.selectedPayment,proof:state.paymentProof,status:'waitingPayment',tracking:null};state.orders.unshift(order);state.cart=[];state.paymentProof=null;state.notifications.unshift({id:uid('n'),title:'Pesanan berhasil dibuat',body:`Pesanan ${order.number} menunggu pembayaran.`,createdAt:now.toISOString(),read:false});saveState();navigate('order-success',{id:order.id});}
function renderOrderSuccess(){const order=getOrder(currentParams.id);if(!order)return navigate('orders');mobile(`<div class="text-center" style="padding-top:60px"><div style="font-size:84px">🎉</div><h1>Pesanan berhasil dibuat</h1><p class="muted">Nomor pesananmu <b>${e(order.number)}</b>. Lanjutkan simulasi pembayaran agar supplier dapat memproses cetak.</p><div class="card section"><b>${money(orderTotal(order))}</b><div class="small muted">${e(order.payment)}</div></div><div class="stack"><button class="btn btn-primary" onclick="markOrderPaid('${order.id}')">Simulasikan Pembayaran Berhasil</button><button class="btn btn-secondary" onclick="navigate('order-detail',{id:'${order.id}'})">Lihat Detail Pesanan</button><button class="btn btn-tonal" onclick="navigate('home')">Kembali ke Beranda</button></div></div>`,null,'no-nav');}
function orderProductTotal(order){return order.items.reduce((sum,item)=>sum+(getProduct(item.productId)?.price||0)*item.qty,0);}
function orderTotal(order){return orderProductTotal(order)+(order.shipping?.price||0)+2000;}
function markOrderPaid(id){const o=getOrder(id);if(!o)return;o.status='paymentSuccess';state.notifications.unshift({id:uid('n'),title:'Pembayaran berhasil',body:`Pembayaran ${o.number} sudah dikonfirmasi.`,createdAt:new Date().toISOString(),read:false});saveState();navigate('order-detail',{id});toast('Pembayaran ditandai berhasil.');}

function renderOrders(){
  if(!requireLogin())return;
  mobile(`<div class="row space-between"><div><h2 style="margin-bottom:3px">Riwayat Pesanan</h2><span class="muted small">Pantau proses cetak dan pengiriman.</span></div><button class="icon-btn" onclick="navigate('cart')">🛒</button></div>
    <div class="stack section">${state.orders.length?state.orders.map(o=>`<div class="card" onclick="navigate('order-detail',{id:'${o.id}'})"><div class="row space-between"><b>${e(o.number)}</b><span class="pill status">${statusMeta(o.status)[2]} ${statusMeta(o.status)[1]}</span></div><div class="small muted" style="margin-top:7px">${dateTime(o.createdAt)}</div><div class="divider"></div><div class="row space-between"><span class="small">${o.items.length} produk</span><b class="text-primary">${money(orderTotal(o))}</b></div></div>`).join(''):`<div class="empty"><div class="emoji">📦</div><b>Belum ada pesanan</b><p>Cetak foto dari album untuk membuat order baru.</p></div>`}</div>`, 'orders');
}
function renderOrderDetail(){
  const o=getOrder(currentParams.id);if(!o)return navigate('orders');
  const idx=orderStatuses.findIndex(x=>x[0]===o.status);const timeline=orderStatuses.filter(x=>x[0]!=='cancelled').map((s,i)=>`<div class="timeline-item ${o.status==='cancelled'?'':i<idx?'done':i===idx?'current':''}"><b class="small">${s[2]} ${s[1]}</b></div>`).join('');
  mobile(`${topbar('Detail Pesanan',{back:'orders'})}<div class="card soft"><span class="pill status">${statusMeta(o.status)[2]} ${statusMeta(o.status)[1]}</span><h2 style="margin:11px 0 4px">${e(o.number)}</h2><div class="small muted">${dateTime(o.createdAt)}</div></div>
    <section class="section"><h3>Status produksi</h3><div class="card"><div class="timeline">${timeline}</div>${o.status==='cancelled'?'<div class="notice warning">Pesanan dibatalkan.</div>':''}</div></section>
    <div class="stack"><div class="card"><b>Produk cetak</b><div class="divider"></div>${o.items.map(i=>{const p=getProduct(i.productId);return `<div class="row space-between small"><span>${e(p?.name)} · ${e(i.size)} · ${i.qty}x</span><b>${money((p?.price||0)*i.qty)}</b></div>`}).join('')}</div><div class="card"><b>Pengiriman</b><p class="small muted" style="margin:7px 0 0">${e(o.shipping.courier)} ${e(o.shipping.service)} · ${e(o.shipping.estimate)}<br>Resi: ${e(o.tracking||'Belum tersedia')}</p></div><div class="card"><b>Total pembayaran</b><h2 class="text-primary" style="margin:8px 0 0">${money(orderTotal(o))}</h2></div></div>
    <div class="stack section">${o.status==='waitingPayment'?`<button class="btn btn-primary" onclick="markOrderPaid('${o.id}')">Simulasikan Pembayaran Berhasil</button>`:''}<button class="btn btn-secondary" onclick="toast('${o.tracking?'Pelacakan ekspedisi akan dibuka saat API logistik terintegrasi.':'Nomor resi belum tersedia.'}')">🚚 Lacak Pesanan</button><button class="btn btn-secondary" onclick="toast('Chat admin akan diarahkan ke WhatsApp pada integrasi produksi.')">💬 Hubungi Admin</button></div>`,null,'no-nav');
}

function renderNotifications(){state.notifications.forEach(n=>n.read=true);saveState();mobile(`${topbar('Notifikasi',{back:'home'})}<div class="stack">${state.notifications.length?state.notifications.map(n=>`<div class="card"><b>${e(n.title)}</b><p class="small muted" style="margin:7px 0">${e(n.body)}</p><span class="tiny muted">${dateTime(n.createdAt)}</span></div>`).join(''):`<div class="empty"><div class="emoji">♧</div>Belum ada notifikasi.</div>`}</div>`,null,'no-nav');}
function uiIcon(name, size=20) {
  const icons={
    edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    location:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>',
    receipt:'<path d="M6 2h12v20l-3-2-3 2-3-2-3 2Z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
    album:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 15-4.5-4.5L7 20"/>',
    bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
    file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    store:'<path d="M3 9l2-6h14l2 6"/><path d="M5 13v8h14v-8"/><path d="M9 21v-6h6v6"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>',
    reset:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    logout:'<path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>',
    chevron:'<path d="m9 18 6-6-6-6"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L9.1 10.9a16 16 0 0 0 4 4l1.2-1.2a2 2 0 0 1 2.1-.5c1 .3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/>',
    camera:'<path d="M14.5 4 16 6h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3l1.5-2Z"/><circle cx="12" cy="13" r="3.5"/>',
    lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    palette:'<path d="M12 3a9 9 0 0 0 0 18h1.4a1.6 1.6 0 0 0 1.1-2.7l-.3-.3a1.5 1.5 0 0 1 1.1-2.5H17a4 4 0 0 0 4-4A8.5 8.5 0 0 0 12 3Z"/><circle cx="7.5" cy="10.5" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="14" cy="7" r="1"/><circle cx="17" cy="10" r="1"/>',
    help:'<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 1 1 5.8 1c0 2-3 2-3 4"/><path d="M12 18h.01"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    sparkles:'<path d="m12 3 1.2 3.3L16.5 7.5l-3.3 1.2L12 12l-1.2-3.3-3.3-1.2 3.3-1.2Z"/><path d="m19 14 .8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8Z"/><path d="m5 14 .7 1.8 1.8.7-1.8.7L5 19l-.7-1.8-1.8-.7 1.8-.7Z"/>',
    crown:'<path d="m3 7 4 4 5-7 5 7 4-4-2 11H5Z"/><path d="M5 21h14"/><circle cx="3" cy="6" r="1"/><circle cx="12" cy="3" r="1"/><circle cx="21" cy="6" r="1"/>',
    check:'<path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="m22 4-10 10.1-3-3"/>'
  };
  return `<svg class="ui-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.chevron}</svg>`;
}
function profileInitials(){
  const words=(state.profile.name||'PicMory User').trim().split(/\s+/).filter(Boolean);
  return words.slice(0,2).map(word=>word[0]).join('').toUpperCase();
}
function profileAvatar(className=''){
  const content=state.profile.photo
    ? `<img src="${e(state.profile.photo)}" alt="Foto profil ${e(state.profile.name)}">`
    : `<span>${e(profileInitials())}</span>`;
  return `<div class="profile-v2-avatar ${className}">${content}</div>`;
}
function profileCompletion(){
  const checks=[state.profile.name,state.profile.email,state.profile.phone,state.addresses.length,state.profile.photo];
  return Math.round(checks.filter(Boolean).length/checks.length*100);
}
function profileMenuItem(icon,title,subtitle,action,meta='',tone=''){
  return `<button class="profile-v2-menu-item ${tone}" onclick="${action}"><span class="profile-v2-menu-icon">${uiIcon(icon,19)}</span><span class="profile-v2-menu-copy"><b>${e(title)}</b><small>${e(subtitle)}</small></span>${meta?`<span class="profile-v2-menu-meta">${e(meta)}</span>`:''}<span class="profile-v2-menu-arrow">${uiIcon('chevron',17)}</span></button>`;
}
function selectProfilePhoto(){
  const input=document.createElement('input');
  input.type='file';
  input.accept='image/png,image/jpeg,image/webp';
  input.onchange=()=>{
    const file=input.files?.[0];
    if(!file)return;
    if(file.size>8*1024*1024)return toast('Ukuran foto maksimal 8 MB.');
    const reader=new FileReader();
    reader.onload=()=>{
      const image=new Image();
      image.onload=()=>{
        const max=420;
        const ratio=Math.min(1,max/Math.max(image.width,image.height));
        const canvas=document.createElement('canvas');
        canvas.width=Math.round(image.width*ratio);
        canvas.height=Math.round(image.height*ratio);
        const ctx=canvas.getContext('2d');
        ctx.drawImage(image,0,0,canvas.width,canvas.height);
        state.profile.photo=canvas.toDataURL('image/jpeg',.86);
        saveState();
        render();
        toast('Foto profil berhasil diperbarui.');
      };
      image.src=reader.result;
    };
    reader.readAsDataURL(file);
  };
  input.click();
}
function removeProfilePhoto(){
  state.profile.photo='';
  saveState();
  closeModal();
  render();
  toast('Foto profil dihapus.');
}
function openEditProfile(){
  showModal(`<div class="profile-v2-edit-head">${profileAvatar('small')}<div><span class="eyebrow">INFORMASI AKUN</span><h2>Edit profil</h2><p class="muted small">Gunakan informasi aktif agar proses pesanan lebih mudah.</p></div></div>
    <div class="profile-v2-photo-actions"><button type="button" class="btn btn-tonal" onclick="selectProfilePhoto();closeModal()">${uiIcon('camera',17)} Ganti foto</button>${state.profile.photo?`<button type="button" class="btn btn-secondary" onclick="removeProfilePhoto()">Hapus foto</button>`:''}</div>
    <form class="stack profile-edit-form" onsubmit="saveProfile(event)">
      <div class="field"><label>Nama lengkap</label><input id="profile-name" class="input" value="${e(state.profile.name)}" autocomplete="name" required></div>
      <div class="field"><label>Email</label><input id="profile-email" class="input" type="email" value="${e(state.profile.email)}" autocomplete="email" required></div>
      <div class="field"><label>Nomor telepon</label><input id="profile-phone" class="input" inputmode="tel" value="${e(state.profile.phone)}" autocomplete="tel" required></div>
      <div class="profile-modal-actions"><button type="button" class="btn btn-secondary" onclick="closeModal()">Batal</button><button class="btn btn-primary">Simpan perubahan</button></div>
    </form>`);
}
function saveProfile(ev){
  ev.preventDefault();
  const name=val('profile-name');
  const email=val('profile-email');
  const phone=val('profile-phone').replace(/[^0-9+]/g,'');
  if(name.length<2)return toast('Nama minimal terdiri dari 2 karakter.');
  if(!email.includes('@'))return toast('Masukkan alamat email yang valid.');
  if(phone.replace(/\D/g,'').length<9)return toast('Nomor telepon belum valid.');
  state.profile.name=name;
  state.profile.shortName=name.split(/\s+/)[0];
  state.profile.email=email;
  state.profile.phone=phone;
  saveState();
  closeModal();
  render();
  toast('Profil berhasil diperbarui.');
}
function showAccountSecurity(){
  showModal(`<div class="profile-v2-modal-icon">${uiIcon('lock',24)}</div><h2>Keamanan akun</h2><p class="muted">Email akunmu sudah terhubung. Pada versi produksi, bagian ini dapat memuat perubahan kata sandi, autentikasi dua langkah, dan daftar perangkat aktif.</p><button class="btn btn-primary" onclick="closeModal()">Mengerti</button>`);
}
function showAppearancePreferences(){
  showModal(`<div class="profile-v2-modal-icon">${uiIcon('palette',24)}</div><h2>Tampilan aplikasi</h2><p class="muted">Tema PicMory saat ini menggunakan tampilan terang dengan warna Rose Studio. Pilihan tema gelap dan ukuran teks dapat ditambahkan saat aplikasi masuk tahap produksi.</p><button class="btn btn-primary" onclick="closeModal()">Tutup</button>`);
}
function showHelpCenter(){
  showModal(`<div class="profile-v2-modal-icon">${uiIcon('help',24)}</div><h2>Pusat bantuan</h2><p class="muted">Temukan bantuan untuk membuat desain, mengunggah foto, mencetak pesanan, dan menghubungi admin PicMory.</p><div class="stack"><button class="btn btn-tonal" onclick="toast('Simulasi chat admin dibuka.');closeModal()">Hubungi admin</button><button class="btn btn-secondary" onclick="closeModal()">Kembali</button></div>`);
}
function renderProfilePremiumCard(){
  if(isPremiumActive()){
    const plan=currentPremiumPlan();
    return `<section class="profile-premium-card active" onclick="navigate('premium',{from:'profile'})"><span class="profile-premium-crown">${uiIcon('crown',24)}</span><div class="grow"><small>PICMORY PREMIUM</small><h3>${e(plan?.name||'Premium')} aktif</h3><p>${premiumDaysLeft()} hari tersisa · berlaku hingga ${premiumExpiryLabel()}</p></div><span class="profile-premium-status">AKTIF</span><span class="profile-premium-arrow">›</span></section>`;
  }
  return `<section class="profile-premium-card" onclick="navigate('premium',{from:'profile'})"><span class="profile-premium-crown">${uiIcon('crown',24)}</span><div class="grow"><small>TINGKATKAN AKUN</small><h3>Buka PicMory Premium</h3><p>Akses ${premiumFrameCount()} frame eksklusif mulai ${money(premiumPlans.monthly.price)}.</p></div><span class="profile-premium-arrow">›</span></section>`;
}

function premiumBack(){
  if(currentParams.from==='frame-detail'&&currentParams.frameId)return navigate('frame-detail',{id:currentParams.frameId});
  if(currentParams.from==='preview')return navigate('preview');
  if(currentParams.from==='new-photo')return navigate('frames');
  navigate(currentParams.from||'profile');
}
function choosePremiumPlan(planId){if(!premiumPlans[planId])return;currentParams.plan=planId;render();}
function renderPremium(){
  if(!requireLogin())return;
  const active=isPremiumActive();
  const plan=currentPremiumPlan();
  const selectedPlanId=currentParams.plan||'yearly';
  const selectedPlan=premiumPlans[selectedPlanId];
  const premiumFrames=state.frames.filter(frame=>frame.premium).slice(0,6);
  if(active){
    mobile(`${topbar('PicMory Premium',{backAction:'premiumBack()'})}
      <section class="premium-active-hero"><span class="premium-active-glow"></span><span class="premium-active-crown">${uiIcon('crown',36)}</span><small>MEMBERSHIP AKTIF</small><h1>Semua frame premium<br>sudah terbuka.</h1><p>Nikmati desain eksklusif dan koleksi baru selama masa langganan.</p><div class="premium-active-meta"><div><span>Paket</span><b>${e(plan?.name||'Premium')}</b></div><div><span>Berlaku hingga</span><b>${premiumExpiryLabel()}</b></div><div><span>Sisa akses</span><b>${premiumDaysLeft()} hari</b></div></div></section>
      <section class="premium-benefit-list"><div>${uiIcon('check',17)} Semua ${premiumFrameCount()} frame premium</div><div>${uiIcon('check',17)} Desain premium baru setiap bulan</div><div>${uiIcon('check',17)} Hasil digital tanpa watermark premium</div><div>${uiIcon('check',17)} Prioritas dukungan pengguna</div></section>
      <div class="stack section"><button class="btn btn-premium" onclick="navigate('frames',{category:'Premium'})">${uiIcon('crown',18)} Jelajahi frame premium</button><button class="btn btn-secondary" onclick="togglePremiumRenewal()">${state.subscription.autoRenew?'Matikan perpanjangan otomatis':'Aktifkan perpanjangan otomatis'}</button></div>
      <section class="premium-manage-card"><div><span>Status perpanjangan</span><b>${state.subscription.autoRenew?'Aktif':'Tidak aktif'}</b></div><p>${state.subscription.autoRenew?'Paket akan diperpanjang setelah masa aktif berakhir.':'Akses tetap aktif sampai tanggal berakhir.'}</p></section>
      <p class="premium-demo-note">Mode demo. Pembayaran nyata belum diproses.</p>`,null,'no-nav premium-screen');
    return;
  }
  mobile(`${topbar('PicMory Premium',{backAction:'premiumBack()'})}
    <section class="premium-paywall-hero"><span class="premium-orbit orbit-a"></span><span class="premium-orbit orbit-b"></span><div class="premium-paywall-badge">${uiIcon('crown',15)} PICMORY PREMIUM</div><h1>Buat setiap momen<br>terlihat lebih istimewa.</h1><p>Buka seluruh koleksi frame eksklusif dan dapatkan desain baru secara rutin.</p><div class="premium-paywall-count"><b>${premiumFrameCount()}</b><span>frame premium siap digunakan</span></div></section>
    <section class="premium-benefit-grid"><article><span>${uiIcon('crown',20)}</span><b>Semua frame</b><small>Akses tanpa batas</small></article><article><span>${uiIcon('sparkles',20)}</span><b>Desain baru</b><small>Update setiap bulan</small></article><article><span>${uiIcon('check',20)}</span><b>Tanpa watermark</b><small>Hasil lebih bersih</small></article><article><span>${uiIcon('help',20)}</span><b>Dukungan prioritas</b><small>Respon lebih cepat</small></article></section>
    <section class="premium-preview-section"><div class="premium-section-head"><div><small>PREMIUM COLLECTION</small><h3>Beberapa frame yang terbuka</h3></div><button onclick="navigate('frames',{category:'Premium'})">Lihat semua</button></div><div class="premium-frame-rail">${premiumFrames.map(frame=>`<article><div style="--thumb-soft:${frame.colors[1]};--thumb-main:${frame.colors[0]}">${frameStrip(frame,'tiny')}</div><b>${e(frame.name)}</b></article>`).join('')}</div></section>
    <section class="premium-plan-section"><div class="premium-section-head"><div><small>PILIH PAKET</small><h3>Langganan yang sesuai untukmu</h3></div></div><div class="premium-plan-grid">${Object.values(premiumPlans).map(item=>`<button class="premium-plan-card ${selectedPlanId===item.id?'selected':''}" onclick="choosePremiumPlan('${item.id}')">${item.badge?`<span class="premium-plan-badge">${e(item.badge)}</span>`:''}<span class="premium-plan-radio">${selectedPlanId===item.id?'●':'○'}</span><div><b>${e(item.name)}</b><small>${e(item.description)}</small></div><div class="premium-plan-price">${item.oldPrice?`<del>${money(item.oldPrice)}</del>`:''}<strong>${money(item.price)}</strong><span>${e(item.suffix)}</span></div></button>`).join('')}</div></section>
    <section class="premium-secure-note">${uiIcon('shield',20)}<div><b>Pembayaran aman</b><p>Demo mendukung tampilan QRIS, e-wallet, kartu, dan transfer bank. Integrasi produksi dapat memakai Midtrans atau Xendit.</p></div></section>
    <div class="premium-sticky-space"></div><div class="premium-sticky-cta"><div><small>Total paket ${e(selectedPlan.name)}</small><b>${money(selectedPlan.price)}</b></div><button class="btn btn-premium" onclick="showPremiumCheckout('${selectedPlan.id}')">Lanjutkan</button></div>`,null,'no-nav premium-screen');
}
function showPremiumCheckout(planId){
  const plan=premiumPlans[planId]||premiumPlans.yearly;
  showModal(`<div class="premium-checkout-head"><span>${uiIcon('crown',24)}</span><div><small>PICMORY PREMIUM</small><h2>Konfirmasi langganan</h2></div></div><div class="premium-checkout-summary"><span>Paket ${e(plan.name)}</span><b>${money(plan.price)}</b><small>${e(plan.suffix)}</small></div><div class="field"><label>Metode pembayaran</label><select id="premium-payment-method" class="select"><option>QRIS</option><option>GoPay / OVO / DANA</option><option>Virtual Account</option><option>Kartu debit / kredit</option></select></div><div class="premium-checkout-points"><span>${uiIcon('check',15)} Akses langsung setelah pembayaran</span><span>${uiIcon('check',15)} Dapat dibatalkan kapan saja</span><span>${uiIcon('check',15)} Data pembayaran tidak disimpan pada demo</span></div><button class="btn btn-premium" onclick="activatePremium('${plan.id}')">Bayar ${money(plan.price)} dan aktifkan</button><button class="btn btn-secondary" style="margin-top:9px" onclick="closeModal()">Batal</button><p class="premium-demo-note">Tombol pembayaran hanya simulasi prototipe dan tidak memotong saldo.</p>`);
}
function activatePremium(planId){
  const plan=premiumPlans[planId];if(!plan)return;
  const payment=document.getElementById('premium-payment-method')?.value||'QRIS';
  const started=new Date();const expires=new Date(started.getTime()+plan.durationDays*86400000);
  const unlockFrameId=currentParams.frameId;
  state.subscription={status:'active',plan:plan.id,startedAt:started.toISOString(),expiresAt:expires.toISOString(),autoRenew:true,paymentMethod:payment};
  state.notifications.unshift({id:uid('premium'),title:'PicMory Premium aktif',body:`Paket ${plan.name} aktif hingga ${dateOnly(expires)}. Semua frame premium sudah terbuka.`,createdAt:new Date().toISOString(),read:false});
  saveState();closeModal();
  showModal(`<div class="premium-success"><span>${uiIcon('crown',38)}</span><h2>Premium berhasil diaktifkan</h2><p>Semua frame premium kini dapat digunakan hingga <b>${dateOnly(expires)}</b>.</p><div class="stack">${unlockFrameId?`<button class="btn btn-premium" onclick="closeModal();navigate('frame-detail',{id:'${unlockFrameId}'})">Gunakan frame pilihan</button>`:''}<button class="btn btn-secondary" onclick="closeModal();navigate('frames',{category:'Premium'})">Jelajahi frame premium</button></div></div>`,true);
}
function togglePremiumRenewal(){
  if(!isPremiumActive())return navigate('premium',{from:'profile'});
  state.subscription.autoRenew=!state.subscription.autoRenew;saveState();render();toast(state.subscription.autoRenew?'Perpanjangan otomatis diaktifkan.':'Perpanjangan otomatis dimatikan.');
}

function renderProfile(){
  if(!requireLogin())return;
  const favoriteCount=state.frames.filter(frame=>frame.favorite).length;
  const addressCount=state.addresses.length;
  const orderCount=state.orders.length;
  const memoryCount=state.album.length;
  const unread=unreadCount();
  const completion=profileCompletion();
  mobile(`<div class="profile-v2-topbar"><div><span class="profile-v2-kicker">MY PICMORY</span><h1>Profil Saya</h1><p>Kelola akun dan semua aktivitasmu.</p></div><button class="profile-v2-bell" aria-label="Buka notifikasi" onclick="navigate('notifications')">${uiIcon('bell',21)}${unread?`<span>${unread}</span>`:''}</button></div>
    <section class="profile-v2-hero">
      <span class="profile-v2-shape shape-a"></span><span class="profile-v2-shape shape-b"></span><span class="profile-v2-grid"></span>
      <div class="profile-v2-member-row"><span>${uiIcon(isPremiumActive()?'crown':'sparkles',14)} ${isPremiumActive()?'PICMORY PREMIUM':'PICMORY MEMBER'}</span><small>${isPremiumActive()?'Premium aktif':'Akun aktif'}</small></div>
      <div class="profile-v2-identity">
        <button class="profile-v2-avatar-button" onclick="selectProfilePhoto()" aria-label="Ganti foto profil">${profileAvatar()}<span>${uiIcon('camera',14)}</span></button>
        <div class="profile-v2-name"><h2>${e(state.profile.name)}</h2><p>${e(state.profile.email)}</p><span>${uiIcon('check',13)} Profil terverifikasi</span></div>
        <button class="profile-v2-edit" onclick="openEditProfile()">${uiIcon('edit',16)} Edit</button>
      </div>
      <div class="profile-v2-hero-stats">
        <button onclick="navigate('album')"><b>${memoryCount}</b><span>Memori</span></button>
        <button onclick="navigate('frame-favorites')"><b>${favoriteCount}</b><span>Favorit</span></button>
        <button onclick="navigate('orders')"><b>${orderCount}</b><span>Pesanan</span></button>
      </div>
    </section>
    ${renderProfilePremiumCard()}
    <section class="profile-v2-completion">
      <div class="profile-v2-completion-head"><div><span>Kelengkapan profil</span><b>${completion}%</b></div><p>${completion===100?'Profilmu sudah lengkap.':'Tambahkan foto dan alamat agar pengalamanmu lebih personal.'}</p></div>
      <div class="profile-v2-progress"><span style="width:${completion}%"></span></div>
      ${completion<100?`<button onclick="${state.profile.photo?`navigate('addresses',{from:'profile'})`:'selectProfilePhoto()'}">Lengkapi sekarang ${uiIcon('chevron',15)}</button>`:''}
    </section>
    <section class="profile-v2-section">
      <div class="profile-v2-section-title"><div><span>AKSES CEPAT</span><h3>Aktivitas utama</h3></div></div>
      <div class="profile-v2-quick-grid">
        <button class="quick-memory" onclick="navigate('album')"><span>${uiIcon('album',21)}</span><b>Album</b><small>${memoryCount} memori</small></button>
        <button class="quick-favorite" onclick="navigate('frame-favorites')"><span>${uiIcon('heart',21)}</span><b>Favorit</b><small>${favoriteCount} frame</small></button>
        <button class="quick-order" onclick="navigate('orders')"><span>${uiIcon('receipt',21)}</span><b>Pesanan</b><small>${orderCount} order</small></button>
      </div>
    </section>
    <section class="profile-v2-section">
      <div class="profile-v2-section-title"><div><span>PENGATURAN</span><h3>Akun dan preferensi</h3></div><small>Semua pengaturan</small></div>
      <div class="profile-v2-menu-card">
        ${profileMenuItem('crown','Langganan Premium',isPremiumActive()?`Paket ${currentPremiumPlan()?.name||'Premium'} aktif hingga ${premiumExpiryLabel()}`:'Buka semua frame eksklusif',"navigate('premium',{from:'profile'})",isPremiumActive()?'Aktif':'Upgrade','tone-premium')}
        ${profileMenuItem('user','Informasi pribadi','Nama, email, dan nomor telepon','openEditProfile()','Edit','tone-rose')}
        ${profileMenuItem('location','Alamat pengiriman','Kelola alamat utama dan penerima',"navigate('addresses',{from:'profile'})",`${addressCount} alamat`,'tone-blue')}
        ${profileMenuItem('lock','Keamanan akun','Kata sandi dan perlindungan akun','showAccountSecurity()','Aman','tone-violet')}
        ${profileMenuItem('bell','Notifikasi','Atur pembaruan pesanan dan promo',"navigate('notifications')",unread?`${unread} baru`:'Aktif','tone-gold')}
        ${profileMenuItem('palette','Tampilan aplikasi','Tema, warna, dan ukuran teks','showAppearancePreferences()','Rose','tone-mint')}
      </div>
    </section>
    <section class="profile-v2-support">
      <span>${uiIcon('help',24)}</span><div><small>BUTUH BANTUAN?</small><h3>Kami siap membantu</h3><p>Temukan jawaban atau hubungi admin PicMory.</p></div><button onclick="showHelpCenter()">Buka</button>
    </section>
    <section class="profile-v2-section compact-section"><div class="profile-v2-menu-card">
      ${profileMenuItem('file','Syarat dan ketentuan','Informasi penggunaan layanan','showTerms()')}
      ${profileMenuItem('shield','Kebijakan privasi','Cara kami menjaga data dan foto','showPrivacy()')}
      ${profileMenuItem('store','Portal supplier','Kelola produksi dan pengiriman',"navigate('admin-login')",'Mitra')}
    </div></section>
    <section class="profile-v2-danger-zone"><button onclick="resetDemo()">${uiIcon('reset',17)} Reset data demo</button><button class="danger" onclick="logoutUser()">${uiIcon('logout',17)} Keluar akun</button></section>
    <p class="profile-v2-version">PicMory Studio 5.0 · Premium Membership aktif</p>`, 'profile','profile-v2-screen');
}
function logoutUser(){state.loggedIn=false;saveState();navigate('login');}
function showTerms(){showModal(`<h2>Syarat dan Ketentuan</h2><p class="muted">Halaman ini masih berupa placeholder prototipe. Pada versi produksi, tambahkan ketentuan penggunaan, proses cetak, pembatalan, dan penanganan file foto pengguna.</p><button class="btn btn-primary" onclick="closeModal()">Tutup</button>`);}
function showPrivacy(){showModal(`<h2>Kebijakan Privasi</h2><p class="muted">Dalam prototipe web ini, foto diproses secara lokal di browser. Integrasi produksi perlu menjelaskan penyimpanan cloud, masa retensi file, akses supplier, dan mekanisme penghapusan data.</p><button class="btn btn-primary" onclick="closeModal()">Tutup</button>`);}
function renderFrameFavorites(){const frames=state.frames.filter(f=>f.favorite);mobile(`${topbar('Frame Favorit',{back:'profile'})}${frames.length?`<div class="frame-grid">${frames.map(frameCard).join('')}</div>`:`<div class="empty"><div class="emoji">♡</div><b>Belum ada frame favorit</b><p>Tekan ikon hati pada koleksi frame.</p><button class="btn btn-primary" onclick="navigate('frames')">Lihat Koleksi Frame</button></div>`}`,null,'no-nav');}

function renderAdminLogin(){
  if(state.adminLoggedIn)return navigate('admin');
  mobile(`<div style="padding-top:34px" class="stack"><div><h1>PicMory Admin</h1><p class="muted">Dashboard supplier untuk memproses order cetak dan pengiriman.</p></div><form class="stack" onsubmit="loginAdmin(event)"><div class="field"><label>Email admin</label><input id="admin-email" class="input" type="email" value="admin@picmory.app"></div><div class="field"><label>Password</label><input id="admin-pass" class="input" type="password" value="admin123"></div><button class="btn btn-primary">Masuk ke Dashboard</button></form><button class="btn btn-secondary" onclick="navigate(state.loggedIn?'profile':'login')">← Kembali ke aplikasi pengguna</button><div class="notice">Akun demo admin: <b>admin@picmory.app</b> dengan password <b>admin123</b>.</div></div>`,null,'no-nav');
}
function loginAdmin(ev){ev.preventDefault();if(val('admin-email')==='admin@picmory.app'&&val('admin-pass')==='admin123'){state.adminLoggedIn=true;saveState();navigate('admin');}else toast('Email atau password admin demo tidak sesuai.');}
function adminLogout(){state.adminLoggedIn=false;saveState();navigate('admin-login');}
function renderAdmin(){
  if(!state.adminLoggedIn)return navigate('admin-login');
  const tab=currentParams.tab||'dashboard';
  app.innerHTML=`<main class="desktop-admin"><div class="admin-grid"><aside class="admin-side"><div style="padding:7px 9px 14px"><h2 style="margin:0">PicMory Admin</h2><span class="tiny muted">Supplier dashboard</span></div>${adminTab('dashboard','⌂ Ringkasan',tab)}${adminTab('orders','📦 Manajemen Order',tab)}${adminTab('frames','🎀 Manajemen Frame',tab)}${adminTab('products','🖨️ Produk Cetak',tab)}${adminTab('reports','▥ Laporan Penjualan',tab)}<button class="admin-nav-btn" onclick="navigate('home')">← Aplikasi pengguna</button><button class="admin-nav-btn" onclick="adminLogout()">Keluar</button></aside><section class="admin-main">${adminContent(tab)}</section></div></main>`;
}
function adminTab(id,label,tab){return `<button class="admin-nav-btn ${id===tab?'active':''}" onclick="navigate('admin',{tab:'${id}'})">${label}</button>`;}
function adminContent(tab){if(tab==='orders')return adminOrders();if(tab==='frames')return adminFrames();if(tab==='products')return adminProducts();if(tab==='reports')return adminReports();return adminDashboard();}
function adminHeader(title,subtitle,action=''){return `<div class="row space-between" style="margin-bottom:18px"><div><h1 style="margin-bottom:5px">${e(title)}</h1><div class="muted">${e(subtitle)}</div></div>${action}</div>`;}
function adminDashboard(){const revenue=state.orders.filter(o=>!['cancelled','waitingPayment'].includes(o.status)).reduce((s,o)=>s+orderTotal(o),0);const ready=state.orders.filter(o=>['accepted','printing','packing'].includes(o.status)).length;const shipped=state.orders.filter(o=>o.status==='shipped').length;return `${adminHeader('Dashboard Supplier','Pantau order dan proses produksi PicMory.')}<div class="card lavender"><h2>Ringkasan hari ini</h2><p class="muted">Data berikut berasal dari transaksi prototipe yang dibuat melalui aplikasi pengguna pada browser ini.</p></div><div class="stats section"><div class="stat"><strong>${state.orders.length}</strong><span>Total order</span></div><div class="stat"><strong>${money(revenue)}</strong><span>Pendapatan</span></div><div class="stat"><strong>${ready}</strong><span>Siap cetak</span></div><div class="stat"><strong>${shipped}</strong><span>Dikirim</span></div></div><div class="section-title"><h3>Order terbaru</h3><button class="btn btn-sm btn-secondary" onclick="navigate('admin',{tab:'orders'})">Kelola order</button></div>${adminOrderTable(state.orders.slice(0,5))}`;}
function adminOrders(){const filter=currentParams.filter||'all';const filtered=filter==='all'?state.orders:state.orders.filter(o=>o.status===filter);return `${adminHeader('Manajemen Order','Perbarui status produksi, input resi, dan cek file JPG.')}<div class="category-scroll" style="margin-bottom:14px"><button class="pill ${filter==='all'?'active':''}" onclick="navigate('admin',{tab:'orders',filter:'all'})">Semua</button>${orderStatuses.map(s=>`<button class="pill ${filter===s[0]?'active':''}" onclick="navigate('admin',{tab:'orders',filter:'${s[0]}'})">${s[2]} ${s[1]}</button>`).join('')}</div>${adminOrderTable(filtered)}`;}
function adminOrderTable(orders){if(!orders.length)return '<div class="empty card"><div class="emoji">📦</div>Belum ada order pada kategori ini.</div>';return `<div class="card table-scroll"><table><thead><tr><th>Nomor</th><th>Tanggal</th><th>Produk</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${orders.map(o=>`<tr><td><b>${e(o.number)}</b></td><td>${dateOnly(o.createdAt)}</td><td>${o.items.length} item</td><td>${money(orderTotal(o))}</td><td>${statusMeta(o.status)[2]} ${statusMeta(o.status)[1]}</td><td><button class="btn btn-sm btn-tonal" onclick="adminOrderDetail('${o.id}')">Detail</button></td></tr>`).join('')}</tbody></table></div>`;}
function adminOrderDetail(id){const o=getOrder(id);if(!o)return;showModal(`<h2>${e(o.number)}</h2><span class="pill status">${statusMeta(o.status)[2]} ${statusMeta(o.status)[1]}</span><div class="section stack"><div class="card compact"><b>Penerima</b><p class="small muted" style="margin:6px 0 0">${e(o.address.recipient)} · ${e(o.address.phone)}<br>${e(o.address.fullAddress)}, ${e(o.address.city)}</p></div><div class="card compact"><b>Ekspedisi</b><p class="small muted" style="margin:6px 0 0">${e(o.shipping.courier)} ${e(o.shipping.service)} · ${e(o.tracking||'Belum ada resi')}</p></div><div class="card compact"><b>Pembayaran</b><p class="small muted" style="margin:6px 0 0">${e(o.payment)} · ${money(orderTotal(o))}</p></div></div><div class="field"><label>Status order</label><select id="admin-status" class="select">${orderStatuses.map(s=>`<option value="${s[0]}" ${s[0]===o.status?'selected':''}>${s[1]}</option>`).join('')}</select></div><div class="field" style="margin-top:10px"><label>Nomor resi</label><input id="admin-tracking" class="input" value="${e(o.tracking||'')}" placeholder="Contoh: JNE123456"></div><div class="stack" style="margin-top:14px"><button class="btn btn-primary" onclick="updateAdminOrder('${o.id}')">Simpan Perubahan</button><button class="btn btn-secondary" onclick="downloadAdminJpg('${o.id}')">↓ Download JPG Pertama</button></div>`);}
function updateAdminOrder(id){const o=getOrder(id);if(!o)return;o.status=val('admin-status');o.tracking=val('admin-tracking')||null;state.notifications.unshift({id:uid('n'),title:'Status pesanan diperbarui',body:`${o.number}: ${statusMeta(o.status)[1]}${o.tracking?` dengan resi ${o.tracking}`:''}.`,createdAt:new Date().toISOString(),read:false});saveState();closeModal();render();toast('Status pesanan berhasil diperbarui.');}
function downloadAdminJpg(id){const o=getOrder(id);const memory=getMemory(o?.items?.[0]?.memoryId);if(!memory)return toast('File JPG tidak tersedia.');downloadDataUrl(memory.jpg,`${o.number}-PicMory.jpg`);}
function adminFrames(){return `${adminHeader('Manajemen Frame','Tambah frame demo, ubah label, dan hapus frame.',`<button class="btn btn-primary btn-inline" onclick="addDemoFrame()">＋ Upload Demo</button>`)}<div class="frame-grid">${state.frames.map(f=>`<article class="frame-card"><div class="frame-thumb" style="background:${f.colors[1]}">${frameStrip(f)}</div><h4>${e(f.name)}</h4><div class="row wrap"><button class="pill ${f.premium?'premium':'free'}" onclick="toggleAdminFrame('${f.id}','premium')">${f.premium?'Premium':'Gratis'}</button><button class="pill ${f.popular?'active':''}" onclick="toggleAdminFrame('${f.id}','popular')">Populer</button><button class="pill ${f.seasonal?'active':''}" onclick="toggleAdminFrame('${f.id}','seasonal')">Musiman</button></div><div class="row" style="margin-top:10px"><button class="btn btn-secondary btn-sm" onclick="toast('Edit frame detail disiapkan sebagai form upload produksi.')">Edit</button><button class="btn btn-danger btn-sm" onclick="removeAdminFrame('${f.id}')">Hapus</button></div></article>`).join('')}</div>`;}
function addDemoFrame(){state.frames.unshift({id:uid('frame'),name:'New Seasonal Frame',category:'Event',colors:['#7B4BC4','#FFF0D8'],accent:'#4D238B',emoji:'✦',pattern:'festival',variant:'ticket',premium:false,popular:false,seasonal:true,favorite:false,new:true,tags:['Event','New']});saveState();render();toast('Frame demo ditambahkan.');}
function toggleAdminFrame(id,key){const f=state.frames.find(x=>x.id===id);if(!f)return;f[key]=!f[key];saveState();render();}
function removeAdminFrame(id){if(state.frames.length<=1)return toast('Minimal satu frame harus tersedia.');if(!confirm('Hapus frame ini?'))return;state.frames=state.frames.filter(f=>f.id!==id);if(state.selectedFrameId===id)state.selectedFrameId=state.frames[0].id;saveState();render();}
function adminProducts(){return `${adminHeader('Produk Cetak','Atur harga dan aktifkan produk yang tersedia.')}<div class="stack">${state.products.map(p=>`<div class="product-card"><div class="product-emoji">${p.emoji}</div><div class="grow"><b>${e(p.name)}</b><div class="small muted">${e(p.estimate)}</div><div class="text-primary bold">${money(p.price)}</div></div><button class="btn btn-sm ${p.active?'btn-success':'btn-secondary'}" onclick="toggleProduct('${p.id}')">${p.active?'Aktif':'Nonaktif'}</button><button class="btn btn-sm btn-tonal" onclick="editProduct('${p.id}')">Edit</button></div>`).join('')}</div>`;}
function toggleProduct(id){const p=getProduct(id);if(!p)return;p.active=!p.active;saveState();render();}
function editProduct(id){const p=getProduct(id);if(!p)return;showModal(`<h2>Edit ${e(p.name)}</h2><div class="field"><label>Harga dasar</label><input id="edit-product-price" class="input" type="number" min="0" value="${p.price}"></div><div class="field" style="margin-top:10px"><label>Estimasi proses</label><input id="edit-product-estimate" class="input" value="${e(p.estimate)}"></div><button class="btn btn-primary" style="margin-top:14px" onclick="saveProductEdit('${p.id}')">Simpan Perubahan</button>`);}
function saveProductEdit(id){const p=getProduct(id);if(!p)return;p.price=Math.max(0,Number(val('edit-product-price'))||0);p.estimate=val('edit-product-estimate')||p.estimate;saveState();closeModal();render();toast('Produk diperbarui.');}
function adminReports(){const done=state.orders.filter(o=>o.status!=='cancelled');const revenue=done.reduce((s,o)=>s+orderTotal(o),0);const rows=state.products.map(p=>{const qty=done.flatMap(o=>o.items).filter(i=>i.productId===p.id).reduce((s,i)=>s+i.qty,0);return {p,qty,total:qty*p.price};});return `${adminHeader('Laporan Penjualan','Ringkasan sederhana dari transaksi demo.',`<button class="btn btn-primary btn-inline" onclick="exportReport()">↓ Ekspor CSV</button>`)}<div class="stats"><div class="stat"><strong>${done.length}</strong><span>Order tercatat</span></div><div class="stat"><strong>${money(revenue)}</strong><span>Nilai transaksi</span></div></div><div class="card table-scroll section"><table><thead><tr><th>Produk</th><th>Jumlah</th><th>Nilai</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${e(r.p.name)}</td><td>${r.qty}</td><td>${money(r.total)}</td></tr>`).join('')}</tbody></table></div><div class="notice">Laporan ini bersifat sederhana. Pada versi produksi, ekspor perlu mengambil data transaksi dari backend dan mempertimbangkan periode, pembayaran valid, refund, serta audit log.</div>`;}
function exportReport(){const done=state.orders.filter(o=>o.status!=='cancelled');let csv='Nomor Order,Tanggal,Status,Produk,Total\n';done.forEach(o=>csv+=`${o.number},${o.createdAt},${statusMeta(o.status)[1]},${o.items.length},${orderTotal(o)}\n`);const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});downloadDataUrl(URL.createObjectURL(blob),'picmory-laporan-demo.csv');}

async function fileToCompressedDataURL(file,maxWidth=820,quality=.82){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=reject;reader.onload=()=>{const img=new Image();img.onerror=reject;img.onload=()=>{const scale=Math.min(1,maxWidth/img.width);const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/jpeg',quality));};img.src=reader.result;};reader.readAsDataURL(file);});}
function demoPhoto(index=0){const canvas=document.createElement('canvas');canvas.width=600;canvas.height=760;const ctx=canvas.getContext('2d');const palettes=[['#bde0fe','#faf7ff'],['#fadadd','#fff8f5'],['#cdb4db','#f4ecff'],['#ffc8a2','#fff4eb'],['#c8e7d3','#f3fff6'],['#ffe8a3','#fffaf0']];const [a,b]=palettes[index%palettes.length];const g=ctx.createLinearGradient(0,0,600,760);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,600,760);ctx.fillStyle='rgba(255,255,255,.65)';ctx.beginPath();ctx.arc(300,270,120,0,Math.PI*2);ctx.fill();ctx.fillStyle='#3e4050';ctx.beginPath();ctx.arc(260,250,14,0,Math.PI*2);ctx.arc(340,250,14,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.strokeStyle='#3e4050';ctx.lineWidth=8;ctx.arc(300,285,55,.15*Math.PI,.85*Math.PI);ctx.stroke();ctx.font='700 38px system-ui';ctx.fillStyle='rgba(48,48,56,.68)';ctx.textAlign='center';ctx.fillText(`PicMory Pose ${index+1}`,300,540);ctx.font='28px system-ui';ctx.fillText(['✨','🌸','🎀','💜','☁️','📷'][index%6],300,620);return canvas.toDataURL('image/jpeg',.84);}
async function loadImage(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});}
function roundedRect(ctx,x,y,w,h,r){const radius=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+radius,y);ctx.arcTo(x+w,y,x+w,y+h,radius);ctx.arcTo(x+w,y+h,x,y+h,radius);ctx.arcTo(x,y+h,x,y,radius);ctx.arcTo(x,y,x+w,y,radius);ctx.closePath();}
function drawCover(ctx,img,x,y,w,h,filter='natural'){const scale=Math.max(w/img.width,h/img.height);const sw=w/scale,sh=h/scale,sx=(img.width-sw)/2,sy=(img.height-sh)/2;ctx.save();ctx.filter={soft:'brightness(1.08) saturate(.86) contrast(.94)',bright:'brightness(1.15) saturate(1.04)',warm:'sepia(.20) saturate(1.15) brightness(1.04)',korean:'brightness(1.08) saturate(.80) contrast(.92)',vintage:'sepia(.36) saturate(.82) contrast(1.08)','black-white':'grayscale(1) contrast(1.06)',film:'contrast(1.08) saturate(.82) brightness(.96)',pastel:'brightness(1.09) saturate(.72) contrast(.92)',cool:'hue-rotate(170deg) saturate(.85) brightness(1.04)',mono:'grayscale(1) contrast(1.06)'}[filter]||'none';roundedRect(ctx,x,y,w,h,14);ctx.clip();ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h);ctx.restore();}
function drawFramePattern(ctx,frame,width,height){
  const p=frame.pattern||'classic';
  const accent=frame.accent||'#333333';
  ctx.save();
  ctx.globalAlpha=.18;
  ctx.strokeStyle=accent;ctx.fillStyle=accent;ctx.lineWidth=Math.max(2,width*.004);
  if(['editorial','museum','corporate','mono'].includes(p)){
    ctx.strokeRect(width*.035,height*.025,width*.93,height*.95);
    ctx.beginPath();ctx.moveTo(width*.06,height*.085);ctx.lineTo(width*.94,height*.085);ctx.stroke();
  }else if(['gingham','archive','paper'].includes(p)){
    const step=Math.max(30,width*.09);for(let x=0;x<width;x+=step){ctx.fillRect(x,0,step*.34,height);}for(let y=0;y<height;y+=step){ctx.fillRect(0,y,width,step*.34);}
  }else if(['stars','celestial','ramadan','eid'].includes(p)){
    for(let i=0;i<26;i++){const x=(i*97)%width,y=(i*151)%height,r=2+(i%4);ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
  }else if(['confetti','terrazzo','bubble'].includes(p)){
    for(let i=0;i<32;i++){const x=(i*83)%width,y=(i*127)%height;ctx.save();ctx.translate(x,y);ctx.rotate(i*.7);ctx.fillRect(-6,-2,12+(i%3)*4,4);ctx.restore();}
  }else if(['waves','sakura','botanical','wedding','royal'].includes(p)){
    for(let i=0;i<5;i++){ctx.beginPath();ctx.arc((i%2)*width,height*(.14+i*.2),width*(.16+i*.015),-.8,1.2);ctx.stroke();}
  }else if(['film','coffee','classic'].includes(p)){
    for(let y=20;y<height;y+=45){ctx.fillRect(8,y,12,20);ctx.fillRect(width-20,y,12,20);}
  }else if(['chrome','festival','varsity','stamp'].includes(p)){
    ctx.setLineDash([14,10]);ctx.strokeRect(width*.025,height*.02,width*.95,height*.96);ctx.setLineDash([]);
    ctx.font=`700 ${Math.max(20,width*.045)}px system-ui`;ctx.fillText(frame.emoji||'PM',width*.06,height*.075);
  }
  ctx.restore();
}
async function composeJpg(photos,frame,layout,style){const width=layout.id==='strip'?520:layout.id==='square'?760:680;const height=layout.id==='square'?760:layout.id==='strip'?1320:Math.round(width/layout.aspect);const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d');const grad=ctx.createLinearGradient(0,0,width,height);grad.addColorStop(0,frame.colors[0]);grad.addColorStop(1,frame.colors[1]);ctx.fillStyle=grad;ctx.fillRect(0,0,width,height);drawFramePattern(ctx,frame,width,height);const pad=30,gap=18,caption=78;const area={x:pad,y:pad,w:width-pad*2,h:height-pad*2-caption};const boxes=layoutBoxes(layout,area,gap);const imgs=await Promise.all(photos.slice(0,layout.count).map(loadImage));boxes.forEach((box,i)=>{ctx.fillStyle=style.background||'#fff8f5';roundedRect(ctx,box.x,box.y,box.w,box.h,14);ctx.fill();if(imgs[i])drawCover(ctx,imgs[i],box.x,box.y,box.w,box.h,style.filter);});ctx.font=`700 ${Math.max(22,Math.round(width*.035))}px system-ui`;ctx.fillStyle='rgba(48,48,56,.82)';ctx.textAlign='center';ctx.fillText(style.text||'PicMory',width/2,height-38);ctx.font=`${Math.max(38,Math.round(width*.07))}px system-ui`;ctx.textAlign='right';ctx.fillText(frame.emoji||'',width-26,58);ctx.font=`700 ${Math.max(15,Math.round(width*.022))}px system-ui`;ctx.textAlign='left';ctx.fillStyle='rgba(48,48,56,.55)';ctx.fillText('PicMory',26,height-38);ctx.font=`${Math.max(30,Math.round(width*.055))}px system-ui`;ctx.textAlign='right';ctx.fillText(style.sticker||'',width-26,height-30);return canvas.toDataURL('image/jpeg',.9);}
function layoutBoxes(layout,a,gap){const boxes=[];const count=layout.count;if(layout.id==='card'){const w=(a.w-gap)/2;return [{x:a.x,y:a.y,w,h:a.h},{x:a.x+w+gap,y:a.y,w,h:a.h}];}if(layout.id==='strip'||count===3||count===2){const h=(a.h-gap*(count-1))/count;for(let i=0;i<count;i++)boxes.push({x:a.x,y:a.y+i*(h+gap),w:a.w,h});return boxes;}if(count===1)return [{...a}];const cols=2,rows=Math.ceil(count/2),w=(a.w-gap)/2,h=(a.h-gap*(rows-1))/rows;for(let i=0;i<count;i++)boxes.push({x:a.x+(i%cols)*(w+gap),y:a.y+Math.floor(i/cols)*(h+gap),w,h});return boxes;}

// Service worker dinonaktifkan pada build v4 agar browser selalu memuat desain terbaru.

Object.assign(window,{navigate,toast,finishOnboarding,nextOnboarding,loginUser,mockLogin,registerUser,toggleFrameFavorite,openFrame,filterFrames,setFrameCategory,startGalleryFlow,chooseLayout,pickGallery,useDemoPhotos,switchCamera,cameraMainAction,resetCameraCaptures,retakePose,setPhotoStyle,resetStyle,saveJpg,ensureMemoryAndPrint,toggleMemoryFavorite,deleteMemory,downloadDataUrl,addProductToCart,changeQty,removeCart,chooseAddress,saveAddress,chooseShipping,choosePayment,pickProof,placeOrder,markOrderPaid,logoutUser,openEditProfile,saveProfile,selectProfilePhoto,removeProfilePhoto,showAccountSecurity,showAppearancePreferences,showHelpCenter,showTerms,showPrivacy,renderPremium,premiumBack,choosePremiumPlan,showPremiumCheckout,activatePremium,togglePremiumRenewal,resetDemo,loginAdmin,adminLogout,adminOrderDetail,updateAdminOrder,downloadAdminJpg,addDemoFrame,toggleAdminFrame,removeAdminFrame,toggleProduct,editProduct,saveProductEdit,exportReport,closeModal});

const launchParams = new URLSearchParams(window.location.search);
if (launchParams.get('preview') === 'profile-v4') {
  state.onboardingDone = true;
  state.loggedIn = true;
  currentRoute = 'profile';
  saveState();
}
if (launchParams.get('preview') === 'premium-v5') {
  state.onboardingDone = true;
  state.loggedIn = true;
  currentRoute = 'premium';
  currentParams={from:'profile',plan:'yearly'};
  saveState();
}

render();
