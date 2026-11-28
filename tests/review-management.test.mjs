import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';

const projectRoot = new URL('..', import.meta.url);
const dataText = fs.readFileSync(new URL('js/data.js', projectRoot), 'utf8');
const adminText = fs.readFileSync(new URL('js/admin.js', projectRoot), 'utf8');
const sharedText = fs.readFileSync(new URL('js/shared.js', projectRoot), 'utf8');
const adminHtmlText = fs.readFileSync(new URL('admin.html', projectRoot), 'utf8');
const homeText = fs.readFileSync(new URL('index.html', projectRoot), 'utf8');
const contactText = fs.readFileSync(new URL('contact.html', projectRoot), 'utf8');
const aboutText = fs.readFileSync(new URL('about.html', projectRoot), 'utf8');
const homeScriptText = fs.readFileSync(new URL('js/home.js', projectRoot), 'utf8');
const catalogScriptText = fs.readFileSync(new URL('js/catalog.js', projectRoot), 'utf8');
const viteConfigText = fs.readFileSync(new URL('vite.config.js', projectRoot), 'utf8');
const sitemapText = fs.readFileSync(new URL('sitemap.xml', projectRoot), 'utf8');
const robotsText = fs.readFileSync(new URL('robots.txt', projectRoot), 'utf8');
const firestoreRulesText = fs.readFileSync(new URL('firestore.rules', projectRoot), 'utf8');

test('review data and admin management exist for persisted homepage reviews', () => {
  assert.match(dataText, /DEFAULT_REVIEWS|loadReviews|saveReviews/);
  assert.match(adminText, /renderAdminReviews|openReviewModal|saveReview|deleteReview/);
  assert.match(homeText, /id="reviewsGrid"|renderReviews/);
});

test('site includes Firebase-backed dynamic data sync for products and reviews', () => {
  assert.match(dataText, /initializeFirebase|firebase|getFirestore|collection|onSnapshot|sync/);
  assert.match(adminText, /saveProduct\(|saveReview\(|deleteProduct\(|deleteReview\(|setOrdStatus/);
});

test('phone and WhatsApp contact details use the same number', () => {
  for (const page of [homeText, contactText, aboutText]) {
    assert.doesNotMatch(page, /70626|917062601601/);
    assert.match(page, /92512 00453|919251200453/);
  }
  assert.equal((dataText.match(/919251200453/g) || []).length, 3);
  assert.match(dataText, /const PHONE_DISPLAY = '\+91 92512 00453'/);
  assert.match(sharedText, /href="tel:\$\{PHONE\}".*\$\{PHONE_DISPLAY\}/);
  assert.match(sharedText, /https:\/\/wa\.me\/\$\{WHATSAPP_CHAT\}.*\$\{PHONE_DISPLAY\}/);
  for (const page of ['index.html', 'catalog.html', 'about.html', 'contact.html', 'admin.html', 'ethnic-wear.html', 'western-wear.html', 'nightwear.html', 'cosmetics-jewelry.html']) {
    const html = fs.readFileSync(new URL(page, projectRoot), 'utf8');
    assert.match(html, /js\/data\.js\?v=7/);
    assert.match(html, /js\/shared\.js\?v=4/);
  }
});

test('admin passcode signs in through Firebase Authentication', () => {
  assert.match(adminText, /signInWithEmailAndPassword\(ADMIN_EMAIL, val\)/);
  assert.match(adminText, /getFirebaseAuth\(\)\.signInWithEmailAndPassword/);
  assert.match(adminText, /onAuthStateChanged/);
  assert.match(adminText, /auth\/configuration-not-found/);
  assert.match(adminText, /Project ID/);
  assert.match(adminText, /Identity Toolkit API/);
  assert.match(adminHtmlText, /firebase-auth-compat\.js/);
  assert.match(dataText, /const ADMIN_EMAIL = 'mamtamadan1980@gmail\.com'/);
  assert.match(dataText, /projectId: 'krishna-priya-bbd6c'/);
  assert.doesNotMatch(dataText, /kp_admin_pass|admin123/);
  assert.match(firestoreRulesText, /request\.auth\.token\.email == 'mamtamadan1980@gmail\.com'/);
  assert.match(firestoreRulesText, /match \/products\/\{productId\}[\s\S]*allow read: if true;[\s\S]*allow write: if isAdmin\(\);/);
  assert.match(firestoreRulesText, /match \/orders\/\{orderId\}[\s\S]*allow read, update, delete: if isAdmin\(\);/);
});

test('admin products support small embedded images without Firebase Storage', () => {
  assert.match(dataText, /uploadProductImage/);
  assert.doesNotMatch(dataText, /firebase\.storage/);
  assert.match(adminText, /imageFile|image2File|await uploadProductImage/);
  assert.match(adminText, /600 \* 1024/);
  assert.match(adminText, /900 \* 1024/);
  assert.match(adminText, /await saveProducts\(data\)/);
  assert.match(dataText, /persistDocumentToFirebase\('products', product\)/);
  assert.match(adminHtmlText, /type="submit"[^>]*>Save Product/);
  assert.match(sharedText, /products\.filter\(p => p\.featured && p\.available\)/);
  assert.doesNotMatch(sharedText, /\.concat\(products\.filter/);
});

test('saving a product upserts one Firestore document without clearing the catalog', async () => {
  const writes = [];
  const stored = new Map();
  const db = {
    collection(name) {
      return {
        doc(id) {
          return {
            set(value) {
              writes.push({ name, id, value });
              return Promise.resolve();
            },
            delete() { return Promise.resolve(); },
          };
        },
      };
    },
  };
  const app = { firestore: () => db };
  const localStorage = {
    getItem(key) { return stored.has(key) ? stored.get(key) : null; },
    setItem(key, value) { stored.set(key, value); },
  };
  const context = {
    localStorage,
    window: {
      firebase: { apps: [app], firestore: {} },
      addEventListener() {},
    },
  };

  runInNewContext(dataText, context);
  await runInNewContext("saveProducts({ id: 'new-product', name: 'New product' })", context);

  assert.equal(writes.length, 1);
  assert.equal(writes[0].name, 'products');
  assert.equal(writes[0].id, 'new-product');
  assert.equal(writes[0].value.id, 'new-product');
  assert.ok(JSON.parse(stored.get('kp_products')).some(product => product.id === 'new-product'));
});

test('public navigation hides admin and category pages are crawlable', () => {
  assert.doesNotMatch(sharedText, /label: 'Admin'/);
  for (const page of ['ethnic-wear.html', 'western-wear.html', 'nightwear.html', 'cosmetics-jewelry.html']) {
    assert.match(homeText, new RegExp(`href="${page}"`));
    const categoryPage = fs.readFileSync(new URL(page, projectRoot), 'utf8');
    assert.match(categoryPage, /<link rel="canonical"/);
    assert.match(categoryPage, /data-category=/);
    assert.match(sitemapText, new RegExp(page));
  }
  assert.match(catalogScriptText, /params\.get\('category'\) \|\| document\.body\.dataset\.category/);
  assert.doesNotMatch(catalogScriptText, /window\.open/);
  assert.match(robotsText, /Sitemap: https:\/\/krishnapriyafashion\.in\/sitemap\.xml/);
  assert.equal(fs.readFileSync(new URL('public/sitemap.xml', projectRoot), 'utf8'), sitemapText);
  assert.equal(fs.readFileSync(new URL('public/robots.txt', projectRoot), 'utf8'), robotsText);
  assert.match(viteConfigText, /req\.url === '\/admin'|req\.url === '\/admin\/'/);
});

test('category selection filters products in the current page', () => {
  const grid = { innerHTML: '', classList: { toggle() {} } };
  const count = { textContent: '' };
  const empty = { classList: { toggle() {} } };
  const buttons = ['All', 'Ethnic Wear', 'Western Wear', 'Nightwear'].map(category => ({
    dataset: { cat: category },
    classList: { toggle() {} },
  }));
  const listeners = {};
  const context = {
    document: {
      body: { dataset: { category: 'Nightwear' } },
      getElementById(id) {
        return { catalogGrid: grid, catalogCount: count, catalogEmpty: empty }[id] || null;
      },
      querySelectorAll() { return buttons; },
    },
    window: {
      addEventListener(event, listener) { listeners[event] = listener; },
      location: { search: '' },
      open() { throw new Error('Category selection should not open a new tab.'); },
    },
    products: [
      { name: 'Kurti', brand: '', category: 'Ethnic Wear' },
      { name: 'Dress', brand: '', category: 'Western Wear' },
      { name: 'Pajamas', brand: '', category: 'Nightwear' },
    ],
    productCard: product => product.name,
    refreshIcons() {},
    initShared() {},
    URLSearchParams,
  };

  runInNewContext(catalogScriptText, context);
  listeners.DOMContentLoaded();
  assert.equal(grid.innerHTML, 'Pajamas');
  assert.equal(count.textContent, '1 piece');

  context.setCategory('Ethnic Wear');
  assert.equal(grid.innerHTML, 'Kurti');
  assert.equal(count.textContent, '1 piece');
});

test('homepage new arrivals support the requested price thresholds', () => {
  const grid = { innerHTML: '' };
  const empty = { classList: { toggle() {} } };
  const buttons = ['all', 'under-999', 'under-1999', '1999-plus'].map(priceFilter => ({
    dataset: { priceFilter },
    setAttribute() {},
  }));
  const context = {
    document: {
      getElementById(id) { return { newArrivalsGrid: grid, newArrivalsEmpty: empty }[id] || null; },
      querySelectorAll() { return buttons; },
    },
    window: { addEventListener() {} },
    products: [
      { name: 'Budget', price: 998, createdAt: 1, available: true },
      { name: 'Lower Boundary', price: 999, createdAt: 2, available: true },
      { name: 'Upper Boundary', price: 1999, createdAt: 3, available: true },
      { name: 'Premium', price: 2000, createdAt: 4, available: true },
      { name: 'Unavailable', price: 500, createdAt: 5, available: false },
    ],
    productCard: product => product.name,
    finalPrice: product => product.price,
    refreshIcons() {},
  };

  runInNewContext(homeScriptText, context);
  context.window.filterNewArrivals('under-999');
  assert.equal(grid.innerHTML, 'Budget');

  context.window.filterNewArrivals('under-1999');
  assert.equal(grid.innerHTML, 'Lower BoundaryBudget');

  context.window.filterNewArrivals('1999-plus');
  assert.equal(grid.innerHTML, 'PremiumUpper Boundary');
  assert.match(homeText, /Exchange &amp; Returns/);
  assert.match(homeText, /₹149 reverse-shipping charge/);
  assert.match(homeText, /contact\.html/);
});

test('product image reads reject invalid files and oversized images', () => {
  assert.match(dataText, /file\.type\.startsWith\('image\/'\)/);
  assert.match(dataText, /file\.size > 600 \* 1024/);
  assert.match(dataText, /reader\.onerror/);
});
