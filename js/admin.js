/* ============================================================
   Admin Page — Product manager, enquiries/orders dashboards, settings
   ============================================================ */

let adminAuthed = false;

function initAdmin() {
  if (adminAuthed) {
    document.getElementById('adminLogin').classList.add('hidden');
    document.getElementById('adminDashboard').classList.remove('hidden');
    setAdminTab('products');
  } else {
    document.getElementById('adminLogin').classList.remove('hidden');
    document.getElementById('adminDashboard').classList.add('hidden');
  }
}

async function adminLogin(e) {
  e.preventDefault();
  const val = document.getElementById('adminPass').value;
  const err = document.getElementById('adminLoginError');
  const button = e.target.querySelector('button');
  button.disabled = true;
  try {
    await getFirebaseAuth().signInWithEmailAndPassword(ADMIN_EMAIL, val);
    document.getElementById('adminPass').value = '';
    err.classList.add('hidden');
  } catch (error) {
    const projectId = firebaseAuth && firebaseAuth.app && firebaseAuth.app.options.projectId;
    if (error.code === 'auth/configuration-not-found') {
      err.textContent = `Firebase has no Authentication configuration for project "${projectId || 'unknown'}". In Firebase Console, verify this exact Project ID under Project settings → General. If it matches, enable the Identity Toolkit API for the same Google Cloud project, then confirm Email/Password is enabled under Authentication → Sign-in method.`;
    } else if (error.code === 'auth/operation-not-allowed') {
      err.textContent = `Email/Password sign-in is disabled for Firebase project "${projectId || 'unknown'}". Enable it under Authentication → Sign-in method.`;
    } else if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
      err.textContent = 'Incorrect passcode, or the Firebase admin account has not been created.';
    } else {
      err.textContent = error.message;
    }
    err.classList.remove('hidden');
  } finally {
    button.disabled = false;
  }
}

async function adminLogout() {
  try {
    await firebaseAuth.signOut();
  } catch (error) {
    toast(error.message);
  }
}

function setAdminTab(tab) {
  document.querySelectorAll('.admin-tabpanel').forEach(p => p.classList.add('hidden'));
  document.getElementById('adminTab-' + tab).classList.remove('hidden');
  document.querySelectorAll('.admin-tab').forEach(t => { t.classList.remove('border-terracotta', 'text-terracotta'); t.classList.add('border-transparent'); });
  const btn = document.getElementById('atab-' + tab);
  if (btn) { btn.classList.add('border-terracotta', 'text-terracotta'); btn.classList.remove('border-transparent'); }
  if (tab === 'products') renderAdminProducts();
  if (tab === 'reviews') renderAdminReviews();
  if (tab === 'enquiries') renderAdminEnquiries();
  if (tab === 'orders') renderAdminOrders();
  if (tab === 'settings') initSettings();
}

/* ---- Products ---- */
function renderAdminProducts() {
  const tb = document.getElementById('adminProductRows');
  if (!tb) return;
  tb.innerHTML = products.map(p => `<tr class="border-t border-sand">
    <td class="p-4"><div class="flex items-center gap-3"><img src="${p.image}" class="w-10 h-12 object-cover rounded" /><div><p class="font-medium">${escapeHtml(p.name)}</p><p class="text-xs text-muted">${escapeHtml(p.brand || '')}</p></div></div></td>
    <td class="p-4">${p.category}</td>
    <td class="p-4">${formatINR(p.price)}</td>
    <td class="p-4">${p.discount || 0}%</td>
    <td class="p-4"><button onclick="toggleAvail('${p.id}')" class="text-xs px-2.5 py-1 rounded-full ${p.available ? 'bg-green-100 text-green-700' : 'bg-rose-100 text-rose-700'}">${p.available ? 'Available' : 'Sold Out'}</button></td>
    <td class="p-4 text-right"><button onclick="openProductModal('${p.id}')" class="text-sm hover:text-terracotta mr-3">Edit</button><button onclick="deleteProduct('${p.id}')" class="text-sm hover:text-rose-deep">Delete</button></td>
  </tr>`).join('');
}

async function toggleAvail(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  p.available = !p.available;
  try {
    await saveProducts(p);
    renderAdminProducts(); renderFeatured();
    if (typeof window.renderNewArrivals === 'function') window.renderNewArrivals();
  } catch (error) {
    p.available = !p.available;
    toast(error.message);
  }
}

async function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  try {
    await removeProductFromFirebase(id);
    renderAdminProducts(); renderFeatured();
    if (typeof window.renderNewArrivals === 'function') window.renderNewArrivals();
    toast('Product deleted');
  } catch (error) {
    toast(error.message);
  }
}

function openProductModal(id) {
  const m = document.getElementById('productModal');
  const f = document.getElementById('productForm');
  f.reset();
  if (id) {
    const p = products.find(x => x.id === id);
    f.id.value = p.id; f.name.value = p.name; f.category.value = p.category; f.brand.value = p.brand || '';
    f.price.value = p.price; f.discount.value = p.discount || 0; f.image.value = p.image; f.image2.value = p.image2 || ''; f.desc.value = p.desc || '';
    f.featured.checked = !!p.featured;
    document.getElementById('productModalTitle').textContent = 'Edit Product';
  } else {
    f.id.value = '';
    document.getElementById('productModalTitle').textContent = 'Add Product';
  }
  m.classList.remove('hidden');
}

function closeProductModal(e) {
  if (e && e.target !== e.currentTarget) return;
  document.getElementById('productModal').classList.add('hidden');
}

async function saveProduct(e) {
  e.preventDefault();
  const f = e.target;
  const id = f.id.value || 'p' + Date.now();
  const existing = products.find(p => p.id === id);
  const saveButton = f.querySelector('button[type="submit"]');
  saveButton.disabled = true;
  saveButton.textContent = 'Saving...';
  try {
    const primaryImageFile = f.imageFile.files[0];
    const hoverImageFile = f.image2File.files[0];
    if ((primaryImageFile?.size || 0) + (hoverImageFile?.size || 0) > 600 * 1024) {
      throw new Error('Selected images must total 600 KB or less. You can use hosted image URLs instead.');
    }
    const image = await uploadProductImage(primaryImageFile) || f.image.value.trim() || existing?.image || '';
    const image2 = await uploadProductImage(hoverImageFile) || f.image2.value.trim() || existing?.image2 || '';
    if (!image) throw new Error('Add a primary image URL or choose a local image.');

    const data = {
      id,
      name: f.name.value, category: f.category.value, brand: f.brand.value,
      price: parseInt(f.price.value) || 0, discount: parseInt(f.discount.value) || 0,
      image, image2, desc: f.desc.value,
      featured: f.featured.checked, available: existing ? existing.available : true
    };
    if (new Blob([JSON.stringify(data)]).size > 900 * 1024) {
      throw new Error('Product details and images must total less than 900 KB. Use smaller images or hosted image URLs.');
    }
    if (existing && existing.createdAt) data.createdAt = existing.createdAt;
    else if (!existing) data.createdAt = Date.now();
    await saveProducts(data);
    renderAdminProducts(); renderFeatured();
    if (typeof window.renderNewArrivals === 'function') window.renderNewArrivals();
    closeProductModal(); toast('Product saved');
  } catch (error) {
    toast(error.message);
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = 'Save Product';
  }
}

/* ---- Reviews ---- */
function renderAdminReviews() {
  const tb = document.getElementById('adminReviewRows');
  if (!tb) return;
  tb.innerHTML = reviews.map(r => `
    <tr class="border-t border-sand">
      <td class="p-4 font-medium">${escapeHtml(r.name)}</td>
      <td class="p-4"><span class="inline-flex gap-1 text-gold-soft">${Array.from({ length: 5 }, (_, i) => `<i data-lucide="star" class="w-3.5 h-3.5 fill-current ${i < (r.rating || 5) ? 'text-gold-soft' : 'text-cream/20'}"></i>`).join('')}</span></td>
      <td class="p-4 max-w-md text-xs text-charcoal-soft">${escapeHtml(r.text)}</td>
      <td class="p-4 text-xs text-muted">${escapeHtml(r.source || 'Google Review')}</td>
      <td class="p-4 text-right"><button onclick="openReviewModal('${r.id}')" class="text-sm hover:text-terracotta mr-3">Edit</button><button onclick="deleteReview('${r.id}')" class="text-sm hover:text-rose-deep">Delete</button></td>
    </tr>
  `).join('');
  refreshIcons();
}

function openReviewModal(id) {
  const m = document.getElementById('reviewModal');
  const f = document.getElementById('reviewForm');
  f.reset();
  if (id) {
    const r = reviews.find(x => x.id === id);
    if (!r) return;
    f.id.value = r.id; f.name.value = r.name; f.rating.value = r.rating || 5; f.source.value = r.source || 'Google Review'; f.text.value = r.text;
    document.getElementById('reviewModalTitle').textContent = 'Edit Review';
  } else {
    f.id.value = ''; document.getElementById('reviewModalTitle').textContent = 'Add Review';
  }
  m.classList.remove('hidden');
}

function closeReviewModal(e) {
  if (e && e.target !== e.currentTarget) return;
  document.getElementById('reviewModal').classList.add('hidden');
}

async function saveReview(e) {
  e.preventDefault();
  const f = e.target;
  const data = {
    id: f.id.value || 'r' + Date.now(),
    name: f.name.value.trim(),
    rating: parseInt(f.rating.value) || 5,
    source: f.source.value.trim() || 'Google Review',
    text: f.text.value.trim()
  };
  if (!data.name || !data.text) return;
  const i = reviews.findIndex(r => r.id === data.id);
  if (i > -1) reviews[i] = data; else reviews.unshift(data);
  try {
    await saveReviews();
    renderAdminReviews(); renderReviews(); closeReviewModal(); toast('Review saved');
  } catch (error) {
    toast(error.message);
  }
}

async function deleteReview(id) {
  if (!confirm('Delete this review?')) return;
  reviews = reviews.filter(r => r.id !== id);
  try {
    await saveReviews();
    renderAdminReviews(); renderReviews(); toast('Review deleted');
  } catch (error) {
    toast(error.message);
  }
}

/* ---- Enquiries ---- */
function renderAdminEnquiries() {
  const tb = document.getElementById('adminEnquiryRows');
  if (!tb) return;
  const enqs = getEnquiries();
  const enqCount = document.getElementById('enqCount');
  if (enqCount) enqCount.textContent = enqs.length ? `(${enqs.length})` : '';
  document.getElementById('enquiriesEmpty').classList.toggle('hidden', enqs.length > 0);
  tb.innerHTML = enqs.map(e => `<tr class="border-t border-sand">
    <td class="p-4 text-xs text-muted">${new Date(e.date).toLocaleDateString('en-IN')}</td>
    <td class="p-4 font-medium">${escapeHtml(e.name)}</td>
    <td class="p-4">${escapeHtml(e.phone)}</td>
    <td class="p-4">${escapeHtml(e.category)}</td>
    <td class="p-4 max-w-xs text-xs text-charcoal-soft">${escapeHtml(e.message)}</td>
    <td class="p-4"><select onchange="setEnqStatus('${e.id}', this.value)" class="text-xs border border-sand rounded-full px-2 py-1 bg-cream">
      <option ${e.status === 'Pending' ? 'selected' : ''}>Pending</option><option ${e.status === 'Contacted' ? 'selected' : ''}>Contacted</option><option ${e.status === 'Closed' ? 'selected' : ''}>Closed</option>
    </select></td>
    <td class="p-4"><input value="${escapeHtml(e.notes || '')}" onkeyup="setEnqNotes('${e.id}', this.value)" placeholder="Add note" class="text-xs border border-sand rounded-lg px-2 py-1 bg-cream w-28" /></td>
  </tr>`).join('');
}

async function setEnqStatus(id, status) {
  const enqs = getEnquiries(); const e = enqs.find(x => x.id === id);
  if (!e) return;
  e.status = status;
  try {
    await saveEnquiryToFirebase(e);
    setEnquiries(enqs);
  } catch (error) {
    toast(error.message);
  }
}

async function setEnqNotes(id, notes) {
  const enqs = getEnquiries(); const e = enqs.find(x => x.id === id);
  if (!e) return;
  e.notes = notes;
  try {
    await saveEnquiryToFirebase(e);
    setEnquiries(enqs);
  } catch (error) {
    toast(error.message);
  }
}

/* ---- Orders ---- */
function renderAdminOrders() {
  const tb = document.getElementById('adminOrderRows');
  if (!tb) return;
  const orders = getOrders();
  const ordCount = document.getElementById('ordCount');
  if (ordCount) ordCount.textContent = orders.length ? `(${orders.length})` : '';
  document.getElementById('ordersEmpty').classList.toggle('hidden', orders.length > 0);
  tb.innerHTML = orders.map(o => {
    const items = o.items ? o.items.map(i => `${i.name} x${i.qty}`).join(', ') : `${o.product || ''} x${o.qty || 1}`;
    return `<tr class="border-t border-sand">
      <td class="p-4 text-xs text-muted">${new Date(o.date).toLocaleDateString('en-IN')}</td>
      <td class="p-4 font-medium">${escapeHtml(o.name)}<p class="text-xs text-muted font-normal">${escapeHtml(o.address || '')}</p></td>
      <td class="p-4">${escapeHtml(o.phone)}</td>
      <td class="p-4 max-w-xs text-xs text-charcoal-soft">${escapeHtml(items)}</td>
      <td class="p-4 font-display">${formatINR(o.total)}</td>
      <td class="p-4"><select onchange="setOrdStatus('${o.id}', this.value)" class="text-xs border border-sand rounded-full px-2 py-1 bg-cream">
        <option ${o.status === 'New' ? 'selected' : ''}>New</option><option ${o.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option><option ${o.status === 'Shipped' ? 'selected' : ''}>Shipped</option><option ${o.status === 'Delivered' ? 'selected' : ''}>Delivered</option><option ${o.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
      </select></td>
    </tr>`;
  }).join('');
}

async function setOrdStatus(id, status) {
  const orders = getOrders(); const o = orders.find(x => x.id === id);
  if (!o) return;
  o.status = status;
  try {
    await saveOrderToFirebase(o);
    setOrders(orders);
  } catch (error) {
    toast(error.message);
  }
}

/* ---- Settings ---- */
function initSettings() {
  const input = document.getElementById('gasUrlInput');
  const status = document.getElementById('gasStatus');
  if (input) input.value = getGasUrl();
  if (status) status.textContent = getGasUrl() ? 'Current URL is saved.' : 'Not configured yet.';
}

function saveGasUrl() {
  const url = document.getElementById('gasUrlInput').value.trim();
  localStorage.setItem('kp_gas_url', url);
  document.getElementById('gasStatus').textContent = url ? 'Saved! Forms will now sync to Google Sheets.' : 'URL cleared.';
  toast('Google Sheets URL saved');
}

async function changePass() {
  const v = document.getElementById('newPassInput').value.trim();
  const status = document.getElementById('passStatus');
  if (v.length < 6) { status.textContent = 'Passcode must be at least 6 characters.'; return; }
  try {
    const user = firebaseAuth && firebaseAuth.currentUser;
    if (!user || user.email !== ADMIN_EMAIL) throw new Error('Sign in to the admin account before changing its passcode.');
    await user.updatePassword(v);
    status.textContent = 'Passcode updated for the admin account.';
    document.getElementById('newPassInput').value = '';
    toast('Passcode changed');
  } catch (error) {
    status.textContent = error.message;
  }
}

function exportData() {
  const data = { products, enquiries: getEnquiries(), orders: getOrders() };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'kp-fashion-data.json'; a.click();
  toast('Data exported');
}

function clearData() {
  if (!confirm('Clear all enquiries and orders? This cannot be undone.')) return;
  localStorage.removeItem('kp_enquiries'); localStorage.removeItem('kp_orders');
  renderAdminEnquiries(); renderAdminOrders(); toast('Enquiries & orders cleared');
}

function initAdminPassToggle() {
  const input = document.getElementById('adminPass');
  const button = document.getElementById('toggleAdminPass');
  if (!input || !button) return;

  button.addEventListener('click', () => {
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    button.setAttribute('aria-label', isPassword ? 'Hide passcode' : 'Show passcode');
    button.innerHTML = isPassword ? '<i data-lucide="eye-off" class="w-4 h-4"></i>' : '<i data-lucide="eye" class="w-4 h-4"></i>';
    refreshIcons();
  });
}

window.addEventListener('DOMContentLoaded', () => {
  initShared();
  initAdmin();
  initAdminPassToggle();
  if (firebaseAuth) {
    getFirebaseAuth().onAuthStateChanged(user => {
      adminAuthed = !!user && user.email === ADMIN_EMAIL;
      if (adminAuthed) {
        initializeProductCatalogIfNeeded().then(() => {
          const currentUser = firebaseAuth.currentUser;
          if (currentUser && currentUser.email === ADMIN_EMAIL) syncPrivateFirebaseCollections();
        }).catch(error => {
          if (firebaseAuth.currentUser && firebaseAuth.currentUser.email === ADMIN_EMAIL) {
            toast('Unable to initialize Firebase data: ' + error.message);
          }
        });
      } else {
        stopPrivateFirebaseCollections();
      }
      initAdmin();
    });
  }
  refreshIcons();
});
