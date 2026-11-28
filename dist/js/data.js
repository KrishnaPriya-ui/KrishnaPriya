/* ============================================================
   Krishna Priya Fashion — Data & State Management
   Loaded on every page. Handles localStorage persistence,
   product catalog, cart, wishlist, enquiries, orders, settings.
   ============================================================ */

const WHATSAPP_ORDER = '919251200453';
const WHATSAPP_CHAT = '919251200453';
const PHONE = '+919251200453';
const PHONE_DISPLAY = '+91 92512 00453';
const ADMIN_EMAIL = 'mamtamadan1980@gmail.com';

const firebaseConfig = {
  apiKey: 'AIzaSyBqAj1zRNRcYukPeBzFJP_2KmjDq2f5CdY',
  authDomain: 'krishna-priya-bbd6c.firebaseapp.com',
  projectId: 'krishna-priya-bbd6c',
  storageBucket: 'krishna-priya-bbd6c.firebasestorage.app',
  messagingSenderId: '1044907640346',
  appId: '1:1044907640346:web:b79fccd7a818481d20b3a3',
  measurementId: 'G-GCKLJC44XP'
};

const DEFAULT_PRODUCTS = [
  { id:'p1', name:'Ajrakh Printed Cotton Kurti', brand:'NUON', category:'Ethnic Wear', price:1299, discount:10, image:'https://images.pexels.com/photos/28213774/pexels-photo-28213774.jpeg?auto=compress&cs=tinysrgb&w=700', image2:'https://images.pexels.com/photos/13178920/pexels-photo-13178920.jpeg?auto=compress&cs=tinysrgb&w=700', desc:'Hand-block Ajrakh print on breathable cotton.', featured:true, available:true },
  { id:'p2', name:'Pistachio Chikankari Kurti', brand:'Bombay Paisley', category:'Ethnic Wear', price:1899, discount:15, image:'https://images.pexels.com/photos/28512787/pexels-photo-28512787.jpeg?auto=compress&cs=tinysrgb&w=700', image2:'https://images.pexels.com/photos/8770996/pexels-photo-8770996.jpeg?auto=compress&cs=tinysrgb&w=700', desc:'Lucknowi chikankari in soft pistachio green.', featured:true, available:true },
  { id:'p3', name:'Oversized Suit Set', brand:'Zuba', category:'Ethnic Wear', price:2499, discount:0, image:'https://images.pexels.com/photos/19221256/pexels-photo-19221256.jpeg?auto=compress&cs=tinysrgb&w=700', image2:'https://images.pexels.com/photos/35485402/pexels-photo-35485402.jpeg?auto=compress&cs=tinysrgb&w=700', desc:'Three-piece oversized suit with dupatta.', featured:false, available:true },
  { id:'p4', name:'Floral Cotton Kurta', brand:'LUNA BLISS', category:'Ethnic Wear', price:999, discount:5, image:'https://images.pexels.com/photos/30809730/pexels-photo-30809730.jpeg?auto=compress&cs=tinysrgb&w=700', image2:'https://images.pexels.com/photos/37523792/pexels-photo-37523792.jpeg?auto=compress&cs=tinysrgb&w=700', desc:'Breezy floral cotton for everyday comfort.', featured:false, available:true },

  { id:'p5', name:'City Chic Black Dress', brand:'NUON', category:'Western Wear', price:1799, discount:20, image:'https://images.pexels.com/photos/19895958/pexels-photo-19895958.jpeg?auto=compress&cs=tinysrgb&w=700', image2:'https://images.pexels.com/photos/6138908/pexels-photo-6138908.jpeg?auto=compress&cs=tinysrgb&w=700', desc:'Minimal little black dress with clean lines.', featured:true, available:true },
  { id:'p6', name:'Embroidered Monochrome Set', brand:'Zuba', category:'Western Wear', price:2199, discount:10, image:'https://images.pexels.com/photos/32347615/pexels-photo-32347615.jpeg?auto=compress&cs=tinysrgb&w=700', image2:'https://images.pexels.com/photos/32498608/pexels-photo-32498608.jpeg?auto=compress&cs=tinysrgb&w=700', desc:'Black & white embroidered co-ord set.', featured:true, available:true },
  { id:'p7', name:'Summer Street Look', brand:'LUNA BLISS', category:'Western Wear', price:1499, discount:0, image:'https://images.pexels.com/photos/6181981/pexels-photo-6181981.jpeg?auto=compress&cs=tinysrgb&w=700', image2:'https://images.pexels.com/photos/37417167/pexels-photo-37417167.jpeg?auto=compress&cs=tinysrgb&w=700', desc:'Light summer outfit for everyday city wear.', featured:false, available:true },
  { id:'p8', name:'Velvet Evening Dress', brand:'Bombay Paisley', category:'Western Wear', price:2899, discount:25, image:'https://images.pexels.com/photos/35485402/pexels-photo-35485402.jpeg?auto=compress&cs=tinysrgb&w=700', image2:'https://images.pexels.com/photos/32347615/pexels-photo-32347615.jpeg?auto=compress&cs=tinysrgb&w=700', desc:'Rich black velvet dress for evening occasions.', featured:false, available:true },

  { id:'p9', name:'Cozy Knit Loungewear', brand:'LUNA BLISS', category:'Nightwear', price:899, discount:10, image:'https://images.pexels.com/photos/6968321/pexels-photo-6968321.jpeg?auto=compress&cs=tinysrgb&w=700', image2:'https://images.pexels.com/photos/35962942/pexels-photo-35962942.jpeg?auto=compress&cs=tinysrgb&w=700', desc:'Soft knit loungewear for relaxed mornings.', featured:true, available:true },
  { id:'p10', name:'Morning Coffee Set', brand:'NUON', category:'Nightwear', price:799, discount:0, image:'https://images.pexels.com/photos/6598666/pexels-photo-6598666.jpeg?auto=compress&cs=tinysrgb&w=700', image2:'https://images.pexels.com/photos/37220880/pexels-photo-37220880.jpeg?auto=compress&cs=tinysrgb&w=700', desc:'Comfortable cotton nightwear set.', featured:false, available:true },
  { id:'p11', name:'Blue Lounge Co-ord', brand:'Zuba', category:'Nightwear', price:1099, discount:15, image:'https://images.pexels.com/photos/37220941/pexels-photo-37220941.jpeg?auto=compress&cs=tinysrgb&w=700', image2:'https://images.pexels.com/photos/37220883/pexels-photo-37220883.jpeg?auto=compress&cs=tinysrgb&w=700', desc:'Relaxed blue loungewear co-ord set.', featured:false, available:true },

  { id:'p12', name:'Gold Bridal Jewelry Set', brand:'Bombay Paisley', category:'Cosmetics & Jewelry', price:3499, discount:10, image:'https://images.pexels.com/photos/28347073/pexels-photo-28347073.jpeg?auto=compress&cs=tinysrgb&w=700', image2:'https://images.pexels.com/photos/29038003/pexels-photo-29038003.jpeg?auto=compress&cs=tinysrgb&w=700', desc:'Intricate gold-tone bridal jewelry set.', featured:true, available:true },
  { id:'p13', name:'Traditional Earrings & Necklace', brand:'Zuba', category:'Cosmetics & Jewelry', price:1299, discount:5, image:'https://images.pexels.com/photos/8751528/pexels-photo-8751528.jpeg?auto=compress&cs=tinysrgb&w=700', image2:'https://images.pexels.com/photos/13786772/pexels-photo-13786772.jpeg?auto=compress&cs=tinysrgb&w=700', desc:'Statement earrings with matching necklace.', featured:false, available:true },
  { id:'p14', name:'Festive Floral Jewelry', brand:'LUNA BLISS', category:'Cosmetics & Jewelry', price:999, discount:0, image:'https://images.pexels.com/photos/29038003/pexels-photo-29038003.jpeg?auto=compress&cs=tinysrgb&w=700', image2:'https://images.pexels.com/photos/36519701/pexels-photo-36519701.jpeg?auto=compress&cs=tinysrgb&w=700', desc:'Floral-accent jewelry for festive occasions.', featured:false, available:true },
  { id:'p15', name:'Partywear Statement Suit', brand:'NUON', category:'Ethnic Wear', price:3299, discount:20, image:'https://images.pexels.com/photos/19221256/pexels-photo-19221256.jpeg?auto=compress&cs=tinysrgb&w=700', image2:'https://images.pexels.com/photos/8751528/pexels-photo-8751528.jpeg?auto=compress&cs=tinysrgb&w=700', desc:'Embellished partywear suit with rich detailing.', featured:true, available:true },
  { id:'p16', name:'Red Festive Kurti', brand:'Bombay Paisley', category:'Ethnic Wear', price:1599, discount:10, image:'https://images.pexels.com/photos/35521738/pexels-photo-35521738.jpeg?auto=compress&cs=tinysrgb&w=700', image2:'https://images.pexels.com/photos/37523793/pexels-photo-37523793.jpeg?auto=compress&cs=tinysrgb&w=700', desc:'Vibrant red kurti for festive celebrations.', featured:false, available:true },
];

const DEFAULT_REVIEWS = [
  { id:'r1', name:'Priya S.', rating:5, text:'Good service and friendly behaviour 😇👍🏻', source:'Google Review' },
  { id:'r2', name:'Nisha K.', rating:5, text:'Nice stuff and so many many variety, go and check out…', source:'Google Review' },
  { id:'r3', name:'Aditi M.', rating:5, text:'Good quality clothes.', source:'Google Review' },
];

let firebaseDb = null;
let firebaseAuth = null;
let firebaseSyncPromise = Promise.resolve();
let privateFirebaseUnsubscribers = [];
let hasReceivedRemoteProducts = false;

function initializeFirebase() {
  if (!window.firebase) return null;
  const existingApp = window.firebase.apps && window.firebase.apps.length
    ? window.firebase.apps[0]
    : window.firebase.initializeApp(firebaseConfig);
  if (!firebaseDb && typeof existingApp.firestore === 'function') firebaseDb = existingApp.firestore();
  if (!firebaseAuth && typeof existingApp.auth === 'function') firebaseAuth = existingApp.auth();
  return firebaseDb;
}

function getFirebaseAuth() {
  initializeFirebase();
  if (!firebaseAuth) {
    throw new Error('Firebase Authentication SDK did not load. Deploy the latest admin.html and verify the Firebase Auth script is reachable.');
  }
  return firebaseAuth;
}

function getFirebaseCollection(name) {
  const db = initializeFirebase();
  if (!db || typeof db.collection !== 'function') return null;
  return db.collection(name);
}

async function uploadProductImage(file) {
  if (!file) return '';
  if (!file.type.startsWith('image/')) throw new Error('Please select an image file.');
  if (file.size > 600 * 1024) throw new Error('Each selected image must be 600 KB or smaller.');
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
}

function persistCollectionToFirebase(name, items) {
  const collectionRef = getFirebaseCollection(name);
  if (!collectionRef) return Promise.resolve();

  const writePromise = firebaseSyncPromise.then(() => collectionRef.get().then(snapshot => {
    const batch = firebaseDb.batch();
    snapshot.docs.forEach(doc => batch.delete(doc.ref));
    (items || []).forEach(item => {
      const raw = { ...item };
      const docId = String(raw.id || `doc_${Date.now()}_${Math.random().toString(16).slice(2)}`);
      raw.id = docId;
      batch.set(collectionRef.doc(docId), raw);
    });
    return batch.commit();
  }));
  firebaseSyncPromise = writePromise.catch((error) => {
    console.warn('Firebase sync failed for ' + name, error);
  });
  return writePromise;
}

function persistDocumentToFirebase(name, item) {
  const collectionRef = getFirebaseCollection(name);
  if (!collectionRef) return Promise.reject(new Error('Firebase is not available.'));
  if (!item || !item.id) return Promise.reject(new Error('A document ID is required.'));
  return collectionRef.doc(String(item.id)).set({ ...item, id: String(item.id) });
}

function deleteDocumentFromFirebase(name, id) {
  const collectionRef = getFirebaseCollection(name);
  if (!collectionRef) return Promise.reject(new Error('Firebase is not available.'));
  return collectionRef.doc(String(id)).delete();
}

async function initializeProductCatalogIfNeeded() {
  const db = initializeFirebase();
  if (!db) throw new Error('Firebase is not available.');
  const markerRef = db.collection('settings').doc('catalogBootstrap');
  const marker = await markerRef.get();
  if (marker.exists) return;

  const snapshot = await db.collection('products').limit(1).get();
  const catalogToSeed = products.length ? products : DEFAULT_PRODUCTS;
  if (snapshot.empty) {
    const batch = db.batch();
    catalogToSeed.forEach(product => {
      batch.set(db.collection('products').doc(String(product.id)), product);
    });
    await batch.commit();
  }
  await markerRef.set({ initializedAt: firebase.firestore.FieldValue.serverTimestamp() });
}

function applyRemoteCollection(name, list) {
  if (!Array.isArray(list)) return;
  if (name === 'products') {
    if (!list.length && !hasReceivedRemoteProducts) {
      hasReceivedRemoteProducts = true;
      return;
    }
    hasReceivedRemoteProducts = true;
    products = list;
    localStorage.setItem('kp_products', JSON.stringify(products));
    if (typeof window.renderFeatured === 'function') window.renderFeatured();
    if (typeof window.renderNewArrivals === 'function') window.renderNewArrivals();
    if (typeof window.renderCatalog === 'function') window.renderCatalog();
    if (typeof window.renderAdminProducts === 'function') window.renderAdminProducts();
  }
  if (name === 'reviews') {
    reviews = list;
    localStorage.setItem('kp_reviews', JSON.stringify(reviews));
    if (typeof window.renderReviews === 'function') window.renderReviews();
    if (typeof window.renderAdminReviews === 'function') window.renderAdminReviews();
  }
}

function syncFirebaseCollections() {
  const collectionRefs = [
    { name: 'products', handler: value => applyRemoteCollection('products', value) },
    { name: 'reviews', handler: value => applyRemoteCollection('reviews', value) }
  ];

  collectionRefs.forEach(({ name, handler }) => {
    const collectionRef = getFirebaseCollection(name);
    if (!collectionRef) return;
    collectionRef.onSnapshot(snapshot => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      handler(list);
    }, error => console.warn('Firestore listener failed for ' + name, error));
  });
}

function syncPrivateFirebaseCollections() {
  stopPrivateFirebaseCollections();
  const collectionRefs = [
    { name: 'orders', key: 'kp_orders', render: 'renderAdminOrders' },
    { name: 'enquiries', key: 'kp_enquiries', render: 'renderAdminEnquiries' }
  ];

  collectionRefs.forEach(({ name, key, render }) => {
    const collectionRef = getFirebaseCollection(name);
    if (!collectionRef) return;
    const unsubscribe = collectionRef.onSnapshot(snapshot => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      localStorage.setItem(key, JSON.stringify(list));
      if (typeof window[render] === 'function') window[render]();
    }, error => console.warn('Firebase listener failed for ' + name, error));
    privateFirebaseUnsubscribers.push(unsubscribe);
  });
}

function stopPrivateFirebaseCollections() {
  privateFirebaseUnsubscribers.forEach(unsubscribe => unsubscribe());
  privateFirebaseUnsubscribers = [];
}

/* ---- State (initialized from localStorage) ---- */
let products = loadProducts();
let reviews = loadReviews();
let cart = JSON.parse(localStorage.getItem('kp_cart') || '[]');
let wishlist = JSON.parse(localStorage.getItem('kp_wishlist') || '[]');
let currentOrderProduct = null;
let currentDiscount = 0;

if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    initializeFirebase();
    syncFirebaseCollections();
  }, { once: true });
}

/* ---- Persistence ---- */
function loadProducts() {
  const stored = localStorage.getItem('kp_products');
  if (stored) { try { return JSON.parse(stored); } catch(e) {} }
  localStorage.setItem('kp_products', JSON.stringify(DEFAULT_PRODUCTS));
  return JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
}
function saveProducts(product) {
  if (!product) return Promise.reject(new Error('A product is required to save.'));
  return persistDocumentToFirebase('products', product).then(() => {
    const index = products.findIndex(existing => existing.id === product.id);
    if (index < 0) products.push(product);
    else products[index] = product;
    localStorage.setItem('kp_products', JSON.stringify(products));
  });
}
function removeProductFromFirebase(id) {
  return deleteDocumentFromFirebase('products', id).then(() => {
    products = products.filter(product => product.id !== id);
    localStorage.setItem('kp_products', JSON.stringify(products));
  });
}
function saveReviews() {
  localStorage.setItem('kp_reviews', JSON.stringify(reviews));
  return persistCollectionToFirebase('reviews', reviews);
}
function loadReviews() {
  const stored = localStorage.getItem('kp_reviews');
  if (stored) { try { return JSON.parse(stored); } catch(e) {} }
  localStorage.setItem('kp_reviews', JSON.stringify(DEFAULT_REVIEWS));
  return JSON.parse(JSON.stringify(DEFAULT_REVIEWS));
}
function getEnquiries() { return JSON.parse(localStorage.getItem('kp_enquiries') || '[]'); }
function setEnquiries(e) {
  localStorage.setItem('kp_enquiries', JSON.stringify(e));
}
function getOrders() { return JSON.parse(localStorage.getItem('kp_orders') || '[]'); }
function setOrders(o) {
  localStorage.setItem('kp_orders', JSON.stringify(o));
}
function saveEnquiryToFirebase(enquiry) {
  return persistDocumentToFirebase('enquiries', enquiry);
}
function saveOrderToFirebase(order) {
  return persistDocumentToFirebase('orders', order);
}
function getGasUrl() { return localStorage.getItem('kp_gas_url') || ''; }

/* ---- Helpers ---- */
function finalPrice(p) { return Math.round(p.price * (1 - (p.discount || 0) / 100)); }
function formatINR(n) { return '\u20B9' + n.toLocaleString('en-IN'); }
function escapeHtml(s) { return String(s || '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m])); }
function refreshIcons() { if (window.lucide) lucide.createIcons(); }

/* ---- Google Apps Script push ---- */
function pushToSheets(payload) {
  const url = getGasUrl();
  if (!url) return;
  fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) }).catch(() => {});
}

/* ---- Toast ---- */
function toast(msg) {
  const c = document.getElementById('toastContainer');
  if (!c) return;
  const t = document.createElement('div');
  t.className = 'toast bg-charcoal text-cream text-sm px-5 py-3 rounded-full shadow-lg';
  t.textContent = msg;
  c.appendChild(t);
  setTimeout(() => t.remove(), 2900);
}
