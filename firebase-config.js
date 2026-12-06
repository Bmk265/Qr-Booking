/**
 * Firebase v10 Modular SDK + Dual-Mode Data Engine (Live Firestore/Auth/Storage + Instant Local Sync Mode)
 * Config is NEVER hardcoded — Admin configures via /admin.html > Firebase Setup (saved in localStorage).
 */

const LS_KEYS = {
  FIREBASE_CONFIG: 'annapurna_firebase_config',
  ACTIVE_RESTAURANT: 'annapurna_active_restaurant_id',
  LOCAL_DB: 'annapurna_local_db_v1',
  OFFLINE_QUEUE: 'annapurna_offline_queue',
  SPARK_USAGE: 'annapurna_spark_usage',
  DEMO_USER: 'annapurna_demo_user'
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

export function getActiveRestaurantId() {
  return localStorage.getItem(LS_KEYS.ACTIVE_RESTAURANT) || 'rest_annapurna_hyd';
}

export function setActiveRestaurantId(id) {
  localStorage.setItem(LS_KEYS.ACTIVE_RESTAURANT, id);
}

// Spark Plan Usage Meter (Free tier: 50k reads/day, 20k writes/day)
export function trackSparkOp(type, count = 1) {
  const today = new Date().toISOString().slice(0, 10);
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
  const today = new Date().toISOString().slice(0, 10);
  try {
    const saved = JSON.parse(localStorage.getItem(LS_KEYS.SPARK_USAGE) || '{}');
    if (saved.date === today) return saved;
  } catch (_) {}
  return { date: today, reads: 0, writes: 0 };
}

// Default Seed Dataset: "Shree Annapurna - Hyderabad"
export function buildDefaultSeedData() {
  const rId = 'rest_annapurna_hyd';
  const now = Date.now();
  const baseDomain = (typeof window !== 'undefined' && window.location.origin !== 'null' && !window.location.origin.startsWith('file'))
    ? window.location.origin
    : 'https://shree-annapurna.web.app';

  return {
    restaurants: {
      [rId]: {
        id: rId,
        name: 'Shree Annapurna - Hyderabad',
        logo: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=200&q=80',
        address: 'Road No. 12, Banjara Hills, Hyderabad, Telangana 500034',
        phone: '+91 98490 12345',
        whatsapp: '919849012345',
        upiId: 'annapurnahyd@okicici',
        gstin: '36AABCS1429B1ZS',
        currency: 'INR',
        isOpen: true,
        wifiPassword: 'Annapurna@Guest2026',
        themeColor: '#0F3D2E',
        googleReviewUrl: 'https://g.page/r/shree-annapurna-hyderabad/review',
        requireOtp: false,
        takeawayEnabled: true,
        packingCharge: 20,
        takeawayMinOrder: 150,
        reservationAdvance: 200,
        reservationSlots: ['12:30 PM', '01:30 PM', '07:00 PM', '08:00 PM', '09:00 PM'],
        blockedDates: []
      }
    },
    categories: {
      cat_starters: { id: 'cat_starters', restaurantId: rId, name: 'Starters & Chaats', order: 1, isActive: true, station: 'hot_kitchen', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=75' },
      cat_tandoor: { id: 'cat_tandoor', restaurantId: rId, name: 'Tandoor Kebabs', order: 2, isActive: true, station: 'tandoor', image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=400&q=75' },
      cat_biryani: { id: 'cat_biryani', restaurantId: rId, name: 'Hyderabadi Biryanis & Mains', order: 3, isActive: true, station: 'hot_kitchen', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=75' },
      cat_breads: { id: 'cat_breads', restaurantId: rId, name: 'Indian Breads', order: 4, isActive: true, station: 'tandoor', image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=400&q=75' },
      cat_beverages: { id: 'cat_beverages', restaurantId: rId, name: 'Chai, Lassi & Desserts', order: 5, isActive: true, station: 'beverages', image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=400&q=75' }
    },
    menuItems: {
      item_paneer_tikka: {
        id: 'item_paneer_tikka', restaurantId: rId, categoryId: 'cat_tandoor',
        name: 'Paneer Tikka', description: 'Char-grilled cottage cheese marinated in spiced hung curd, capsicum & onions.',
        price: 280, mrp: 320, happyHourPrice: 240,
        image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: true, isVegan: false, spiceLevel: 'Medium',
        tags: ['Bestseller', 'Tandoor'], addons: [{ name: 'Half (4 pcs)', price: -80 }, { name: 'Extra Mint Chutney', price: 20 }, { name: 'Extra Cheese Dip', price: 45 }],
        isAvailable: true, isTodaySpecial: true, prepTime: 15, orderCount: 142
      },
      item_chicken_65: {
        id: 'item_chicken_65', restaurantId: rId, categoryId: 'cat_starters',
        name: 'Chicken 65', description: 'Crispy Hyderabad-style spicy fried chicken tossed with curry leaves & green chillies.',
        price: 320, mrp: 360, happyHourPrice: 280,
        image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80',
        isVeg: false, isJain: false, isVegan: false, spiceLevel: 'Spicy',
        tags: ['Popular', 'Chef Special'], addons: [{ name: 'Boneless Upgrade', price: 40 }, { name: 'Extra Cashews', price: 35 }],
        isAvailable: true, isTodaySpecial: true, prepTime: 14, orderCount: 198
      },
      item_veg_biryani: {
        id: 'item_veg_biryani', restaurantId: rId, categoryId: 'cat_biryani',
        name: 'Veg Dum Biryani', description: 'Fragrant saffron basmati rice slow-cooked with seasonal vegetables, mirchi ka salan & raita.',
        price: 220, mrp: 250, happyHourPrice: 195,
        image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: false, isVegan: true, spiceLevel: 'Medium',
        tags: ['Popular', 'Dum Cooked'], addons: [{ name: 'Single Serve', price: -50 }, { name: 'Extra Mirchi Salan', price: 30 }, { name: 'Extra Paneer Cubes', price: 60 }],
        isAvailable: true, isTodaySpecial: true, prepTime: 18, orderCount: 165
      },
      item_hyd_chicken_biryani: {
        id: 'item_hyd_chicken_biryani', restaurantId: rId, categoryId: 'cat_biryani',
        name: 'Hyderabadi Chicken Dum Biryani', description: 'Authentic Nizam-style kacchi dum biryani layered with caramelized onions, mint & tender chicken.',
        price: 340, mrp: 380, happyHourPrice: 300,
        image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80',
        isVeg: false, isJain: false, isVegan: false, spiceLevel: 'Spicy',
        tags: ['Signature', 'Bestseller'], addons: [{ name: 'Double Masala', price: 30 }, { name: 'Extra Boiled Egg', price: 25 }, { name: 'Family Pack Upgrade', price: 280 }],
        isAvailable: true, isTodaySpecial: true, prepTime: 20, orderCount: 254
      },
      item_butter_naan: {
        id: 'item_butter_naan', restaurantId: rId, categoryId: 'cat_breads',
        name: 'Butter Naan', description: 'Soft leavened clay-oven flatbread brushed generously with melted Amul butter.',
        price: 60, mrp: 70, happyHourPrice: 50,
        image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: true, isVegan: false, spiceLevel: 'Mild',
        tags: ['Tandoor Fresh'], addons: [{ name: 'Garlic & Coriander', price: 20 }, { name: 'Stuffed Cheese', price: 45 }],
        isAvailable: true, isTodaySpecial: false, prepTime: 8, orderCount: 310
      },
      item_masala_chai: {
        id: 'item_masala_chai', restaurantId: rId, categoryId: 'cat_beverages',
        name: 'Irani Masala Chai', description: 'Slow-brewed Assam tea infused with crushed cardamom, ginger, cinnamon & creamy milk.',
        price: 40, mrp: 50, happyHourPrice: 30,
        image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: true, isVegan: false, spiceLevel: 'Mild',
        tags: ['Hyderabadi Classic'], addons: [{ name: 'Osmania Biscuits (2 pcs)', price: 25 }, { name: 'Extra Ginger', price: 0 }],
        isAvailable: true, isTodaySpecial: false, prepTime: 5, orderCount: 275
      },
      item_dal_tadka: {
        id: 'item_dal_tadka', restaurantId: rId, categoryId: 'cat_biryani',
        name: 'Yellow Dal Tadka', description: 'Creamy toor & moong lentils tempered with desi ghee, cumin, garlic & whole red chillies.',
        price: 190, mrp: 220, happyHourPrice: 170,
        image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: true, isVegan: true, spiceLevel: 'Mild',
        tags: ['Comfort Food', 'Jain Option'], addons: [{ name: 'Jain (No Onion/Garlic)', price: 0 }, { name: 'Extra Desi Ghee', price: 30 }],
        isAvailable: true, isTodaySpecial: false, prepTime: 12, orderCount: 118
      },
      item_gobi_manchurian: {
        id: 'item_gobi_manchurian', restaurantId: rId, categoryId: 'cat_starters',
        name: 'Crispy Gobi Manchurian', description: 'Golden cauliflower florets tossed in tangy Indo-Chinese garlic soy glaze.',
        price: 210, mrp: 240, happyHourPrice: 185,
        image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: false, isVegan: true, spiceLevel: 'Medium',
        tags: ['Vegan', 'Crispy'], addons: [{ name: 'Gravy Style', price: 20 }, { name: 'Extra Spring Onion', price: 0 }],
        isAvailable: true, isTodaySpecial: false, prepTime: 12, orderCount: 94
      },
      item_mango_lassi: {
        id: 'item_mango_lassi', restaurantId: rId, categoryId: 'cat_beverages',
        name: 'Banganapalli Mango Lassi', description: 'Thick churned sweet curd blended with fresh Telangana mango pulp & saffron strands.',
        price: 110, mrp: 130, happyHourPrice: 90,
        image: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: true, isVegan: false, spiceLevel: 'Mild',
        tags: ['Refreshing'], addons: [{ name: 'Dry Fruit Topping', price: 35 }],
        isAvailable: true, isTodaySpecial: true, prepTime: 5, orderCount: 130
      },
      item_gulab_jamun: {
        id: 'item_gulab_jamun', restaurantId: rId, categoryId: 'cat_beverages',
        name: 'Warm Gulab Jamun (2 pcs)', description: 'Melt-in-mouth khoya dumplings soaked in rose-cardamom sugar syrup.',
        price: 90, mrp: 110, happyHourPrice: 75,
        image: 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=600&q=80',
        isVeg: true, isJain: true, isVegan: false, spiceLevel: 'Mild',
        tags: ['Dessert'], addons: [{ name: 'With Vanilla Ice Cream', price: 50 }],
        isAvailable: true, isTodaySpecial: false, prepTime: 5, orderCount: 152
      }
    },
    tables: {
      T1: { id: 'T1', restaurantId: rId, tableNo: 'T1', capacity: 2, status: 'free', currentOrderId: '', qrCodeUrl: `${baseDomain}/index.html?table=T1` },
      T2: { id: 'T2', restaurantId: rId, tableNo: 'T2', capacity: 4, status: 'occupied', currentOrderId: 'ord_demo_101', qrCodeUrl: `${baseDomain}/index.html?table=T2` },
      T3: { id: 'T3', restaurantId: rId, tableNo: 'T3', capacity: 4, status: 'preparing', currentOrderId: 'ord_demo_102', qrCodeUrl: `${baseDomain}/index.html?table=T3` },
      T4: { id: 'T4', restaurantId: rId, tableNo: 'T4', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `${baseDomain}/index.html?table=T4` },
      T5: { id: 'T5', restaurantId: rId, tableNo: 'T5', capacity: 6, status: 'free', currentOrderId: '', qrCodeUrl: `${baseDomain}/index.html?table=T5` },
      T6: { id: 'T6', restaurantId: rId, tableNo: 'T6', capacity: 6, status: 'free', currentOrderId: '', qrCodeUrl: `${baseDomain}/index.html?table=T6` },
      T7: { id: 'T7', restaurantId: rId, tableNo: 'T7', capacity: 2, status: 'free', currentOrderId: '', qrCodeUrl: `${baseDomain}/index.html?table=T7` },
      T8: { id: 'T8', restaurantId: rId, tableNo: 'T8', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `${baseDomain}/index.html?table=T8` },
      T9: { id: 'T9', restaurantId: rId, tableNo: 'T9', capacity: 8, status: 'free', currentOrderId: '', qrCodeUrl: `${baseDomain}/index.html?table=T9` },
      T10: { id: 'T10', restaurantId: rId, tableNo: 'T10', capacity: 4, status: 'free', currentOrderId: '', qrCodeUrl: `${baseDomain}/index.html?table=T10` }
    },
    orders: {
      ord_demo_101: {
        id: 'ord_demo_101', restaurantId: rId, tableNo: 'T2', tableId: 'T2', kotNo: 101,
        items: [
          { itemId: 'item_paneer_tikka', name: 'Paneer Tikka', qty: 1, price: 280, addon: 'Extra Mint Chutney (+₹20)', note: 'Medium spice', categoryId: 'cat_tandoor' },
          { itemId: 'item_butter_naan', name: 'Butter Naan', qty: 3, price: 60, addon: '', note: '', categoryId: 'cat_breads' }
        ],
        subtotal: 480, gstAmount: 24, discount: 0, packingCharge: 0, total: 504,
        status: 'received', orderType: 'dine_in', paymentMethod: 'upi', paymentStatus: 'pending',
        customerName: 'Rohan Sharma', customerPhone: '9876543210', createdAt: now - 4 * 60 * 1000
      },
      ord_demo_102: {
        id: 'ord_demo_102', restaurantId: rId, tableNo: 'T3', tableId: 'T3', kotNo: 102,
        items: [
          { itemId: 'item_hyd_chicken_biryani', name: 'Hyderabadi Chicken Dum Biryani', qty: 2, price: 340, addon: '', note: 'Extra raita please', categoryId: 'cat_biryani' },
          { itemId: 'item_masala_chai', name: 'Irani Masala Chai', qty: 2, price: 40, addon: '', note: 'Less sugar', categoryId: 'cat_beverages' }
        ],
        subtotal: 760, gstAmount: 38, discount: 0, packingCharge: 0, total: 798,
        status: 'preparing', orderType: 'dine_in', paymentMethod: 'cash', paymentStatus: 'pending',
        customerName: 'Priya Reddy', customerPhone: '9123456780', createdAt: now - 12 * 60 * 1000
      }
    },
    takeawayOrders: {
      tk_demo_201: {
        id: 'tk_demo_201', orderId: 'TK-201', restaurantId: rId, kotNo: 201,
        customerName: 'Ananya Verma', phone: '9988776655',
        items: [
          { itemId: 'item_veg_biryani', name: 'Veg Dum Biryani', qty: 2, price: 220, addon: '', note: 'Pack raita separately', categoryId: 'cat_biryani' }
        ],
        pickupTime: 'asap', pickupDateTime: '',
        subtotal: 440, gstAmount: 22, packingCharge: 20, total: 482,
        status: 'preparing', paymentMethod: 'upi', paymentStatus: 'paid', createdAt: now - 7 * 60 * 1000
      }
    },
    reservations: {
      bk_demo_501: {
        id: 'bk_demo_501', bookingId: 'BK-501', restaurantId: rId,
        name: 'Vikram Deshmukh', phone: '9848098480',
        date: new Date().toISOString().slice(0, 10),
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
        happyHours: '15:00-18:00'
      },
      global: {
        defaultCurrency: 'INR',
        defaultGst: 5,
        defaultThemeColor: '#0F3D2E'
      }
    },
    users: {
      demo_admin: { uid: 'demo_admin', role: 'admin', name: 'Owner Admin', email: 'owner@annapurna.in', phone: '9849012345', isActive: true },
      demo_manager: { uid: 'demo_manager', role: 'manager', name: 'Karthik Rao (Manager)', email: 'manager@annapurna.in', phone: '9849012346', isActive: true },
      demo_kitchen: { uid: 'demo_kitchen', role: 'kitchen', name: 'Chef Ramesh', email: 'kitchen@annapurna.in', phone: '9849012347', isActive: true },
      demo_counter: { uid: 'demo_counter', role: 'counter', name: 'Captain Suresh', email: 'counter@annapurna.in', phone: '9849012348', isActive: true }
    },
    reviews: {
      rev_1: { id: 'rev_1', restaurantId: rId, orderId: 'ord_prev_99', tableNo: 'T5', rating: 5, comment: 'Authentic Hyderabadi Dum Biryani and super fast QR ordering!', createdAt: now - 3600 * 1000 }
    },
    tableCarts: {}
  };
}

function getLocalDb() {
  try {
    const raw = localStorage.getItem(LS_KEYS.LOCAL_DB);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  const seeded = buildDefaultSeedData();
  localStorage.setItem(LS_KEYS.LOCAL_DB, JSON.stringify(seeded));
  return seeded;
}

function saveLocalDb(db) {
  localStorage.setItem(LS_KEYS.LOCAL_DB, JSON.stringify(db));
  if (syncChannel) syncChannel.postMessage({ type: 'db_updated', ts: Date.now() });
}

// Runtime Firebase module container
let fb = null; // { app, db, auth, storage, firestoreFns, authFns, storageFns }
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

// Subscribe to a collection (filtered optionally by restaurantId)
export function subscribeCollection(colName, callback, filterRestaurantId = null) {
  if (fb) {
    const { db, fs } = fb;
    let q = fs.collection(db, colName);
    if (filterRestaurantId && ['categories', 'menuItems', 'tables', 'orders', 'takeawayOrders', 'reservations', 'reviews'].includes(colName)) {
      q = fs.query(q, fs.where('restaurantId', '==', filterRestaurantId));
    }
    return fs.onSnapshot(q, (snap) => {
      trackSparkOp('read', Math.max(1, snap.size));
      const list = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() }));
      callback(list);
    }, (err) => {
      console.warn(`Firestore listen error on ${colName}:`, err);
    });
  } else {
    const emit = (localDb) => {
      const map = localDb[colName] || {};
      let list = Object.values(map);
      if (filterRestaurantId && ['categories', 'menuItems', 'tables', 'orders', 'takeawayOrders', 'reservations', 'reviews'].includes(colName)) {
        list = list.filter(x => !x.restaurantId || x.restaurantId === filterRestaurantId);
      }
      callback(list);
    };
    const handler = (localDb) => emit(localDb);
    localListeners.add(handler);
    emit(getLocalDb());
    return () => localListeners.delete(handler);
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
  return setDocument(colName, docId, partial, true);
}

export async function deleteDocument(colName, docId) {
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
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayKots = existingOrders
    .filter(o => o.createdAt && new Date(o.createdAt).toISOString().slice(0, 10) === todayStr)
    .map(o => Number(o.kotNo) || 0);
  const maxKot = todayKots.length ? Math.max(...todayKots) : 100;
  return maxKot + 1;
}

// Image Compression + Firebase Storage Upload (with DataURL fallback if Storage unavailable)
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

// Seed Sample Data into Firestore (one-click from Admin/Manager)
export async function seedSampleDataToFirestore() {
  if (!fb) {
    const seeded = buildDefaultSeedData();
    saveLocalDb(seeded);
    notifyLocalListeners();
    return { ok: true, count: Object.keys(seeded.menuItems).length };
  }
  const seed = buildDefaultSeedData();
  const collections = ['restaurants', 'categories', 'menuItems', 'tables', 'orders', 'takeawayOrders', 'reservations', 'reviews'];
  for (const col of collections) {
    for (const [docId, val] of Object.entries(seed[col])) {
      await setDocument(col, docId, val, true);
    }
  }
  await setDocument('settings', 'payments', seed.settings.payments, true);
  await setDocument('settings', 'hours', seed.settings.hours, true);
  await setDocument('settings', 'global', seed.settings.global, true);
  return { ok: true, count: Object.keys(seed.menuItems).length };
}

// Auth Helpers (Email + Google + Phone OTP + Local Demo Staff fallback)
export function onAuthStateChangedListener(cb) {
  if (fb) {
    const { auth, authMod } = fb;
    return authMod.onAuthStateChanged(auth, async (user) => {
      if (!user) {
        cb(null);
        return;
      }
      let userDoc = null;
      try {
        const snap = await fb.fs.getDoc(fb.fs.doc(fb.db, 'users', user.uid));
        if (snap.exists()) userDoc = snap.data();
        else {
          // Check by email match in users collection
          const q = fb.fs.query(fb.fs.collection(fb.db, 'users'), fb.fs.where('email', '==', user.email || ''));
          const qs = await fb.fs.getDocs(q);
          if (!qs.empty) userDoc = qs.docs[0].data();
        }
      } catch (_) {}
      cb({
        uid: user.uid,
        email: user.email,
        phone: user.phoneNumber,
        name: userDoc?.name || user.displayName || user.email || user.phoneNumber || 'Staff',
        role: userDoc?.role || 'admin',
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
  if (!fb) throw new Error('Firebase not configured. Use Demo Staff Sign-In or configure Firebase in Admin.');
  const { auth, authMod } = fb;
  return await authMod.signInWithEmailAndPassword(auth, email, password);
}

export async function loginWithGoogle() {
  if (!fb) throw new Error('Firebase not configured. Use Demo Staff Sign-In or configure Firebase in Admin.');
  const { auth, authMod } = fb;
  const provider = new authMod.GoogleAuthProvider();
  return await authMod.signInWithPopup(auth, provider);
}

let activeConfirmationResult = null;
export async function sendPhoneOtp(phoneNumber, recaptchaContainerId) {
  if (!fb) {
    // Demo OTP fallback for local testing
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
  const match = Object.values(db.users || {}).find(u => u.role === role) || {
    uid: `demo_${role}`, role, name: `Demo ${role}`, email: `${role}@annapurna.in`, isActive: true
  };
  localStorage.setItem(LS_KEYS.DEMO_USER, JSON.stringify(match));
  return match;
}

export async function logoutUser() {
  localStorage.removeItem(LS_KEYS.DEMO_USER);
  if (fb) {
    await fb.authMod.signOut(fb.auth);
  }
}

export function getRawLocalSnapshot() {
  return getLocalDb();
}
