/**
 * Firebase v10 Modular SDK + Dual-Mode Multi-Tenant SaaS Data Engine
 * Supports 10+ Restaurants, Branches, Subscriptions, Super Admin Impersonation, Manager Email/Pass & Staff PIN Auth.
 */

const LS_KEYS = {
  FIREBASE_CONFIG: 'annapurna_firebase_config',
  ACTIVE_RESTAURANT: 'annapurna_active_restaurant_id',
  ACTIVE_BRANCH: 'activeBranchId',
  LOCAL_DB: 'annapurna_local_db_v2',
  OFFLINE_QUEUE: 'annapurna_offline_queue',
  SPARK_USAGE: 'annapurna_spark_usage',
  DEMO_USER: 'annapurna_demo_user',
  IMPERSONATE_REST: 'annapurna_impersonate_rest_id',
  DEMO_LAST_RESET: 'annapurna_demo_last_reset_v1',
  PLATFORM_DOMAIN: 'qrorder_platform_domain'
};

const syncChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('annapurna_sync') : null;

export function getSavedFirebaseConfig() {
  try {
    const raw = localStorage.getItem(LS_KEYS.FIREBASE_CONFIG);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.apiKey && parsed.projectId) return parsed;
  } catch (_) {}
  return null;
}

export function saveFirebaseConfig(cfg) {
  localStorage.setItem(LS_KEYS.FIREBASE_CONFIG, JSON.stringify(cfg));
}

export function clearFirebaseConfig() {
  localStorage.removeItem(LS_KEYS.FIREBASE_CONFIG);
}

export function parseFirebaseConfigSnippet(text) {
  if (!text || typeof text !== 'string') return null;
  try {
    const jsonTry = JSON.parse(text);
    if (jsonTry.apiKey && jsonTry.projectId) return jsonTry;
  } catch (_) {}
  const keys = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'];
  const result = {};
  for (const k of keys) {
    const regex = new RegExp(`["']?${k}["']?\\s*:\\s*["']([^"']+)["']`);
    const m = text.match(regex);
    if (m) result[k] = m[1].trim();
  }
  return (result.apiKey && result.projectId) ? result : null;
}

export const DEFAULT_APP_SETTINGS = {
  id: 'appSettings',
  domain: ''
};

let cachedPlatformDomain = '';
try {
  if (typeof localStorage !== 'undefined' && typeof window !== 'undefined') {
    const p = (window.location.pathname || '/').replace(/\/+$/, '').toLowerCase() || '/';
    const s = new URLSearchParams(window.location.search || '');
    const isLandingRoot = (p === '/' || p === '/index' || p === '/index.html' || p === '/landing' || p === '/landing.html') && !s.get('restaurant') && !s.get('restaurantId');
    if (!isLandingRoot) {
      cachedPlatformDomain = sanitizeDomain(localStorage.getItem(LS_KEYS.PLATFORM_DOMAIN) || '');
    }
  }
} catch (_) {}

export function getConfiguredPlatformDomain() {
  return cachedPlatformDomain || '';
}

export function setConfiguredPlatformDomain(domain) {
  const clean = sanitizeDomain(domain || '');
  cachedPlatformDomain = clean;
  try {
    if (typeof localStorage !== 'undefined') {
      if (clean) localStorage.setItem(LS_KEYS.PLATFORM_DOMAIN, clean);
      else localStorage.removeItem(LS_KEYS.PLATFORM_DOMAIN);
    }
  } catch (_) {}
  return clean;
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || `rest-${Date.now().toString(36)}`;
}

export function sanitizeDomain(domain) {
  return String(domain || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .split('/')[0]
    .split(':')[0]
    .replace(/^www\./, '');
}

export function detectTenantFromLocation(loc = (typeof window !== 'undefined' ? window.location : null)) {
  if (!loc) return { explicit: false, type: 'none', host: '', slug: '', query: '', customHost: '' };
  const host = String(loc.hostname || '').toLowerCase();
  const cleanHost = host.replace(/^www\./, '');
  const pathname = String(loc.pathname || '/');
  const normPath = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(loc.search || '');
  const qRest = (params.get('restaurant') || params.get('restaurantId') || '').trim();
  const pathMatch = pathname.match(/^\/r\/([^/?#]+)(?:\/table\/([^/?#]+))?/i);
  const pathSlug = pathMatch ? decodeURIComponent(pathMatch[1]).trim() : '';
  const pathTable = (pathMatch && pathMatch[2]) ? decodeURIComponent(pathMatch[2]).trim().toUpperCase() : '';

  const KNOWN_STATIC_PATHS = new Set([
    '/', '/index', '/index.html',
    '/landing', '/landing.html',
    '/login', '/login.html',
    '/register', '/register.html',
    '/plans', '/plans.html',
    '/blocked', '/blocked.html',
    '/payment-waiting', '/payment-waiting.html',
    '/super-admin', '/super-admin.html',
    '/super-admin/handbook', '/handbook', '/handbook.html',
    '/admin', '/admin.html',
    '/manager', '/manager.html',
    '/kitchen', '/kitchen.html',
    '/counter', '/counter.html',
    '/book', '/book.html',
    '/demo', '/demo.html'
  ]);

  const cfgPlatformDomain = getConfiguredPlatformDomain();
  let subSlug = '';
  if (cfgPlatformDomain && cleanHost.endsWith(`.${cfgPlatformDomain}`)) {
    subSlug = cleanHost.slice(0, -(cfgPlatformDomain.length + 1));
  } else if (cleanHost.endsWith('.localhost')) {
    subSlug = cleanHost.slice(0, -'.localhost'.length);
  }

  const isPlatformHost =
    (cfgPlatformDomain && (cleanHost === cfgPlatformDomain || cleanHost.endsWith(`.${cfgPlatformDomain}`))) ||
    cleanHost === 'localhost' ||
    cleanHost === '127.0.0.1' ||
    cleanHost.endsWith('.localhost') ||
    cleanHost.endsWith('.run.app') ||
    cleanHost.endsWith('.web.app') ||
    cleanHost.endsWith('.firebaseapp.com') ||
    cleanHost.endsWith('.netlify.app') ||
    cleanHost.endsWith('.netlify.live') ||
    cleanHost.endsWith('.vercel.app') ||
    cleanHost.endsWith('.pages.dev');

  if (subSlug && !subSlug.includes('.')) {
    return { explicit: true, type: 'subdomain', host: cleanHost, slug: subSlug.toLowerCase(), query: qRest, customHost: '', table: '' };
  }
  if (pathSlug) {
    return { explicit: true, type: 'path', host: cleanHost, slug: pathSlug.toLowerCase(), query: qRest, customHost: '', table: pathTable };
  }
  if (qRest) {
    return { explicit: true, type: 'query', host: cleanHost, slug: qRest.toLowerCase(), query: qRest, customHost: '', table: '' };
  }
  if (!KNOWN_STATIC_PATHS.has(normPath.toLowerCase())) {
    const singleSeg = normPath.match(/^\/([^/]+)$/);
    if (singleSeg) {
      return { explicit: true, type: 'path', host: cleanHost, slug: decodeURIComponent(singleSeg[1]).trim().toLowerCase(), query: qRest, customHost: '', table: '' };
    }
    return { explicit: true, type: 'notFound', host: cleanHost, slug: normPath, query: qRest, customHost: '', table: '' };
  }
  if (cleanHost && !isPlatformHost) {
    return { explicit: true, type: 'customDomain', host: cleanHost, slug: '', query: '', customHost: cleanHost, table: '' };
  }
  if (isPlatformHost && (normPath === '/' || normPath === '/index' || normPath === '/index.html' || normPath === '/landing' || normPath === '/landing.html')) {
    return { explicit: true, type: 'mainRoot', host: cleanHost, slug: '', query: '', customHost: '', table: '' };
  }
  return { explicit: false, type: 'none', host: cleanHost, slug: '', query: '', customHost: '', table: '' };
}

export async function fetchAllRestaurants() {
  if (fb) {
    const snap = await fb.fs.getDocs(fb.fs.collection(fb.db, 'restaurants'));
    trackSparkOp('read', Math.max(1, snap.size));
    const list = [];
    snap.forEach(d => list.push({ id: d.id, ...d.data() }));
    return list;
  }
  const db = getLocalDb();
  return Object.values(db.restaurants || {});
}

async function queryRestaurantByField(field, value) {
  if (!value) return null;
  if (fb) {
    try {
      const q = fb.fs.query(fb.fs.collection(fb.db, 'restaurants'), fb.fs.where(field, '==', value));
      const snap = await fb.fs.getDocs(q);
      trackSparkOp('read', Math.max(1, snap.size));
      if (!snap.empty) {
        const d = snap.docs[0];
        return { id: d.id, ...d.data() };
      }
    } catch (_) {}
  }
  return null;
}

export function clearRestaurantSwitchCache(nextRestaurantId = '') {
  try {
    const prevId = localStorage.getItem(LS_KEYS.ACTIVE_RESTAURANT) || '';
    if (!nextRestaurantId || (prevId && prevId !== nextRestaurantId)) {
      localStorage.removeItem(LS_KEYS.ACTIVE_BRANCH);
    }
    if (nextRestaurantId) {
      localStorage.setItem(LS_KEYS.ACTIVE_RESTAURANT, nextRestaurantId);
    } else {
      localStorage.removeItem(LS_KEYS.ACTIVE_RESTAURANT);
    }
    sessionStorage.removeItem(LS_KEYS.IMPERSONATE_REST);
  } catch (_) {}
}

export function subscribeRestaurantBySlug(slug, callback) {
  const cleanSlug = String(slug || '').trim().toLowerCase();
  if (!cleanSlug) {
    callback(null);
    return () => {};
  }

  const isDocUsable = (d) => !!d && d.isActive !== false;

  if (fb) {
    const { db, fs } = fb;
    let fallbackUnsub = null;
    let resolvedDirect = false;

    const q = fs.query(
      fs.collection(db, 'restaurants'),
      fs.where('slug', '==', cleanSlug),
      fs.where('isActive', '==', true)
    );
    const unsubPrimary = fs.onSnapshot(q, async (snap) => {
      trackSparkOp('read', Math.max(1, snap.size));
      if (!snap.empty) {
        resolvedDirect = true;
        if (fallbackUnsub) { try { fallbackUnsub(); } catch (_) {} fallbackUnsub = null; }
        const d = snap.docs[0];
        callback({ id: d.id, ...d.data() });
        return;
      }
      if (resolvedDirect) {
        callback(null);
        return;
      }
      // Fallback: match existing docs where isActive wasn't populated yet OR slugify(name) === cleanSlug
      try {
        const all = await fetchAllRestaurants();
        const match = all.find(r =>
          isDocUsable(r) && (
            String(r.slug || '').trim().toLowerCase() === cleanSlug ||
            String(r.id || '').trim().toLowerCase() === cleanSlug ||
            slugify(r.name) === cleanSlug
          )
        );
        if (!match) {
          callback(null);
          return;
        }
        if (fallbackUnsub) { try { fallbackUnsub(); } catch (_) {} }
        fallbackUnsub = fs.onSnapshot(fs.doc(db, 'restaurants', match.id), (docSnap) => {
          trackSparkOp('read', 1);
          if (!docSnap.exists()) return callback(null);
          const data = { id: docSnap.id, ...docSnap.data() };
          callback(isDocUsable(data) ? data : null);
        }, () => callback(null));
      } catch (_) {
        callback(null);
      }
    }, () => callback(null));

    return () => {
      try { unsubPrimary(); } catch (_) {}
      if (fallbackUnsub) { try { fallbackUnsub(); } catch (_) {} }
    };
  }

  const emit = (localDb) => {
    const list = Object.values(localDb.restaurants || {});
    const match = list.find(r =>
      isDocUsable(r) && (
        String(r.slug || '').trim().toLowerCase() === cleanSlug ||
        String(r.id || '').trim().toLowerCase() === cleanSlug ||
        slugify(r.name) === cleanSlug
      )
    );
    callback(match || null);
  };
  localListeners.add(emit);
  emit(getLocalDb());
  return () => localListeners.delete(emit);
}

export async function resolveTenantContext({ allowDefaultOnPlatform = false } = {}) {
  const hint = detectTenantFromLocation();
  const norm = (v) => String(v || '').trim().toLowerCase();

  if (hint.type === 'mainRoot') {
    return { found: false, restaurant: null, matchedBy: 'mainRoot', hint, reason: 'Specify a restaurant path /r/{slug} or ?restaurant= parameter.' };
  }

  if (hint.type === 'notFound') {
    return { found: false, restaurant: null, matchedBy: 'notFound', hint, reason: `Route "${hint.slug}" does not exist.` };
  }

  // 1. Custom domain match (strict priority #1)
  if (hint.host && hint.type === 'customDomain') {
    const directDomain = await queryRestaurantByField('customDomain', hint.host);
    if (directDomain && directDomain.isActive !== false) {
      clearRestaurantSwitchCache(directDomain.id);
      return { found: true, restaurant: directDomain, matchedBy: 'customDomain', hint };
    }
  }

  // 2. Subdomain match under configured platform domain (strict priority #2)
  if (hint.type === 'subdomain' && hint.slug) {
    const directSub = await queryRestaurantByField('slug', hint.slug);
    if (directSub && directSub.isActive !== false) {
      clearRestaurantSwitchCache(directSub.id);
      return { found: true, restaurant: directSub, matchedBy: 'subdomain', hint };
    }
  }

  // 3. Path fallback match: /r/{restaurantSlug} (strict priority #3)
  if (hint.type === 'path' && hint.slug) {
    const directPath = await queryRestaurantByField('slug', hint.slug);
    if (directPath && directPath.isActive !== false) {
      clearRestaurantSwitchCache(directPath.id);
      return { found: true, restaurant: directPath, matchedBy: 'path', hint };
    }
  }

  const restaurants = await fetchAllRestaurants();
  const matchSlugOrName = (r, target) =>
    r.isActive !== false && (norm(r.slug) === target || norm(r.id) === target || slugify(r.name) === target);

  // 1. Custom domain match fallback (normalized comparison across restaurants)
  if (hint.host) {
    const byDomain = restaurants.find(r => r.isActive !== false && r.customDomain && sanitizeDomain(r.customDomain) === hint.host);
    if (byDomain) {
      clearRestaurantSwitchCache(byDomain.id);
      return { found: true, restaurant: byDomain, matchedBy: 'customDomain', hint };
    }
  }

  // 2. Subdomain match: {slug}.{configuredDomain}
  if (hint.type === 'subdomain') {
    const bySub = restaurants.find(r => matchSlugOrName(r, hint.slug));
    if (bySub) {
      clearRestaurantSwitchCache(bySub.id);
      return { found: true, restaurant: bySub, matchedBy: 'subdomain', hint };
    }
    return { found: false, restaurant: null, matchedBy: 'subdomain', hint, reason: `Subdomain "${hint.slug}" is not registered.` };
  }

  // 3. Path fallback match: /r/{restaurantSlug}
  if (hint.type === 'path') {
    const byPath = restaurants.find(r => matchSlugOrName(r, hint.slug));
    if (byPath) {
      clearRestaurantSwitchCache(byPath.id);
      return { found: true, restaurant: byPath, matchedBy: 'path', hint };
    }
    return { found: false, restaurant: null, matchedBy: 'path', hint, reason: `No restaurant found at /r/${hint.slug}.` };
  }

  // 4. Query param match: ?restaurant= or ?restaurantId=
  if (hint.type === 'query') {
    const byQuery = restaurants.find(r => matchSlugOrName(r, hint.slug) || (r.isActive !== false && r.id === hint.query));
    if (byQuery) {
      clearRestaurantSwitchCache(byQuery.id);
      return { found: true, restaurant: byQuery, matchedBy: 'query', hint };
    }
    return { found: false, restaurant: null, matchedBy: 'query', hint, reason: `No restaurant found for "${hint.query}".` };
  }

  // 5. Unknown custom host with no matching customDomain
  if (hint.type === 'customDomain') {
    return { found: false, restaurant: null, matchedBy: 'customDomain', hint, reason: `Custom domain "${hint.customHost}" is not linked to any restaurant.` };
  }

  // 6. Configured root domain with no restaurant slug/param
  if (hint.type === 'mainRoot') {
    return { found: false, restaurant: null, matchedBy: 'mainRoot', hint, reason: 'Specify a restaurant path /r/{slug} or ?restaurant= parameter.' };
  }

  // 7. Only when explicitly requested by a dedicated tool page (e.g. /book.html without slug)
  if (allowDefaultOnPlatform && hint.type !== 'mainRoot') {
    const byActive = restaurants.find(r => r.isActive !== false && !isDemoRestaurant(r)) || restaurants.find(r => r.isActive !== false) || restaurants[0] || null;
    if (byActive) {
      setActiveRestaurantId(byActive.id);
      return { found: true, restaurant: byActive, matchedBy: 'default', hint };
    }
  }
  return { found: false, restaurant: null, matchedBy: 'none', hint, reason: 'No restaurant found.' };
}

export function getRestaurantPublicBaseUrl(restaurant, currentOrigin = '') {
  if (restaurant?.customDomain) {
    return `https://${sanitizeDomain(restaurant.customDomain)}`;
  }
  const slug = restaurant?.slug || restaurant?.id || 'restaurant';
  const cfgDomain = getConfiguredPlatformDomain();
  if (cfgDomain) {
    return `https://${cfgDomain}/r/${encodeURIComponent(slug)}`;
  }
  const origin = currentOrigin || (typeof window !== 'undefined' ? window.location?.origin || '' : '');
  if (origin && origin.startsWith('http')) {
    return `${origin.replace(/\/$/, '')}/r/${encodeURIComponent(slug)}`;
  }
  return `/r/${encodeURIComponent(slug)}`;
}

export function getActiveRestaurantId() {
  return sessionStorage.getItem(LS_KEYS.IMPERSONATE_REST)
    || localStorage.getItem(LS_KEYS.ACTIVE_RESTAURANT)
    || 'rest_annapurna_hyd';
}

export function setActiveRestaurantId(id) {
  localStorage.setItem(LS_KEYS.ACTIVE_RESTAURANT, id);
}

export function getImpersonatedRestaurantId() {
  return sessionStorage.getItem(LS_KEYS.IMPERSONATE_REST) || null;
}

export function startImpersonatingRestaurant(restId) {
  sessionStorage.setItem(LS_KEYS.IMPERSONATE_REST, restId);
  localStorage.setItem(LS_KEYS.ACTIVE_RESTAURANT, restId);
}

export function stopImpersonatingRestaurant() {
  sessionStorage.removeItem(LS_KEYS.IMPERSONATE_REST);
}

export function getActiveBranchId() {
  return localStorage.getItem(LS_KEYS.ACTIVE_BRANCH) || 'br_banjara';
}

export function setActiveBranchId(id) {
  localStorage.setItem(LS_KEYS.ACTIVE_BRANCH, id);
}

export function isSuperAdminRole(role) {
  return role === 'super_admin' || role === 'superAdmin' || role === 'admin';
}

export function addDaysYYYYMMDD(baseDateStr, days) {
  const base = baseDateStr ? new Date(`${baseDateStr}T00:00:00`) : new Date();
  base.setDate(base.getDate() + Number(days || 0));
  return base.toISOString().slice(0, 10);
}

export function getTodayYYYYMMDD() {
  return new Date().toISOString().slice(0, 10);
}

export const DEMO_RESTAURANT_ID = 'demo-restaurant';
export const DEMO_AUTO_RESET_INTERVAL_MS = 4 * 60 * 60 * 1000; // 4 hours

export function isDemoRestaurant(restOrId) {
  if (!restOrId) return false;
  if (typeof restOrId === 'string') {
    return restOrId === DEMO_RESTAURANT_ID || restOrId === 'demo_restaurant' || restOrId === 'demo';
  }
  return (
    restOrId.id === DEMO_RESTAURANT_ID ||
    restOrId.id === 'demo_restaurant' ||
    restOrId.isDemo === true ||
    String(restOrId.plan || '').toLowerCase() === 'demo' ||
    String(restOrId.slug || '').toLowerCase() === 'demo'
  );
}

export function isSubscriptionBlocked(restaurant) {
  if (!restaurant) return { blocked: false, pendingVerification: false, reason: '', expiredTrial: false };
  if (isDemoRestaurant(restaurant) || String(restaurant.expiryDate || '').toLowerCase() === 'never') {
    return { blocked: false, pendingVerification: false, reason: '', expiredTrial: false };
  }
  const today = getTodayYYYYMMDD();
  const st = (restaurant.status || 'active').toLowerCase();
  const hadTrial = st === 'trial' || !!restaurant.trialEnd;
  if (st === 'pending_verification') {
    return { blocked: true, pendingVerification: true, reason: 'Payment verification is in progress by Super Admin.', expiredTrial: false };
  }
  if (st === 'paused') {
    return { blocked: true, pendingVerification: false, reason: 'Restaurant subscription is currently paused.', expiredTrial: false };
  }
  if (restaurant.isBlocked === true) {
    return { blocked: true, pendingVerification: false, reason: hadTrial ? 'Your 10 Days Free Trial has ended.' : 'Restaurant subscription is blocked.', expiredTrial: hadTrial && String(restaurant.plan || '').toLowerCase() === 'trial' };
  }
  if (st === 'expired') {
    return { blocked: true, pendingVerification: false, reason: 'Restaurant subscription has expired.', expiredTrial: hadTrial && String(restaurant.plan || '').toLowerCase() === 'trial' };
  }
  const effExpiry = st === 'trial' ? (restaurant.trialEnd || restaurant.expiryDate) : restaurant.expiryDate;
  if (effExpiry && effExpiry < today) {
    return { blocked: true, pendingVerification: false, reason: st === 'trial' ? `Trial ended on ${effExpiry}.` : `Subscription expired on ${effExpiry}.`, expiredTrial: st === 'trial' };
  }
  return { blocked: false, pendingVerification: false, reason: '', expiredTrial: false };
}

export function getEffectiveRestaurantStatus(restaurant) {
  if (!restaurant) return 'expired';
  if (isDemoRestaurant(restaurant) || String(restaurant.expiryDate || '').toLowerCase() === 'never') {
    return 'active';
  }
  const today = getTodayYYYYMMDD();
  const st = (restaurant.status || 'active').toLowerCase();
  if (st === 'pending_verification') return 'pending_verification';
  if (st === 'paused') return 'paused';
  if (restaurant.isBlocked === true) return 'blocked';
  if (st === 'expired') return 'expired';
  const effExpiry = st === 'trial' ? (restaurant.trialEnd || restaurant.expiryDate) : restaurant.expiryDate;
  if (effExpiry && effExpiry < today) return 'expired';
  return st;
}

export async function hashSecret(str) {
  const raw = String(str || '').trim();
  if (!raw) return '';
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = new TextEncoder().encode(`annapurna_saas::${raw}`);
    const digest = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  return `plain_${raw}`;
}

// Spark Plan Usage Meter (Free tier: 50k reads/day, 20k writes/day)
export function trackSparkOp(type, count = 1) {
  const today = getTodayYYYYMMDD();
  let stats = { date: today, reads: 0, writes: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem(LS_KEYS.SPARK_USAGE) || '{}');
    if (saved.date === today) stats = saved;
  } catch (_) {}
  if (type === 'read') stats.reads += count;
  if (type === 'write') stats.writes += count;
  localStorage.setItem(LS_KEYS.SPARK_USAGE, JSON.stringify(stats));
  return stats;
}

export function getSparkUsage() {
  const today = getTodayYYYYMMDD();
  try {
    const saved = JSON.parse(localStorage.getItem(LS_KEYS.SPARK_USAGE) || '{}');
    if (saved.date === today) return saved;
  } catch (_) {}
  return { date: today, reads: 0, writes: 0 };
}

export function buildDemoRestaurantSeed() {
  const rd = DEMO_RESTAURANT_ID;
  const br = 'br_demo_main';
  const now = Date.now();
  const today = getTodayYYYYMMDD();
  const utcDayFloor = new Date(`${today}T00:00:30.000Z`).getTime();
  const tsAgo = (mins) => Math.max(utcDayFloor, now - mins * 60 * 1000);

  const demoDishesSpec = [
    // [id, name, teluguName, categoryId, price, isVeg, isPopular, isTodaySpecial, spiceLevel, image, descEn, descTe, orderCount]
    ['demo_item_1', 'Chicken Dum Biryani', 'చికెన్ దమ్ బిర్యానీ', 'cat_demo_biryani', 220, false, true, true, 'Spicy', 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80', 'Slow-cooked Hyderabadi basmati rice layered with spiced chicken.', 'సుగంధ ద్రవ్యాలతో వండిన హైదరాబాదీ చికెన్ దమ్ బిర్యానీ.', 240],
    ['demo_item_2', 'Paneer Biryani', 'పన్నీర్ బిర్యానీ', 'cat_demo_biryani', 180, true, false, false, 'Medium', 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80', 'Fragrant dum rice tossed with roasted cottage cheese & saffron.', 'వేయించిన పన్నీర్ ముక్కలతో కమ్మని దమ్ బిర్యానీ.', 145],
    ['demo_item_3', 'Mutton Biryani', 'మటన్ దమ్ బిర్యానీ', 'cat_demo_biryani', 320, false, true, true, 'Spicy', 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80', 'Tender marinated mutton cooked on dum with aged basmati.', 'మృదువైన మటన్ మరియు బాస్మతి బియ్యంతో రాయల్ దమ్ బిర్యానీ.', 215],
    ['demo_item_4', 'Egg Biryani', 'ఎగ్ బిర్యానీ', 'cat_demo_biryani', 150, false, false, false, 'Medium', 'https://images.unsplash.com/photo-1642821373181-696a54913e93?auto=format&fit=crop&w=600&q=80', 'Spiced boiled eggs layered in aromatic masala biryani rice.', 'మసాలా గుడ్లతో ఘుమఘుమలాడే ఎగ్ బిర్యానీ.', 130],

    ['demo_item_5', 'Chicken 65', 'చికెన్ 65', 'cat_demo_starters', 200, false, true, true, 'Spicy', 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80', 'Crispy curry-leaf tossed spicy Hyderabadi chicken bites.', 'కరివేపాకు మరియు మిరియాలతో కరకరలాడే చికెన్ 65.', 230],
    ['demo_item_6', 'Paneer Tikka', 'పన్నీర్ టిక్కా', 'cat_demo_starters', 180, true, false, false, 'Medium', 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80', 'Charcoal-grilled cottage cheese cubes marinated in curd spices.', 'బొగ్గుల పొయ్యిపై కాల్చిన మసాలా పన్నీర్ టిక్కా.', 155],
    ['demo_item_7', 'Crispy Corn', 'క్రిస్పీ కార్న్', 'cat_demo_starters', 140, true, false, false, 'Medium', 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80', 'Golden fried sweet corn kernels tossed with pepper & spring onion.', 'మిరియాల పొడితో వేయించిన కరకరలాడే స్వీట్ కార్న్.', 140],

    ['demo_item_8', 'Veg Meals', 'వెజ్ భోజనం', 'cat_demo_meals', 120, true, true, true, 'Mild', 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80', 'Traditional Andhra thali with rice, sambar, dal, fry, curd & sweet.', 'అన్నం, పప్పు, సాంబార్, కూర, పెరుగుతో పూర్తి శాకాహార భోజనం.', 225],
    ['demo_item_9', 'Chicken Meals', 'చికెన్ భోజనం', 'cat_demo_meals', 180, false, false, false, 'Medium', 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80', 'Wholesome Andhra meals served with homestyle chicken curry & fry.', 'రుచికరమైన చికెన్ కూర, ఫ్రైతో కూడిన సంపూర్ణ భోజనం.', 165],
    ['demo_item_10', 'Fish Meals', 'చేపల భోజనం', 'cat_demo_meals', 220, false, false, false, 'Spicy', 'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=600&q=80', 'Coastal spicy fish pulusu served with steamed rice & sides.', 'ఆంధ్రా చేపల పులుసు మరియు వేయించిన చేపతో ప్రత్యేక భోజనం.', 150],

    ['demo_item_11', 'Butter Chicken', 'బటర్ చికెన్', 'cat_demo_tandoori', 260, false, false, false, 'Mild', 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80', 'Tandoor-roasted chicken simmered in rich velvety tomato butter gravy.', 'వెన్న మరియు టొమాటో గ్రేవీలో వండిన కమ్మని బటర్ చికెన్.', 175],
    ['demo_item_12', 'Paneer Butter Masala', 'పన్నీర్ బటర్ మసాలా', 'cat_demo_tandoori', 200, true, false, false, 'Mild', 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80', 'Soft paneer cubes in creamy cashew-tomato makhani gravy.', 'జీడిపప్పు టొమాటో క్రీమ్ గ్రేవీలో పన్నీర్ బటర్ మసాలా.', 160],
    ['demo_item_13', 'Dal Fry', 'దాల్ ఫ్రై', 'cat_demo_tandoori', 160, true, false, false, 'Mild', 'https://images.unsplash.com/photo-1516714435131-44d6b64dc6a2?auto=format&fit=crop&w=600&q=80', 'Yellow toor dal tempered with ghee, garlic, cumin & red chillies.', 'నెయ్యి, వెల్లుల్లి తాలింపుతో రుచికరమైన దాల్ ఫ్రై.', 120],

    ['demo_item_14', 'Cold Drink', 'కూల్ డ్రింక్', 'cat_demo_drinks', 40, true, false, false, 'Mild', 'https://images.unsplash.com/photo-1581006852262-e4307cf6283a?auto=format&fit=crop&w=600&q=80', 'Chilled fizzy soft drink served with ice & lemon slice.', 'చల్లని రిఫ్రెషింగ్ కూల్ డ్రింక్.', 135],
    ['demo_item_15', 'Fresh Lime Soda', 'నిమ్మ సోడా', 'cat_demo_drinks', 60, true, false, false, 'Mild', 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80', 'Freshly squeezed lemon fizz with sweet & salt masala twist.', 'తాజా నిమ్మరసం మరియు మసాలాతో నిమ్మ సోడా.', 110],
    ['demo_item_16', 'Mango Lassi', 'మామిడి లస్సీ', 'cat_demo_drinks', 80, true, false, false, 'Mild', 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80', 'Thick Alphonso mango & fresh curd lassi topped with pistachio.', 'తియ్యని మామిడి పండు మరియు పెరుగుతో చేసిన మామిడి లస్సీ.', 148],

    ['demo_item_17', 'Gulab Jamun (2 pc)', 'గులాబ్ జామూన్ (2)', 'cat_demo_desserts', 60, true, false, false, 'Mild', 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=600&q=80', 'Warm melt-in-mouth khoya dumplings soaked in rose cardamom syrup.', 'యాలకుల పాకంలో నానబెట్టిన వేడి వేడి గులాబ్ జామూన్.', 142],
    ['demo_item_18', 'Ice Cream', 'ఐస్ క్రీమ్', 'cat_demo_desserts', 80, true, false, false, 'Mild', 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=80', 'Creamy vanilla & chocolate double scoop chilled dessert.', 'క్రీమీ వెనీలా మరియు చాక్లెట్ ఐస్ క్రీమ్.', 118]
  ];

  const menuItems = {};
  demoDishesSpec.forEach(([id, name, teluguName, categoryId, price, isVeg, isPopular, isTodaySpecial, spiceLevel, image, descEn, descTe, orderCount], idx) => {
    menuItems[id] = {
      id,
      restaurantId: rd,
      branchId: br,
      categoryId,
      name,
      teluguName,
      description: `${descEn} • ${descTe}`,
      price,
      mrp: Math.round(price * 1.15),
      happyHourPrice: Math.round(price * 0.85),
      isVeg,
      veg: isVeg,
      isJain: isVeg && !name.toLowerCase().includes('corn'),
      isVegan: categoryId === 'cat_demo_drinks' && name !== 'Mango Lassi',
      spiceLevel,
      image,
      isPopular,
      isTodaySpecial,
      tags: isTodaySpecial ? ["Today's Special", 'Popular'] : isPopular ? ['Popular'] : ['Chef Fresh'],
      addons: [{ name: 'Extra Raita / Gravy', price: 20 }, { name: 'Chef Spice Boost', price: 15 }],
      isAvailable: true,
      prepTime: 10 + (idx % 10),
      orderCount
    };
  });

  const tables = {
    demo_T1: { id: 'demo_T1', restaurantId: rd, branchId: br, tableNo: 'T1', capacity: 4, status: 'occupied', currentOrderId: 'demo_ord_d102', qrCodeUrl: `/r/demo?table=T1` },
    demo_T2: { id: 'demo_T2', restaurantId: rd, branchId: br, tableNo: 'T2', capacity: 2, status: 'free', currentOrderId: '', qrCodeUrl: `/r/demo?table=T2` },
    demo_T3: { id: 'demo_T3', restaurantId: rd, branchId: br, tableNo: 'T3', capacity: 4, status: 'bill_requested', currentOrderId: 'demo_ord_d103', qrCodeUrl: `/r/demo?table=T3` },
    demo_T4: { id: 'demo_T4', restaurantId: rd, branchId: br, tableNo: 'T4', capacity: 4, status: 'occupied', currentOrderId: 'demo_ord_d101', qrCodeUrl: `/r/demo?table=T4` },
    demo_T5: { id: 'demo_T5', restaurantId: rd, branchId: br, tableNo: 'T5', capacity: 6, status: 'free', currentOrderId: '', qrCodeUrl: `/r/demo?table=T5` }
  };

  const makeInclusiveBillAmounts = (total) => {
    const subtotal = +(total / 1.05).toFixed(2);
    const gstAmount = +(total - subtotal).toFixed(2);
    return { subtotal, gstPercent: 5, gstAmount };
  };

  const buildOrderRecord = ({
    id, orderNo, billNo, kotNo, tableNo, tableId, orderType = 'dine_in', orderId = '',
    items, total, status, paymentStatus, paymentMethod = 'upi', minsAgo
  }) => {
    const { subtotal, gstPercent, gstAmount } = makeInclusiveBillAmounts(total);
    return {
      id,
      orderNo,
      ...(orderId ? { orderId } : {}),
      restaurantId: rd,
      branchId: br,
      tableNo,
      tableId,
      kotNo,
      billNo,
      items,
      subtotal,
      gstPercent,
      gstAmount,
      discount: 0,
      couponCode: '',
      couponTitle: '',
      couponDiscount: 0,
      happyHourDiscount: 0,
      packingCharge: 0,
      total,
      status,
      orderType,
      paymentMethod,
      paymentStatus,
      customerName: 'Demo Customer',
      customerPhone: '9849000100',
      ...(orderType === 'takeaway' ? { phone: '9849000100', pickupTime: 'asap', pickupDateTime: '' } : {}),
      createdAt: tsAgo(minsAgo)
    };
  };

  const orders = {
    demo_ord_d101: buildOrderRecord({
      id: 'demo_ord_d101', orderNo: '#D101', billNo: 'DEMO-101', kotNo: 101,
      tableNo: 'T4', tableId: 'demo_T4',
      items: [
        { itemId: 'demo_item_1', name: 'Chicken Dum Biryani', categoryId: 'cat_demo_biryani', qty: 1, price: 220, addon: '', note: '', prepTime: 14 },
        { itemId: 'demo_item_14', name: 'Cold Drink', categoryId: 'cat_demo_drinks', qty: 1, price: 40, addon: '', note: 'Chilled', prepTime: 5 }
      ],
      total: 260, status: 'received', paymentStatus: 'unpaid', paymentMethod: 'upi', minsAgo: 2
    }),
    demo_ord_d102: buildOrderRecord({
      id: 'demo_ord_d102', orderNo: '#D102', billNo: 'DEMO-102', kotNo: 102,
      tableNo: 'T1', tableId: 'demo_T1',
      items: [
        { itemId: 'demo_item_8', name: 'Veg Meals', categoryId: 'cat_demo_meals', qty: 2, price: 120, addon: '', note: '', prepTime: 12 }
      ],
      total: 240, status: 'ready', paymentStatus: 'unpaid', paymentMethod: 'upi', minsAgo: 10
    }),
    demo_ord_d103: buildOrderRecord({
      id: 'demo_ord_d103', orderNo: '#D103', billNo: 'DEMO-103', kotNo: 103,
      tableNo: 'T3', tableId: 'demo_T3',
      items: [
        { itemId: 'demo_item_3', name: 'Mutton Biryani', categoryId: 'cat_demo_biryani', qty: 1, price: 320, addon: '', note: '', prepTime: 18 },
        { itemId: 'demo_item_17', name: 'Gulab Jamun (2 pc)', categoryId: 'cat_demo_desserts', qty: 1, price: 60, addon: '', note: 'Warm', prepTime: 8 }
      ],
      total: 380, status: 'served', paymentStatus: 'payment_pending', paymentMethod: 'upi', minsAgo: 25
    }),
    demo_ord_d104: buildOrderRecord({
      id: 'demo_ord_d104', orderNo: '#D104', billNo: 'DEMO-104', kotNo: 104,
      tableNo: 'T2', tableId: 'demo_T2',
      items: [
        { itemId: 'demo_item_2', name: 'Paneer Biryani', categoryId: 'cat_demo_biryani', qty: 1, price: 180, addon: '', note: '', prepTime: 14 }
      ],
      total: 180, status: 'paid', paymentStatus: 'paid', paymentMethod: 'upi', minsAgo: 60
    }),
    demo_ord_d105: buildOrderRecord({
      id: 'demo_ord_d105', orderNo: '#D105', billNo: 'DEMO-105', kotNo: 105,
      tableNo: 'T5', tableId: 'demo_T5',
      items: [
        { itemId: 'demo_item_5', name: 'Chicken 65', categoryId: 'cat_demo_starters', qty: 2, price: 200, addon: '', note: '', prepTime: 14 },
        { itemId: 'demo_item_16', name: 'Mango Lassi', categoryId: 'cat_demo_drinks', qty: 1, price: 80, addon: '', note: '', prepTime: 6 }
      ],
      total: 480, status: 'paid', paymentStatus: 'paid', paymentMethod: 'cash', minsAgo: 120
    }),
    demo_ord_d107: buildOrderRecord({
      id: 'demo_ord_d107', orderNo: '#D107', billNo: 'DEMO-107', kotNo: 107,
      tableNo: 'T4', tableId: 'demo_T4',
      items: [
        { itemId: 'demo_item_11', name: 'Butter Chicken', categoryId: 'cat_demo_tandoori', qty: 1, price: 260, addon: '', note: '', prepTime: 16 },
        { itemId: 'demo_item_14', name: 'Cold Drink', categoryId: 'cat_demo_drinks', qty: 1, price: 40, addon: '', note: '', prepTime: 5 }
      ],
      total: 300, status: 'preparing', paymentStatus: 'unpaid', paymentMethod: 'upi', minsAgo: 6
    }),
    demo_ord_d108: buildOrderRecord({
      id: 'demo_ord_d108', orderNo: '#D108', billNo: 'DEMO-108', kotNo: 108,
      tableNo: 'T1', tableId: 'demo_T1',
      items: [
        { itemId: 'demo_item_4', name: 'Egg Biryani', categoryId: 'cat_demo_biryani', qty: 1, price: 150, addon: '', note: '', prepTime: 12 }
      ],
      total: 150, status: 'completed', paymentStatus: 'paid', paymentMethod: 'card', minsAgo: 180
    })
  };

  const takeawayOrders = {
    demo_ord_d106: buildOrderRecord({
      id: 'demo_ord_d106', orderNo: '#D106', orderId: '#D106', billNo: 'DEMO-106', kotNo: 106,
      tableNo: 'Takeaway', tableId: 'Takeaway', orderType: 'takeaway',
      items: [
        { itemId: 'demo_item_9', name: 'Chicken Meals', categoryId: 'cat_demo_meals', qty: 1, price: 180, addon: '', note: 'Takeaway Parcel', prepTime: 15 }
      ],
      total: 180, status: 'pickedup', paymentStatus: 'paid', paymentMethod: 'upi', minsAgo: 150
    })
  };

  return {
    restaurant: {
      id: rd,
      slug: 'demo',
      customDomain: '',
      name: 'Shree Annapurna - Demo',
      city: 'Hyderabad',
      ownerName: 'Demo Manager',
      phone: '+91 98490 00001',
      email: 'demo@demo.com',
      plan: 'Demo',
      billingType: 'monthly',
      pricePerMonth: 0,
      startDate: today,
      expiryDate: 'never',
      status: 'active',
      isDemo: true,
      isActive: true,
      createdBy: 'system',
      logo: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=200&q=80',
      address: 'Road No. 12, Banjara Hills, Hyderabad • Interactive Sandbox',
      whatsapp: '919849000001',
      upiId: 'demo@okhdfcbank',
      gstin: '36DEMO0000A1Z5',
      fssai: '13624001000888',
      billFooterMessage: 'Thank you for dining at Shree Annapurna - Demo! Visit again.',
      billFormat: 'a4',
      billCounter: 108,
      currency: 'INR',
      isOpen: true,
      wifiPassword: 'Annapurna@Demo',
      themeColor: '#7C2D12',
      homepageTemplate: 'biryani_king',
      bannerImage: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1200&q=80',
      googleReviewUrl: 'https://g.page/r/shree-annapurna-demo/review',
      requireOtp: false,
      takeawayEnabled: true,
      packingCharge: 20,
      takeawayMinOrder: 100,
      reservationAdvance: 0,
      reservationSlots: ['12:30 PM', '01:30 PM', '07:00 PM', '08:00 PM', '09:00 PM'],
      blockedDates: [],
      demoLastResetAt: now
    },
    branches: {
      [br]: { id: br, restaurantId: rd, name: 'Demo Flagship Branch', address: 'Banjara Hills, Hyderabad', phone: '+91 98490 00001', isActive: true }
    },
    categories: {
      cat_demo_biryani: { id: 'cat_demo_biryani', restaurantId: rd, branchId: br, name: 'Biryani', order: 1, isActive: true, station: 'hot_kitchen' },
      cat_demo_starters: { id: 'cat_demo_starters', restaurantId: rd, branchId: br, name: 'Starters', order: 2, isActive: true, station: 'hot_kitchen' },
      cat_demo_meals: { id: 'cat_demo_meals', restaurantId: rd, branchId: br, name: 'Meals', order: 3, isActive: true, station: 'hot_kitchen' },
      cat_demo_tandoori: { id: 'cat_demo_tandoori', restaurantId: rd, branchId: br, name: 'Tandoori', order: 4, isActive: true, station: 'tandoor' },
      cat_demo_drinks: { id: 'cat_demo_drinks', restaurantId: rd, branchId: br, name: 'Drinks', order: 5, isActive: true, station: 'beverages' },
      cat_demo_desserts: { id: 'cat_demo_desserts', restaurantId: rd, branchId: br, name: 'Desserts', order: 6, isActive: true, station: 'beverages' }
    },
    menuItems,
    tables,
    orders,
    takeawayOrders,
    users: {
      demo_rest_manager: { uid: 'demo_rest_manager', role: 'manager', restaurantId: rd, branchId: '*', name: 'Demo Manager', email: 'demo@demo.com', passwordHash: '2e97c993d1fad09a4f6950050a829fefd42f967cd05b499a80162f6054a50cfd', phone: '9000000000', pin: '0000', isActive: true },
      demo_rest_kitchen: { uid: 'demo_rest_kitchen', role: 'kitchen', restaurantId: rd, branchId: br, name: 'Demo Kitchen Chef', email: 'kitchen@demo.com', phone: '9000000001', pin: '1111', isActive: true },
      demo_rest_counter: { uid: 'demo_rest_counter', role: 'counter', restaurantId: rd, branchId: br, name: 'Demo Counter Cashier', email: 'counter@demo.com', phone: '9000000002', pin: '2222', isActive: true },
      demo_rest_waiter: { uid: 'demo_rest_waiter', role: 'waiter', restaurantId: rd, branchId: br, name: 'Demo Waiter Captain', email: 'waiter@demo.com', phone: '9000000003', pin: '3333', isActive: true }
    },
    settings: {
      [`payments_${rd}`]: {
        restaurantId: rd, razorpayKeyId: '', razorpayKeySecret: '', upiId: 'demo@okhdfcbank',
        upiName: 'Shree Annapurna Demo', paymentMode: 'dynamic', showUPIQRonBill: true,
        merchantName: 'Shree Annapurna Demo', enableUPI: true, enableCard: true, enableCash: true, gstPercent: 5, testMode: true
      },
      [`hours_${rd}`]: {
        restaurantId: rd, openTime: '09:00', closeTime: '23:30', happyHoursEnabled: true, happyHours: '15:00-17:00', happyHourDiscountPct: 15
      },
      demo_meta: {
        lastResetAt: now,
        intervalMs: DEMO_AUTO_RESET_INTERVAL_MS
      }
    },
    coupons: {
      demo_cpn_welcome10: {
        id: 'demo_cpn_welcome10', restaurantId: rd, code: 'WELCOME10', title: '10% Off on Orders ₹200+',
        discountType: 'percentage', discountValue: 10, minOrderAmount: 200, maxDiscount: 100,
        validFrom: addDaysYYYYMMDD(today, -5), validTo: addDaysYYYYMMDD(today, 365),
        usageLimit: 500, usedCount: 1, perCustomerLimit: 5,
        applicableItems: 'all',
        isActive: true, blockedBySuperAdmin: false, createdBy: 'demo_manager', createdAt: now
      },
      demo_cpn_demo50: {
        id: 'demo_cpn_demo50', restaurantId: rd, code: 'DEMO50', title: 'Flat ₹50 Off on Orders ₹300+',
        discountType: 'flat', discountValue: 50, minOrderAmount: 300, maxDiscount: 50,
        validFrom: addDaysYYYYMMDD(today, -5), validTo: addDaysYYYYMMDD(today, 365),
        usageLimit: 500, usedCount: 1, perCustomerLimit: 5,
        applicableItems: 'all',
        isActive: true, blockedBySuperAdmin: false, createdBy: 'demo_manager', createdAt: now
      }
    }
  };
}

export const PLAN_FEATURE_OPTIONS = ['QR Ordering', 'KDS', 'Bills', 'Coupons', 'Posters', 'Custom Domain'];

export function buildDefaultPlans(now = Date.now()) {
  return {
    plan_trial: {
      id: 'plan_trial',
      planName: 'Trial',
      monthlyPrice: 0,
      yearlyPrice: 0,
      features: ['QR Ordering', 'KDS', 'Bills'],
      maxTables: 10,
      maxMenuItems: 30,
      maxStaff: 4,
      isActive: true,
      sortOrder: 1,
      createdAt: now
    },
    plan_basic: {
      id: 'plan_basic',
      planName: 'Basic',
      monthlyPrice: 899,
      yearlyPrice: 8999,
      features: ['QR Ordering', 'KDS', 'Bills', 'Coupons'],
      maxTables: 15,
      maxMenuItems: 100,
      maxStaff: 8,
      isActive: true,
      sortOrder: 2,
      createdAt: now + 1
    },
    plan_standard: {
      id: 'plan_standard',
      planName: 'Standard',
      monthlyPrice: 1499,
      yearlyPrice: 14999,
      features: ['QR Ordering', 'KDS', 'Bills', 'Coupons', 'Posters'],
      maxTables: 40,
      maxMenuItems: 300,
      maxStaff: 20,
      isActive: true,
      sortOrder: 3,
      createdAt: now + 2
    },
    plan_premium: {
      id: 'plan_premium',
      planName: 'Premium',
      monthlyPrice: 2499,
      yearlyPrice: 24999,
      features: ['QR Ordering', 'KDS', 'Bills', 'Coupons', 'Posters', 'Custom Domain'],
      maxTables: 200,
      maxMenuItems: 1000,
      maxStaff: 100,
      isActive: true,
      sortOrder: 4,
      createdAt: now + 3
    }
  };
}

// Multi-Tenant Default Seed Dataset (Live Tenants + Sandbox Demo Restaurant)
function buildDefaultSeedDataBase() {
  const r1 = 'rest_annapurna_hyd';
  const r2 = 'rest_dakshin_spice';
  const r3 = 'rest_royal_tandoor';
  const r4 = 'rest_modern_restaurant';
  const now = Date.now();
  const today = getTodayYYYYMMDD();
  const plus30 = addDaysYYYYMMDD(today, 30);
  const plus14 = addDaysYYYYMMDD(today, 14);
  const minus5 = addDaysYYYYMMDD(today, -5);
  const baseDomain = (typeof window !== 'undefined' && window.location?.origin?.startsWith('http'))
    ? window.location.origin
    : '';

  return {
    plans: buildDefaultPlans(now),
    restaurants: {
      [r1]: {
        id: r1,
        slug: 'annapurna',
        customDomain: '',
        name: 'Shree Annapurna - Hyderabad',
        city: 'Hyderabad',
        ownerName: 'Karthik Rao',
        phone: '+91 98490 12345',
        email: 'manager@annapurna.in',
        planId: 'plan_premium',
        plan: 'Premium',
        billingType: 'monthly',
        pricePerMonth: 2499,
        startDate: addDaysYYYYMMDD(today, -15),
        expiryDate: plus30,
        status: 'active',
        isActive: true,
        createdBy: 'super_admin',
        logo: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=200&q=80',
        address: 'Road No. 12, Banjara Hills, Hyderabad, Telangana 500034',
        whatsapp: '919849012345',
        upiId: 'annapurnahyd@okicici',
        gstin: '36AABCS1429B1ZS',
        fssai: '13624011000412',
        billFooterMessage: 'Thank you for dining with Shree Annapurna! Visit again.',
        billFormat: 'a4',
        billCounter: 1006,
        currency: 'INR',
        isOpen: true,
        wifiPassword: 'Annapurna@Guest2026',
        themeColor: '#0F3D2E',
        homepageTemplate: 'classic_list',
        bannerImage: '',
        googleReviewUrl: 'https://g.page/r/shree-annapurna-hyderabad/review',
        requireOtp: false,
        takeawayEnabled: true,
        packingCharge: 20,
        takeawayMinOrder: 150,
        reservationAdvance: 200,
        reservationSlots: ['12:30 PM', '01:30 PM', '07:00 PM', '08:00 PM', '09:00 PM'],
        blockedDates: []
      },
      [r2]: {
        id: r2,
        slug: 'dakshinspice',
        customDomain: '',
        name: 'Dakshin Spice Kitchen',
        city: 'Vijayawada',
        ownerName: 'Lakshmi Narayana',
        phone: '+91 98480 44556',
        email: 'dakshin@spice.in',
        planId: 'plan_trial',
        plan: 'Trial',
        billingType: 'monthly',
        pricePerMonth: 0,
        startDate: today,
        expiryDate: addDaysYYYYMMDD(today, 2),
        status: 'trial',
        isActive: true,
        createdBy: 'super_admin',
        logo: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=200&q=80',
        address: 'MG Road, Vijayawada, AP',
        whatsapp: '919848044556',
        upiId: 'dakshinspice@okaxis',
        gstin: '37AABCD9012K1Z2',
        fssai: '10124004000219',
        billFooterMessage: 'Thank you for visiting Dakshin Spice Kitchen!',
        billFormat: 'a4',
        billCounter: 1000,
        currency: 'INR',
        isOpen: true,
        wifiPassword: 'DakshinGuest',
        themeColor: '#0F3D2E',
        takeawayEnabled: true,
        packingCharge: 25,
        takeawayMinOrder: 120,
        reservationAdvance: 100,
        reservationSlots: ['01:00 PM', '07:30 PM', '08:30 PM'],
        blockedDates: []
      },
      [r3]: {
        id: r3,
        slug: 'royaltandoor',
        customDomain: '',
        name: 'Royal Tandoor Express',
        city: 'Hyderabad',
        ownerName: 'Harpreet Singh',
        phone: '+91 99123 77889',
        email: 'royal@tandoor.in',
        planId: 'plan_basic',
        plan: 'Basic',
        billingType: 'monthly',
        pricePerMonth: 899,
        startDate: addDaysYYYYMMDD(today, -35),
        expiryDate: minus5,
        status: 'expired',
        isActive: false,
        createdBy: 'super_admin',
        logo: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=200&q=80',
        address: 'Jubilee Hills Checkpost, Hyderabad',
        whatsapp: '919912377889',
        upiId: 'royaltandoor@okhdfc',
        gstin: '36AABCR5512M1Z9',
        fssai: '13624011000991',
        billFooterMessage: 'Thank you for ordering from Royal Tandoor Express!',
        billFormat: 'a4',
        billCounter: 1000,
        currency: 'INR',
        isOpen: true,
        themeColor: '#0F3D2E',
        takeawayEnabled: true,
        packingCharge: 20,
        takeawayMinOrder: 150,
        reservationAdvance: 200,
        reservationSlots: ['12:30 PM', '08:00 PM'],
        blockedDates: []
      },
      [r4]: {
        id: r4,
        slug: 'modern-restaurant',
        customDomain: '',
        name: 'Modern Restaurant',
        city: 'Hyderabad',
        ownerName: 'Vikram Aditya',
        phone: '+91 98490 22334',
        email: 'manager@modernrestaurant.in',
        planId: 'plan_standard',
        plan: 'Standard',
        billingType: 'monthly',
        pricePerMonth: 1499,
        startDate: addDaysYYYYMMDD(today, -10),
        expiryDate: plus30,
        status: 'active',
        isActive: true,
        createdBy: 'super_admin',
        logo: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=200&q=80',
        address: 'Hitech City Main Road, Madhapur, Hyderabad 500081',
        whatsapp: '919849022334',
        upiId: 'modernrest@okicici',
        gstin: '36AABCM7788K1Z5',
        fssai: '13624011000777',
        billFooterMessage: 'Thank you for dining at Modern Restaurant! Scan to rate us.',
        billFormat: 'a4',
        billCounter: 1001,
        currency: 'INR',
        isOpen: true,
        wifiPassword: 'ModernGuest@2026',
        themeColor: '#1D4ED8',
        homepageTemplate: 'cafe_grid',
        bannerImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
        googleReviewUrl: 'https://g.page/r/modern-restaurant-hyd/review',
        requireOtp: false,
        takeawayEnabled: true,
        packingCharge: 20,
        takeawayMinOrder: 150,
        reservationAdvance: 200,
        reservationSlots: ['12:30 PM', '01:30 PM', '07:30 PM', '08:30 PM'],
        blockedDates: []
      }
    },
    branches: {
      br_banjara: { id: 'br_banjara', restaurantId: r1, name: 'Banjara Hills', address: 'Road No. 12, Banjara Hills, Hyderabad', phone: '+91 98490 12345', isActive: true },
      br_jadcherla: { id: 'br_jadcherla', restaurantId: r1, name: 'Jadcherla', address: 'NH-44 Main Road, Jadcherla, Telangana', phone: '+91 98490 54321', isActive: true },
      br_madhapur: { id: 'br_madhapur', restaurantId: r1, name: 'Madhapur', address: 'Hi-Tech City Road, Madhapur, Hyderabad', phone: '+91 98490 67890', isActive: true },
      br_dakshin_main: { id: 'br_dakshin_main', restaurantId: r2, name: 'MG Road Main', address: 'MG Road, Vijayawada', phone: '+91 98480 44556', isActive: true },
      br_royal_main: { id: 'br_royal_main', restaurantId: r3, name: 'Jubilee Hills', address: 'Jubilee Hills Checkpost', phone: '+91 99123 77889', isActive: true },
      br_modern_main: { id: 'br_modern_main', restaurantId: r4, name: 'Hitech City Main', address: 'Hitech City Main Road, Hyderabad', phone: '+91 98490 22334', isActive: true }
    },
    categories: {
      cat_starters: { id: 'cat_starters', restaurantId: r1, branchId: 'br_banjara', name: 'Starters & Chaats', order: 1, isActive: true, station: 'hot_kitchen', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=75' },
      cat_tandoor: { id: 'cat_tandoor', restaurantId: r1, branchId: 'br_banjara', name: 'Tandoor Kebabs', order: 2, isActive: true, station: 'tandoor', image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=400&q=75' },
      cat_biryani: { id: 'cat_biryani', restaurantId: r1, branchId: 'br_banjara', name: 'Hyderabadi Biryanis & Mains', order: 3, isActive: true, station: 'hot_kitchen', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=75' },
      cat_breads: { id: 'cat_breads', restaurantId: r1, branchId: 'br_banjara', name: 'Indian Breads', order: 4, isActive: true, station: 'tandoor', image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=400&q=75' },
      cat_beverages: { id: 'cat_beverages', restaurantId: r1, branchId: 'br_banjara', name: 'Chai, Lassi & Desserts', order: 5, isActive: true, station: 'beverages', image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=400&q=75' },
      cat_jdc_mains: { id: 'cat_jdc_mains', restaurantId: r1, branchId: 'br_jadcherla', name: 'Jadcherla Highway Specials', order: 1, isActive: true, station: 'hot_kitchen', image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=400&q=75' },
      cat_jdc_tandoor: { id: 'cat_jdc_tandoor', restaurantId: r1, branchId: 'br_jadcherla', name: 'Tandoor & Breads', order: 2, isActive: true, station: 'tandoor', image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=400&q=75' },
      cat_mad_mains: { id: 'cat_mad_mains', restaurantId: r1, branchId: 'br_madhapur', name: 'Madhapur Express Bowls', order: 1, isActive: true, station: 'hot_kitchen', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=75' },
      cat_dakshin_tiffin: { id: 'cat_dakshin_tiffin', restaurantId: r2, branchId: 'br_dakshin_main', name: 'Dakshin Meals & Tiffins', order: 1, isActive: true, station: 'hot_kitchen', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=400&q=75' },
      cat_royal_kebabs: { id: 'cat_royal_kebabs', restaurantId: r3, branchId: 'br_royal_main', name: 'Royal Tandoor Platters', order: 1, isActive: true, station: 'tandoor', image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=400&q=75' },
      cat_mod_starters: { id: 'cat_mod_starters', restaurantId: r4, branchId: 'br_modern_main', name: 'Artisanal Starters', order: 1, isActive: true, station: 'hot_kitchen', image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=400&q=75' },
      cat_mod_mains: { id: 'cat_mod_mains', restaurantId: r4, branchId: 'br_modern_main', name: 'Signature Bowls & Curries', order: 2, isActive: true, station: 'hot_kitchen', image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=400&q=75' },
      cat_mod_drinks: { id: 'cat_mod_drinks', restaurantId: r4, branchId: 'br_modern_main', name: 'Craft Beverages & Desserts', order: 3, isActive: true, station: 'beverages', image: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=400&q=75' }
    },
    menuItems: {
      item_paneer_tikka: {
        id: 'item_paneer_tikka', restaurantId: r1, branchId: 'br_banjara', categoryId: 'cat_tandoor',
        name: 'Paneer Tikka', description: 'Char-grilled cottage cheese marinated in spiced hung curd, capsicum & onions.',
        price: 280, mrp: 320, happyHourPrice: 240,
        image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: true, isVegan: false, spiceLevel: 'Medium',
        tags: ['Bestseller', 'Tandoor'], addons: [{ name: 'Half (4 pcs)', price: -80 }, { name: 'Extra Mint Chutney', price: 20 }, { name: 'Extra Cheese Dip', price: 45 }],
        isAvailable: true, isTodaySpecial: true, prepTime: 15, orderCount: 142
      },
      item_chicken_65: {
        id: 'item_chicken_65', restaurantId: r1, branchId: 'br_banjara', categoryId: 'cat_starters',
        name: 'Chicken 65', description: 'Crispy Hyderabad-style spicy fried chicken tossed with curry leaves & green chillies.',
        price: 320, mrp: 360, happyHourPrice: 280,
        image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80',
        isVeg: false, isJain: false, isVegan: false, spiceLevel: 'Spicy',
        tags: ['Popular', 'Chef Special'], addons: [{ name: 'Boneless Upgrade', price: 40 }, { name: 'Extra Cashews', price: 35 }],
        isAvailable: true, isTodaySpecial: true, prepTime: 14, orderCount: 198
      },
      item_veg_biryani: {
        id: 'item_veg_biryani', restaurantId: r1, branchId: 'br_banjara', categoryId: 'cat_biryani',
        name: 'Veg Dum Biryani', description: 'Fragrant saffron basmati rice slow-cooked with seasonal vegetables, mirchi ka salan & raita.',
        price: 220, mrp: 250, happyHourPrice: 195,
        image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: false, isVegan: true, spiceLevel: 'Medium',
        tags: ['Popular', 'Dum Cooked'], addons: [{ name: 'Single Serve', price: -50 }, { name: 'Extra Mirchi Salan', price: 30 }, { name: 'Extra Paneer Cubes', price: 60 }],
        isAvailable: true, isTodaySpecial: true, prepTime: 18, orderCount: 165
      },
      item_hyd_chicken_biryani: {
        id: 'item_hyd_chicken_biryani', restaurantId: r1, branchId: 'br_banjara', categoryId: 'cat_biryani',
        name: 'Hyderabadi Chicken Dum Biryani', description: 'Authentic Nizam-style kacchi dum biryani layered with caramelized onions, mint & tender chicken.',
        price: 340, mrp: 380, happyHourPrice: 300,
        image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80',
        isVeg: false, isJain: false, isVegan: false, spiceLevel: 'Spicy',
        tags: ['Signature', 'Bestseller'], addons: [{ name: 'Double Masala', price: 30 }, { name: 'Extra Boiled Egg', price: 25 }, { name: 'Family Pack Upgrade', price: 280 }],
        isAvailable: true, isTodaySpecial: true, prepTime: 20, orderCount: 254
      },
      item_butter_naan: {
        id: 'item_butter_naan', restaurantId: r1, branchId: 'br_banjara', categoryId: 'cat_breads',
        name: 'Butter Naan', description: 'Soft leavened clay-oven flatbread brushed generously with melted Amul butter.',
        price: 60, mrp: 70, happyHourPrice: 50,
        image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: true, isVegan: false, spiceLevel: 'Mild',
        tags: ['Tandoor Fresh'], addons: [{ name: 'Garlic & Coriander', price: 20 }, { name: 'Stuffed Cheese', price: 45 }],
        isAvailable: true, isTodaySpecial: false, prepTime: 8, orderCount: 310
      },
      item_masala_chai: {
        id: 'item_masala_chai', restaurantId: r1, branchId: 'br_banjara', categoryId: 'cat_beverages',
        name: 'Irani Masala Chai', description: 'Slow-brewed Assam tea infused with crushed cardamom, ginger, cinnamon & creamy milk.',
        price: 40, mrp: 50, happyHourPrice: 30,
        image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: true, isVegan: false, spiceLevel: 'Mild',
        tags: ['Hyderabadi Classic'], addons: [{ name: 'Osmania Biscuits (2 pcs)', price: 25 }, { name: 'Extra Ginger', price: 0 }],
        isAvailable: true, isTodaySpecial: false, prepTime: 5, orderCount: 275
      },
      item_dal_tadka: {
        id: 'item_dal_tadka', restaurantId: r1, branchId: 'br_banjara', categoryId: 'cat_biryani',
        name: 'Yellow Dal Tadka', description: 'Creamy toor & moong lentils tempered with desi ghee, cumin, garlic & whole red chillies.',
        price: 190, mrp: 220, happyHourPrice: 170,
        image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: true, isVegan: true, spiceLevel: 'Mild',
        tags: ['Comfort Food', 'Jain Option'], addons: [{ name: 'Jain (No Onion/Garlic)', price: 0 }, { name: 'Extra Desi Ghee', price: 30 }],
        isAvailable: true, isTodaySpecial: false, prepTime: 12, orderCount: 118
      },
      item_gobi_manchurian: {
        id: 'item_gobi_manchurian', restaurantId: r1, branchId: 'br_banjara', categoryId: 'cat_starters',
        name: 'Crispy Gobi Manchurian', description: 'Golden cauliflower florets tossed in tangy Indo-Chinese garlic soy glaze.',
        price: 210, mrp: 240, happyHourPrice: 185,
        image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: false, isVegan: true, spiceLevel: 'Medium',
        tags: ['Vegan', 'Crispy'], addons: [{ name: 'Gravy Style', price: 20 }, { name: 'Extra Spring Onion', price: 0 }],
        isAvailable: true, isTodaySpecial: false, prepTime: 12, orderCount: 94
      },
      item_mango_lassi: {
        id: 'item_mango_lassi', restaurantId: r1, branchId: 'br_banjara', categoryId: 'cat_beverages',
        name: 'Banganapalli Mango Lassi', description: 'Thick churned sweet curd blended with fresh Telangana mango pulp & saffron strands.',
        price: 110, mrp: 130, happyHourPrice: 90,
        image: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: true, isVegan: false, spiceLevel: 'Mild',
        tags: ['Refreshing'], addons: [{ name: 'Dry Fruit Topping', price: 35 }],
        isAvailable: true, isTodaySpecial: true, prepTime: 5, orderCount: 130
      },
      item_gulab_jamun: {
        id: 'item_gulab_jamun', restaurantId: r1, branchId: 'br_banjara', categoryId: 'cat_beverages',
        name: 'Warm Gulab Jamun (2 pcs)', description: 'Melt-in-mouth khoya dumplings soaked in rose-cardamom sugar syrup.',
        price: 90, mrp: 110, happyHourPrice: 75,
        image: 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: true, isVegan: false, spiceLevel: 'Mild',
        tags: ['Dessert'], addons: [{ name: 'With Vanilla Ice Cream', price: 50 }],
        isAvailable: true, isTodaySpecial: false, prepTime: 5, orderCount: 152
      },
      item_jdc_mutton_biryani: {
        id: 'item_jdc_mutton_biryani', restaurantId: r1, branchId: 'br_jadcherla', categoryId: 'cat_jdc_mains',
        name: 'Jadcherla Special Mutton Biryani', description: 'Slow-cooked Telangana spice mutton biryani served with mirchi salan & raita.',
        price: 380, mrp: 420, happyHourPrice: 340,
        image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80',
        isVeg: false, isJain: false, isVegan: false, spiceLevel: 'Spicy',
        tags: ['Jadcherla Special'], addons: [{ name: 'Extra Mutton Piece', price: 90 }],
        isAvailable: true, isTodaySpecial: true, prepTime: 20, orderCount: 88
      },
      item_jdc_paneer: {
        id: 'item_jdc_paneer', restaurantId: r1, branchId: 'br_jadcherla', categoryId: 'cat_jdc_tandoor',
        name: 'Paneer Tikka (Jadcherla)', description: 'Smoky tandoor cottage cheese cubes with mint chutney.',
        price: 260, mrp: 300, happyHourPrice: 230,
        image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: true, isVegan: false, spiceLevel: 'Medium',
        tags: ['Veg', 'Tandoor'], addons: [{ name: 'Extra Butter Naan', price: 55 }],
        isAvailable: true, isTodaySpecial: true, prepTime: 15, orderCount: 64
      },
      item_mad_bowl: {
        id: 'item_mad_bowl', restaurantId: r1, branchId: 'br_madhapur', categoryId: 'cat_mad_mains',
        name: 'Corporate Biryani Combo Bowl', description: 'Quick single-serve Hyderabadi biryani with raita & gulab jamun.',
        price: 249, mrp: 290, happyHourPrice: 210,
        image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: false, isVegan: false, spiceLevel: 'Medium',
        tags: ['Express Lunch'], addons: [{ name: 'Masala Chai', price: 30 }],
        isAvailable: true, isTodaySpecial: true, prepTime: 10, orderCount: 112
      },
      item_dakshin_thali: {
        id: 'item_dakshin_thali', restaurantId: r2, branchId: 'br_dakshin_main', categoryId: 'cat_dakshin_tiffin',
        name: 'Andhra Banana Leaf Meals', description: 'Traditional unlimited Andhra meal with pappu, sambar, avakai & ghee.',
        price: 240, mrp: 280, happyHourPrice: 210,
        image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: false, isVegan: false, spiceLevel: 'Spicy',
        tags: ['Signature'], addons: [{ name: 'Extra Ghee', price: 25 }],
        isAvailable: true, isTodaySpecial: true, prepTime: 12, orderCount: 75
      },
      item_royal_kebab: {
        id: 'item_royal_kebab', restaurantId: r3, branchId: 'br_royal_main', categoryId: 'cat_royal_kebabs',
        name: 'Royal Tandoori Platter', description: 'Assorted paneer, mushroom & chicken kebabs straight from charcoal tandoor.',
        price: 499, mrp: 560, happyHourPrice: 449,
        image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
        isVeg: false, isJain: false, isVegan: false, spiceLevel: 'Medium',
        tags: ['Platter'], addons: [],
        isAvailable: true, isTodaySpecial: true, prepTime: 18, orderCount: 40
      },
      item_mod_paneer: {
        id: 'item_mod_paneer', restaurantId: r4, branchId: 'br_modern_main', categoryId: 'cat_mod_starters',
        name: 'Smoked Paneer Skewers', description: 'Modern fusion herb-marinated cottage cheese grilled with bell peppers.',
        price: 295, mrp: 330, happyHourPrice: 250,
        image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: true, isVegan: false, spiceLevel: 'Medium',
        tags: ['Bestseller'], addons: [{ name: 'Truffle Mayo Dip', price: 45 }],
        isAvailable: true, isTodaySpecial: true, prepTime: 14, orderCount: 84
      },
      item_mod_chicken65: {
        id: 'item_mod_chicken65', restaurantId: r4, branchId: 'br_modern_main', categoryId: 'cat_mod_starters',
        name: 'Modern Crispy Chicken Bites', description: 'Boneless spiced chicken bites tossed in curry leaf glaze.',
        price: 330, mrp: 370, happyHourPrice: 290,
        image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80',
        isVeg: false, isJain: false, isVegan: false, spiceLevel: 'Spicy',
        tags: ['Chef Special'], addons: [{ name: 'Extra Spice', price: 0 }],
        isAvailable: true, isTodaySpecial: true, prepTime: 15, orderCount: 92
      },
      item_mod_biryani: {
        id: 'item_mod_biryani', restaurantId: r4, branchId: 'br_modern_main', categoryId: 'cat_mod_mains',
        name: 'Signature Hyderabadi Dum Bowl', description: 'Slow-cooked saffron basmati rice bowl served with salan & cooling raita.',
        price: 345, mrp: 390, happyHourPrice: 300,
        image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80',
        isVeg: false, isJain: false, isVegan: false, spiceLevel: 'Medium',
        tags: ['Popular'], addons: [{ name: 'Double Masala', price: 30 }],
        isAvailable: true, isTodaySpecial: true, prepTime: 18, orderCount: 120
      },
      item_mod_butter_paneer: {
        id: 'item_mod_butter_paneer', restaurantId: r4, branchId: 'br_modern_main', categoryId: 'cat_mod_mains',
        name: 'Paneer Makhani & Garlic Naan', description: 'Velvety tomato-cashew gravy paired with 2 freshly baked garlic butter naans.',
        price: 310, mrp: 350, happyHourPrice: 270,
        image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: true, isVegan: false, spiceLevel: 'Mild',
        tags: ['Combo'], addons: [{ name: 'Extra Naan', price: 50 }],
        isAvailable: true, isTodaySpecial: false, prepTime: 15, orderCount: 76
      },
      item_mod_lassi: {
        id: 'item_mod_lassi', restaurantId: r4, branchId: 'br_modern_main', categoryId: 'cat_mod_drinks',
        name: 'Saffron Mango Smoothie', description: 'Chilled Alphonso mango & yogurt smoothie topped with pistachios.',
        price: 135, mrp: 160, happyHourPrice: 110,
        image: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: true, isVegan: false, spiceLevel: 'Mild',
        tags: ['Refreshing'], addons: [],
        isAvailable: true, isTodaySpecial: false, prepTime: 5, orderCount: 65
      }
    },
    tables: {
      T1: { id: 'T1', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T1', capacity: 2, status: 'free', currentOrderId: '', qrCodeUrl: `/r/annapurna?table=T1&branch=br_banjara` },
      T2: { id: 'T2', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T2', capacity: 4, status: 'occupied', currentOrderId: 'ord_demo_101', qrCodeUrl: `/r/annapurna?table=T2&branch=br_banjara` },
      T3: { id: 'T3', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T3', capacity: 4, status: 'preparing', currentOrderId: 'ord_demo_102', qrCodeUrl: `/r/annapurna?table=T3&branch=br_banjara` },
      T4: { id: 'T4', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T4', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `/r/annapurna?table=T4&branch=br_banjara` },
      T5: { id: 'T5', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T5', capacity: 6, status: 'free', currentOrderId: '', qrCodeUrl: `/r/annapurna?table=T5&branch=br_banjara` },
      T6: { id: 'T6', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T6', capacity: 6, status: 'free', currentOrderId: '', qrCodeUrl: `/r/annapurna?table=T6&branch=br_banjara` },
      T7: { id: 'T7', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T7', capacity: 2, status: 'free', currentOrderId: '', qrCodeUrl: `/r/annapurna?table=T7&branch=br_banjara` },
      T8: { id: 'T8', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T8', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `/r/annapurna?table=T8&branch=br_banjara` },
      T9: { id: 'T9', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T9', capacity: 8, status: 'free', currentOrderId: '', qrCodeUrl: `/r/annapurna?table=T9&branch=br_banjara` },
      T10: { id: 'T10', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T10', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `/r/annapurna?table=T10&branch=br_banjara` },
      J_T1: { id: 'J_T1', restaurantId: r1, branchId: 'br_jadcherla', tableNo: 'T1', capacity: 4, status: 'occupied', currentOrderId: 'ord_jdc_101', qrCodeUrl: `/r/annapurna?table=T1&branch=br_jadcherla` },
      J_T2: { id: 'J_T2', restaurantId: r1, branchId: 'br_jadcherla', tableNo: 'T2', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `/r/annapurna?table=T2&branch=br_jadcherla` },
      J_T3: { id: 'J_T3', restaurantId: r1, branchId: 'br_jadcherla', tableNo: 'T3', capacity: 6, status: 'free', currentOrderId: '', qrCodeUrl: `/r/annapurna?table=T3&branch=br_jadcherla` },
      J_T4: { id: 'J_T4', restaurantId: r1, branchId: 'br_jadcherla', tableNo: 'T4', capacity: 6, status: 'free', currentOrderId: '', qrCodeUrl: `/r/annapurna?table=T4&branch=br_jadcherla` },
      M_T1: { id: 'M_T1', restaurantId: r1, branchId: 'br_madhapur', tableNo: 'T1', capacity: 2, status: 'free', currentOrderId: '', qrCodeUrl: `/r/annapurna?table=T1&branch=br_madhapur` },
      M_T2: { id: 'M_T2', restaurantId: r1, branchId: 'br_madhapur', tableNo: 'T2', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `/r/annapurna?table=T2&branch=br_madhapur` },
      D_T1: { id: 'D_T1', restaurantId: r2, branchId: 'br_dakshin_main', tableNo: 'T1', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `/r/dakshinspice?table=T1&branch=br_dakshin_main` },
      D_T2: { id: 'D_T2', restaurantId: r2, branchId: 'br_dakshin_main', tableNo: 'T2', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `/r/dakshinspice?table=T2&branch=br_dakshin_main` },
      R_T1: { id: 'R_T1', restaurantId: r3, branchId: 'br_royal_main', tableNo: 'T1', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `/r/royaltandoor?table=T1&branch=br_royal_main` },
      MOD_T1: { id: 'MOD_T1', restaurantId: r4, branchId: 'br_modern_main', tableNo: 'T1', capacity: 2, status: 'free', currentOrderId: '', qrCodeUrl: `${baseDomain}/r/modern-restaurant?table=T1` },
      MOD_T2: { id: 'MOD_T2', restaurantId: r4, branchId: 'br_modern_main', tableNo: 'T2', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `${baseDomain}/r/modern-restaurant?table=T2` },
      MOD_T3: { id: 'MOD_T3', restaurantId: r4, branchId: 'br_modern_main', tableNo: 'T3', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `${baseDomain}/r/modern-restaurant?table=T3` },
      MOD_T4: { id: 'MOD_T4', restaurantId: r4, branchId: 'br_modern_main', tableNo: 'T4', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `${baseDomain}/r/modern-restaurant?table=T4` },
      MOD_T5: { id: 'MOD_T5', restaurantId: r4, branchId: 'br_modern_main', tableNo: 'T5', capacity: 6, status: 'free', currentOrderId: '', qrCodeUrl: `${baseDomain}/r/modern-restaurant?table=T5` }
    },
    orders: {
      ord_demo_101: {
        id: 'ord_demo_101', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T2', tableId: 'T2', kotNo: 101, billNo: 'INV-1001',
        items: [
          { itemId: 'item_paneer_tikka', name: 'Paneer Tikka', qty: 1, price: 280, addon: 'Extra Mint Chutney (+₹20)', note: 'Medium spice', categoryId: 'cat_tandoor' },
          { itemId: 'item_butter_naan', name: 'Butter Naan', qty: 3, price: 60, addon: '', note: '', categoryId: 'cat_breads' }
        ],
        subtotal: 480, gstAmount: 24, discount: 0, packingCharge: 0, total: 504,
        status: 'received', orderType: 'dine_in', paymentMethod: 'upi', paymentStatus: 'payment_pending',
        customerName: 'Rohan Sharma', customerPhone: '9876543210', createdAt: now - 4 * 60 * 1000
      },
      ord_demo_102: {
        id: 'ord_demo_102', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T3', tableId: 'T3', kotNo: 102, billNo: 'INV-1002',
        items: [
          { itemId: 'item_hyd_chicken_biryani', name: 'Hyderabadi Chicken Dum Biryani', qty: 2, price: 340, addon: '', note: 'Extra raita please', categoryId: 'cat_biryani' },
          { itemId: 'item_masala_chai', name: 'Irani Masala Chai', qty: 2, price: 40, addon: '', note: 'Less sugar', categoryId: 'cat_beverages' }
        ],
        subtotal: 760, gstAmount: 38, discount: 0, packingCharge: 0, total: 798,
        status: 'preparing', orderType: 'dine_in', paymentMethod: 'cash', paymentStatus: 'unpaid',
        customerName: 'Priya Reddy', customerPhone: '9123456780', createdAt: now - 12 * 60 * 1000
      },
      ord_jdc_101: {
        id: 'ord_jdc_101', restaurantId: r1, branchId: 'br_jadcherla', tableNo: 'T1', tableId: 'J_T1', kotNo: 301, billNo: 'INV-1003',
        items: [
          { itemId: 'item_jdc_mutton_biryani', name: 'Jadcherla Special Mutton Biryani', qty: 2, price: 380, addon: '', note: 'Spicy highway style', categoryId: 'cat_jdc_mains' }
        ],
        subtotal: 760, gstAmount: 38, discount: 0, packingCharge: 0, total: 798,
        status: 'received', orderType: 'dine_in', paymentMethod: 'upi', paymentStatus: 'unpaid',
        customerName: 'Srinivas Goud', customerPhone: '9848011223', createdAt: now - 3 * 60 * 1000
      },
      ord_demo_103: {
        id: 'ord_demo_103', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T6', tableId: 'T6', kotNo: 103, billNo: 'INV-1004',
        items: [
          { itemId: 'item_veg_biryani', name: 'Veg Dum Biryani', qty: 1, price: 220, addon: '', note: '', categoryId: 'cat_biryani' },
          { itemId: 'item_hyd_chicken_biryani', name: 'Hyderabadi Chicken Dum Biryani', qty: 1, price: 340, addon: '', note: '', categoryId: 'cat_biryani' }
        ],
        subtotal: 560, discount: 112, couponId: 'cpn_anna_biryani20', couponCode: 'BIRYANI20', couponTitle: '20% Off Hyderabadi Biryanis',
        couponDiscount: 112, happyHourDiscount: 0, gstAmount: 22, packingCharge: 0, total: 470,
        status: 'paid', orderType: 'dine_in', paymentMethod: 'upi', paymentStatus: 'paid',
        customerName: 'Kiranmai Devi', customerPhone: '9849112233', createdAt: now - 45 * 60 * 1000
      }
    },
    takeawayOrders: {
      tk_demo_201: {
        id: 'tk_demo_201', orderId: 'TK-201', restaurantId: r1, branchId: 'br_banjara', kotNo: 201, billNo: 'INV-1005',
        customerName: 'Ananya Verma', phone: '9988776655',
        items: [
          { itemId: 'item_veg_biryani', name: 'Veg Dum Biryani', qty: 2, price: 220, addon: '', note: 'Pack raita separately', categoryId: 'cat_biryani' }
        ],
        pickupTime: 'asap', pickupDateTime: '',
        subtotal: 440, gstAmount: 22, packingCharge: 20, total: 482,
        status: 'preparing', orderType: 'takeaway', paymentMethod: 'upi', paymentStatus: 'paid', createdAt: now - 7 * 60 * 1000
      },
      tk_jdc_202: {
        id: 'tk_jdc_202', orderId: 'TK-202', restaurantId: r1, branchId: 'br_jadcherla', kotNo: 202, billNo: 'INV-1006',
        customerName: 'Mahesh Babu', phone: '9000112233',
        items: [
          { itemId: 'item_jdc_paneer', name: 'Paneer Tikka (Jadcherla)', qty: 1, price: 260, addon: '', note: '', categoryId: 'cat_jdc_tandoor' }
        ],
        pickupTime: 'asap', pickupDateTime: '',
        subtotal: 260, gstAmount: 13, packingCharge: 20, total: 293,
        status: 'received', orderType: 'takeaway', paymentMethod: 'cash', paymentStatus: 'unpaid', createdAt: now - 2 * 60 * 1000
      }
    },
    reservations: {
      bk_demo_501: {
        id: 'bk_demo_501', bookingId: 'BK-501', restaurantId: r1, branchId: 'br_banjara',
        name: 'Vikram Deshmukh', phone: '9848098480',
        date: today,
        timeSlot: '08:00 PM', partySize: 4, occasion: 'Family Dinner',
        tableId: 'T5', tableNo: 'T5', status: 'confirmed',
        advancePaid: true, advanceAmount: 200, createdAt: now - 2 * 3600 * 1000
      }
    },
    settings: {
      payments: {
        razorpayKeyId: '',
        razorpayKeySecret: '',
        upiId: 'annapurnahyd@okicici',
        merchantName: 'Shree Annapurna Hyderabad',
        enableUPI: true,
        enableCard: true,
        enableCash: true,
        gstPercent: 5,
        testMode: true
      },
      hours: {
        openTime: '11:00',
        closeTime: '23:00',
        happyHoursEnabled: true,
        happyHours: '15:00-17:00',
        happyHourDiscountPct: 15
      },
      [`payments_${r1}`]: {
        restaurantId: r1, razorpayKeyId: '', razorpayKeySecret: '', upiId: 'annapurnahyd@okicici',
        upiName: 'Shree Annapurna Hyderabad', paymentMode: 'dynamic', showUPIQRonBill: true,
        merchantName: 'Shree Annapurna Hyderabad', enableUPI: true, enableCard: true, enableCash: true, gstPercent: 5, testMode: true
      },
      [`hours_${r1}`]: { restaurantId: r1, openTime: '11:00', closeTime: '23:00', happyHoursEnabled: true, happyHours: '15:00-17:00', happyHourDiscountPct: 15 },
      [`payments_${r2}`]: {
        restaurantId: r2, razorpayKeyId: '', razorpayKeySecret: '', upiId: 'dakshinspice@okaxis',
        upiName: 'Dakshin Spice Kitchen', paymentMode: 'dynamic', showUPIQRonBill: true,
        merchantName: 'Dakshin Spice Kitchen', enableUPI: true, enableCard: true, enableCash: true, gstPercent: 5, testMode: true
      },
      [`hours_${r2}`]: { restaurantId: r2, openTime: '07:30', closeTime: '22:30', happyHoursEnabled: true, happyHours: '15:00-17:00', happyHourDiscountPct: 15 },
      [`payments_${r4}`]: {
        restaurantId: r4, razorpayKeyId: '', razorpayKeySecret: '', upiId: 'modernrest@okicici',
        upiName: 'Modern Restaurant', paymentMode: 'dynamic', showUPIQRonBill: true,
        merchantName: 'Modern Restaurant', enableUPI: true, enableCard: true, enableCash: true, gstPercent: 5, testMode: true
      },
      [`hours_${r4}`]: { restaurantId: r4, openTime: '11:00', closeTime: '23:30', happyHoursEnabled: true, happyHours: '15:00-17:00', happyHourDiscountPct: 15 },
      saasPayments: {
        razorpayKeyId: '',
        razorpayKeySecret: '',
        upiId: 'superadmin.annapurna@okicici',
        merchantName: 'Annapurna SaaS Billing',
        whatsapp: '919849000001'
      },
      global: {
        defaultCurrency: 'INR',
        defaultGst: 5,
        defaultThemeColor: '#0F3D2E'
      },
      companyDetails: { ...DEFAULT_COMPANY_DETAILS },
      appSettings: { ...DEFAULT_APP_SETTINGS }
    },
    activityLogs: {},
    subscriptionPayments: {
      sp_1: {
        id: 'sp_1',
        restaurantId: r1,
        restaurantName: 'Shree Annapurna - Hyderabad',
        planName: 'Premium',
        billingType: 'monthly',
        date: addDaysYYYYMMDD(today, -15),
        amount: 2499,
        method: 'UPI',
        status: 'paid',
        extendDays: 30,
        note: 'Premium Monthly Renewal',
        createdAt: now - 15 * 86400 * 1000
      },
      sp_2: {
        id: 'sp_2',
        restaurantId: r3,
        restaurantName: 'Royal Tandoor Express',
        planName: 'Basic',
        billingType: 'monthly',
        date: addDaysYYYYMMDD(today, -35),
        amount: 899,
        method: 'Cash',
        status: 'paid',
        extendDays: 30,
        note: 'Basic Monthly Plan',
        createdAt: now - 35 * 86400 * 1000
      }
    },
    users: {
      demo_super_admin: { uid: 'demo_super_admin', role: 'superAdmin', restaurantId: '*', branchId: '*', name: 'SaaS Super Admin', email: 'superadmin@annapurna.in', phone: '9849000001', pin: '9999', isActive: true },
      demo_manager: { uid: 'demo_manager', role: 'manager', restaurantId: r1, branchId: '*', name: 'Karthik Rao (Manager)', email: 'manager@annapurna.in', phone: '9849012346', pin: '1111', isActive: true },
      demo_kitchen: { uid: 'demo_kitchen', role: 'kitchen', restaurantId: r1, branchId: 'br_banjara', name: 'Chef Ramesh', email: 'kitchen@annapurna.in', phone: '9849012347', pin: '1234', isActive: true },
      demo_counter: { uid: 'demo_counter', role: 'counter', restaurantId: r1, branchId: 'br_banjara', name: 'Captain Suresh', email: 'counter@annapurna.in', phone: '9849012348', pin: '5678', isActive: true },
      demo_waiter: { uid: 'demo_waiter', role: 'waiter', restaurantId: r1, branchId: 'br_banjara', name: 'Waiter Raju', email: 'waiter@annapurna.in', phone: '9849012349', pin: '2222', isActive: true },
      demo_jdc_kitchen: { uid: 'demo_jdc_kitchen', role: 'kitchen', restaurantId: r1, branchId: 'br_jadcherla', name: 'Chef Srinu (Jadcherla)', email: 'jdc.kitchen@annapurna.in', phone: '9849054322', pin: '4321', isActive: true },
      demo_dakshin_mgr: { uid: 'demo_dakshin_mgr', role: 'manager', restaurantId: r2, branchId: '*', name: 'Lakshmi Narayana', email: 'dakshin@spice.in', phone: '9848044556', pin: '3333', isActive: true }
    },
    reviews: {
      rev_1: { id: 'rev_1', restaurantId: r1, branchId: 'br_banjara', orderId: 'ord_prev_99', tableNo: 'T5', rating: 5, comment: 'Authentic Hyderabadi Dum Biryani and super fast QR ordering!', createdAt: now - 3600 * 1000 }
    },
    handbook: {
      main: buildDefaultHandbookDoc(today)
    },
    coupons: {
      cpn_global_welcome: {
        id: 'cpn_global_welcome', restaurantId: null, code: 'MYQR50', title: 'Flat ₹50 Off Across All Restaurants',
        discountType: 'flat', discountValue: 50, minOrderAmount: 299, maxDiscount: 50,
        validFrom: addDaysYYYYMMDD(today, -5), validTo: addDaysYYYYMMDD(today, 90),
        usageLimit: 500, usedCount: 2, perCustomerLimit: 2,
        applicableItems: { scope: 'all', categoryIds: [], itemIds: [] },
        isActive: true, blockedBySuperAdmin: false, createdBy: 'super_admin', createdAt: now
      },
      cpn_anna_biryani20: {
        id: 'cpn_anna_biryani20', restaurantId: r1, code: 'BIRYANI20', title: '20% Off Hyderabadi Biryanis',
        discountType: 'percentage', discountValue: 20, minOrderAmount: 250, maxDiscount: 150,
        validFrom: addDaysYYYYMMDD(today, -5), validTo: addDaysYYYYMMDD(today, 60),
        usageLimit: 250, usedCount: 1, perCustomerLimit: 3,
        applicableItems: { scope: 'category', categoryIds: ['cat_biryani'], itemIds: [] },
        isActive: true, blockedBySuperAdmin: false, createdBy: 'demo_manager', createdAt: now
      },
      cpn_anna_chai: {
        id: 'cpn_anna_chai', restaurantId: r1, code: 'FREECHAI', title: 'Free Irani Masala Chai on ₹200+',
        discountType: 'freeItem', discountValue: 40, freeItemId: 'item_masala_chai', freeItemName: 'Irani Masala Chai',
        minOrderAmount: 200, maxDiscount: 40,
        validFrom: addDaysYYYYMMDD(today, -5), validTo: addDaysYYYYMMDD(today, 60),
        usageLimit: 150, usedCount: 0, perCustomerLimit: 1,
        applicableItems: { scope: 'all', categoryIds: [], itemIds: [] },
        isActive: true, blockedBySuperAdmin: false, createdBy: 'demo_manager', createdAt: now
      },
      cpn_anna_bogo: {
        id: 'cpn_anna_bogo', restaurantId: r1, code: 'CHEFBOGO', title: 'Buy 1 Get 1 on Starters & Chaats',
        discountType: 'bogo', discountValue: 100, minOrderAmount: 200, maxDiscount: 320,
        validFrom: addDaysYYYYMMDD(today, -5), validTo: addDaysYYYYMMDD(today, 45),
        usageLimit: 100, usedCount: 0, perCustomerLimit: 2,
        applicableItems: { scope: 'category', categoryIds: ['cat_starters'], itemIds: [] },
        isActive: true, blockedBySuperAdmin: false, createdBy: 'demo_manager', createdAt: now
      }
    },
    tableCarts: {}
  };
}

export function buildDefaultHandbookDoc(today = getTodayYYYYMMDD()) {
  return {
    id: 'main',
    version: 'v2.0',
    lastUpdated: today,
    deploymentGuide: [
      '1. Single Firebase Project Setup: Create ONE Firebase project for QR Order SaaS. Enable Firestore Database, Authentication (Email/Password + Google), and Firebase Hosting.',
      '2. Deploy Security Rules & Hosting: Run `firebase deploy --only firestore:rules,hosting` from the project root.',
      '3. Custom Domain & Routing: Add your platform domain in Super Admin > Settings > Company Details once purchased. For Pro restaurant custom domains, add the domain under Firebase Console > Hosting > Add custom domain (Auto SSL via Let\'s Encrypt).',
      '4. First-Time Data Seed: Open `/super-admin`, connect Firebase Config under Firebase, Users & Backup, and click Seed Multi-Tenant Sample Data.'
    ].join('\n\n'),
    superAdminGuide: [
      '1. Dashboard KPIs: Monitor Total Restaurants, Active, Trial, Expired/Paused counts, and Monthly Revenue (MRR excluding Demo Bistro).',
      '2. Onboarding Tenants: Click + Create Restaurant to auto-provision a default branch, tables T1–T10, starter category, payment/hours settings, and manager account.',
      '3. Impersonation: Click Manage on any restaurant row to open its Manager panel without needing its password, then click Back to Super Admin when finished.',
      '4. Billing & Renewals: Use Renew (+30/+90/+365 days), Payments -> Mark as Paid (UPI/Cash/Card/Online), or Send WhatsApp Reminder. Configure Direct UPI & Payment Gateways under Settings > Payment Collection.',
      '5. Demo Sandbox Control: Click Reset Demo Restaurant anytime to wipe sandbox orders and restore the 20 dishes, T1–T10, 4 demo staff logins, and report orders.'
    ].join('\n\n'),
    managerGuide: [
      '1. Branch Switcher: Use the top Branch Selector dropdown on Manager, KDS, and Counter screens to switch outlets cleanly.',
      '2. Menu & Specials: Manage categories, Veg/Jain/Vegan tags, Happy Hour pricing, and dish availability.',
      '3. QR Studio & Homepage Theme: Pick from 12 printable A5 QR Card templates under Tables & QRs, and customize your Customer Menu look across 10 Homepage Templates + 6 Color Themes + Banner Photo under Settings.',
      '4. Takeaway & Reservations: Toggle Takeaway, set packing charge/minimum order, manage Day/Week table bookings, and block holiday dates.'
    ].join('\n\n'),
    marketingGuide: [
      '1. Promote My Restaurant: Open Manager > Promote My Restaurant to generate 1080x1920 Launch Stories, 1080x1080 Menu & Review Posters, and editable Offer Posters with Telugu + English copy.',
      '2. Table Tent Rollout: Print A5 QR Cards on 300gsm matte card stock with acrylic table stands; place Takeaway & Counter Payment QRs near billing.',
      '3. WhatsApp Growth Loop: Encourage repeat visits by using Track on WhatsApp links and Google Review links on post-payment receipts.'
    ].join('\n\n'),
    projectDecisions: [
      '1. Single Firebase Project Multi-Tenancy: All tenants share one Firestore DB, one Auth pool, and one Hosting site; every scoped document stores `restaurantId` and `branchId`.',
      '2. Tenant Resolution Order: Every page resolves the active tenant strictly by 1) customDomain match, 2) Subdomain (when platform domain is configured), 3) `/r/{slug}` path fallback.',
      '3. Zero-Cost Spark Efficiency: Filtered `where(\'restaurantId\', \'==\', ...)` listeners and client-side image compression keep daily Firestore reads/writes minimal.'
    ].join('\n\n')
  };
}

function mergeDemoIntoDb(db, overwriteDemo = false, ordersOnly = false) {
  const demo = buildDemoRestaurantSeed();
  if (!db.restaurants) db.restaurants = {};
  if (db.restaurants.demo_restaurant) {
    delete db.restaurants.demo_restaurant;
  }

  // Clean up any legacy 'demo_restaurant' docs from prior schema without touching real restaurants
  const allDemoCols = ['branches', 'categories', 'menuItems', 'tables', 'orders', 'takeawayOrders', 'users', 'settings', 'coupons', 'reservations', 'reviews'];
  for (const col of allDemoCols) {
    if (!db[col]) db[col] = {};
    for (const [k, v] of Object.entries(db[col])) {
      if (v?.restaurantId === 'demo_restaurant' || k.endsWith('_demo_restaurant')) {
        delete db[col][k];
      }
    }
  }
  if (db.tableCarts) {
    for (const k of Object.keys(db.tableCarts)) {
      if (k.startsWith('demo_restaurant_') || (ordersOnly && k.startsWith(`${DEMO_RESTAURANT_ID}_`))) {
        delete db.tableCarts[k];
      }
    }
  }

  if (!ordersOnly && (overwriteDemo || !db.restaurants[DEMO_RESTAURANT_ID])) {
    db.restaurants[DEMO_RESTAURANT_ID] = demo.restaurant;
  } else if (db.restaurants[DEMO_RESTAURANT_ID]) {
    db.restaurants[DEMO_RESTAURANT_ID].demoLastResetAt = Date.now();
    db.restaurants[DEMO_RESTAURANT_ID].billCounter = 108;
  }

  const targetCols = ordersOnly
    ? ['orders', 'takeawayOrders', 'tables']
    : ['branches', 'categories', 'menuItems', 'tables', 'orders', 'takeawayOrders', 'users', 'settings', 'coupons'];

  for (const col of targetCols) {
    if (!db[col]) db[col] = {};
    if (ordersOnly && col === 'tables') {
      // Preserve custom demo tables if any, only update T1-T5 statuses & add if missing
      for (const [k, v] of Object.entries(demo.tables)) {
        db.tables[k] = db.tables[k]
          ? { ...db.tables[k], status: v.status, currentOrderId: v.currentOrderId }
          : v;
      }
      continue;
    }
    if (overwriteDemo || (ordersOnly && (col === 'orders' || col === 'takeawayOrders'))) {
      for (const [k, v] of Object.entries(db[col])) {
        if (v?.restaurantId === DEMO_RESTAURANT_ID || k.endsWith(`_${DEMO_RESTAURANT_ID}`)) {
          delete db[col][k];
        }
      }
    }
    for (const [k, v] of Object.entries(demo[col] || {})) {
      if (overwriteDemo || (ordersOnly && (col === 'orders' || col === 'takeawayOrders')) || !db[col][k]) {
        db[col][k] = v;
      }
    }
  }

  if (overwriteDemo || ordersOnly) {
    for (const extraCol of ['reservations', 'reviews']) {
      if (!db[extraCol]) db[extraCol] = {};
      for (const [k, v] of Object.entries(db[extraCol])) {
        if (v?.restaurantId === DEMO_RESTAURANT_ID) delete db[extraCol][k];
      }
    }
    if (!db.settings) db.settings = {};
    db.settings.demo_meta = { lastResetAt: Date.now(), intervalMs: DEMO_AUTO_RESET_INTERVAL_MS };
    try { localStorage.setItem(LS_KEYS.DEMO_LAST_RESET, String(Date.now())); } catch (_) {}
  }
  return db;
}

function buildSeedWithDemo() {
  return mergeDemoIntoDb(buildDefaultSeedDataBase(), true);
}

export function buildDefaultSeedData() {
  return buildSeedWithDemo();
}

function getLocalDb() {
  try {
    const raw = localStorage.getItem(LS_KEYS.LOCAL_DB);
    if (raw) {
      const parsed = JSON.parse(raw);
      let dirty = false;
      if (!parsed.branches || !Object.keys(parsed.branches).length) {
        const seed = buildSeedWithDemo();
        parsed.branches = seed.branches;
        dirty = true;
      }
      const hasDemoMenu = Object.values(parsed.menuItems || {}).some(m => m?.restaurantId === DEMO_RESTAURANT_ID);
      const hasOldDemo = !!parsed.restaurants?.demo_restaurant;
      if (!parsed.restaurants || !parsed.restaurants[DEMO_RESTAURANT_ID] || !hasDemoMenu || hasOldDemo) {
        mergeDemoIntoDb(parsed, hasOldDemo || !parsed.restaurants?.[DEMO_RESTAURANT_ID]);
        dirty = true;
      }
      if (parsed.restaurants) {
        const hasModern = Object.values(parsed.restaurants).some(
          r => String(r.slug || '').toLowerCase() === 'modern-restaurant' || r.id === 'rest_modern_restaurant'
        );
        if (!hasModern) {
          const seed = buildSeedWithDemo();
          parsed.restaurants.rest_modern_restaurant = seed.restaurants.rest_modern_restaurant;
          parsed.branches = { ...(parsed.branches || {}), br_modern_main: seed.branches.br_modern_main };
          for (const col of ['categories', 'menuItems', 'tables', 'settings']) {
            parsed[col] = parsed[col] || {};
            for (const [k, v] of Object.entries(seed[col] || {})) {
              if (v?.restaurantId === 'rest_modern_restaurant' && !parsed[col][k]) {
                parsed[col][k] = v;
              }
            }
          }
          dirty = true;
        }
        for (const r of Object.values(parsed.restaurants)) {
          if (!r.slug) {
            r.slug = r.id === 'rest_annapurna_hyd' ? 'annapurna' : r.id === 'rest_dakshin_spice' ? 'dakshinspice' : r.id === 'rest_royal_tandoor' ? 'royaltandoor' : r.id === DEMO_RESTAURANT_ID ? 'demo' : slugify(r.name);
            dirty = true;
          }
          if (r.customDomain === undefined) {
            r.customDomain = '';
            dirty = true;
          }
          if (r.billCounter === undefined) {
            r.billCounter = r.id === 'rest_annapurna_hyd' ? 1006 : r.id === DEMO_RESTAURANT_ID ? 108 : 1000;
            dirty = true;
          }
          if (r.billFormat === undefined) {
            r.billFormat = 'a4';
            dirty = true;
          }
          if (r.isActive === undefined) {
            r.isActive = r.status !== 'paused' && r.status !== 'expired';
            dirty = true;
          }
        }
      }
      if (!parsed.plans || !Object.keys(parsed.plans).length) {
        parsed.plans = buildDefaultPlans();
        dirty = true;
      }
      if (!parsed.handbook || !parsed.handbook.main) {
        parsed.handbook = { main: buildDefaultHandbookDoc() };
        dirty = true;
      }
      if (!parsed.coupons || !Object.keys(parsed.coupons).length) {
        const seed = buildSeedWithDemo();
        parsed.coupons = seed.coupons;
        dirty = true;
      }
      if (!parsed.settings) parsed.settings = {};
      if (!parsed.settings.companyDetails) {
        parsed.settings.companyDetails = { ...DEFAULT_COMPANY_DETAILS };
        dirty = true;
      }
      if (!parsed.settings.appSettings) {
        parsed.settings.appSettings = { ...DEFAULT_APP_SETTINGS };
        dirty = true;
      }
      if (!parsed.activityLogs) {
        parsed.activityLogs = {};
        dirty = true;
      }
      if (dirty) localStorage.setItem(LS_KEYS.LOCAL_DB, JSON.stringify(parsed));
      return parsed;
    }
  } catch (_) {}
  const seeded = buildSeedWithDemo();
  localStorage.setItem(LS_KEYS.LOCAL_DB, JSON.stringify(seeded));
  return seeded;
}

export async function ensureDefaultPlansSeeded() {
  const defaults = buildDefaultPlans();
  if (!fb) {
    const db = getLocalDb();
    if (!db.plans || !Object.keys(db.plans).length) {
      db.plans = defaults;
      saveLocalDb(db);
      notifyLocalListeners();
    }
    return Object.values(db.plans || {});
  }
  try {
    const { db, fs } = fb;
    const snap = await fs.getDocs(fs.collection(db, 'plans'));
    trackSparkOp('read', Math.max(1, snap.size));
    if (snap.empty) {
      for (const [id, plan] of Object.entries(defaults)) {
        await setDocument('plans', id, plan, false);
      }
      return Object.values(defaults);
    }
    const list = [];
    snap.forEach(d => list.push({ id: d.id, ...d.data() }));
    return list;
  } catch (_) {
    return Object.values(defaults);
  }
}

function saveLocalDb(db) {
  localStorage.setItem(LS_KEYS.LOCAL_DB, JSON.stringify(db));
  if (syncChannel) syncChannel.postMessage({ type: 'db_updated', ts: Date.now() });
}

// Runtime Firebase module container
let fb = null; // { app, db, auth, storage, fs, authMod, stMod }
const localListeners = new Set();

function notifyLocalListeners() {
  const db = getLocalDb();
  for (const fn of localListeners) {
    try { fn(db); } catch (e) { console.error(e); }
  }
}

if (syncChannel) {
  syncChannel.onmessage = () => notifyLocalListeners();
}
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === LS_KEYS.LOCAL_DB) notifyLocalListeners();
  });
}

export async function initBackend() {
  const cfg = getSavedFirebaseConfig();
  if (!cfg) {
    return { mode: 'local', ready: true };
  }
  try {
    const [appMod, fsMod, authMod, stMod] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js'),
      import('https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js'),
      import('https://www.gstatic.com/firebasejs/10.12.5/firebase-storage.js')
    ]);
    const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(cfg);
    const db = fsMod.getFirestore(app);
    try {
      await fsMod.enableIndexedDbPersistence(db);
    } catch (_) {}
    const auth = authMod.getAuth(app);
    const storage = stMod.getStorage(app);
    fb = { app, db, auth, storage, fs: fsMod, authMod, stMod };
    try {
      const appSetSnap = await fsMod.getDoc(fsMod.doc(db, 'settings', 'appSettings'));
      if (appSetSnap.exists()) {
        setConfiguredPlatformDomain(appSetSnap.data()?.domain || '');
      }
    } catch (_) {}
    return { mode: 'firebase', ready: true, projectId: cfg.projectId };
  } catch (err) {
    console.error('Firebase init failed, falling back to local mode:', err);
    return { mode: 'local', ready: true, error: err.message };
  }
}

export function isFirebaseActive() {
  return !!fb;
}

const BRANCH_SCOPED_COLS = ['categories', 'menuItems', 'tables', 'orders', 'takeawayOrders', 'reservations', 'reviews'];
const RESTAURANT_SCOPED_COLS = [...BRANCH_SCOPED_COLS, 'branches', 'users', 'subscriptionPayments', 'settings', 'tableCarts'];

function filterByBranch(list, colName, filterBranchId) {
  if (!filterBranchId || !BRANCH_SCOPED_COLS.includes(colName)) return list;
  return list.filter(x => {
    if (x.branchId) return x.branchId === filterBranchId;
    return filterBranchId === 'br_banjara';
  });
}

// Subscribe to a collection (strictly filtered by restaurantId & optionally branchId)
export function subscribeCollection(colName, callback, filterRestaurantId = null, filterBranchId = null) {
  if (fb) {
    const { db, fs } = fb;
    if (colName === 'coupons' && filterRestaurantId) {
      const merged = new Map();
      const emitMerged = () => {
        const list = Array.from(merged.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        callback(list);
      };
      const qRest = fs.query(fs.collection(db, 'coupons'), fs.where('restaurantId', '==', filterRestaurantId));
      const qGlobal = fs.query(fs.collection(db, 'coupons'), fs.where('restaurantId', '==', null));
      const u1 = fs.onSnapshot(qRest, (snap) => {
        trackSparkOp('read', Math.max(1, snap.size));
        for (const [k, v] of merged.entries()) { if (v.restaurantId === filterRestaurantId) merged.delete(k); }
        snap.forEach(d => merged.set(d.id, { id: d.id, ...d.data() }));
        emitMerged();
      }, (err) => console.warn('Firestore listen error on coupons (tenant):', err));
      const u2 = fs.onSnapshot(qGlobal, (snap) => {
        trackSparkOp('read', Math.max(1, snap.size));
        for (const [k, v] of merged.entries()) { if (v.restaurantId === null || v.restaurantId === '') merged.delete(k); }
        snap.forEach(d => merged.set(d.id, { id: d.id, ...d.data() }));
        emitMerged();
      }, (err) => console.warn('Firestore listen error on coupons (global):', err));
      return () => { try { u1(); } catch (_) {} try { u2(); } catch (_) {} };
    }
    let q = fs.collection(db, colName);
    if (filterRestaurantId && RESTAURANT_SCOPED_COLS.includes(colName)) {
      q = fs.query(q, fs.where('restaurantId', '==', filterRestaurantId));
    }
    return fs.onSnapshot(q, (snap) => {
      trackSparkOp('read', Math.max(1, snap.size));
      let list = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() }));
      if (filterRestaurantId && RESTAURANT_SCOPED_COLS.includes(colName)) {
        list = list.filter(x => x.restaurantId === filterRestaurantId);
      }
      callback(filterByBranch(list, colName, filterBranchId));
    }, (err) => {
      console.warn(`Firestore listen error on ${colName}:`, err);
    });
  } else {
    const emit = (localDb) => {
      const map = localDb[colName] || {};
      let list = Object.values(map);
      if (colName === 'coupons' && filterRestaurantId) {
        list = list.filter(x => x.restaurantId === filterRestaurantId || x.restaurantId === null || x.restaurantId === '');
      } else if (filterRestaurantId && RESTAURANT_SCOPED_COLS.includes(colName)) {
        list = list.filter(x => {
          if (colName === 'users' && isSuperAdminRole(x.role)) return false;
          return x.restaurantId === filterRestaurantId;
        });
      }
      callback(filterByBranch(list, colName, filterBranchId));
    };
    const handler = (localDb) => emit(localDb);
    localListeners.add(handler);
    emit(getLocalDb());
    return () => localListeners.delete(handler);
  }
}

export async function incrementCouponUsage(couponId) {
  if (!couponId) return;
  if (fb) {
    try {
      trackSparkOp('write', 1);
      const { db, fs } = fb;
      await fs.updateDoc(fs.doc(db, 'coupons', couponId), { usedCount: fs.increment(1) });
    } catch (err) {
      console.warn('Coupon usage increment failed:', err);
    }
    return;
  }
  const localDb = getLocalDb();
  if (localDb.coupons && localDb.coupons[couponId]) {
    localDb.coupons[couponId].usedCount = (Number(localDb.coupons[couponId].usedCount) || 0) + 1;
    saveLocalDb(localDb);
    notifyLocalListeners();
  }
}

export function subscribeDoc(colName, docId, callback) {
  if (fb) {
    const { db, fs } = fb;
    return fs.onSnapshot(fs.doc(db, colName, docId), (snap) => {
      trackSparkOp('read', 1);
      callback(snap.exists() ? { id: snap.id, ...snap.data() } : null);
    });
  } else {
    const emit = (localDb) => {
      const map = localDb[colName] || {};
      callback(map[docId] || null);
    };
    const handler = (localDb) => emit(localDb);
    localListeners.add(handler);
    emit(getLocalDb());
    return () => localListeners.delete(handler);
  }
}

export async function setDocument(colName, docId, data, merge = true) {
  if (fb) {
    trackSparkOp('write', 1);
    const { db, fs } = fb;
    await fs.setDoc(fs.doc(db, colName, docId), data, { merge });
    return docId;
  } else {
    const localDb = getLocalDb();
    if (!localDb[colName]) localDb[colName] = {};
    localDb[colName][docId] = merge && localDb[colName][docId]
      ? { ...localDb[colName][docId], ...data, id: docId }
      : { ...data, id: docId };
    saveLocalDb(localDb);
    notifyLocalListeners();
    return docId;
  }
}

export async function addDocument(colName, data) {
  const newId = `${colName.slice(0, 3)}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  if (fb) {
    trackSparkOp('write', 1);
    const { db, fs } = fb;
    const ref = fs.doc(db, colName, newId);
    await fs.setDoc(ref, { ...data, id: newId });
    return newId;
  } else {
    return setDocument(colName, newId, data, false);
  }
}

export async function updateDocument(colName, docId, partial) {
  if (colName === 'restaurants' && docId === DEMO_RESTAURANT_ID) {
    const safePartial = { ...partial, status: 'active', isDemo: true, isActive: true, plan: 'Demo', expiryDate: 'never', pricePerMonth: 0 };
    return setDocument(colName, docId, safePartial, true);
  }
  return setDocument(colName, docId, partial, true);
}

export async function deleteDocument(colName, docId) {
  if (colName === 'restaurants' && docId === DEMO_RESTAURANT_ID) {
    throw new Error('Demo restaurant cannot be deleted.');
  }
  if (fb) {
    trackSparkOp('write', 1);
    const { db, fs } = fb;
    await fs.deleteDoc(fs.doc(db, colName, docId));
  } else {
    const localDb = getLocalDb();
    if (localDb[colName]) {
      delete localDb[colName][docId];
      saveLocalDb(localDb);
      notifyLocalListeners();
    }
  }
}

let _demoResetInFlight = null;
export async function resetDemoRestaurant({ ordersOnly = false } = {}) {
  if (_demoResetInFlight) return _demoResetInFlight;
  _demoResetInFlight = (async () => {
    const demo = buildDemoRestaurantSeed();
    if (!fb) {
      const localDb = getLocalDb();
      mergeDemoIntoDb(localDb, !ordersOnly, ordersOnly);
      saveLocalDb(localDb);
      notifyLocalListeners();
      return {
        ok: true,
        categories: Object.keys(demo.categories).length,
        items: Object.keys(demo.menuItems).length,
        tables: Object.keys(demo.tables).length,
        orders: Object.keys(demo.orders).length + Object.keys(demo.takeawayOrders).length
      };
    }

    const { db, fs } = fb;
    // Always delete ONLY demo orders & takeawayOrders (never touch real restaurants!)
    for (const col of ['orders', 'takeawayOrders']) {
      for (const targetId of [DEMO_RESTAURANT_ID, 'demo_restaurant']) {
        const q = fs.query(fs.collection(db, col), fs.where('restaurantId', '==', targetId));
        const snap = await fs.getDocs(q);
        for (const d of snap.docs) {
          await fs.deleteDoc(fs.doc(db, col, d.id));
        }
      }
    }

    if (ordersOnly) {
      // Preserve Demo Menu, Tables, Categories — only restore T1-T5 statuses & re-seed the 8 orders
      for (const [docId, val] of Object.entries(demo.tables)) {
        await setDocument('tables', docId, { status: val.status, currentOrderId: val.currentOrderId }, true);
      }
      for (const col of ['orders', 'takeawayOrders']) {
        for (const [docId, val] of Object.entries(demo[col])) {
          await setDocument(col, docId, val, false);
        }
      }
      await setDocument('restaurants', DEMO_RESTAURANT_ID, { billCounter: 108, demoLastResetAt: Date.now() }, true);
      await setDocument('settings', 'demo_meta', { lastResetAt: Date.now(), intervalMs: DEMO_AUTO_RESET_INTERVAL_MS }, true);
      try { localStorage.setItem(LS_KEYS.DEMO_LAST_RESET, String(Date.now())); } catch (_) {}
      return {
        ok: true,
        categories: Object.keys(demo.categories).length,
        items: Object.keys(demo.menuItems).length,
        tables: Object.keys(demo.tables).length,
        orders: Object.keys(demo.orders).length + Object.keys(demo.takeawayOrders).length
      };
    }

    // Full Demo Reset: wipe ONLY demo-restaurant docs, preserve nothing stale from demo, never touch real restaurants
    const scopedCols = ['reservations', 'reviews', 'menuItems', 'categories', 'tables', 'branches', 'users', 'coupons'];
    for (const col of scopedCols) {
      for (const targetId of [DEMO_RESTAURANT_ID, 'demo_restaurant']) {
        const q = fs.query(fs.collection(db, col), fs.where('restaurantId', '==', targetId));
        const snap = await fs.getDocs(q);
        for (const d of snap.docs) {
          await fs.deleteDoc(fs.doc(db, col, d.id));
        }
      }
    }
    await setDocument('restaurants', DEMO_RESTAURANT_ID, demo.restaurant, false);
    for (const col of ['branches', 'categories', 'menuItems', 'tables', 'orders', 'takeawayOrders', 'users', 'settings', 'coupons']) {
      for (const [docId, val] of Object.entries(demo[col])) {
        await setDocument(col, docId, val, false);
      }
    }
    try { localStorage.setItem(LS_KEYS.DEMO_LAST_RESET, String(Date.now())); } catch (_) {}
    return {
      ok: true,
      categories: Object.keys(demo.categories).length,
      items: Object.keys(demo.menuItems).length,
      tables: Object.keys(demo.tables).length,
      orders: Object.keys(demo.orders).length + Object.keys(demo.takeawayOrders).length
    };
  })();
  try {
    return await _demoResetInFlight;
  } finally {
    _demoResetInFlight = null;
  }
}

export async function ensureDemoSeeded() {
  if (!fb) {
    const db = getLocalDb();
    const hasMenu = Object.values(db.menuItems || {}).some(m => m?.restaurantId === DEMO_RESTAURANT_ID);
    const hasCats = Object.values(db.categories || {}).some(c => c?.restaurantId === DEMO_RESTAURANT_ID);
    const hasTables = Object.values(db.tables || {}).some(t => t?.restaurantId === DEMO_RESTAURANT_ID);
    const hasOrders = Object.values(db.orders || {}).some(o => o?.restaurantId === DEMO_RESTAURANT_ID);
    if (!db.restaurants?.[DEMO_RESTAURANT_ID] || !hasMenu || !hasCats || !hasTables || !hasOrders) {
      mergeDemoIntoDb(db, !db.restaurants?.[DEMO_RESTAURANT_ID]);
      saveLocalDb(db);
      notifyLocalListeners();
      return { seeded: true };
    }
    return { seeded: false };
  }
  try {
    const { db, fs } = fb;
    const [restSnap, menuSnap] = await Promise.all([
      fs.getDoc(fs.doc(db, 'restaurants', DEMO_RESTAURANT_ID)),
      fs.getDocs(fs.query(fs.collection(db, 'menuItems'), fs.where('restaurantId', '==', DEMO_RESTAURANT_ID)))
    ]);
    trackSparkOp('read', 2);
    if (!restSnap.exists() || menuSnap.empty) {
      await resetDemoRestaurant({ ordersOnly: false });
      return { seeded: true };
    }
    return { seeded: false };
  } catch (err) {
    console.warn('ensureDemoSeeded error:', err);
    return { seeded: false };
  }
}

export async function checkAndAutoResetDemoOrders() {
  try {
    await ensureDemoSeeded();
    let lastReset = Number(localStorage.getItem(LS_KEYS.DEMO_LAST_RESET) || 0);
    if (!fb) {
      const db = getLocalDb();
      const metaTs = Number(db.settings?.demo_meta?.lastResetAt || db.restaurants?.[DEMO_RESTAURANT_ID]?.demoLastResetAt || 0);
      lastReset = Math.max(lastReset, metaTs);
    } else {
      try {
        const metaSnap = await fb.fs.getDoc(fb.fs.doc(fb.db, 'settings', 'demo_meta'));
        trackSparkOp('read', 1);
        if (metaSnap.exists()) {
          lastReset = Math.max(lastReset, Number(metaSnap.data()?.lastResetAt || 0));
        }
      } catch (_) {}
    }

    if (!lastReset || (Date.now() - lastReset) >= DEMO_AUTO_RESET_INTERVAL_MS) {
      await resetDemoRestaurant({ ordersOnly: true });
      return { reset: true, at: Date.now() };
    }
    return { reset: false, lastReset };
  } catch (err) {
    console.warn('checkAndAutoResetDemoOrders error:', err);
    return { reset: false };
  }
}

// Create a complete Multi-Tenant Restaurant with Slug, Custom Domain, default Branch, 10 Tables (T1-T10), Categories, Manager User & Settings
export async function createRestaurantTenant({
  name, slug = '', customDomain = '', city = '', ownerName, phone, email, managerPassword,
  planId = 'plan_trial', plan = 'Trial', billingType = 'monthly',
  pricePerMonth = 0, startDate, expiryDate, status = 'trial', createdBy = 'super_admin'
}) {
  const rId = `rest_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const brId = `br_${Date.now()}_main`;
  const today = getTodayYYYYMMDD();
  const existing = await fetchAllRestaurants();
  let cleanSlug = slugify(slug || name);
  if (existing.some(r => String(r.slug || '').toLowerCase() === cleanSlug)) {
    cleanSlug = `${cleanSlug}-${Math.random().toString(36).slice(2, 5)}`;
  }
  const cleanDomain = sanitizeDomain(customDomain);
  const cleanBilling = billingType === 'yearly' ? 'yearly' : 'monthly';
  const durationDays = cleanBilling === 'yearly' ? 365 : 30;
  const sDate = startDate || today;

  const restDoc = {
    id: rId,
    slug: cleanSlug,
    customDomain: cleanDomain,
    name: name.trim(),
    city: (city || '').trim(),
    ownerName: (ownerName || '').trim(),
    phone: (phone || '').trim(),
    email: (email || '').trim().toLowerCase(),
    planId,
    plan,
    billingType: cleanBilling,
    pricePerMonth: Number(pricePerMonth) || 0,
    startDate: sDate,
    expiryDate: expiryDate || addDaysYYYYMMDD(sDate, durationDays),
    status,
    isActive: status !== 'paused' && status !== 'expired',
    createdBy,
    logo: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=200&q=80',
    address: city ? `${city}` : '',
    whatsapp: (phone || '').replace(/\D/g, ''),
    upiId: '',
    gstin: '',
    fssai: '',
    billFooterMessage: `Thank you for dining at ${name.trim()}! Visit again.`,
    billFormat: 'a4',
    billCounter: 1000,
    currency: 'INR',
    isOpen: true,
    wifiPassword: '',
    themeColor: '#0F3D2E',
    homepageTemplate: 'classic_list',
    bannerImage: '',
    takeawayEnabled: true,
    packingCharge: 20,
    takeawayMinOrder: 100,
    reservationAdvance: 200,
    reservationSlots: ['12:30 PM', '01:30 PM', '07:00 PM', '08:00 PM', '09:00 PM'],
    blockedDates: []
  };

  await setDocument('restaurants', rId, restDoc, false);
  await setDocument('branches', brId, {
    id: brId,
    restaurantId: rId,
    name: city ? `${city} Main` : 'Main Branch',
    address: city || '',
    phone: restDoc.phone,
    isActive: true
  }, false);

  await setDocument('categories', `cat_${rId}_1`, {
    id: `cat_${rId}_1`, restaurantId: rId, branchId: brId,
    name: 'Chef Specials', order: 1, isActive: true, station: 'hot_kitchen'
  }, false);

  const qrBase = getRestaurantPublicBaseUrl({ slug: cleanSlug, customDomain: cleanDomain });
  for (let i = 1; i <= 10; i++) {
    const tNo = `T${i}`;
    await setDocument('tables', `${brId}_${tNo}`, {
      id: `${brId}_${tNo}`, restaurantId: rId, branchId: brId, tableNo: tNo,
      capacity: i <= 2 ? 2 : i >= 9 ? 6 : 4, status: 'free', currentOrderId: '',
      qrCodeUrl: `${qrBase}?table=${tNo}&branch=${brId}`
    }, false);
  }

  await setDocument('settings', `payments_${rId}`, {
    restaurantId: rId, razorpayKeyId: '', razorpayKeySecret: '', upiId: '',
    upiName: restDoc.name, paymentMode: 'dynamic', showUPIQRonBill: true,
    merchantName: restDoc.name, enableUPI: true, enableCard: true, enableCash: true, gstPercent: 5, testMode: true
  }, false);
  await setDocument('settings', `hours_${rId}`, {
    restaurantId: rId, openTime: '11:00', closeTime: '23:00', happyHoursEnabled: true, happyHours: '15:00-17:00', happyHourDiscountPct: 15
  }, false);

  if (email) {
    const pwHash = managerPassword ? await hashSecret(managerPassword) : '';
    await addDocument('users', {
      restaurantId: rId,
      branchId: '*',
      role: 'manager',
      name: ownerName || `${restDoc.name} Manager`,
      email: restDoc.email,
      phone: restDoc.phone,
      passwordHash: pwHash,
      pin: '1111',
      isActive: true
    });
  }
  return { id: rId, branchId: brId };
}

export const DEFAULT_COMPANY_DETAILS = {
  id: 'companyDetails',
  companyName: 'NextWave Services',
  supportEmail: 'vamsi.nextwavetechnologies@gmail.com',
  whatsappNumber: '917730048665',
  supportPhone: '+91 77300 48665',
  tagline: 'We build QR Ordering, Websites & Apps for Restaurants',
  supportHours: 'Support: Mon-Sat, 10 AM - 8 PM',
  websiteDomain: ''
};

export async function logActivity({
  actor = 'System',
  actorRole = 'system',
  restaurantId = '',
  restaurantName = '',
  actionType = 'change',
  description = '',
  oldValue = '',
  newValue = '',
  meta = {}
} = {}) {
  try {
    const now = Date.now();
    const payload = {
      timestamp: now,
      date: getTodayYYYYMMDD(),
      actor: String(actor || 'System'),
      actorRole: String(actorRole || 'system'),
      restaurantId: String(restaurantId || ''),
      restaurantName: String(restaurantName || ''),
      actionType: String(actionType || 'change'),
      description: String(description || ''),
      oldValue: typeof oldValue === 'object' ? JSON.stringify(oldValue) : String(oldValue ?? ''),
      newValue: typeof newValue === 'object' ? JSON.stringify(newValue) : String(newValue ?? ''),
      meta: meta && typeof meta === 'object' ? meta : {},
      createdAt: now
    };
    return await addDocument('activityLogs', payload);
  } catch (err) {
    console.warn('Activity log write skipped:', err?.message || err);
    return null;
  }
}

export async function registerSelfServeRestaurant({
  ownerName,
  restaurantName,
  phone,
  email = '',
  city,
  password
}) {
  const cleanOwner = String(ownerName || '').trim();
  const cleanRest = String(restaurantName || '').trim();
  const cleanCity = String(city || '').trim();
  const cleanPhone = String(phone || '').replace(/\D/g, '').slice(-10);
  const rawEmail = String(email || '').trim().toLowerCase();
  const cleanPass = String(password || '');

  if (!cleanOwner) throw new Error('Owner Name is required.');
  if (!cleanRest) throw new Error('Restaurant Name is required.');
  if (cleanPhone.length < 10) throw new Error('Enter a valid 10-digit Phone Number.');
  if (!cleanCity) throw new Error('City is required.');
  if (cleanPass.length < 6) throw new Error('Password must be at least 6 characters.');

  const existing = await fetchAllRestaurants();
  let cleanSlug = slugify(cleanRest);
  if (existing.some(r => String(r.slug || '').toLowerCase() === cleanSlug)) {
    cleanSlug = `${cleanSlug}-${Math.random().toString(36).slice(2, 5)}`;
  }
  const authEmail = rawEmail || `${cleanSlug}.${cleanPhone.slice(-4)}@qrorder.app`;

  const rId = `rest_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const brId = `br_${Date.now()}_main`;
  const today = getTodayYYYYMMDD();
  const trialEnd = addDaysYYYYMMDD(today, 10);
  const pwHash = await hashSecret(cleanPass);

  let uid = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  if (fb) {
    const { auth, authMod } = fb;
    const cred = await authMod.createUserWithEmailAndPassword(auth, authEmail, cleanPass);
    uid = cred.user.uid;
    try { await authMod.updateProfile(cred.user, { displayName: cleanOwner }); } catch (_) {}
  } else {
    const localDb = getLocalDb();
    const dupUser = Object.values(localDb.users || {}).find(
      u => (u.email || '').toLowerCase() === authEmail && u.isActive !== false
    );
    if (dupUser) throw new Error(`An account with email ${authEmail} already exists.`);
  }

  // Step 1: Write users/{uid} FIRST so Firestore zero-trust staff rules pass on all subsequent writes
  const userDoc = {
    uid,
    id: uid,
    restaurantId: rId,
    branchId: '*',
    role: 'manager',
    name: cleanOwner,
    email: authEmail,
    contactEmail: rawEmail,
    phone: cleanPhone,
    passwordHash: pwHash,
    pin: '1111',
    isActive: true,
    createdAt: Date.now()
  };
  await setDocument('users', uid, userDoc, false);

  // Step 2: Create trial Restaurant document (10 Days Free Trial)
  const restDoc = {
    id: rId,
    slug: cleanSlug,
    customDomain: '',
    name: cleanRest,
    city: cleanCity,
    ownerName: cleanOwner,
    ownerUid: uid,
    phone: cleanPhone,
    email: authEmail,
    contactEmail: rawEmail,
    planId: 'plan_trial',
    plan: 'Trial',
    billingType: 'monthly',
    pricePerMonth: 0,
    startDate: today,
    trialStart: today,
    trialEnd,
    expiryDate: trialEnd,
    status: 'trial',
    isBlocked: false,
    isActive: true,
    source: 'self_register',
    createdBy: 'self_register',
    createdAt: Date.now(),
    logo: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=200&q=80',
    address: cleanCity,
    whatsapp: `91${cleanPhone}`,
    upiId: '',
    gstin: '',
    fssai: '',
    billFooterMessage: `Thank you for dining at ${cleanRest}! Visit again.`,
    billFormat: 'a4',
    billCounter: 1000,
    currency: 'INR',
    isOpen: true,
    wifiPassword: '',
    themeColor: '#0F3D2E',
    homepageTemplate: 'classic_list',
    bannerImage: '',
    takeawayEnabled: true,
    packingCharge: 20,
    takeawayMinOrder: 100,
    reservationAdvance: 200,
    reservationSlots: ['12:30 PM', '01:30 PM', '07:00 PM', '08:00 PM', '09:00 PM'],
    blockedDates: []
  };
  await setDocument('restaurants', rId, restDoc, false);

  // Step 3: Default Starter Data (1 Branch, 1 Category "Biryani", 2 Sample Dishes, 2 Tables T1 & T2)
  await setDocument('branches', brId, {
    id: brId,
    restaurantId: rId,
    name: `${cleanCity} Main`,
    address: cleanCity,
    phone: cleanPhone,
    isActive: true
  }, false);

  const catId = `cat_${rId}_biryani`;
  await setDocument('categories', catId, {
    id: catId,
    restaurantId: rId,
    branchId: brId,
    name: 'Biryani',
    order: 1,
    station: 'hot_kitchen',
    isActive: true
  }, false);

  await setDocument('menuItems', `item_${rId}_chk_biryani`, {
    id: `item_${rId}_chk_biryani`,
    restaurantId: rId,
    branchId: brId,
    categoryId: catId,
    name: 'Chicken Dum Biryani',
    teluguName: 'చికెన్ దమ్ బిర్యానీ',
    description: 'Slow-cooked aromatic basmati rice layered with marinated chicken & spices.',
    price: 249,
    mrp: 299,
    happyHourPrice: 219,
    prepTime: 18,
    spiceLevel: 'medium',
    isVeg: false,
    isJain: false,
    isVegan: false,
    isTodaySpecial: true,
    isPopular: true,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
    addons: [{ name: 'Extra Raita', price: 30 }]
  }, false);

  await setDocument('menuItems', `item_${rId}_veg_biryani`, {
    id: `item_${rId}_veg_biryani`,
    restaurantId: rId,
    branchId: brId,
    categoryId: catId,
    name: 'Veg Dum Biryani',
    teluguName: 'వెజ్ దమ్ బిర్యానీ',
    description: 'Fragrant saffron basmati rice cooked with garden vegetables & mint.',
    price: 199,
    mrp: 239,
    happyHourPrice: 179,
    prepTime: 15,
    spiceLevel: 'mild',
    isVeg: true,
    isJain: false,
    isVegan: false,
    isTodaySpecial: false,
    isPopular: true,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1642821373181-696a54913e93?auto=format&fit=crop&w=600&q=80',
    addons: [{ name: 'Paneer Add-on', price: 50 }]
  }, false);

  const qrBase = getRestaurantPublicBaseUrl({ slug: cleanSlug });
  for (const tNo of ['T1', 'T2']) {
    await setDocument('tables', `${brId}_${tNo}`, {
      id: `${brId}_${tNo}`,
      restaurantId: rId,
      branchId: brId,
      tableNo: tNo,
      capacity: 4,
      status: 'free',
      currentOrderId: '',
      qrCodeUrl: `${qrBase}?table=${tNo}&branch=${brId}`
    }, false);
  }

  await setDocument('settings', `payments_${rId}`, {
    restaurantId: rId,
    razorpayKeyId: '',
    razorpayKeySecret: '',
    upiId: '',
    upiName: cleanRest,
    paymentMode: 'dynamic',
    showUPIQRonBill: true,
    merchantName: cleanRest,
    enableUPI: true,
    enableCard: true,
    enableCash: true,
    gstPercent: 5,
    testMode: true
  }, false);

  await setDocument('settings', `hours_${rId}`, {
    restaurantId: rId,
    openTime: '11:00',
    closeTime: '23:00',
    happyHoursEnabled: true,
    happyHours: '15:00-17:00',
    happyHourDiscountPct: 15
  }, false);

  // Step 4: Auto-login session & active tenant selection
  setActiveRestaurantId(rId);
  setActiveBranchId(brId);
  if (!fb) {
    localStorage.setItem(LS_KEYS.DEMO_USER, JSON.stringify({ ...userDoc, authType: 'email' }));
  }

  // Step 5: Log registration activity
  await logActivity({
    actor: cleanOwner,
    actorRole: 'owner',
    restaurantId: rId,
    restaurantName: cleanRest,
    actionType: 'registration',
    description: `New Registration - ${cleanRest}, ${cleanPhone}, ${cleanCity}, ${today}`,
    newValue: `Trial (${today} → ${trialEnd})`,
    meta: {
      ownerName: cleanOwner,
      phone: cleanPhone,
      email: authEmail,
      city: cleanCity,
      source: 'Self Register',
      trialStart: today,
      trialEnd
    }
  });

  return { id: rId, branchId: brId, slug: cleanSlug, trialStart: today, trialEnd, authEmail, uid };
}

// Offline Queue Support
export function queueOfflineOrder(orderPayload) {
  const q = JSON.parse(localStorage.getItem(LS_KEYS.OFFLINE_QUEUE) || '[]');
  q.push(orderPayload);
  localStorage.setItem(LS_KEYS.OFFLINE_QUEUE, JSON.stringify(q));
}

export function getOfflineQueueCount() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEYS.OFFLINE_QUEUE) || '[]').length;
  } catch (_) { return 0; }
}

export async function flushOfflineOrders() {
  if (!navigator.onLine) return 0;
  const q = JSON.parse(localStorage.getItem(LS_KEYS.OFFLINE_QUEUE) || '[]');
  if (!q.length) return 0;
  let flushed = 0;
  const remaining = [];
  for (const ord of q) {
    try {
      const targetCol = ord._collection || 'orders';
      const cleanOrd = { ...ord };
      delete cleanOrd._collection;
      await setDocument(targetCol, cleanOrd.id, cleanOrd, true);
      if (targetCol === 'orders' && cleanOrd.tableId) {
        await updateDocument('tables', cleanOrd.tableId, { status: 'occupied', currentOrderId: cleanOrd.id });
      }
      flushed++;
    } catch (_) {
      remaining.push(ord);
    }
  }
  localStorage.setItem(LS_KEYS.OFFLINE_QUEUE, JSON.stringify(remaining));
  return flushed;
}

// Daily auto-increment KOT No
export function getNextKotNo(existingOrders = []) {
  const todayStr = getTodayYYYYMMDD();
  const todayKots = existingOrders
    .filter(o => o.createdAt && new Date(o.createdAt).toISOString().slice(0, 10) === todayStr)
    .map(o => Number(o.kotNo) || 0);
  const maxKot = todayKots.length ? Math.max(...todayKots) : 100;
  return maxKot + 1;
}

// Per-restaurant auto-increment Bill No (e.g. INV-1001 or DEMO-109 for Demo)
export async function reserveNextBillNo(restaurantId, fallbackOrders = []) {
  const isDemo = isDemoRestaurant(restaurantId);
  const prefix = isDemo ? 'DEMO' : 'INV';
  const defaultCur = isDemo ? 108 : 1000;
  if (fb && restaurantId) {
    try {
      const { db, fs } = fb;
      const ref = fs.doc(db, 'restaurants', restaurantId);
      let nextSeq = defaultCur + 1;
      await fs.runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        const cur = snap.exists() ? (Number(snap.data().billCounter) || defaultCur) : defaultCur;
        nextSeq = cur + 1;
        tx.update(ref, { billCounter: nextSeq });
      });
      trackSparkOp('read', 1);
      trackSparkOp('write', 1);
      return `${prefix}-${nextSeq}`;
    } catch (err) {
      console.warn('Bill counter transaction fallback:', err);
    }
  }
  const localDb = getLocalDb();
  const rest = localDb.restaurants?.[restaurantId];
  if (rest) {
    const nextSeq = (Number(rest.billCounter) || defaultCur) + 1;
    rest.billCounter = nextSeq;
    saveLocalDb(localDb);
    notifyLocalListeners();
    return `${prefix}-${nextSeq}`;
  }
  const nums = (fallbackOrders || [])
    .map(o => Number(String(o.billNo || '').replace(/\D/g, '')) || 0)
    .filter(n => n >= (isDemo ? 100 : 1000));
  const next = (nums.length ? Math.max(...nums) : defaultCur) + 1;
  return `${prefix}-${next}`;
}

// Image Compression + Firebase Storage Upload
export async function compressImage(file, maxWidth = 800, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        canvas.toBlob((blob) => resolve({ blob, dataUrl }), 'image/jpeg', quality);
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function uploadImageAsset(file, folder = 'menu') {
  const { blob, dataUrl } = await compressImage(file, 720, 0.72);
  if (fb && fb.storage) {
    try {
      const { storage, stMod } = fb;
      const fileRef = stMod.ref(storage, `${folder}/${Date.now()}_${file.name.replace(/\s+/g, '_')}`);
      await stMod.uploadBytes(fileRef, blob);
      return await stMod.getDownloadURL(fileRef);
    } catch (err) {
      console.warn('Firebase Storage upload failed, falling back to compressed inline image:', err);
      return dataUrl;
    }
  }
  return dataUrl;
}

// Seed Sample Data into Firestore
export async function seedSampleDataToFirestore() {
  if (!fb) {
    const seeded = buildDefaultSeedData();
    saveLocalDb(seeded);
    notifyLocalListeners();
    return { ok: true, count: Object.keys(seeded.menuItems).length };
  }
  const seed = buildDefaultSeedData();
  const collections = ['restaurants', 'branches', 'categories', 'menuItems', 'tables', 'orders', 'takeawayOrders', 'reservations', 'reviews', 'users', 'subscriptionPayments', 'coupons'];
  for (const col of collections) {
    for (const [docId, val] of Object.entries(seed[col] || {})) {
      await setDocument(col, docId, val, true);
    }
  }
  for (const [docId, val] of Object.entries(seed.settings)) {
    await setDocument('settings', docId, val, true);
  }
  for (const [docId, val] of Object.entries(seed.handbook || {})) {
    await setDocument('handbook', docId, val, true);
  }
  return { ok: true, count: Object.keys(seed.menuItems).length };
}

// Auth Helpers (Email + Password, Google, Phone OTP, Staff PIN, & Local SaaS Session)
export function onAuthStateChangedListener(cb) {
  if (fb) {
    const { auth, authMod } = fb;
    return authMod.onAuthStateChanged(auth, async (user) => {
      if (!user) {
        const pinSession = localStorage.getItem(LS_KEYS.DEMO_USER);
        if (pinSession) {
          try {
            const parsed = JSON.parse(pinSession);
            if (parsed && parsed.authType === 'pin') {
              cb(parsed);
              return;
            }
          } catch (_) {}
        }
        cb(null);
        return;
      }
      let userDoc = null;
      try {
        const snap = await fb.fs.getDoc(fb.fs.doc(fb.db, 'users', user.uid));
        if (snap.exists()) userDoc = snap.data();
        else {
          const q = fb.fs.query(fb.fs.collection(fb.db, 'users'), fb.fs.where('email', '==', (user.email || '').toLowerCase()));
          const qs = await fb.fs.getDocs(q);
          if (!qs.empty) userDoc = qs.docs[0].data();
        }
      } catch (_) {}
      cb({
        uid: user.uid,
        email: user.email,
        phone: user.phoneNumber,
        name: userDoc?.name || user.displayName || user.email || user.phoneNumber || 'Staff',
        role: userDoc?.role || 'superAdmin',
        restaurantId: userDoc?.restaurantId || '*',
        branchId: userDoc?.branchId || '*',
        isActive: userDoc ? userDoc.isActive !== false : true,
        isFirebase: true
      });
    });
  } else {
    const saved = localStorage.getItem(LS_KEYS.DEMO_USER);
    cb(saved ? JSON.parse(saved) : null);
    return () => {};
  }
}

export async function loginWithEmail(email, password) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (fb) {
    const { auth, authMod } = fb;
    return await authMod.signInWithEmailAndPassword(auth, cleanEmail, password);
  }
  const db = getLocalDb();
  const users = Object.values(db.users || {});
  const match = users.find(u => (u.email || '').toLowerCase() === cleanEmail && u.isActive !== false);
  if (!match) {
    throw new Error('No active account found for that email.');
  }
  if (match.passwordHash) {
    const enteredHash = await hashSecret(password);
    if (enteredHash !== match.passwordHash) {
      throw new Error('Incorrect password.');
    }
  } else if (!password || password.length < 4) {
    throw new Error('Enter at least 4 characters for password.');
  }
  const sessionUser = { ...match, authType: 'email' };
  localStorage.setItem(LS_KEYS.DEMO_USER, JSON.stringify(sessionUser));
  if (sessionUser.restaurantId && sessionUser.restaurantId !== '*') {
    setActiveRestaurantId(sessionUser.restaurantId);
  }
  if (sessionUser.branchId && sessionUser.branchId !== '*') {
    setActiveBranchId(sessionUser.branchId);
  }
  return sessionUser;
}

export async function loginStaffWithPin(restaurantId, branchId, pin, allowedRoles = ['kitchen', 'counter', 'waiter']) {
  const cleanPin = String(pin || '').trim();
  if (!cleanPin) throw new Error('Please enter your Staff PIN');

  let candidates = [];
  if (fb) {
    const q = fb.fs.query(
      fb.fs.collection(fb.db, 'users'),
      fb.fs.where('restaurantId', '==', restaurantId),
      fb.fs.where('pin', '==', cleanPin)
    );
    const snap = await fb.fs.getDocs(q);
    snap.forEach(d => candidates.push({ id: d.id, ...d.data() }));
  } else {
    const db = getLocalDb();
    candidates = Object.values(db.users || {}).filter(u => u.restaurantId === restaurantId && String(u.pin || '') === cleanPin);
  }

  const match = candidates.find(u => {
    if (u.isActive === false) return false;
    if (!allowedRoles.includes(u.role)) return false;
    if (u.branchId && u.branchId !== '*' && branchId && u.branchId !== branchId) return false;
    return true;
  });

  if (!match) {
    throw new Error('Invalid PIN for this branch & role.');
  }

  const sessionUser = {
    uid: match.uid || match.id,
    name: match.name,
    role: match.role,
    restaurantId: match.restaurantId,
    branchId: match.branchId && match.branchId !== '*' ? match.branchId : branchId,
    email: match.email || '',
    phone: match.phone || '',
    isActive: true,
    authType: 'pin'
  };
  localStorage.setItem(LS_KEYS.DEMO_USER, JSON.stringify(sessionUser));
  setActiveRestaurantId(sessionUser.restaurantId);
  if (sessionUser.branchId && sessionUser.branchId !== '*') {
    setActiveBranchId(sessionUser.branchId);
  }
  return sessionUser;
}

export async function loginWithGoogle() {
  if (!fb) throw new Error('Firebase not configured. Use Email/Password or Demo Access.');
  const { auth, authMod } = fb;
  const provider = new authMod.GoogleAuthProvider();
  return await authMod.signInWithPopup(auth, provider);
}

let activeConfirmationResult = null;
export async function sendPhoneOtp(phoneNumber, recaptchaContainerId) {
  if (!fb) {
    return { demo: true, message: 'Demo OTP sent: enter 123456' };
  }
  const { auth, authMod } = fb;
  const formatted = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber.replace(/\D/g, '')}`;
  if (!window._recaptchaVerifier) {
    window._recaptchaVerifier = new authMod.RecaptchaVerifier(auth, recaptchaContainerId, { size: 'invisible' });
  }
  activeConfirmationResult = await authMod.signInWithPhoneNumber(auth, formatted, window._recaptchaVerifier);
  return { demo: false };
}

export async function verifyPhoneOtp(code) {
  if (!fb) {
    if (code === '123456') return { demoVerified: true };
    throw new Error('Invalid Demo OTP (use 123456)');
  }
  if (!activeConfirmationResult) throw new Error('Please request OTP first');
  return await activeConfirmationResult.confirm(code);
}

export function loginDemoRole(role) {
  const db = getLocalDb();
  const isSuper = isSuperAdminRole(role);
  const targetRole = isSuper ? 'superAdmin' : role;
  const match = Object.values(db.users || {}).find(u => isSuper ? isSuperAdminRole(u.role) : u.role === targetRole) || {
    uid: `demo_${targetRole}`,
    role: targetRole,
    restaurantId: isSuper ? '*' : getActiveRestaurantId(),
    branchId: '*',
    name: `Demo ${targetRole}`,
    email: `${targetRole}@annapurna.in`,
    isActive: true
  };
  localStorage.setItem(LS_KEYS.DEMO_USER, JSON.stringify(match));
  if (match.restaurantId && match.restaurantId !== '*') {
    setActiveRestaurantId(match.restaurantId);
  }
  if (match.branchId && match.branchId !== '*') {
    setActiveBranchId(match.branchId);
  }
  return match;
}

export async function logoutUser() {
  localStorage.removeItem(LS_KEYS.DEMO_USER);
  stopImpersonatingRestaurant();
  if (fb) {
    await fb.authMod.signOut(fb.auth);
  }
}

export function getRawLocalSnapshot() {
  return getLocalDb();
}
