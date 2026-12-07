/**
 * Shared UI Helpers, I18N (English/Hindi/Telugu), Dark Mode, Offline Sync Watcher, Audio Chime, & Staff Auth UI
 */
import {
  isFirebaseActive,
  getSparkUsage,
  getOfflineQueueCount,
  flushOfflineOrders,
  loginWithEmail,
  loginStaffWithPin,
  loginWithGoogle,
  sendPhoneOtp,
  verifyPhoneOtp,
  loginDemoRole,
  logoutUser,
  getActiveRestaurantId,
  setActiveRestaurantId,
  getActiveBranchId,
  setActiveBranchId,
  subscribeCollection,
  getTodayYYYYMMDD,
  isDemoRestaurant,
  isSuperAdminRole,
  resetDemoRestaurant,
  DEMO_RESTAURANT_ID
} from '/firebase-config.js';

export const I18N = {
  en: {
    open: 'Open Now',
    closed: 'Closed',
    table: 'Table',
    searchPlaceholder: 'Search Biryani, Paneer, Chai...',
    vegOnly: 'Veg',
    nonVeg: 'Non-Veg',
    jain: 'Jain',
    vegan: 'Vegan',
    all: 'All',
    todaysSpecial: "Today's Special",
    popularItems: 'Popular Dishes',
    add: 'ADD',
    soldOut: 'Sold Out',
    viewCart: 'View Cart',
    items: 'items',
    yourTableCart: 'Table Cart (Shared)',
    dineIn: 'Dine-In',
    takeaway: 'Takeaway (+₹20 Packing)',
    subtotal: 'Subtotal',
    gst: 'GST',
    packing: 'Packing Charge',
    total: 'Grand Total',
    placeOrder: 'Place Order to Kitchen',
    nameLabel: 'Your Name',
    phoneLabel: '10-Digit Mobile Number',
    callWaiter: 'Call Waiter',
    askBill: 'Ask for Bill',
    addMore: 'Add More Items',
    viewBill: 'View & Pay Bill',
    orderStatus: 'Live Order Status',
    received: 'Received',
    preparing: 'Preparing',
    ready: 'Ready',
    served: 'Served',
    payViaUpi: 'Pay via UPI App',
    payViaCard: 'Pay Card / Razorpay',
    payCash: 'Pay Cash at Counter',
    downloadPdf: 'Download Bill PDF',
    googleReview: 'Rate us on Google',
    thankYou: 'Thank You for Dining With Us!',
    offlineBanner: 'Offline - Orders will sync automatically when online',
    happyHourActive: 'Happy Hour Price'
  },
  hi: {
    open: 'अभी खुला है',
    closed: 'बंद है',
    table: 'टेबल',
    searchPlaceholder: 'बिरयानी, पनीर, चाय खोजें...',
    vegOnly: 'शुद्ध शाकाहारी',
    nonVeg: 'मांसाहारी',
    jain: 'जैन',
    vegan: 'वीगन',
    all: 'सभी',
    todaysSpecial: 'आज का स्पेशल',
    popularItems: 'लोकप्रिय व्यंजन',
    add: 'जोड़ें',
    soldOut: 'समाप्त',
    viewCart: 'कार्ट देखें',
    items: 'आइटम',
    yourTableCart: 'टेबल कार्ट (साझा)',
    dineIn: 'यहीं खाएं (Dine-In)',
    takeaway: 'पार्सल (+₹20 पैकिंग)',
    subtotal: 'उप-योग',
    gst: 'जीएसटी',
    packing: 'पैकिंग शुल्क',
    total: 'कुल राशि',
    placeOrder: 'किचन में ऑर्डर भेजें',
    nameLabel: 'आपका नाम',
    phoneLabel: '10 अंकों का मोबाइल नंबर',
    callWaiter: 'वेटर बुलाएं',
    askBill: 'बिल मांगें',
    addMore: 'और आइटम जोड़ें',
    viewBill: 'बिल देखें और भुगतान करें',
    orderStatus: 'लाइव ऑर्डर स्थिति',
    received: 'प्राप्त हुआ',
    preparing: 'बन रहा है',
    ready: 'तैयार है',
    served: 'परोसा गया',
    payViaUpi: 'UPI ऐप से भुगतान करें',
    payViaCard: 'कार्ड / Razorpay से भुगतान',
    payCash: 'काउंटर पर नकद दें',
    downloadPdf: 'बिल PDF डाउनलोड करें',
    googleReview: 'Google पर रिव्यू दें',
    thankYou: 'पधारने के लिए धन्यवाद!',
    offlineBanner: 'ऑफ़लाइन - इंटरनेट आने पर ऑर्डर सिंक हो जाएंगे',
    happyHourActive: 'हैप्पी आवर छूट'
  },
  te: {
    open: 'ఇప్పుడు తెరిచి ఉంది',
    closed: 'మూసివేయబడింది',
    table: 'టేబుల్',
    searchPlaceholder: 'బిర్యానీ, పనీర్, చాయ్ వెతకండి...',
    vegOnly: 'శాకాహారం',
    nonVeg: 'మాంసాహారం',
    jain: 'జైన్',
    vegan: 'వీగన్',
    all: 'అన్నీ',
    todaysSpecial: 'ఈరోజు స్పెషల్',
    popularItems: 'ప్రసిద్ధ వంటకాలు',
    add: 'జోడించు',
    soldOut: 'అయిపోయింది',
    viewCart: 'కార్ట్ చూడండి',
    items: 'వస్తువులు',
    yourTableCart: 'టేబుల్ కార్ట్ (షేర్డ్)',
    dineIn: 'డైన్-ఇన్',
    takeaway: 'పార్శిల్ (+₹20 ప్యాకింగ్)',
    subtotal: 'సబ్‌టోటల్',
    gst: 'జీఎస్టీ',
    packing: 'ప్యాకింగ్ ఛార్జ్',
    total: 'మొత్తం బిల్లు',
    placeOrder: 'కిచెన్‌కు ఆర్డర్ పంపండి',
    nameLabel: 'మీ పేరు',
    phoneLabel: '10 అంకెల మొబైల్ నంబర్',
    callWaiter: 'వెయిటర్‌ను పిలవండి',
    askBill: 'బిల్లు అడగండి',
    addMore: 'మరిన్ని జోడించండి',
    viewBill: 'బిల్లు చూడండి & చెల్లించండి',
    orderStatus: 'లైవ్ ఆర్డర్ స్థితి',
    received: 'అందింది',
    preparing: 'తయారవుతోంది',
    ready: 'సిద్ధంగా ఉంది',
    served: 'వడ్డించబడింది',
    payViaUpi: 'UPI యాప్ ద్వారా చెల్లించండి',
    payViaCard: 'కార్డు / Razorpay',
    payCash: 'కౌంటర్ వద్ద నగదు',
    downloadPdf: 'బిల్లు PDF డౌన్‌లోడ్',
    googleReview: 'Google లో రేటింగ్ ఇవ్వండి',
    thankYou: 'ధన్యవాదాలు! మళ్ళీ రండి!',
    offlineBanner: 'ఆఫ్‌లైన్ - ఆన్‌లైన్ అయిన వెంటనే ఆర్డర్లు సింక్ అవుతాయి',
    happyHourActive: 'హ్యాపీ అవర్ ధర'
  }
};

export function getLang() {
  return localStorage.getItem('annapurna_lang') || 'en';
}

export function setLang(lang) {
  localStorage.setItem('annapurna_lang', lang);
}

export function t(key) {
  const lang = getLang();
  return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
}

export function formatINR(amount) {
  const num = Math.round(Number(amount) || 0);
  return `₹${num.toLocaleString('en-IN')}`;
}

export function applyThemeFromStorage() {
  const dark = localStorage.getItem('annapurna_dark') === '1';
  document.documentElement.classList.toggle('dark', dark);
  return dark;
}

export function toggleDarkMode() {
  const next = !document.documentElement.classList.contains('dark');
  document.documentElement.classList.toggle('dark', next);
  localStorage.setItem('annapurna_dark', next ? '1' : '0');
  return next;
}

export function isHappyHourNow(happyHoursStr) {
  if (!happyHoursStr || !happyHoursStr.includes('-')) return false;
  try {
    const [startStr, endStr] = happyHoursStr.split('-').map(s => s.trim());
    const now = new Date();
    const curMin = now.getHours() * 60 + now.getMinutes();
    const [sh, sm] = startStr.split(':').map(Number);
    const [eh, em] = endStr.split(':').map(Number);
    return curMin >= (sh * 60 + sm) && curMin <= (eh * 60 + em);
  } catch (_) {
    return false;
  }
}

export function showToast(msg, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'fixed top-4 right-4 z-[9999] flex flex-col gap-2 max-w-xs w-full pointer-events-none px-2';
    document.body.appendChild(container);
  }
  const el = document.createElement('div');
  const bg = type === 'error' ? 'bg-red-600' : type === 'success' ? 'bg-emerald-700' : 'bg-[#0F3D2E]';
  el.className = `${bg} text-white px-4 py-3 rounded-xl shadow-lg text-sm font-medium pointer-events-auto animate-slide-up border border-white/15`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s';
    setTimeout(() => el.remove(), 250);
  }, 3200);
}

export function setupOfflineBanner(bannerId = 'offline-banner') {
  const render = async () => {
    const el = document.getElementById(bannerId);
    if (!el) return;
    const online = navigator.onLine;
    const queued = getOfflineQueueCount();
    if (!online) {
      el.classList.remove('hidden');
      el.textContent = `${t('offlineBanner')}${queued ? ` (${queued} queued)` : ''}`;
    } else {
      if (queued > 0) {
        const flushed = await flushOfflineOrders();
        if (flushed > 0) showToast(`Synced ${flushed} offline order(s) to kitchen!`, 'success');
      }
      el.classList.add('hidden');
    }
  };
  window.addEventListener('online', render);
  window.addEventListener('offline', render);
  render();
}

export function playKitchenBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(1046.5, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.46);
  } catch (_) {}
}

export function notifyBrowser(title, body, restId = null) {
  if (isDemoRestaurant(restId || getActiveRestaurantId())) return;
  if (!('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    try { new Notification(title, { body }); } catch (_) {}
  }
}

let _lastDemoSuperAdmin = null;
let _lastDemoAdminPhone = '';

function formatSaPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '+91 98490 00001';
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return String(raw).startsWith('+') ? String(raw) : `+${digits}`;
}

export function renderDemoBanner(restOrId, options = {}) {
  const existing = document.getElementById('demo-global-banner');
  if (!isDemoRestaurant(restOrId)) {
    if (existing) existing.remove();
    return;
  }
  if (typeof options.isSuperAdmin === 'boolean') _lastDemoSuperAdmin = options.isSuperAdmin;
  if (options.superAdminPhone) _lastDemoAdminPhone = options.superAdminPhone;

  let isSuper = _lastDemoSuperAdmin === true;
  if (!isSuper) {
    try {
      const stored = JSON.parse(localStorage.getItem('annapurna_demo_user') || 'null');
      if (stored && isSuperAdminRole(stored.role)) isSuper = true;
    } catch (_) {}
  }

  const displayPhone = formatSaPhone(_lastDemoAdminPhone || '+91 98490 00001');
  const telHref = `tel:${displayPhone.replace(/\s+/g, '')}`;

  const bar = existing || document.createElement('div');
  bar.id = 'demo-global-banner';
  bar.className = 'bg-amber-400 text-black px-4 py-2 text-xs font-extrabold text-center border-b border-amber-500 sticky top-0 z-[60] no-print flex flex-wrap items-center justify-center gap-2.5';
  bar.innerHTML = `
    <span>🎭 This is DEMO - Try It! Scan, Order, See Kitchen. Your real restaurant will look like this. Call <a href="${telHref}" class="underline font-black">${displayPhone}</a> to start.</span>
    <a href="/demo" class="px-2.5 py-0.5 rounded-full bg-black text-white text-[11px] font-bold hover:opacity-90">Demo Hub →</a>
    ${isSuper ? `<button id="demo-banner-reset-btn" type="button" class="px-2.5 py-0.5 rounded-full bg-red-700 text-white text-[11px] font-extrabold hover:bg-red-800 shadow">🔄 Reset Demo Data</button>` : ''}
  `;
  if (!existing) document.body.prepend(bar);

  const resetBtn = bar.querySelector('#demo-banner-reset-btn');
  if (resetBtn) {
    resetBtn.onclick = async () => {
      resetBtn.disabled = true;
      const prevTxt = resetBtn.textContent;
      resetBtn.textContent = 'Resetting...';
      try {
        if (typeof options.onResetDemo === 'function') {
          await options.onResetDemo();
        } else {
          await resetDemoRestaurant({ ordersOnly: true });
        }
        showToast('Demo orders & table statuses reset to fresh showcase!', 'success');
      } catch (err) {
        showToast(err?.message || 'Failed to reset demo data', 'error');
      } finally {
        resetBtn.disabled = false;
        resetBtn.textContent = prevTxt;
      }
    };
  }
}

export function getMinutesElapsed(createdAt) {
  if (!createdAt) return 0;
  return Math.max(0, Math.floor((Date.now() - Number(createdAt)) / 60000));
}

export function getSparkLimitWarningHtml() {
  const stats = getSparkUsage();
  const readPct = Math.round((stats.reads / 50000) * 100);
  const writePct = Math.round((stats.writes / 20000) * 100);
  const near = readPct >= 75 || writePct >= 75;
  return `
    <div class="text-xs px-3 py-1.5 rounded-lg border ${near ? 'bg-amber-100 border-amber-400 text-amber-900 font-semibold' : 'bg-muted-warm border-warm text-muted-warm'}">
      Spark Plan Today: ${stats.reads.toLocaleString()}/50k reads (${readPct}%) • ${stats.writes.toLocaleString()}/20k writes (${writePct}%)
      ${near ? ' ⚠️ Approaching free daily quota!' : ''}
    </div>
  `;
}

export function getDaysUntilExpiry(expiryDate) {
  if (!expiryDate || String(expiryDate).toLowerCase() === 'never') return 99999;
  const today = new Date(`${getTodayYYYYMMDD()}T00:00:00`);
  const exp = new Date(`${expiryDate}T00:00:00`);
  return Math.ceil((exp.getTime() - today.getTime()) / 86400000);
}

export function renderRestaurantNotFound(containerEl, { reason = '', host = '', slug = '' } = {}) {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  containerEl.innerHTML = `
    <div class="min-h-screen flex items-center justify-center p-5 bg-cream">
      <div class="max-w-md w-full bg-card border-2 border-amber-300 rounded-3xl shadow-xl p-6 text-center space-y-4">
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-100 text-amber-800 text-3xl">🔍</div>
        <h1 class="font-serif-display text-2xl font-bold text-main">Restaurant Not Found - Call Support</h1>
        <p class="text-xs text-muted-warm">
          ${esc(reason || 'We could not find a restaurant matching this URL, subdomain, or custom domain.')}
          ${(host || slug) ? `<br/><span class="inline-block mt-1 font-mono bg-muted-warm px-2 py-0.5 rounded">${esc(host)}${slug ? ` / ${esc(slug)}` : ''}</span>` : ''}
        </p>
        <div class="flex flex-wrap gap-2 justify-center pt-2">
          <a href="tel:+919849000001" class="px-4 py-2.5 rounded-xl bg-brand-green text-white text-xs font-bold">📞 Call Support</a>
          <a href="https://wa.me/919849000001?text=${encodeURIComponent(`Hi Support, restaurant not found for slug: ${slug || host || 'unknown'}`)}" target="_blank" rel="noopener" class="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">💬 WhatsApp Support</a>
          <a href="/r/demo?table=T4" class="px-4 py-2.5 rounded-xl bg-brand-terracotta text-white text-xs font-bold">Open Demo Menu</a>
          <a href="/super-admin" class="px-4 py-2.5 rounded-xl bg-muted-warm text-main text-xs font-bold">Super Admin</a>
        </div>
      </div>
    </div>
  `;
}

export function renderSubscriptionBlocked(containerEl, restaurant, { isCustomer = false, onLogout = null } = {}) {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const restName = esc(restaurant?.name || 'This Restaurant');
  const statusLbl = esc((restaurant?.status || 'expired').toUpperCase());
  const expLbl = restaurant?.expiryDate ? `Expiry: ${esc(restaurant.expiryDate)}` : '';
  containerEl.innerHTML = `
    <div class="min-h-screen flex items-center justify-center p-5 bg-cream">
      <div class="max-w-md w-full bg-card border-2 border-red-300 rounded-3xl shadow-xl p-6 text-center space-y-4">
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-100 text-red-700 text-3xl">⛔</div>
        <h1 class="font-serif-display text-2xl font-bold text-red-700">Subscription Expired - Contact Super Admin</h1>
        <p class="text-sm text-main font-semibold">${restName}</p>
        <p class="text-xs text-muted-warm">
          Status: <strong>${statusLbl}</strong> ${expLbl ? `• ${expLbl}` : ''}.<br/>
          ${isCustomer
            ? 'Online QR menu and table ordering are temporarily unavailable for this restaurant.'
            : 'Manager & staff portal access is locked until the subscription is renewed or resumed by the Super Admin.'}
        </p>
        <div class="flex flex-wrap gap-2 justify-center pt-2">
          ${onLogout ? `<button id="sub-blocked-logout" class="px-5 py-2.5 rounded-xl bg-gray-900 text-white text-xs font-bold">Logout / Switch Account</button>` : ''}
          <a href="/super-admin" class="px-5 py-2.5 rounded-xl bg-brand-green text-white text-xs font-bold">Super Admin Portal</a>
        </div>
      </div>
    </div>
  `;
  const btn = containerEl.querySelector('#sub-blocked-logout');
  if (btn && typeof onLogout === 'function') btn.onclick = onLogout;
}

// Reusable Multi-Tenant Staff Auth Gate (Super Admin, Manager Email+Password, Staff PIN + Branch/Restaurant scoping)
export function renderStaffAuthGate(containerEl, allowedRoles, title, onAuthenticated, options = {}) {
  const firebaseOn = isFirebaseActive();
  const mode = options.mode || (allowedRoles.includes('kitchen') || allowedRoles.includes('counter') || allowedRoles.includes('waiter') ? 'pin' : 'email');
  const allowPin = mode === 'pin';
  const demoRole = allowedRoles.some(r => isSuperAdminRole(r)) ? 'superAdmin' : allowedRoles[0];

  containerEl.innerHTML = `
    <div class="min-h-screen flex items-center justify-center p-4 bg-cream">
      <div class="max-w-md w-full bg-card border border-warm rounded-2xl shadow-xl p-6 space-y-4">
        <div class="text-center">
          <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-green text-white text-2xl mb-2">🍽️</div>
          <h1 class="font-serif-display text-2xl font-bold text-main">${title}</h1>
          <p class="text-xs text-muted-warm mt-1">Allowed roles: ${allowedRoles.join(', ').toUpperCase()}</p>
          <span class="inline-block mt-2 text-xs px-2.5 py-0.5 rounded-full ${firebaseOn ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
            ${firebaseOn ? 'Firebase Auth Active' : 'SaaS Local Sync Mode'}
          </span>
        </div>

        ${allowPin ? `
          <div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-muted-warm text-xs font-bold">
            <button type="button" id="gate-tab-pin" class="py-2 rounded-lg bg-brand-green text-white">🔢 Staff PIN Login</button>
            <button type="button" id="gate-tab-email" class="py-2 rounded-lg text-main">📧 Manager / Admin</button>
          </div>
          <form id="auth-pin-form" class="space-y-3">
            <div>
              <label class="text-[11px] font-bold text-muted-warm">Restaurant</label>
              <select id="pin-rest" required class="w-full mt-1 px-3 py-2.5 rounded-xl border border-warm bg-cream text-sm"></select>
            </div>
            <div>
              <label class="text-[11px] font-bold text-muted-warm">Branch</label>
              <select id="pin-branch" required class="w-full mt-1 px-3 py-2.5 rounded-xl border border-warm bg-cream text-sm"></select>
            </div>
            <div>
              <label class="text-[11px] font-bold text-muted-warm">Staff PIN (4–6 digits)</label>
              <input id="pin-code" type="password" inputmode="numeric" maxlength="6" required placeholder="e.g. 1234 (Kitchen) / 5678 (Counter)" class="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-warm bg-cream text-base tracking-widest text-center font-bold" />
            </div>
            <button type="submit" class="w-full py-3 rounded-xl bg-brand-terracotta text-white font-bold shadow">Unlock Terminal</button>
          </form>
        ` : ''}

        <form id="auth-email-form" class="${allowPin ? 'hidden' : ''} space-y-3">
          <input id="auth-email" type="email" required placeholder="Email (e.g. ${demoRole === 'superAdmin' ? 'superadmin@annapurna.in' : 'manager@annapurna.in'})" class="w-full px-3.5 py-2.5 rounded-xl border border-warm bg-cream text-sm" />
          <input id="auth-password" type="password" required placeholder="Password" class="w-full px-3.5 py-2.5 rounded-xl border border-warm bg-cream text-sm" />
          <button type="submit" class="w-full py-2.5 rounded-xl bg-brand-green text-white font-semibold hover:opacity-95">Sign In with Email & Password</button>
        </form>

        <div id="auth-extra-methods" class="${allowPin ? 'hidden' : ''} grid grid-cols-2 gap-2">
          <button id="auth-google-btn" type="button" class="py-2.5 px-3 rounded-xl border border-warm bg-card text-sm font-semibold hover:bg-muted-warm">Google Sign-In</button>
          <button id="auth-otp-toggle" type="button" class="py-2.5 px-3 rounded-xl border border-warm bg-card text-sm font-semibold hover:bg-muted-warm">Phone OTP</button>
        </div>

        <div id="auth-otp-box" class="hidden space-y-2 pt-2 border-t border-warm">
          <div class="flex gap-2">
            <input id="auth-phone" type="tel" placeholder="+91 98490 12345" class="flex-1 px-3 py-2 rounded-xl border border-warm bg-cream text-sm" />
            <button id="auth-send-otp" type="button" class="px-3 py-2 rounded-xl bg-brand-terracotta text-white text-xs font-semibold">Send OTP</button>
          </div>
          <div class="flex gap-2">
            <input id="auth-otp-code" type="text" placeholder="Enter 6-digit OTP" class="flex-1 px-3 py-2 rounded-xl border border-warm bg-cream text-sm" />
            <button id="auth-verify-otp" type="button" class="px-3 py-2 rounded-xl bg-brand-green text-white text-xs font-semibold">Verify</button>
          </div>
          <div id="recaptcha-container"></div>
        </div>

        ${!firebaseOn ? `
          <div class="pt-3 border-t border-warm space-y-2">
            <p class="text-xs text-muted-warm text-center">Quick Demo Access (Local Sync Mode)</p>
            <button id="auth-demo-btn" type="button" class="w-full py-2.5 rounded-xl bg-brand-terracotta text-white font-bold text-sm shadow">
              Enter as Demo ${demoRole.toUpperCase()}
            </button>
          </div>
        ` : ''}

        <div id="auth-error" class="hidden text-xs text-red-600 text-center font-medium"></div>
        <div class="flex justify-center gap-4 text-xs pt-1">
          <a href="/index.html" class="text-brand-terracotta underline">← Customer Menu</a>
          <a href="/demo" class="text-amber-700 font-bold underline">Demo Hub</a>
          <a href="/super-admin" class="text-brand-green underline">Super Admin</a>
        </div>
      </div>
    </div>
  `;

  const errEl = containerEl.querySelector('#auth-error');
  const showErr = (m) => { errEl.textContent = m; errEl.classList.remove('hidden'); };

  if (allowPin) {
    const tabPin = containerEl.querySelector('#gate-tab-pin');
    const tabEmail = containerEl.querySelector('#gate-tab-email');
    const pinForm = containerEl.querySelector('#auth-pin-form');
    const emailForm = containerEl.querySelector('#auth-email-form');
    const extraBox = containerEl.querySelector('#auth-extra-methods');

    tabPin.onclick = () => {
      tabPin.className = 'py-2 rounded-lg bg-brand-green text-white';
      tabEmail.className = 'py-2 rounded-lg text-main';
      pinForm.classList.remove('hidden');
      emailForm.classList.add('hidden');
      extraBox.classList.add('hidden');
    };
    tabEmail.onclick = () => {
      tabEmail.className = 'py-2 rounded-lg bg-brand-green text-white';
      tabPin.className = 'py-2 rounded-lg text-main';
      emailForm.classList.remove('hidden');
      extraBox.classList.remove('hidden');
      pinForm.classList.add('hidden');
    };

    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const restSel = containerEl.querySelector('#pin-rest');
    const branchSel = containerEl.querySelector('#pin-branch');
    let unsubB = null;
    const subscribeBranchesForRest = (rId) => {
      if (unsubB) { try { unsubB(); } catch (_) {} unsubB = null; }
      if (!rId) {
        branchSel.innerHTML = `<option value="br_banjara">Main Branch</option>`;
        return;
      }
      unsubB = subscribeCollection('branches', (list) => {
        const active = list.filter(b => b.isActive !== false);
        const curBr = getActiveBranchId();
        branchSel.innerHTML = active.length
          ? active.map(b => `<option value="${esc(b.id)}" ${b.id === curBr ? 'selected' : ''}>📍 ${esc(b.name)}</option>`).join('')
          : `<option value="br_banjara">Main Branch</option>`;
      }, rId);
    };

    const urlRest = new URLSearchParams(location.search).get('restaurant');
    const preferredRestId = (urlRest === 'demo' || urlRest === DEMO_RESTAURANT_ID) ? DEMO_RESTAURANT_ID : null;

    const unsubR = subscribeCollection('restaurants', (list) => {
      const curR = preferredRestId || getActiveRestaurantId();
      restSel.innerHTML = list.map(r => `<option value="${esc(r.id)}" ${r.id === curR ? 'selected' : ''}>${esc(r.name)}</option>`).join('');
      subscribeBranchesForRest(restSel.value || curR);
    });
    restSel.onchange = () => subscribeBranchesForRest(restSel.value);

    pinForm.onsubmit = async (e) => {
      e.preventDefault();
      errEl.classList.add('hidden');
      try {
        const user = await loginStaffWithPin(restSel.value, branchSel.value, containerEl.querySelector('#pin-code').value, allowedRoles);
        unsubR();
        if (unsubB) unsubB();
        onAuthenticated(user);
      } catch (err) { showErr(err.message); }
    };
  }

  containerEl.querySelector('#auth-email-form').onsubmit = async (e) => {
    e.preventDefault();
    errEl.classList.add('hidden');
    try {
      const res = await loginWithEmail(containerEl.querySelector('#auth-email').value.trim(), containerEl.querySelector('#auth-password').value);
      if (res && !res.user) {
        onAuthenticated(res);
      }
    } catch (err) { showErr(err.message); }
  };

  containerEl.querySelector('#auth-google-btn').onclick = async () => {
    try { await loginWithGoogle(); } catch (err) { showErr(err.message); }
  };

  containerEl.querySelector('#auth-otp-toggle').onclick = () => {
    containerEl.querySelector('#auth-otp-box').classList.toggle('hidden');
  };

  containerEl.querySelector('#auth-send-otp').onclick = async () => {
    try {
      const res = await sendPhoneOtp(containerEl.querySelector('#auth-phone').value.trim(), 'recaptcha-container');
      showToast(res.demo ? res.message : 'OTP sent to phone!', 'success');
    } catch (err) { showErr(err.message); }
  };

  containerEl.querySelector('#auth-verify-otp').onclick = async () => {
    try {
      await verifyPhoneOtp(containerEl.querySelector('#auth-otp-code').value.trim());
    } catch (err) { showErr(err.message); }
  };

  const demoBtn = containerEl.querySelector('#auth-demo-btn');
  if (demoBtn) {
    demoBtn.onclick = () => {
      const user = loginDemoRole(demoRole);
      onAuthenticated(user);
    };
  }
}

export async function handleLogout(reload = true) {
  await logoutUser();
  if (reload) window.location.reload();
}

export function downloadFile(filename, content, mimeType = 'application/json') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function toCsv(rows) {
  if (!rows || !rows.length) return '';
  const headers = Array.from(new Set(rows.flatMap(r => Object.keys(r))));
  const esc = (v) => {
    const s = typeof v === 'object' ? JSON.stringify(v) : String(v ?? '');
    return `"${s.replace(/"/g, '""')}"`;
  };
  return [headers.join(','), ...rows.map(r => headers.map(h => esc(r[h])).join(','))].join('\n');
}

/**
 * Populates & binds the Branch Selector dropdown and updates the header title:
 * "<Restaurant Name> - <Role Label> (Branch: <Active Branch Name>)"
 */
export function mountBranchSelector({ selectEl, headerTitleEl, roleLabel, branches, restaurantName, onBranchChange }) {
  if (!selectEl) return;
  const activeList = (branches || []).filter(b => b.isActive !== false);
  let activeId = getActiveBranchId();
  if (activeList.length && !activeList.some(b => b.id === activeId)) {
    activeId = activeList[0].id;
    setActiveBranchId(activeId);
  }
  const activeBranch = activeList.find(b => b.id === activeId) || { id: activeId, name: 'Main Branch' };

  selectEl.innerHTML = activeList.length
    ? activeList.map(b => `<option value="${b.id}" class="text-black" ${b.id === activeId ? 'selected' : ''}>📍 ${b.name}</option>`).join('')
    : `<option value="${activeId}" class="text-black">📍 Main Branch</option>`;

  if (headerTitleEl) {
    const rName = restaurantName || 'Shree Annapurna';
    headerTitleEl.textContent = `${rName} - ${roleLabel} (Branch: ${activeBranch.name})`;
  }

  selectEl.onchange = () => {
    const nextId = selectEl.value;
    setActiveBranchId(nextId);
    const nextBranch = activeList.find(b => b.id === nextId) || { id: nextId, name: nextId };
    if (headerTitleEl) {
      const rName = restaurantName || 'Shree Annapurna';
      headerTitleEl.textContent = `${rName} - ${roleLabel} (Branch: ${nextBranch.name})`;
    }
    showToast(`Switched to Branch: ${nextBranch.name}`, 'success');
    if (typeof onBranchChange === 'function') onBranchChange(nextId, nextBranch);
  };
}

