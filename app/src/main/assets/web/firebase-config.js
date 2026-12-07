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
  IMPERSONATE_REST: 'annapurna_impersonate_rest_id'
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

export const SAAS_MAIN_DOMAIN = 'myqrorder.com';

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
  const pathMatch = pathname.match(/^\/r\/([^/?#]+)/i);
  const pathSlug = pathMatch ? decodeURIComponent(pathMatch[1]).trim() : '';

  const KNOWN_STATIC_PATHS = new Set([
    '/', '/index', '/index.html',
    '/super-admin', '/super-admin.html',
    '/super-admin/handbook', '/handbook', '/handbook.html',
    '/admin', '/admin.html',
    '/manager', '/manager.html',
    '/kitchen', '/kitchen.html',
    '/counter', '/counter.html',
    '/book', '/book.html',
    '/demo', '/demo.html'
  ]);

  let subSlug = '';
  if (cleanHost.endsWith(`.${SAAS_MAIN_DOMAIN}`)) {
    subSlug = cleanHost.slice(0, -(SAAS_MAIN_DOMAIN.length + 1));
  } else if (cleanHost.endsWith('.localhost')) {
    subSlug = cleanHost.slice(0, -'.localhost'.length);
  }

  const isPlatformHost =
    cleanHost === SAAS_MAIN_DOMAIN ||
    cleanHost === 'localhost' ||
    cleanHost === '127.0.0.1' ||
    cleanHost.endsWith(`.${SAAS_MAIN_DOMAIN}`) ||
    cleanHost.endsWith('.localhost') ||
    cleanHost.endsWith('.run.app') ||
    cleanHost.endsWith('.web.app') ||
    cleanHost.endsWith('.firebaseapp.com') ||
    cleanHost.endsWith('.netlify.app') ||
    cleanHost.endsWith('.netlify.live') ||
    cleanHost.endsWith('.vercel.app') ||
    cleanHost.endsWith('.pages.dev');

  if (subSlug && !subSlug.includes('.')) {
    return { explicit: true, type: 'subdomain', host: cleanHost, slug: subSlug.toLowerCase(), query: qRest, customHost: '' };
  }
  if (pathSlug) {
    return { explicit: true, type: 'path', host: cleanHost, slug: pathSlug.toLowerCase(), query: qRest, customHost: '' };
  }
  if (qRest) {
    return { explicit: true, type: 'query', host: cleanHost, slug: qRest.toLowerCase(), query: qRest, customHost: '' };
  }
  if (!KNOWN_STATIC_PATHS.has(normPath.toLowerCase())) {
    const singleSeg = normPath.match(/^\/([^/]+)$/);
    if (singleSeg) {
      return { explicit: true, type: 'path', host: cleanHost, slug: decodeURIComponent(singleSeg[1]).trim().toLowerCase(), query: qRest, customHost: '' };
    }
    return { explicit: true, type: 'notFound', host: cleanHost, slug: normPath, query: qRest, customHost: '' };
  }
  if (cleanHost && !isPlatformHost) {
    return { explicit: true, type: 'customDomain', host: cleanHost, slug: '', query: '', customHost: cleanHost };
  }
  if (cleanHost === SAAS_MAIN_DOMAIN) {
    return { explicit: true, type: 'mainRoot', host: cleanHost, slug: '', query: '', customHost: '' };
  }
  return { explicit: false, type: 'none', host: cleanHost, slug: '', query: '', customHost: '' };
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

  // 2. Subdomain match: {slug}.myqrorder.com (strict priority #2)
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

  // 2. Subdomain match: {slug}.myqrorder.com
  if (hint.type === 'subdomain') {
    const bySub = restaurants.find(r => matchSlugOrName(r, hint.slug));
    if (bySub) {
      clearRestaurantSwitchCache(bySub.id);
      return { found: true, restaurant: bySub, matchedBy: 'subdomain', hint };
    }
    return { found: false, restaurant: null, matchedBy: 'subdomain', hint, reason: `Subdomain "${hint.slug}.${SAAS_MAIN_DOMAIN}" is not registered.` };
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

  // 6. Main domain root (myqrorder.com/) with no restaurant slug/param
  if (hint.type === 'mainRoot') {
    return { found: false, restaurant: null, matchedBy: 'mainRoot', hint, reason: 'Specify a restaurant subdomain, /r/{slug}, or ?restaurant= parameter.' };
  }

  // 7. Platform root (/) only: NEVER override an explicit slug/subdomain/query/customDomain
  if (allowDefaultOnPlatform) {
    const activeId = getActiveRestaurantId();
    const byActive = restaurants.find(r => r.id === activeId && r.isActive !== false) || restaurants.find(r => r.isActive !== false) || restaurants[0] || null;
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
  const slug = restaurant?.slug || restaurant?.id || 'annapurna';
  if (currentOrigin && currentOrigin.includes(SAAS_MAIN_DOMAIN)) {
    return `https://${slug}.${SAAS_MAIN_DOMAIN}`;
  }
  if (currentOrigin && currentOrigin.startsWith('http')) {
    return `${currentOrigin.replace(/\/$/, '')}/r/${encodeURIComponent(slug)}`;
  }
  return `https://${slug}.${SAAS_MAIN_DOMAIN}`;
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

export const DEMO_RESTAURANT_ID = 'demo_restaurant';

export function isDemoRestaurant(restOrId) {
  if (!restOrId) return false;
  if (typeof restOrId === 'string') return restOrId === DEMO_RESTAURANT_ID;
  return restOrId.id === DEMO_RESTAURANT_ID || String(restOrId.plan || '').toLowerCase() === 'demo' || String(restOrId.slug || '').toLowerCase() === 'demo';
}

export function isSubscriptionBlocked(restaurant) {
  if (!restaurant) return { blocked: false, reason: '' };
  if (isDemoRestaurant(restaurant) || String(restaurant.expiryDate || '').toLowerCase() === 'never') {
    return { blocked: false, reason: '' };
  }
  const today = getTodayYYYYMMDD();
  const st = (restaurant.status || 'active').toLowerCase();
  if (st === 'paused') {
    return { blocked: true, reason: 'Restaurant subscription is currently paused.' };
  }
  if (st === 'expired') {
    return { blocked: true, reason: 'Restaurant subscription has expired.' };
  }
  if (restaurant.expiryDate && restaurant.expiryDate < today) {
    return { blocked: true, reason: `Subscription expired on ${restaurant.expiryDate}.` };
  }
  return { blocked: false, reason: '' };
}

export function getEffectiveRestaurantStatus(restaurant) {
  if (!restaurant) return 'expired';
  if (isDemoRestaurant(restaurant) || String(restaurant.expiryDate || '').toLowerCase() === 'never') {
    return 'active';
  }
  const today = getTodayYYYYMMDD();
  const st = (restaurant.status || 'active').toLowerCase();
  if (st === 'paused' || st === 'expired') return st;
  if (restaurant.expiryDate && restaurant.expiryDate < today) return 'expired';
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

  const demoDishesSpec = [
    ['Paneer Tikka Masala', 'cat_demo_tandoor', 280, 320, 240, true, true, false, 'Medium', 'hot_kitchen', 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80', true],
    ['Hyderabadi Chicken Biryani', 'cat_demo_mains', 340, 380, 300, false, false, false, 'Spicy', 'hot_kitchen', 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80', true],
    ['Veg Dum Biryani', 'cat_demo_mains', 230, 260, 200, true, false, true, 'Medium', 'hot_kitchen', 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80', true],
    ['Crispy Chilli Paneer', 'cat_demo_starters', 240, 270, 210, true, false, false, 'Spicy', 'hot_kitchen', 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80', false],
    ['Chicken 65 Fry', 'cat_demo_starters', 310, 350, 275, false, false, false, 'Spicy', 'hot_kitchen', 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80', true],
    ['Tandoori Malai Broccoli', 'cat_demo_tandoor', 250, 290, 220, true, true, false, 'Mild', 'tandoor', 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80', false],
    ['Seekh Mutton Kebab', 'cat_demo_tandoor', 390, 440, 350, false, false, false, 'Spicy', 'tandoor', 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80', false],
    ['Dal Makhani Slow-Simmered', 'cat_demo_mains', 220, 250, 190, true, true, false, 'Mild', 'hot_kitchen', 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80', true],
    ['Butter Chicken Classic', 'cat_demo_mains', 350, 390, 310, false, false, false, 'Mild', 'hot_kitchen', 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80', true],
    ['Palak Paneer Homestyle', 'cat_demo_mains', 260, 290, 230, true, true, false, 'Medium', 'hot_kitchen', 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80', false],
    ['Punjabi Samosa Platter', 'cat_demo_starters', 120, 140, 99, true, true, true, 'Medium', 'hot_kitchen', 'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=600&q=80', false],
    ['Gobi Manchurian Dry', 'cat_demo_starters', 200, 230, 175, true, false, true, 'Medium', 'hot_kitchen', 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80', false],
    ['Garlic Butter Naan', 'cat_demo_breads', 75, 90, 60, true, false, false, 'Mild', 'tandoor', 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80', false],
    ['Tandoori Butter Roti', 'cat_demo_breads', 45, 55, 35, true, true, false, 'Mild', 'tandoor', 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80', false],
    ['Stuffed Aloo Kulcha', 'cat_demo_breads', 95, 110, 80, true, false, false, 'Mild', 'tandoor', 'https://images.unsplash.com/photo-1628294895950-9805252327bc?auto=format&fit=crop&w=600&q=80', false],
    ['Jeera Basmati Rice', 'cat_demo_mains', 150, 175, 130, true, true, true, 'Mild', 'hot_kitchen', 'https://images.unsplash.com/photo-1516714435131-44d6b64dc6a2?auto=format&fit=crop&w=600&q=80', false],
    ['Irani Cardamom Chai', 'cat_demo_beverages', 45, 55, 35, true, true, false, 'Mild', 'beverages', 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=600&q=80', false],
    ['Kesar Mango Lassi', 'cat_demo_beverages', 115, 135, 95, true, true, false, 'Mild', 'beverages', 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80', true],
    ['Fresh Mint Nimbu Pani', 'cat_demo_beverages', 70, 85, 55, true, true, true, 'Mild', 'beverages', 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80', false],
    ['Hot Gulab Jamun (2 pcs)', 'cat_demo_beverages', 95, 115, 80, true, true, false, 'Mild', 'beverages', 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=600&q=80', false]
  ];

  const menuItems = {};
  demoDishesSpec.forEach((d, idx) => {
    const id = `demo_item_${idx + 1}`;
    menuItems[id] = {
      id,
      restaurantId: rd,
      branchId: br,
      categoryId: d[1],
      name: d[0],
      description: `Chef-crafted ${d[0]} prepared fresh to order in our demo kitchen.`,
      price: d[2],
      mrp: d[3],
      happyHourPrice: d[4],
      isVeg: d[5],
      isJain: d[6],
      isVegan: d[7],
      spiceLevel: d[8],
      image: d[10],
      isTodaySpecial: d[11],
      tags: d[11] ? ['Bestseller', 'Demo Special'] : ['Popular'],
      addons: [{ name: 'Extra Dip / Chutney', price: 20 }, { name: 'Chef Spice Boost', price: 15 }],
      isAvailable: true,
      prepTime: 10 + (idx % 12),
      orderCount: 80 + ((20 - idx) * 7)
    };
  });

  const tables = {};
  for (let i = 1; i <= 10; i++) {
    const tNo = `T${i}`;
    const tid = `demo_${tNo}`;
    tables[tid] = {
      id: tid,
      restaurantId: rd,
      branchId: br,
      tableNo: tNo,
      capacity: i <= 2 ? 2 : i >= 9 ? 6 : 4,
      status: i === 2 ? 'occupied' : i === 3 ? 'preparing' : 'free',
      currentOrderId: i === 2 ? 'demo_ord_14' : i === 3 ? 'demo_ord_15' : '',
      qrCodeUrl: `https://demo.${SAAS_MAIN_DOMAIN}/?table=${tNo}&branch=${br}`
    };
  }

  const demoCusts = ['Aarav Mehta', 'Sneha Kapoor', 'Vikram Joshi', 'Meera Nair', 'Kabir Sharma', 'Divya Rao', 'Arjun Verma', 'Neha Reddy'];
  const payMethods = ['upi', 'card', 'cash'];
  const itemKeys = Object.keys(menuItems);
  const orders = {};
  for (let i = 1; i <= 15; i++) {
    const oId = `demo_ord_${i}`;
    const d1 = menuItems[itemKeys[(i * 2) % itemKeys.length]];
    const d2 = menuItems[itemKeys[(i * 3 + 5) % itemKeys.length]];
    const sub = d1.price * (1 + (i % 2)) + d2.price;
    const rawDisc = (i <= 2) ? Math.min(120, Math.round(sub * 0.2)) : 0;
    const gst = Math.round((sub - rawDisc) * 0.05);
    const total = Math.max(0, sub - rawDisc) + gst;
    const tNum = ((i - 1) % 10) + 1;
    const isLive = i >= 14;
    const status = i === 15 ? 'preparing' : i === 14 ? 'received' : (i % 3 === 0 ? 'served' : 'paid');
    const ageMs = isLive ? (16 - i) * 4 * 60 * 1000 : (16 - i) * 35 * 60 * 1000;
    orders[oId] = {
      id: oId,
      restaurantId: rd,
      branchId: br,
      tableNo: `T${tNum}`,
      tableId: `demo_T${tNum}`,
      kotNo: 900 + i,
      billNo: `INV-${1000 + i}`,
      items: [
        { itemId: d1.id, name: d1.name, qty: 1 + (i % 2), price: d1.price, addon: '', note: '', categoryId: d1.categoryId },
        { itemId: d2.id, name: d2.name, qty: 1, price: d2.price, addon: '', note: '', categoryId: d2.categoryId }
      ],
      subtotal: sub,
      gstAmount: gst,
      discount: rawDisc,
      couponCode: rawDisc > 0 ? 'DEMO20' : '',
      couponTitle: rawDisc > 0 ? '20% Off Demo Orders' : '',
      couponDiscount: rawDisc,
      happyHourDiscount: 0,
      packingCharge: 0,
      total,
      status,
      orderType: 'dine_in',
      paymentMethod: payMethods[i % 3],
      paymentStatus: isLive ? 'unpaid' : 'paid',
      customerName: demoCusts[i % demoCusts.length],
      customerPhone: `98000000${String(i).padStart(2, '0')}`,
      createdAt: now - ageMs
    };
  }

  return {
    restaurant: {
      id: rd,
      slug: 'demo',
      customDomain: '',
      name: 'Demo Bistro & Kitchen',
      city: 'Demo City',
      ownerName: 'Demo Manager',
      phone: '+91 90000 00000',
      email: 'demo@demo.com',
      plan: 'Demo',
      billingType: 'monthly',
      pricePerMonth: 0,
      startDate: today,
      expiryDate: 'never',
      status: 'active',
      isActive: true,
      createdBy: 'system',
      logo: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=200&q=80',
      address: 'Interactive Live Sandbox • Data Resets Daily',
      whatsapp: '919000000000',
      upiId: 'demobistro@okicici',
      gstin: '27DEMO0000A1Z5',
      fssai: '11524001000888',
      billFooterMessage: 'Thank you for dining at Demo Bistro! Visit again.',
      billFormat: 'a4',
      billCounter: 1015,
      currency: 'INR',
      isOpen: true,
      wifiPassword: 'DemoGuest@Free',
      themeColor: '#7C2D12',
      homepageTemplate: 'biryani_king',
      bannerImage: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1200&q=80',
      googleReviewUrl: 'https://g.page/r/demo-bistro/review',
      requireOtp: false,
      takeawayEnabled: true,
      packingCharge: 20,
      takeawayMinOrder: 100,
      reservationAdvance: 0,
      reservationSlots: ['12:30 PM', '01:30 PM', '07:00 PM', '08:00 PM', '09:00 PM'],
      blockedDates: []
    },
    branches: {
      [br]: { id: br, restaurantId: rd, name: 'Demo Flagship Branch', address: '100 Demo Street, Sandbox Plaza', phone: '+91 90000 00000', isActive: true }
    },
    categories: {
      cat_demo_starters: { id: 'cat_demo_starters', restaurantId: rd, branchId: br, name: 'Starters & Chaats', order: 1, isActive: true, station: 'hot_kitchen' },
      cat_demo_tandoor: { id: 'cat_demo_tandoor', restaurantId: rd, branchId: br, name: 'Tandoor Kebabs', order: 2, isActive: true, station: 'tandoor' },
      cat_demo_mains: { id: 'cat_demo_mains', restaurantId: rd, branchId: br, name: 'Biryanis & Curries', order: 3, isActive: true, station: 'hot_kitchen' },
      cat_demo_breads: { id: 'cat_demo_breads', restaurantId: rd, branchId: br, name: 'Breads & Rotis', order: 4, isActive: true, station: 'tandoor' },
      cat_demo_beverages: { id: 'cat_demo_beverages', restaurantId: rd, branchId: br, name: 'Chai, Lassi & Desserts', order: 5, isActive: true, station: 'beverages' }
    },
    menuItems,
    tables,
    orders,
    users: {
      demo_rest_manager: { uid: 'demo_rest_manager', role: 'manager', restaurantId: rd, branchId: '*', name: 'Demo Manager', email: 'demo@demo.com', passwordHash: '2e97c993d1fad09a4f6950050a829fefd42f967cd05b499a80162f6054a50cfd', phone: '9000000000', pin: '0000', isActive: true },
      demo_rest_kitchen: { uid: 'demo_rest_kitchen', role: 'kitchen', restaurantId: rd, branchId: br, name: 'Demo Kitchen Chef', email: 'kitchen@demo.com', phone: '9000000001', pin: '1111', isActive: true },
      demo_rest_counter: { uid: 'demo_rest_counter', role: 'counter', restaurantId: rd, branchId: br, name: 'Demo Counter Cashier', email: 'counter@demo.com', phone: '9000000002', pin: '2222', isActive: true },
      demo_rest_waiter: { uid: 'demo_rest_waiter', role: 'waiter', restaurantId: rd, branchId: br, name: 'Demo Waiter Captain', email: 'waiter@demo.com', phone: '9000000003', pin: '3333', isActive: true }
    },
    settings: {
      [`payments_${rd}`]: {
        restaurantId: rd, razorpayKeyId: '', razorpayKeySecret: '', upiId: 'demobistro@okicici',
        upiName: 'Demo Bistro & Kitchen', paymentMode: 'dynamic', showUPIQRonBill: true,
        merchantName: 'Demo Bistro & Kitchen', enableUPI: true, enableCard: true, enableCash: true, gstPercent: 5, testMode: true
      },
      [`hours_${rd}`]: {
        restaurantId: rd, openTime: '09:00', closeTime: '23:30', happyHoursEnabled: true, happyHours: '15:00-17:00', happyHourDiscountPct: 15
      }
    },
    coupons: {
      demo_cpn_1: {
        id: 'demo_cpn_1', restaurantId: rd, code: 'DEMO20', title: '20% Off Demo Orders',
        discountType: 'percentage', discountValue: 20, minOrderAmount: 200, maxDiscount: 120,
        validFrom: addDaysYYYYMMDD(today, -5), validTo: addDaysYYYYMMDD(today, 365),
        usageLimit: 500, usedCount: 2, perCustomerLimit: 5,
        applicableItems: { scope: 'all', categoryIds: [], itemIds: [] },
        isActive: true, blockedBySuperAdmin: false, createdBy: 'demo_manager', createdAt: now
      },
      demo_cpn_2: {
        id: 'demo_cpn_2', restaurantId: rd, code: 'FREECHAI', title: 'Free Irani Cardamom Chai',
        discountType: 'freeItem', discountValue: 45, freeItemId: 'demo_item_17', freeItemName: 'Irani Cardamom Chai',
        minOrderAmount: 150, maxDiscount: 45,
        validFrom: addDaysYYYYMMDD(today, -5), validTo: addDaysYYYYMMDD(today, 365),
        usageLimit: 200, usedCount: 0, perCustomerLimit: 2,
        applicableItems: { scope: 'all', categoryIds: [], itemIds: [] },
        isActive: true, blockedBySuperAdmin: false, createdBy: 'demo_manager', createdAt: now
      },
      demo_cpn_3: {
        id: 'demo_cpn_3', restaurantId: rd, code: 'BOGOST', title: 'Buy 1 Get 1 on Starters & Chaats',
        discountType: 'bogo', discountValue: 100, minOrderAmount: 200, maxDiscount: 240,
        validFrom: addDaysYYYYMMDD(today, -5), validTo: addDaysYYYYMMDD(today, 365),
        usageLimit: 100, usedCount: 0, perCustomerLimit: 2,
        applicableItems: { scope: 'category', categoryIds: ['cat_demo_starters'], itemIds: [] },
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
  const baseDomain = (typeof window !== 'undefined' && window.location.origin !== 'null' && !window.location.origin.startsWith('file'))
    ? window.location.origin
    : 'https://shree-annapurna.web.app';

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
      T1: { id: 'T1', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T1', capacity: 2, status: 'free', currentOrderId: '', qrCodeUrl: `https://annapurna.${SAAS_MAIN_DOMAIN}/?table=T1&branch=br_banjara` },
      T2: { id: 'T2', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T2', capacity: 4, status: 'occupied', currentOrderId: 'ord_demo_101', qrCodeUrl: `https://annapurna.${SAAS_MAIN_DOMAIN}/?table=T2&branch=br_banjara` },
      T3: { id: 'T3', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T3', capacity: 4, status: 'preparing', currentOrderId: 'ord_demo_102', qrCodeUrl: `https://annapurna.${SAAS_MAIN_DOMAIN}/?table=T3&branch=br_banjara` },
      T4: { id: 'T4', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T4', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `https://annapurna.${SAAS_MAIN_DOMAIN}/?table=T4&branch=br_banjara` },
      T5: { id: 'T5', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T5', capacity: 6, status: 'free', currentOrderId: '', qrCodeUrl: `https://annapurna.${SAAS_MAIN_DOMAIN}/?table=T5&branch=br_banjara` },
      T6: { id: 'T6', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T6', capacity: 6, status: 'free', currentOrderId: '', qrCodeUrl: `https://annapurna.${SAAS_MAIN_DOMAIN}/?table=T6&branch=br_banjara` },
      T7: { id: 'T7', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T7', capacity: 2, status: 'free', currentOrderId: '', qrCodeUrl: `https://annapurna.${SAAS_MAIN_DOMAIN}/?table=T7&branch=br_banjara` },
      T8: { id: 'T8', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T8', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `https://annapurna.${SAAS_MAIN_DOMAIN}/?table=T8&branch=br_banjara` },
      T9: { id: 'T9', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T9', capacity: 8, status: 'free', currentOrderId: '', qrCodeUrl: `https://annapurna.${SAAS_MAIN_DOMAIN}/?table=T9&branch=br_banjara` },
      T10: { id: 'T10', restaurantId: r1, branchId: 'br_banjara', tableNo: 'T10', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `https://annapurna.${SAAS_MAIN_DOMAIN}/?table=T10&branch=br_banjara` },
      J_T1: { id: 'J_T1', restaurantId: r1, branchId: 'br_jadcherla', tableNo: 'T1', capacity: 4, status: 'occupied', currentOrderId: 'ord_jdc_101', qrCodeUrl: `https://annapurna.${SAAS_MAIN_DOMAIN}/?table=T1&branch=br_jadcherla` },
      J_T2: { id: 'J_T2', restaurantId: r1, branchId: 'br_jadcherla', tableNo: 'T2', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `https://annapurna.${SAAS_MAIN_DOMAIN}/?table=T2&branch=br_jadcherla` },
      J_T3: { id: 'J_T3', restaurantId: r1, branchId: 'br_jadcherla', tableNo: 'T3', capacity: 6, status: 'free', currentOrderId: '', qrCodeUrl: `https://annapurna.${SAAS_MAIN_DOMAIN}/?table=T3&branch=br_jadcherla` },
      J_T4: { id: 'J_T4', restaurantId: r1, branchId: 'br_jadcherla', tableNo: 'T4', capacity: 6, status: 'free', currentOrderId: '', qrCodeUrl: `https://annapurna.${SAAS_MAIN_DOMAIN}/?table=T4&branch=br_jadcherla` },
      M_T1: { id: 'M_T1', restaurantId: r1, branchId: 'br_madhapur', tableNo: 'T1', capacity: 2, status: 'free', currentOrderId: '', qrCodeUrl: `https://annapurna.${SAAS_MAIN_DOMAIN}/?table=T1&branch=br_madhapur` },
      M_T2: { id: 'M_T2', restaurantId: r1, branchId: 'br_madhapur', tableNo: 'T2', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `https://annapurna.${SAAS_MAIN_DOMAIN}/?table=T2&branch=br_madhapur` },
      D_T1: { id: 'D_T1', restaurantId: r2, branchId: 'br_dakshin_main', tableNo: 'T1', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `https://dakshinspice.${SAAS_MAIN_DOMAIN}/?table=T1&branch=br_dakshin_main` },
      D_T2: { id: 'D_T2', restaurantId: r2, branchId: 'br_dakshin_main', tableNo: 'T2', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `https://dakshinspice.${SAAS_MAIN_DOMAIN}/?table=T2&branch=br_dakshin_main` },
      R_T1: { id: 'R_T1', restaurantId: r3, branchId: 'br_royal_main', tableNo: 'T1', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `https://royaltandoor.${SAAS_MAIN_DOMAIN}/?table=T1&branch=br_royal_main` },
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
      }
    },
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
      '1. Single Firebase Project Setup: Create ONE Firebase project for MyQRorder SaaS. Enable Firestore Database, Authentication (Email/Password + Google), and Firebase Hosting.',
      '2. Deploy Security Rules & Hosting: Run `firebase deploy --only firestore:rules,hosting` from the project root.',
      '3. Subdomain & Custom Domain DNS: Point wildcard `*.myqrorder.com` and root `myqrorder.com` to Firebase Hosting. For Pro restaurant custom domains, add the domain under Firebase Console > Hosting > Add custom domain (Auto SSL via Let\'s Encrypt).',
      '4. First-Time Data Seed: Open `/super-admin`, connect Firebase Config under Firebase, Users & Backup, and click Seed Multi-Tenant Sample Data.'
    ].join('\n\n'),
    superAdminGuide: [
      '1. Dashboard KPIs: Monitor Total Restaurants, Active, Trial, Expired/Paused counts, and Monthly Revenue (MRR excluding Demo Bistro).',
      '2. Onboarding Tenants: Click + Create Restaurant to auto-provision a default branch, tables T1–T10, starter category, payment/hours settings, and manager account.',
      '3. Impersonation: Click Manage on any restaurant row to open its Manager panel without needing its password, then click Back to Super Admin when finished.',
      '4. Billing & Renewals: Use Renew (+30/+90/+365 days), Payments -> Mark as Paid (UPI/Cash/Card/Razorpay), or Send WhatsApp Reminder. Configure Razorpay & UPI under Settings > Payment Gateway.',
      '5. Demo Sandbox Control: Click Reset Demo Restaurant anytime to wipe sandbox orders and restore the 20 dishes, T1–T10, 4 demo staff logins, and 15 report orders.'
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
      '2. Tenant Resolution Order: Every page resolves the active tenant strictly by 1) customDomain match, 2) `{slug}.myqrorder.com` subdomain, 3) `/r/{slug}` path fallback.',
      '3. Zero-Cost Spark Efficiency: Filtered `where(\'restaurantId\', \'==\', ...)` listeners and client-side image compression keep daily Firestore reads/writes minimal.'
    ].join('\n\n')
  };
}

function mergeDemoIntoDb(db, overwriteDemo = false) {
  const demo = buildDemoRestaurantSeed();
  if (!db.restaurants) db.restaurants = {};
  if (overwriteDemo || !db.restaurants[DEMO_RESTAURANT_ID]) {
    db.restaurants[DEMO_RESTAURANT_ID] = demo.restaurant;
  }
  const cols = ['branches', 'categories', 'menuItems', 'tables', 'orders', 'users', 'settings', 'coupons'];
  for (const col of cols) {
    if (!db[col]) db[col] = {};
    if (overwriteDemo) {
      for (const [k, v] of Object.entries(db[col])) {
        if (v?.restaurantId === DEMO_RESTAURANT_ID || k.endsWith(`_${DEMO_RESTAURANT_ID}`)) {
          delete db[col][k];
        }
      }
    }
    for (const [k, v] of Object.entries(demo[col])) {
      if (overwriteDemo || !db[col][k]) db[col][k] = v;
    }
  }
  if (overwriteDemo) {
    for (const extraCol of ['takeawayOrders', 'reservations', 'reviews']) {
      if (!db[extraCol]) db[extraCol] = {};
      for (const [k, v] of Object.entries(db[extraCol])) {
        if (v?.restaurantId === DEMO_RESTAURANT_ID) delete db[extraCol][k];
      }
    }
    if (db.tableCarts) {
      for (const k of Object.keys(db.tableCarts)) {
        if (k.startsWith(`${DEMO_RESTAURANT_ID}_`)) delete db.tableCarts[k];
      }
    }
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
      if (!parsed.restaurants || !parsed.restaurants[DEMO_RESTAURANT_ID]) {
        mergeDemoIntoDb(parsed, false);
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
            r.billCounter = r.id === 'rest_annapurna_hyd' ? 1006 : r.id === DEMO_RESTAURANT_ID ? 1015 : 1000;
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
    const safePartial = { ...partial, status: 'active', plan: 'Demo', expiryDate: 'never', pricePerMonth: 0 };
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

export async function resetDemoRestaurant() {
  const demo = buildDemoRestaurantSeed();
  if (!fb) {
    const localDb = getLocalDb();
    mergeDemoIntoDb(localDb, true);
    saveLocalDb(localDb);
    notifyLocalListeners();
    return { ok: true, items: Object.keys(demo.menuItems).length, orders: Object.keys(demo.orders).length };
  }
  const { db, fs } = fb;
  const scopedCols = ['orders', 'takeawayOrders', 'reservations', 'reviews', 'menuItems', 'categories', 'tables', 'branches', 'users', 'coupons'];
  for (const col of scopedCols) {
    const q = fs.query(fs.collection(db, col), fs.where('restaurantId', '==', DEMO_RESTAURANT_ID));
    const snap = await fs.getDocs(q);
    for (const d of snap.docs) {
      await fs.deleteDoc(fs.doc(db, col, d.id));
    }
  }
  await setDocument('restaurants', DEMO_RESTAURANT_ID, demo.restaurant, false);
  for (const col of ['branches', 'categories', 'menuItems', 'tables', 'orders', 'users', 'settings', 'coupons']) {
    for (const [docId, val] of Object.entries(demo[col])) {
      await setDocument(col, docId, val, false);
    }
  }
  return { ok: true, items: Object.keys(demo.menuItems).length, orders: Object.keys(demo.orders).length };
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

  const qrBase = cleanDomain ? `https://${cleanDomain}` : `https://${cleanSlug}.${SAAS_MAIN_DOMAIN}`;
  for (let i = 1; i <= 10; i++) {
    const tNo = `T${i}`;
    await setDocument('tables', `${brId}_${tNo}`, {
      id: `${brId}_${tNo}`, restaurantId: rId, branchId: brId, tableNo: tNo,
      capacity: i <= 2 ? 2 : i >= 9 ? 6 : 4, status: 'free', currentOrderId: '',
      qrCodeUrl: `${qrBase}/?table=${tNo}&branch=${brId}`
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

// Per-restaurant auto-increment Bill No (e.g. INV-1001)
export async function reserveNextBillNo(restaurantId, fallbackOrders = []) {
  if (fb && restaurantId) {
    try {
      const { db, fs } = fb;
      const ref = fs.doc(db, 'restaurants', restaurantId);
      let nextSeq = 1001;
      await fs.runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        const cur = snap.exists() ? (Number(snap.data().billCounter) || 1000) : 1000;
        nextSeq = cur + 1;
        tx.update(ref, { billCounter: nextSeq });
      });
      trackSparkOp('read', 1);
      trackSparkOp('write', 1);
      return `INV-${nextSeq}`;
    } catch (err) {
      console.warn('Bill counter transaction fallback:', err);
    }
  }
  const localDb = getLocalDb();
  const rest = localDb.restaurants?.[restaurantId];
  if (rest) {
    const nextSeq = (Number(rest.billCounter) || 1000) + 1;
    rest.billCounter = nextSeq;
    saveLocalDb(localDb);
    notifyLocalListeners();
    return `INV-${nextSeq}`;
  }
  const nums = (fallbackOrders || [])
    .map(o => Number(String(o.billNo || '').replace(/\D/g, '')) || 0)
    .filter(n => n >= 1000);
  const next = (nums.length ? Math.max(...nums) : 1000) + 1;
  return `INV-${next}`;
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
