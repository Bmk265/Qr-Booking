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
  subscribeDoc,
  addDocument,
  updateDocument,
  uploadImageAsset,
  getTodayYYYYMMDD,
  addDaysYYYYMMDD,
  isDemoRestaurant,
  isSuperAdminRole,
  resetDemoRestaurant,
  logActivity,
  DEFAULT_COMPANY_DETAILS,
  DEFAULT_APP_SETTINGS,
  getConfiguredPlatformDomain,
  setConfiguredPlatformDomain,
  DEMO_RESTAURANT_ID
} from '/firebase-config.js';

export const I18N = {
  en: {
    open: 'Open Now',
    closed: 'Closed',
    table: 'Table',
    searchPlaceholder: 'Search Biryani, Paneer...',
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
    container.className = 'fixed top-4 left-3 right-3 mx-auto w-auto max-w-[420px] z-[9999] flex flex-col items-center gap-2 pointer-events-none';
    document.body.appendChild(container);
  }
  const el = document.createElement('div');
  const bg = type === 'error' ? 'bg-red-600' : type === 'success' ? 'bg-emerald-700' : 'bg-[#0F3D2E]';
  el.className = `${bg} w-full text-center text-white px-4 py-3 rounded-xl shadow-xl text-[14px] font-semibold pointer-events-auto animate-slide-up border border-white/15`;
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

let _lastDemoAdminPhone = '';

function formatSaPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits || digits === '919849000001') return '+91 77300 48665';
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
  if (options.superAdminPhone) _lastDemoAdminPhone = options.superAdminPhone;

  const displayPhone = formatSaPhone(_lastDemoAdminPhone || '+91 77300 48665');
  const telHref = `tel:${displayPhone.replace(/\s+/g, '')}`;

  const bar = existing || document.createElement('div');
  bar.id = 'demo-global-banner';
  bar.className = 'bg-amber-400 text-black px-2 py-[6px] text-[12px] leading-none font-extrabold text-center border-b border-amber-500 no-print flex items-center justify-center gap-2 flex-nowrap overflow-hidden';
  bar.innerHTML = `
    <span class="truncate">🎭 DEMO - Try It! Call <a href="${telHref}" class="underline font-black">${displayPhone}</a></span>
    <a href="/demo" class="btn-compact px-2 py-1 rounded-full bg-black text-white text-[11px] font-bold whitespace-nowrap shrink-0 hover:opacity-90">Demo Hub</a>
  `;
  if (!existing) document.body.prepend(bar);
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
        <h1 class="font-serif-display text-2xl font-bold text-main">Restaurant Not Found</h1>
        <p class="text-xs text-muted-warm">
          ${esc(reason || 'We could not find a restaurant matching this URL, subdomain, or custom domain.')}
          ${(host || slug) ? `<br/><span class="inline-block mt-1 font-mono bg-muted-warm px-2 py-0.5 rounded">${esc(host)}${slug ? ` / ${esc(slug)}` : ''}</span>` : ''}
        </p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
          <a href="/" class="px-4 py-3 rounded-xl bg-brand-green text-white text-xs font-extrabold shadow">🏠 Go To Home</a>
          <a href="/register" class="px-4 py-3 rounded-xl bg-brand-terracotta text-white text-xs font-extrabold shadow">🚀 Start Your Own Restaurant</a>
          <a href="/r/demo-restaurant" class="px-4 py-2.5 rounded-xl bg-amber-100 text-amber-950 text-xs font-bold">🎭 View Live Demo</a>
          <a href="https://wa.me/917730048665?text=${encodeURIComponent(`Hi Support, restaurant not found for slug: ${slug || host || 'unknown'}`)}" target="_blank" rel="noopener" class="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">💬 WhatsApp Support</a>
        </div>
      </div>
    </div>
  `;
}

export const SAAS_SUBSCRIPTION_PLANS = [
  { id: '1m', label: '1 Month', amount: 499, days: 30, billingType: 'monthly', badge: 'Popular' },
  { id: '3m', label: '3 Months', amount: 1299, days: 90, billingType: 'quarterly', badge: 'Save ₹198' },
  { id: '1y', label: '1 Year', amount: 4999, days: 365, billingType: 'yearly', badge: 'Save ₹989' }
];

function formatSubDate(dateStr) {
  if (!dateStr || String(dateStr).toLowerCase() === 'never') return dateStr || 'N/A';
  const dt = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return dateStr;
  return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export async function handleSubscriptionPgReturn({ restaurant, saasPayments = {}, paymentsHistory = [] } = {}) {
  const params = new URLSearchParams(location.search);
  const pgProvider = (params.get('pg') || '').toLowerCase();
  if (!pgProvider || !['cashfree', 'payu'].includes(pgProvider)) return null;
  if (!restaurant || !restaurant.id) return null;

  const orderId = params.get('pg_order_id') || params.get('order_id') || params.get('txnid') || '';
  const rawStatus = (params.get('pg_status') || params.get('status') || '').toLowerCase();
  const planId = params.get('plan') || '1m';
  const plan = SAAS_SUBSCRIPTION_PLANS.find(p => p.id === planId) || SAAS_SUBSCRIPTION_PLANS[0];
  const methodLabel = pgProvider === 'cashfree' ? 'Cashfree' : 'PayU';

  // Clean URL query params after reading so refresh doesn't re-trigger
  const cleanUrl = new URL(location.href);
  ['pg', 'pg_order_id', 'order_id', 'txnid', 'pg_status', 'status', 'plan'].forEach(k => cleanUrl.searchParams.delete(k));
  history.replaceState({}, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);

  const alreadyRecorded = orderId && paymentsHistory.some(p => p.pgOrderId === orderId && ['paid', 'failed'].includes(String(p.status || '').toLowerCase()));
  if (alreadyRecorded) return null;

  const isExplicitFail = ['failed', 'failure', 'cancelled', 'user_dropped', 'error'].includes(rawStatus);
  if (isExplicitFail) {
    const reason = params.get('error_Message') || params.get('reason') || `${methodLabel} payment did not complete (${rawStatus || 'failed'}).`;
    await addDocument('subscriptionPayments', {
      restaurantId: restaurant.id,
      restaurantName: restaurant.name || '',
      planId: plan.id,
      planName: `${plan.label} Plan`,
      billingType: plan.billingType,
      extendDays: plan.days,
      date: getTodayYYYYMMDD(),
      amount: plan.amount,
      method: methodLabel,
      pgOrderId: orderId,
      utr: '',
      status: 'failed',
      failureReason: reason,
      note: `${methodLabel} failed: ${reason}`,
      createdAt: Date.now()
    });
    return { ok: false, provider: methodLabel, reason, plan };
  }

  // Verify against backend endpoint if configured
  const verifyEndpoint = pgProvider === 'cashfree'
    ? (saasPayments.cashfreeOrderEndpoint || '')
    : (saasPayments.payuHashEndpoint || '');
  if (!verifyEndpoint) {
    const reason = `${methodLabel} backend verification URL is missing. Please pay via Direct UPI instead.`;
    await addDocument('subscriptionPayments', {
      restaurantId: restaurant.id,
      restaurantName: restaurant.name || '',
      planId: plan.id,
      planName: `${plan.label} Plan`,
      billingType: plan.billingType,
      extendDays: plan.days,
      date: getTodayYYYYMMDD(),
      amount: plan.amount,
      method: methodLabel,
      pgOrderId: orderId,
      status: 'failed',
      failureReason: reason,
      note: reason,
      createdAt: Date.now()
    });
    return { ok: false, provider: methodLabel, reason, plan };
  }

  try {
    const sep = verifyEndpoint.includes('?') ? '&' : '?';
    const res = await fetch(`${verifyEndpoint}${sep}verify=1&orderId=${encodeURIComponent(orderId)}&restaurantId=${encodeURIComponent(restaurant.id)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' }
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.verified) {
      const reason = data.message || data.error || `${methodLabel} payment could not be verified (Status: ${res.status}).`;
      await addDocument('subscriptionPayments', {
        restaurantId: restaurant.id,
        restaurantName: restaurant.name || '',
        planId: plan.id,
        planName: `${plan.label} Plan`,
        billingType: plan.billingType,
        extendDays: plan.days,
        date: getTodayYYYYMMDD(),
        amount: plan.amount,
        method: methodLabel,
        pgOrderId: orderId,
        status: 'failed',
        failureReason: reason,
        note: reason,
        createdAt: Date.now()
      });
      return { ok: false, provider: methodLabel, reason, plan };
    }

    const today = getTodayYYYYMMDD();
    const oldExp = restaurant.expiryDate || restaurant.trialEnd || '';
    const base = (restaurant.expiryDate && restaurant.expiryDate > today) ? restaurant.expiryDate : today;
    const newExp = addDaysYYYYMMDD(base, plan.days);

    if (!data.backendUpdated) {
      await addDocument('subscriptionPayments', {
        restaurantId: restaurant.id,
        restaurantName: restaurant.name || '',
        ownerName: restaurant.ownerName || '',
        planId: plan.id,
        planName: `${plan.label} Plan`,
        billingType: plan.billingType,
        extendDays: plan.days,
        date: today,
        oldExpiry: oldExp,
        newExpiry: newExp,
        amount: plan.amount,
        method: methodLabel,
        pgOrderId: orderId,
        utr: data.utr || data.bankRef || orderId,
        status: 'paid',
        verifiedBy: 'Auto PG',
        doneBy: 'Auto PG',
        note: `Verified ${methodLabel} Order ${orderId}`,
        verifiedAt: Date.now(),
        createdAt: Date.now()
      });
      await updateDocument('restaurants', restaurant.id, {
        planId: plan.id,
        plan: `${plan.label} Plan`,
        billingType: plan.billingType,
        pricePerMonth: plan.amount,
        expiryDate: newExp,
        status: 'active',
        isBlocked: false,
        isActive: true,
        pendingPaymentId: '',
        pendingPlanName: '',
        pendingAmount: 0,
        pendingUtr: '',
        pendingMethod: '',
        pendingSubmittedAt: 0
      });
      await logActivity({
        actor: 'Auto PG',
        actorRole: 'system',
        restaurantId: restaurant.id,
        restaurantName: restaurant.name || '',
        actionType: 'renewal',
        description: `${methodLabel} Auto-Renewed ${restaurant.name || ''} (${plan.label})`,
        oldValue: oldExp || 'Trial/Expired',
        newValue: newExp,
        meta: { planName: `${plan.label} Plan`, amount: plan.amount, method: methodLabel, doneBy: 'Auto PG' }
      });
    }
    return {
      ok: true,
      provider: methodLabel,
      plan,
      newExp,
      message: `Payment Successful - ${restaurant.name || 'Restaurant'} Active till ${formatSubDate(newExp)}`
    };
  } catch (err) {
    const reason = `${methodLabel} verification error: ${err?.message || 'Network unavailable'}`;
    await addDocument('subscriptionPayments', {
      restaurantId: restaurant.id,
      restaurantName: restaurant.name || '',
      planId: plan.id,
      planName: `${plan.label} Plan`,
      billingType: plan.billingType,
      extendDays: plan.days,
      date: getTodayYYYYMMDD(),
      amount: plan.amount,
      method: methodLabel,
      pgOrderId: orderId,
      status: 'failed',
      failureReason: reason,
      note: reason,
      createdAt: Date.now()
    });
    return { ok: false, provider: methodLabel, reason, plan };
  }
}

export function mountTenantSubscriptionPortal(containerEl, {
  restaurant = {},
  saasPayments = {},
  paymentsHistory = [],
  isExpiredGate = false,
  onLogout = null,
  initialPgResult = null,
  initialPlanId = ''
} = {}) {
  if (!containerEl) return;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  if (!containerEl.__subState) {
    containerEl.__subState = {
      selectedPlanId: initialPlanId || '1m',
      activePayTab: 'online', // 'online' | 'upi' | 'bank'
      pgError: '',
      pgSuccess: '',
      utrValue: '',
      bankUtrValue: '',
      screenshotUrl: '',
      bankScreenshotUrl: '',
      submitting: false
    };
  } else if (initialPlanId && containerEl.__subState.lastInitialPlanId !== initialPlanId) {
    containerEl.__subState.selectedPlanId = initialPlanId;
  }
  const ui = containerEl.__subState;
  if (initialPlanId) ui.lastInitialPlanId = initialPlanId;

  if (initialPgResult) {
    if (initialPgResult.ok) {
      ui.pgSuccess = initialPgResult.message || 'Payment Successful — Subscription Activated!';
      ui.pgError = '';
      ui.activePayTab = 'online';
    } else {
      ui.pgError = initialPgResult.reason || 'Payment gateway failed.';
      ui.pgSuccess = '';
      ui.activePayTab = 'online';
    }
    if (initialPgResult.plan?.id) ui.selectedPlanId = initialPgResult.plan.id;
  }

  const r = restaurant || {};
  const pg = saasPayments || {};
  const upiId = pg.upiId || '9392525194@okhdfcbank';
  const merch = pg.merchantName || 'Annapurna SaaS Billing';
  const cfOn = !!(pg.cashfreeEnabled && pg.cashfreeAppId);
  const puOn = !!(pg.payuEnabled && pg.payuKey);

  const selectedPlan = SAAS_SUBSCRIPTION_PLANS.find(p => p.id === ui.selectedPlanId) || SAAS_SUBSCRIPTION_PLANS[0];
  const pendingList = paymentsHistory.filter(p => String(p.status || '').toLowerCase() === 'pending');
  const daysLeft = getDaysUntilExpiry(r.expiryDate);
  const effStatus = String(r.status || '').toUpperCase() === 'PENDING_VERIFICATION'
    ? 'PENDING_VERIFICATION'
    : (isExpiredGate || daysLeft < 0 || String(r.status || '').toLowerCase() === 'expired'
      ? 'EXPIRED'
      : String(r.status || 'ACTIVE').toUpperCase());

  const statusBadgeCls = effStatus === 'PENDING_VERIFICATION'
    ? 'bg-amber-100 text-amber-900 border-amber-300'
    : effStatus === 'EXPIRED' || effStatus === 'PAUSED'
      ? 'bg-red-100 text-red-700 border-red-300'
      : effStatus === 'TRIAL'
        ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
        : 'bg-emerald-100 text-emerald-800 border-emerald-200';

  const upiDeepLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(merch)}&am=${selectedPlan.amount}&tn=${encodeURIComponent(`SaaS ${r.name || r.id || 'Renewal'} ${selectedPlan.label}`)}&cu=INR`;

  const cleanWa = String(pg.whatsapp || '').replace(/\D/g, '');
  const waHref = cleanWa
    ? `https://wa.me/${cleanWa.startsWith('91') ? cleanWa : '91' + cleanWa}?text=${encodeURIComponent(`Hi Super Admin, I paid ₹${selectedPlan.amount} (${selectedPlan.label}) for ${r.name || r.id}. UTR: ${ui.utrValue || ui.bankUtrValue || 'Attached'}. Please verify & activate.`)}`
    : '';

  const logPgFailure = async (providerName, reason, orderId = '') => {
    try {
      await addDocument('subscriptionPayments', {
        restaurantId: r.id,
        restaurantName: r.name || '',
        planId: selectedPlan.id,
        planName: `${selectedPlan.label} Plan`,
        billingType: selectedPlan.billingType,
        extendDays: selectedPlan.days,
        date: getTodayYYYYMMDD(),
        amount: selectedPlan.amount,
        method: providerName,
        pgOrderId: orderId,
        utr: '',
        status: 'failed',
        failureReason: reason,
        note: `${providerName} failed: ${reason}`,
        createdAt: Date.now()
      });
    } catch (_) {}
  };

  const render = () => {
    const activeEl = document.activeElement;
    const focusedId = activeEl && containerEl.contains(activeEl) ? activeEl.id : '';
    const selStart = activeEl && typeof activeEl.selectionStart === 'number' ? activeEl.selectionStart : null;
    const selEnd = activeEl && typeof activeEl.selectionEnd === 'number' ? activeEl.selectionEnd : null;

    const curPlan = SAAS_SUBSCRIPTION_PLANS.find(p => p.id === ui.selectedPlanId) || SAAS_SUBSCRIPTION_PLANS[0];
    const curUpiLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(merch)}&am=${curPlan.amount}&tn=${encodeURIComponent(`SaaS ${r.name || r.id || 'Renewal'} ${curPlan.label}`)}&cu=INR`;

    containerEl.innerHTML = `
      <div class="space-y-4 w-full max-w-4xl mx-auto">
        <!-- Current Subscription Summary -->
        <div class="bg-card border ${isExpiredGate ? 'border-2 border-red-400' : 'border-warm'} rounded-3xl p-4 sm:p-5 shadow-sm space-y-3">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-0">
              ${isExpiredGate ? `<div class="text-xs font-extrabold text-red-700 uppercase mb-1">⛔ Subscription Expired — Pay Now to Reactivate</div>` : ''}
              <h2 class="font-serif-display text-xl sm:text-2xl font-bold text-main break-words">${esc(r.name || 'Restaurant Subscription')}</h2>
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-warm mt-1">
                <span>Current Plan: <strong class="text-main">${esc(r.plan || 'Trial')}</strong></span>
                <span>•</span>
                <span>Expiry: <strong class="text-main">${esc(formatSubDate(r.expiryDate))}</strong></span>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="px-3 py-1 rounded-full text-xs font-extrabold border ${statusBadgeCls}">${esc(effStatus)}</span>
              ${onLogout ? `<button type="button" id="sub-gate-logout" class="px-3 py-1.5 rounded-xl bg-gray-900 text-white text-xs font-bold">Logout</button>` : ''}
            </div>
          </div>

          ${pendingList.length ? `
            <div class="p-3 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-950 font-semibold">
              ⏳ <strong>Payment Pending Verification:</strong> UTR <code class="font-mono font-bold">${esc(pendingList[0].utr || 'Submitted')}</code> (${formatINR(pendingList[0].amount)} • ${esc(formatSubDate(pendingList[0].date))}). Super Admin will activate shortly.
            </div>
          ` : ''}

          ${ui.pgSuccess ? `
            <div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-400 text-xs text-emerald-950 font-extrabold">
              ✅ ${esc(ui.pgSuccess)}
            </div>
          ` : ''}
        </div>

        <!-- Step A: Select Plan (3 Plan Cards) -->
        <div class="bg-card border border-warm rounded-3xl p-4 sm:p-5 shadow-sm space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-serif-display text-lg font-bold">1. Choose Renewal Plan</h3>
            <span class="text-xs font-bold text-brand-green">Selected: ${esc(curPlan.label)} (${formatINR(curPlan.amount)})</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            ${SAAS_SUBSCRIPTION_PLANS.map(p => {
              const active = p.id === curPlan.id;
              return `
                <button type="button" data-pick-plan="${p.id}" class="text-left p-4 rounded-2xl border-2 transition ${active ? 'border-brand-green bg-emerald-50/70 shadow-sm' : 'border-warm bg-muted-warm/50 hover:border-brand-green/50'}">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-extrabold text-sm text-main">${esc(p.label)}</span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${active ? 'bg-brand-green text-white' : 'bg-brand-terracotta/15 text-brand-terracotta'}">${esc(p.badge)}</span>
                  </div>
                  <div class="font-serif-display text-2xl font-extrabold text-brand-green mt-1.5">${formatINR(p.amount)}</div>
                  <div class="text-[11px] text-muted-warm mt-0.5">+${p.days} days • ${active ? '✓ Selected' : 'Tap to Pay Now'}</div>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Step B: Pay Now — 3 Tabs -->
        <div class="bg-card border border-warm rounded-3xl p-4 sm:p-5 shadow-sm space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-serif-display text-lg font-bold">2. Pay ${formatINR(curPlan.amount)} (${esc(curPlan.label)})</h3>
            <span class="text-[11px] font-bold text-muted-warm">Select Payment Method</span>
          </div>

          <!-- 3 Payment Method Tabs -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-2xl bg-muted-warm border border-warm text-xs font-extrabold">
            <button type="button" data-pay-tab="online" class="py-2.5 px-3 rounded-xl text-center transition ${ui.activePayTab === 'online' ? 'bg-brand-green text-white shadow' : 'text-main hover:bg-card'}">
              💳 Pay Online (Recommended)
            </button>
            <button type="button" data-pay-tab="upi" class="py-2.5 px-3 rounded-xl text-center transition ${ui.activePayTab === 'upi' ? 'bg-brand-green text-white shadow' : 'text-main hover:bg-card'}">
              📲 Direct UPI (Manual + UTR)
            </button>
            <button type="button" data-pay-tab="bank" class="py-2.5 px-3 rounded-xl text-center transition ${ui.activePayTab === 'bank' ? 'bg-brand-green text-white shadow' : 'text-main hover:bg-card'}">
              🏦 Bank Transfer &amp; History
            </button>
          </div>

          <!-- TAB 1: PAY ONLINE (CASHFREE + PAYU) -->
          <div class="${ui.activePayTab === 'online' ? 'space-y-4' : 'hidden'}">
            <div class="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs space-y-1">
              <div class="font-extrabold text-emerald-950">⚡ Instant Auto-Activation via Online Gateway</div>
              <p class="text-emerald-900">Pay via Credit/Debit Card, NetBanking, Wallets, or UPI Apps. Subscription activates automatically upon payment confirmation.</p>
            </div>

            ${ui.pgError ? `
              <div id="sub-pg-err-box" class="p-4 rounded-2xl bg-red-50 border-2 border-red-400 space-y-2.5 text-xs">
                <div class="font-extrabold text-red-800 text-sm">⚠️ Payment Gateway Issue</div>
                <p class="text-red-700 font-semibold">${esc(ui.pgError)}</p>
                <button type="button" id="btn-pg-fail-switch-upi" class="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-red-600 text-white font-extrabold shadow">
                  PG Failed? Pay via Direct UPI Instead →
                </button>
              </div>
            ` : ''}

            ${(cfOn || puOn) ? `
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                ${cfOn ? `
                  <button type="button" id="btn-pay-cashfree" class="p-4 rounded-2xl bg-indigo-700 text-white font-extrabold text-sm shadow flex items-center justify-between gap-2 hover:opacity-95">
                    <span>⚡ Pay with Cashfree</span>
                    <span class="text-xs px-2.5 py-1 rounded-lg bg-white/20">${formatINR(curPlan.amount)}</span>
                  </button>
                ` : ''}
                ${puOn ? `
                  <button type="button" id="btn-pay-payu" class="p-4 rounded-2xl bg-emerald-700 text-white font-extrabold text-sm shadow flex items-center justify-between gap-2 hover:opacity-95">
                    <span>💳 Pay with PayU</span>
                    <span class="text-xs px-2.5 py-1 rounded-lg bg-white/20">${formatINR(curPlan.amount)}</span>
                  </button>
                ` : ''}
              </div>
              <div class="text-center pt-1">
                <button type="button" id="btn-switch-upi-fallback" class="text-xs font-bold text-brand-terracotta underline">
                  PG Not Working or Facing Card Error? Pay via Direct UPI Instead →
                </button>
              </div>
            ` : `
              <div class="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-xs space-y-2.5">
                <div class="font-extrabold text-amber-950">Online Payment Gateways Not Configured Yet</div>
                <p class="text-amber-900">Super Admin has not enabled Cashfree or PayU keys yet. Pay safely right now using Direct UPI QR + UTR!</p>
                <button type="button" id="btn-switch-upi-fallback" class="px-4 py-2.5 rounded-xl bg-brand-green text-white font-extrabold shadow">
                  Pay via Direct UPI Instead →
                </button>
              </div>
            `}
          </div>

          <!-- TAB 2: PAY VIA DIRECT UPI (FALLBACK + MANUAL UTR) -->
          <div class="${ui.activePayTab === 'upi' ? 'space-y-4' : 'hidden'}">
            <div class="p-3.5 rounded-2xl bg-muted-warm border border-warm space-y-1">
              <div class="font-extrabold text-sm text-brand-green">PG Not Working? Pay Directly on UPI</div>
              <p class="text-xs text-muted-warm">Step 1: Scan QR or pay to UPI ID • Step 2: Enter 12-digit UTR &amp; optional screenshot • Step 3: Tap "I Have Paid".</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <!-- QR + UPI ID Box -->
              <div class="bg-muted-warm border border-warm rounded-2xl p-4 flex flex-col items-center text-center space-y-3">
                <div class="bg-white p-3 rounded-2xl border border-warm shadow-sm">
                  ${pg.upiQrUrl
                    ? `<img src="${esc(pg.upiQrUrl)}" alt="Super Admin UPI QR" class="w-44 h-44 object-contain" />`
                    : `<div id="sub-upi-qr-box" class="w-44 h-44 flex items-center justify-center"></div>`
                  }
                </div>
                <div class="w-full space-y-1.5 text-xs">
                  <div class="font-bold text-muted-warm">Pay to: <strong class="font-mono text-main break-all">${esc(upiId)}</strong></div>
                  <div class="text-sm font-extrabold text-brand-green">Amount: ${formatINR(curPlan.amount)} (${esc(curPlan.label)})</div>
                  <div class="flex flex-wrap gap-2 justify-center pt-1">
                    <button type="button" id="btn-copy-saas-upi" class="px-3.5 py-2 rounded-xl bg-card border border-warm font-bold">📋 Copy UPI ID</button>
                    <a href="${esc(curUpiLink)}" class="px-3.5 py-2 rounded-xl bg-brand-green text-white font-bold">📲 Open UPI App</a>
                  </div>
                </div>
              </div>

              <!-- UTR + Screenshot + I Have Paid -->
              <form id="sub-upi-proof-form" class="bg-muted-warm border border-warm rounded-2xl p-4 space-y-3 text-xs">
                <div class="font-extrabold text-sm text-main">Submit UPI Payment Proof</div>
                <div>
                  <label class="font-bold block mb-1">UTR / Transaction ID *</label>
                  <input id="sub-utr-input" type="text" required minlength="6" value="${esc(ui.utrValue)}" placeholder="e.g. 432198765432 (12-digit UTR)" class="w-full px-3 py-2.5 rounded-xl border border-warm bg-card font-mono font-bold" />
                </div>
                <div>
                  <label class="font-bold block mb-1">Upload Payment Screenshot (Recommended)</label>
                  <label for="sub-ss-file" class="w-full py-2.5 px-3 rounded-xl bg-card border border-warm font-bold text-center cursor-pointer block">
                    📷 Choose Payment Screenshot
                    <input id="sub-ss-file" type="file" accept="image/*" class="sr-only" />
                  </label>
                  ${ui.screenshotUrl ? `<img src="${esc(ui.screenshotUrl)}" alt="Uploaded payment proof" class="mt-2 w-24 h-24 object-cover rounded-xl border border-warm" />` : ''}
                </div>
                <button type="submit" ${ui.submitting ? 'disabled' : ''} class="w-full py-3 rounded-xl bg-brand-terracotta text-white font-extrabold text-sm shadow">
                  ${ui.submitting ? 'Submitting...' : '✓ I Have Paid'}
                </button>
                ${waHref ? `
                  <a href="${esc(waHref)}" target="_blank" rel="noopener" class="block w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-center">
                    💬 Send Screenshot on WhatsApp Support
                  </a>
                ` : ''}
              </form>
            </div>
          </div>

          <!-- TAB 3: BANK TRANSFER & PAYMENT HISTORY -->
          <div class="${ui.activePayTab === 'bank' ? 'space-y-4' : 'hidden'}">
            ${(pg.bankName || pg.accountNo || pg.ifsc) ? `
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <div class="bg-muted-warm border border-warm rounded-2xl p-4 space-y-2 text-xs">
                  <div class="font-extrabold text-sm text-brand-green">🏦 Bank Transfer (NEFT / IMPS / RTGS)</div>
                  <div class="space-y-1 bg-card border border-warm rounded-xl p-3">
                    <div><span class="text-muted-warm">Beneficiary:</span> <strong>${esc(merch)}</strong></div>
                    ${pg.bankName ? `<div><span class="text-muted-warm">Bank:</span> <strong>${esc(pg.bankName)}</strong></div>` : ''}
                    ${pg.accountNo ? `<div><span class="text-muted-warm">Account No:</span> <strong class="font-mono">${esc(pg.accountNo)}</strong></div>` : ''}
                    ${pg.ifsc ? `<div><span class="text-muted-warm">IFSC:</span> <strong class="font-mono uppercase">${esc(pg.ifsc)}</strong></div>` : ''}
                    <div><span class="text-muted-warm">Amount:</span> <strong class="text-brand-green">${formatINR(curPlan.amount)}</strong></div>
                  </div>
                </div>
                <form id="sub-bank-proof-form" class="bg-muted-warm border border-warm rounded-2xl p-4 space-y-3 text-xs">
                  <div class="font-extrabold text-sm">Submit Bank Transfer Reference</div>
                  <div>
                    <label class="font-bold block mb-1">IMPS / NEFT Reference / UTR *</label>
                    <input id="sub-bank-utr-input" type="text" required minlength="4" value="${esc(ui.bankUtrValue)}" placeholder="Enter bank reference number..." class="w-full px-3 py-2.5 rounded-xl border border-warm bg-card font-mono font-bold" />
                  </div>
                  <div>
                    <label class="font-bold block mb-1">Upload Transfer Receipt (Optional)</label>
                    <label for="sub-bank-ss-file" class="w-full py-2.5 px-3 rounded-xl bg-card border border-warm font-bold text-center cursor-pointer block">
                      📷 Choose Receipt Image
                      <input id="sub-bank-ss-file" type="file" accept="image/*" class="sr-only" />
                    </label>
                    ${ui.bankScreenshotUrl ? `<img src="${esc(ui.bankScreenshotUrl)}" alt="Bank receipt" class="mt-2 w-24 h-24 object-cover rounded-xl border border-warm" />` : ''}
                  </div>
                  <button type="submit" ${ui.submitting ? 'disabled' : ''} class="w-full py-3 rounded-xl bg-brand-green text-white font-extrabold text-sm shadow">✓ Submit Bank Transfer Proof</button>
                </form>
              </div>
            ` : `
              <div class="p-3.5 rounded-2xl bg-muted-warm border border-warm text-xs text-muted-warm">
                Bank account details are not configured — please use <strong>Direct UPI</strong> or <strong>Pay Online</strong>.
              </div>
            `}

            <!-- Payment History for This Restaurant -->
            <div class="space-y-2">
              <div class="font-extrabold text-sm">📜 Your Subscription Payment History</div>
              ${paymentsHistory.length ? `
                <div class="space-y-2">
                  ${paymentsHistory.slice(0, 15).map(p => {
                    const st = String(p.status || 'paid').toLowerCase();
                    const cls = st === 'pending'
                      ? 'bg-amber-100 text-amber-900'
                      : st === 'failed'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-emerald-100 text-emerald-800';
                    const lbl = st === 'pending' ? 'Pending Verification' : st === 'failed' ? 'Failed' : 'Paid';
                    return `
                      <div class="p-3 rounded-2xl border border-warm bg-muted-warm/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <div class="font-extrabold">${esc(p.planName || 'Subscription')} • ${formatINR(p.amount)} (${esc(p.method || 'UPI')})</div>
                          <div class="text-[11px] text-muted-warm font-mono">
                            ${esc(formatSubDate(p.date))} ${p.utr ? `• UTR: ${esc(p.utr)}` : p.pgOrderId ? `• Ref: ${esc(p.pgOrderId)}` : ''}
                          </div>
                          ${st === 'failed' && p.failureReason ? `<div class="text-[11px] text-red-700 mt-0.5">${esc(p.failureReason)}</div>` : ''}
                        </div>
                        <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${cls}">${lbl}</span>
                      </div>
                    `;
                  }).join('')}
                </div>
              ` : `<div class="p-4 rounded-2xl bg-muted-warm text-center text-xs text-muted-warm">No subscription payments recorded yet.</div>`}
            </div>
          </div>
        </div>
      </div>
    `;

    // Mount QR Code if on Direct UPI tab and no uploaded QR URL
    if (ui.activePayTab === 'upi' && !pg.upiQrUrl && typeof window.QRCode !== 'undefined') {
      const qrBox = containerEl.querySelector('#sub-upi-qr-box');
      if (qrBox) {
        qrBox.innerHTML = '';
        try {
          new window.QRCode(qrBox, { text: curUpiLink, width: 170, height: 170, correctLevel: window.QRCode.CorrectLevel.M });
        } catch (_) {}
      }
    }

    // Wire events
    const logoutBtn = containerEl.querySelector('#sub-gate-logout');
    if (logoutBtn && typeof onLogout === 'function') logoutBtn.onclick = onLogout;

    containerEl.querySelectorAll('[data-pick-plan]').forEach(btn => {
      btn.onclick = () => {
        ui.selectedPlanId = btn.dataset.pickPlan;
        render();
      };
    });

    containerEl.querySelectorAll('[data-pay-tab]').forEach(btn => {
      btn.onclick = () => {
        ui.activePayTab = btn.dataset.payTab;
        render();
      };
    });

    const switchUpi = () => {
      ui.activePayTab = 'upi';
      render();
    };
    const fb1 = containerEl.querySelector('#btn-pg-fail-switch-upi');
    const fb2 = containerEl.querySelector('#btn-switch-upi-fallback');
    if (fb1) fb1.onclick = switchUpi;
    if (fb2) fb2.onclick = switchUpi;

    const copyBtn = containerEl.querySelector('#btn-copy-saas-upi');
    if (copyBtn) {
      copyBtn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(upiId);
          showToast(`Copied UPI ID: ${upiId}`, 'success');
        } catch (_) {
          showToast(`UPI ID: ${upiId}`, 'info');
        }
      };
    }

    // Cashfree Checkout Handler
    const cfBtn = containerEl.querySelector('#btn-pay-cashfree');
    if (cfBtn) {
      cfBtn.onclick = async () => {
        const orderId = `CF_${(r.slug || r.id || 'rest').slice(0, 12)}_${Date.now()}`;
        const endpoint = (pg.cashfreeOrderEndpoint || '').trim();
        if (!endpoint) {
          const reason = 'Cashfree backend order endpoint URL is not configured in Super Admin Settings.';
          ui.pgError = reason;
          await logPgFailure('Cashfree', reason, orderId);
          render();
          return;
        }
        cfBtn.disabled = true;
        cfBtn.textContent = 'Connecting to Cashfree...';
        try {
          const retUrl = `${location.origin}${location.pathname}?restaurant=${encodeURIComponent(r.slug || r.id)}&tab=subscription&pg=cashfree&pg_order_id=${encodeURIComponent(orderId)}&plan=${encodeURIComponent(curPlan.id)}`;
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId,
              amount: curPlan.amount,
              currency: 'INR',
              restaurantId: r.id,
              restaurantName: r.name || '',
              planId: curPlan.id,
              planName: `${curPlan.label} Plan`,
              billingType: curPlan.billingType,
              extendDays: curPlan.days,
              customerPhone: r.phone || '9999999999',
              customerEmail: r.email || 'owner@restaurant.local',
              returnUrl: retUrl
            })
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.payment_session_id) {
            throw new Error(data.message || data.error || `Cashfree order creation failed (HTTP ${res.status}).`);
          }
          if (typeof window.Cashfree !== 'function') {
            throw new Error('Cashfree JS SDK did not load (check internet connection).');
          }
          const cashfree = window.Cashfree({ mode: pg.cashfreeMode === 'production' ? 'production' : 'sandbox' });
          const result = await cashfree.checkout({
            paymentSessionId: data.payment_session_id,
            redirectTarget: '_self'
          });
          if (result && result.error) {
            throw new Error(result.error.message || 'Cashfree checkout error.');
          }
        } catch (err) {
          const reason = err?.message || 'Cashfree payment gateway unavailable.';
          ui.pgError = reason;
          await logPgFailure('Cashfree', reason, orderId);
          showToast('Cashfree failed — switch to Direct UPI below', 'error');
          render();
        }
      };
    }

    // PayU Checkout Handler
    const puBtn = containerEl.querySelector('#btn-pay-payu');
    if (puBtn) {
      puBtn.onclick = async () => {
        const txnid = `PU_${Date.now()}`;
        const endpoint = (pg.payuHashEndpoint || '').trim();
        if (!endpoint) {
          const reason = 'PayU backend hash endpoint URL is not configured in Super Admin Settings.';
          ui.pgError = reason;
          await logPgFailure('PayU', reason, txnid);
          render();
          return;
        }
        puBtn.disabled = true;
        puBtn.textContent = 'Connecting to PayU...';
        try {
          const baseRet = `${location.origin}${location.pathname}?restaurant=${encodeURIComponent(r.slug || r.id)}&tab=subscription&pg=payu&txnid=${encodeURIComponent(txnid)}&plan=${encodeURIComponent(curPlan.id)}`;
          const surl = `${baseRet}&pg_status=success`;
          const furl = `${baseRet}&pg_status=failure`;
          const productinfo = `${curPlan.label} SaaS Plan`;
          const firstname = (r.ownerName || r.name || 'Restaurant').slice(0, 40);
          const email = r.email || 'owner@restaurant.local';
          const phone = (r.phone || '9999999999').replace(/\D/g, '').slice(-10) || '9999999999';

          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              key: pg.payuKey,
              txnid,
              amount: String(curPlan.amount),
              productinfo,
              firstname,
              email,
              phone,
              surl,
              furl,
              udf1: r.id,
              udf2: curPlan.id,
              udf3: String(curPlan.days)
            })
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.hash) {
            throw new Error(data.message || data.error || `PayU hash generation failed (HTTP ${res.status}).`);
          }
          const form = document.createElement('form');
          form.method = 'POST';
          form.action = pg.payuMode === 'live' ? 'https://secure.payu.in/_payment' : 'https://test.payu.in/_payment';
          const fields = {
            key: pg.payuKey,
            txnid,
            amount: String(curPlan.amount),
            productinfo,
            firstname,
            email,
            phone,
            surl,
            furl,
            udf1: r.id,
            udf2: curPlan.id,
            udf3: String(curPlan.days),
            hash: data.hash
          };
          Object.entries(fields).forEach(([k, v]) => {
            const inp = document.createElement('input');
            inp.type = 'hidden';
            inp.name = k;
            inp.value = v;
            form.appendChild(inp);
          });
          document.body.appendChild(form);
          form.submit();
        } catch (err) {
          const reason = err?.message || 'PayU payment gateway unavailable.';
          ui.pgError = reason;
          await logPgFailure('PayU', reason, txnid);
          showToast('PayU failed — switch to Direct UPI below', 'error');
          render();
        }
      };
    }

    // Direct UPI Proof Form
    const utrInp = containerEl.querySelector('#sub-utr-input');
    if (utrInp) utrInp.oninput = (e) => { ui.utrValue = e.target.value; };
    const ssInp = containerEl.querySelector('#sub-ss-file');
    if (ssInp) {
      ssInp.onchange = async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        showToast('Uploading payment screenshot...', 'info');
        ui.screenshotUrl = await uploadImageAsset(f, 'payment_proofs');
        render();
        showToast('Screenshot attached! Now click I Have Paid.', 'success');
      };
    }
    const upiForm = containerEl.querySelector('#sub-upi-proof-form');
    if (upiForm) {
      upiForm.onsubmit = async (e) => {
        e.preventDefault();
        const utr = (ui.utrValue || '').trim();
        if (utr.length < 6) {
          return showToast('Please enter a valid UTR / Transaction ID (min 6 chars)', 'error');
        }
        ui.submitting = true;
        render();
        try {
          const submittedAt = Date.now();
          const payId = await addDocument('subscriptionPayments', {
            restaurantId: r.id,
            restaurantName: r.name || '',
            ownerName: r.ownerName || '',
            planId: curPlan.id,
            planName: `${curPlan.label} Plan`,
            billingType: curPlan.billingType,
            extendDays: curPlan.days,
            date: getTodayYYYYMMDD(),
            amount: curPlan.amount,
            method: 'Direct UPI',
            utr,
            screenshotUrl: ui.screenshotUrl || '',
            status: 'pending',
            note: `Direct UPI UTR: ${utr}`,
            createdAt: submittedAt
          });
          await updateDocument('restaurants', r.id, {
            isBlocked: true,
            status: 'PENDING_VERIFICATION',
            pendingPaymentId: payId || '',
            pendingPlanName: `${curPlan.label} Plan`,
            pendingAmount: curPlan.amount,
            pendingUtr: utr,
            pendingMethod: 'Direct UPI',
            pendingSubmittedAt: submittedAt
          });
          await logActivity({
            actor: r.ownerName || r.name || 'Tenant',
            actorRole: 'manager',
            restaurantId: r.id,
            restaurantName: r.name || '',
            actionType: 'payment',
            description: `Submitted Direct UPI UTR ${utr} for ${curPlan.label} (₹${curPlan.amount})`,
            newValue: `Pending Verification • UTR ${utr}`,
            meta: { amount: curPlan.amount, method: 'Direct UPI', planName: `${curPlan.label} Plan`, utr }
          });
          ui.utrValue = '';
          ui.screenshotUrl = '';
          ui.pgError = '';
          showToast('Payment details received! Redirecting to verification status...', 'info');
          const waitUrl = `/payment-waiting.html?restaurant=${encodeURIComponent(r.slug || r.id)}&restId=${encodeURIComponent(r.id)}&payId=${encodeURIComponent(payId || '')}&plan=${encodeURIComponent(`${curPlan.label} Plan`)}&amount=${encodeURIComponent(curPlan.amount)}&utr=${encodeURIComponent(utr)}&ts=${submittedAt}`;
          setTimeout(() => { location.href = waitUrl; }, 350);
          return;
        } finally {
          ui.submitting = false;
          render();
        }
      };
    }

    // Bank Transfer Proof Form
    const bankUtrInp = containerEl.querySelector('#sub-bank-utr-input');
    if (bankUtrInp) bankUtrInp.oninput = (e) => { ui.bankUtrValue = e.target.value; };
    const bankSsInp = containerEl.querySelector('#sub-bank-ss-file');
    if (bankSsInp) {
      bankSsInp.onchange = async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        showToast('Uploading receipt...', 'info');
        ui.bankScreenshotUrl = await uploadImageAsset(f, 'payment_proofs');
        render();
        showToast('Receipt attached!', 'success');
      };
    }
    const bankForm = containerEl.querySelector('#sub-bank-proof-form');
    if (bankForm) {
      bankForm.onsubmit = async (e) => {
        e.preventDefault();
        const utr = (ui.bankUtrValue || '').trim();
        if (utr.length < 4) {
          return showToast('Enter valid Bank Transfer Reference / UTR', 'error');
        }
        ui.submitting = true;
        render();
        try {
          const submittedAt = Date.now();
          const payId = await addDocument('subscriptionPayments', {
            restaurantId: r.id,
            restaurantName: r.name || '',
            ownerName: r.ownerName || '',
            planId: curPlan.id,
            planName: `${curPlan.label} Plan`,
            billingType: curPlan.billingType,
            extendDays: curPlan.days,
            date: getTodayYYYYMMDD(),
            amount: curPlan.amount,
            method: 'Bank Transfer',
            utr,
            screenshotUrl: ui.bankScreenshotUrl || '',
            status: 'pending',
            note: `Bank Transfer Ref: ${utr}`,
            createdAt: submittedAt
          });
          await updateDocument('restaurants', r.id, {
            isBlocked: true,
            status: 'PENDING_VERIFICATION',
            pendingPaymentId: payId || '',
            pendingPlanName: `${curPlan.label} Plan`,
            pendingAmount: curPlan.amount,
            pendingUtr: utr,
            pendingMethod: 'Bank Transfer',
            pendingSubmittedAt: submittedAt
          });
          await logActivity({
            actor: r.ownerName || r.name || 'Tenant',
            actorRole: 'manager',
            restaurantId: r.id,
            restaurantName: r.name || '',
            actionType: 'payment',
            description: `Submitted Bank Transfer Ref ${utr} for ${curPlan.label} (₹${curPlan.amount})`,
            newValue: `Pending Verification • Ref ${utr}`,
            meta: { amount: curPlan.amount, method: 'Bank Transfer', planName: `${curPlan.label} Plan`, utr }
          });
          ui.bankUtrValue = '';
          ui.bankScreenshotUrl = '';
          showToast('Payment details received! Redirecting to verification status...', 'info');
          const waitUrl = `/payment-waiting.html?restaurant=${encodeURIComponent(r.slug || r.id)}&restId=${encodeURIComponent(r.id)}&payId=${encodeURIComponent(payId || '')}&plan=${encodeURIComponent(`${curPlan.label} Plan`)}&amount=${encodeURIComponent(curPlan.amount)}&utr=${encodeURIComponent(utr)}&ts=${submittedAt}`;
          setTimeout(() => { location.href = waitUrl; }, 350);
          return;
        } finally {
          ui.submitting = false;
          render();
        }
      };
    }

    if (focusedId) {
      const nextFocus = containerEl.querySelector(`#${CSS.escape(focusedId)}`);
      if (nextFocus) {
        nextFocus.focus();
        if (selStart !== null && typeof nextFocus.setSelectionRange === 'function') {
          try { nextFocus.setSelectionRange(selStart, selEnd ?? selStart); } catch (_) {}
        }
      }
    }
  };

  render();
}

export function renderSubscriptionBlocked(containerEl, restaurant, {
  isCustomer = false,
  onLogout = null,
  saasPayments = null,
  paymentsHistory = [],
  initialPgResult = null
} = {}) {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const restName = esc(restaurant?.name || 'This Restaurant');
  const statusLbl = esc((restaurant?.status || 'expired').toUpperCase());
  const expLbl = restaurant?.expiryDate ? `Expiry: ${esc(restaurant.expiryDate)}` : '';

  if (isCustomer) {
    containerEl.innerHTML = `
      <div class="min-h-screen flex items-center justify-center p-5 bg-cream">
        <div class="max-w-md w-full bg-card border-2 border-red-300 rounded-3xl shadow-xl p-6 text-center space-y-4">
          <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-100 text-red-700 text-3xl">⛔</div>
          <h1 class="font-serif-display text-2xl font-bold text-red-700">Subscription Expired - Contact Super Admin</h1>
          <p class="text-sm text-main font-semibold">${restName}</p>
          <p class="text-xs text-muted-warm">
            Status: <strong>${statusLbl}</strong> ${expLbl ? `• ${expLbl}` : ''}.<br/>
            Online QR menu and table ordering are temporarily unavailable for this restaurant.
          </p>
        </div>
      </div>
    `;
    return;
  }

  let mount = containerEl.querySelector('#sub-blocked-portal-mount');
  if (!mount) {
    containerEl.innerHTML = `
      <div class="min-h-screen bg-cream p-3 sm:p-6 overflow-x-hidden">
        <div id="sub-blocked-portal-mount" class="w-full max-w-4xl mx-auto"></div>
      </div>
    `;
    mount = containerEl.querySelector('#sub-blocked-portal-mount');
  }
  mountTenantSubscriptionPortal(mount, {
    restaurant,
    saasPayments: saasPayments || { upiId: '9392525194@okhdfcbank', merchantName: 'Annapurna SaaS Billing' },
    paymentsHistory,
    isExpiredGate: true,
    onLogout,
    initialPgResult
  });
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
  const prevId = getActiveBranchId();
  let activeId = prevId;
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

  if (prevId !== activeId && typeof onBranchChange === 'function') {
    onBranchChange(activeId, activeBranch);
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

let _nwFooterMounted = false;
let _nwCompanyData = { ...DEFAULT_COMPANY_DETAILS };
let _nwAppDomain = getConfiguredPlatformDomain();

export function mountNextWaveFooter({ containerEl = null, extraClass = '', staticOnly = false, showResetDemo = false } = {}) {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let footerEl = document.getElementById('nw-global-footer');
  if (!footerEl) {
    footerEl = document.createElement('footer');
    footerEl.id = 'nw-global-footer';
    footerEl.className = `no-print w-full bg-[#111111] text-white text-center py-3 px-3 text-[13px] ${extraClass}`.trim();
    if (containerEl) {
      containerEl.appendChild(footerEl);
    } else {
      document.body.appendChild(footerEl);
    }
  } else {
    if (extraClass) {
      footerEl.className = `no-print w-full bg-[#111111] text-white text-center py-3 px-3 text-[13px] ${extraClass}`.trim();
    }
    if (containerEl && footerEl.parentElement !== containerEl) {
      containerEl.appendChild(footerEl);
    }
  }

  let sheetEl = document.getElementById('nw-footer-sheet');
  if (!sheetEl) {
    sheetEl = document.createElement('div');
    sheetEl.id = 'nw-footer-sheet';
    sheetEl.className = 'hidden fixed inset-0 z-[9998] bg-black/65 flex items-end sm:items-center justify-center p-0 sm:p-4 no-print';
    document.body.appendChild(sheetEl);
    sheetEl.addEventListener('click', (e) => {
      if (e.target === sheetEl) sheetEl.classList.add('hidden');
    });
  }

  const renderFooterAndSheet = () => {
    const c = _nwCompanyData || DEFAULT_COMPANY_DETAILS;
    const companyName = c.companyName || 'NextWave Services';
    const supportEmail = c.supportEmail || 'vamsi.nextwavetechnologies@gmail.com';
    const rawWa = String(c.whatsappNumber || '917730048665').replace(/\D/g, '');
    const waDigits = rawWa.length === 10 ? `91${rawWa}` : (rawWa || '917730048665');
    const supportPhone = c.supportPhone || '+91 77300 48665';
    const telHref = `tel:${supportPhone.replace(/[^\d+]/g, '')}`;
    const tagline = c.tagline || 'We build QR Ordering, Websites & Apps for Restaurants';
    const supportHours = c.supportHours || 'Support: Mon-Sat, 10 AM - 8 PM';
    const domain = c.websiteDomain || _nwAppDomain || '';
    const waBase = `https://wa.me/${waDigits}`;
    const demoText = encodeURIComponent(`Hi ${companyName}, I want a live QR Ordering demo for my restaurant!`);
    const contactText = encodeURIComponent(`Hi ${companyName}, I need assistance with your QR Ordering platform.`);

    footerEl.innerHTML = `
      <div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <button type="button" id="nw-footer-trigger" class="inline-flex flex-wrap items-center justify-center gap-1 text-[13px] text-white/95 hover:text-white cursor-pointer bg-transparent border-0 p-1">
          <span>Made by</span>
          <strong class="font-extrabold underline decoration-white/60 hover:decoration-white">${esc(companyName)}</strong>
          ${domain ? `<span class="text-white/75">• Powered by ${esc(domain)}</span>` : ''}
        </button>
        ${showResetDemo ? `<button type="button" id="landing-reset-demo-btn" class="text-[11px] text-white/65 hover:text-white underline bg-transparent border-0 px-1.5 py-1 cursor-pointer">Reset Demo</button>` : ''}
      </div>
    `;

    sheetEl.innerHTML = `
      <div class="bg-card text-main border border-warm w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-4 animate-slide-up pb-[calc(20px+env(safe-area-inset-bottom,0px))]">
        <div class="flex items-start justify-between gap-3">
          <div>
            <div class="text-[11px] font-extrabold uppercase tracking-wider text-brand-terracotta">Technology Partner</div>
            <h3 class="font-serif-display text-xl font-bold text-main">${esc(companyName)}</h3>
            <p class="text-xs text-muted-warm mt-0.5">${esc(tagline)}</p>
          </div>
          <button type="button" id="nw-sheet-close" class="btn-compact w-9 h-9 rounded-full bg-muted-warm font-bold shrink-0">✕</button>
        </div>

        <div class="space-y-2.5 text-sm font-bold">
          <a href="${waBase}?text=${contactText}" target="_blank" rel="noopener" class="w-full py-3 px-4 rounded-2xl bg-emerald-600 text-white flex items-center justify-center gap-2 shadow">
            <span>💬</span><span>WhatsApp Us</span>
          </a>
          <a href="mailto:${esc(supportEmail)}" class="w-full py-3 px-4 rounded-2xl bg-indigo-600 text-white flex items-center justify-center gap-2 shadow">
            <span>📧</span><span>Email Us (${esc(supportEmail)})</span>
          </a>
          <a href="${waBase}?text=${demoText}" target="_blank" rel="noopener" class="w-full py-3 px-4 rounded-2xl bg-brand-terracotta text-white flex items-center justify-center gap-2 shadow">
            <span>🎥</span><span>Want a Demo? - Book Demo</span>
          </a>
          <a href="${esc(telHref)}" class="w-full py-3 px-4 rounded-2xl bg-muted-warm border border-warm text-main flex items-center justify-center gap-2">
            <span>📞</span><span>Call ${esc(supportPhone)}</span>
          </a>
        </div>

        <div class="text-center text-xs text-muted-warm font-semibold">${esc(supportHours)}</div>
        <button type="button" id="nw-sheet-close-btn" class="w-full py-2.5 rounded-xl bg-gray-900 text-white text-xs font-extrabold">Close</button>
      </div>
    `;

    const trigger = footerEl.querySelector('#nw-footer-trigger');
    if (trigger) trigger.onclick = () => sheetEl.classList.remove('hidden');
    const resetBtn = footerEl.querySelector('#landing-reset-demo-btn');
    if (resetBtn) {
      resetBtn.onclick = async () => {
        try { localStorage.clear(); } catch (_) {}
        try { sessionStorage.clear(); } catch (_) {}
        try {
          if ('caches' in window) {
            const ks = await caches.keys();
            await Promise.all(ks.map(k => caches.delete(k)));
          }
        } catch (_) {}
        try {
          if ('serviceWorker' in navigator) {
            const regs = await navigator.serviceWorker.getRegistrations();
            await Promise.all(regs.map(r => r.unregister()));
          }
        } catch (_) {}
        window.location.replace('/');
      };
    }
    const c1 = sheetEl.querySelector('#nw-sheet-close');
    const c2 = sheetEl.querySelector('#nw-sheet-close-btn');
    if (c1) c1.onclick = () => sheetEl.classList.add('hidden');
    if (c2) c2.onclick = () => sheetEl.classList.add('hidden');
  };

  renderFooterAndSheet();

  if (!staticOnly && !_nwFooterMounted) {
    _nwFooterMounted = true;
    try {
      subscribeDoc('settings', 'companyDetails', (doc) => {
        if (doc) {
          _nwCompanyData = { ...DEFAULT_COMPANY_DETAILS, ...doc };
          if (doc.websiteDomain !== undefined) {
            _nwAppDomain = setConfiguredPlatformDomain(doc.websiteDomain);
          }
          renderFooterAndSheet();
        }
      });
      subscribeDoc('settings', 'appSettings', (doc) => {
        if (doc && doc.domain !== undefined) {
          _nwAppDomain = setConfiguredPlatformDomain(doc.domain);
          renderFooterAndSheet();
        }
      });
    } catch (_) {}
  }
}

