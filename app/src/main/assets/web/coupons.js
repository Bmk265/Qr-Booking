/**
 * Multi-Tenant Coupons, Discounts & Happy Hours Auto-Discount Engine
 * Pure ES module (works identically in Browser & Node unit verification)
 */

export function normalizeCouponCode(code) {
  return String(code || '').trim().toUpperCase().replace(/\s+/g, '');
}

export function getTodayStr(nowDate = new Date()) {
  return new Date(nowDate.getTime() - nowDate.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function parseHappyHourRange(happyHoursStr = '') {
  const raw = String(happyHoursStr || '').trim();
  if (!raw || !raw.includes('-')) return { start: '', end: '', valid: false };
  const parts = raw.split('-').map(s => s.trim());
  if (parts.length !== 2) return { start: '', end: '', valid: false };
  const timeRe = /^([01]?\d|2[0-3]):([0-5]\d)$/;
  if (!timeRe.test(parts[0]) || !timeRe.test(parts[1])) {
    return { start: '', end: '', valid: false };
  }
  const pad = (t) => t.split(':').map(p => p.padStart(2, '0')).join(':');
  return { start: pad(parts[0]), end: pad(parts[1]), valid: true };
}

export function isHappyHourActiveNow(hoursSettings, nowDate = new Date()) {
  if (!hoursSettings || hoursSettings.happyHoursEnabled === false) return false;
  const parsed = parseHappyHourRange(hoursSettings.happyHours);
  if (!parsed.valid) return false;
  const [sh, sm] = parsed.start.split(':').map(Number);
  const [eh, em] = parsed.end.split(':').map(Number);
  const startMin = sh * 60 + sm;
  const endMin = eh * 60 + em;
  const curMin = nowDate.getHours() * 60 + nowDate.getMinutes();
  if (startMin <= endMin) {
    return curMin >= startMin && curMin <= endMin;
  }
  // Overnight happy hour support (e.g. 22:00-01:00)
  return curMin >= startMin || curMin <= endMin;
}

export function getHappyHourDiscount(subtotal, hoursSettings, nowDate = new Date()) {
  const sub = Math.max(0, Number(subtotal) || 0);
  const pct = Math.max(0, Math.min(95, Number(hoursSettings?.happyHourDiscountPct) || 0));
  const active = isHappyHourActiveNow(hoursSettings, nowDate);
  if (!active || pct <= 0 || sub <= 0) {
    return { active, pct, amount: 0, range: hoursSettings?.happyHours || '' };
  }
  const amount = Math.min(sub, Math.round(sub * (pct / 100)));
  return { active: true, pct, amount, range: hoursSettings?.happyHours || '' };
}

export function normalizeApplicableItems(applicableItems) {
  if (!applicableItems || applicableItems === 'all') {
    return { scope: 'all', categoryIds: [], itemIds: [] };
  }
  if (typeof applicableItems === 'string') {
    return { scope: applicableItems === 'category' || applicableItems === 'itemIds' ? applicableItems : 'all', categoryIds: [], itemIds: [] };
  }
  const scope = ['all', 'category', 'itemIds'].includes(applicableItems.scope) ? applicableItems.scope : 'all';
  const categoryIds = Array.isArray(applicableItems.categoryIds)
    ? applicableItems.categoryIds.filter(Boolean)
    : applicableItems.categoryId ? [applicableItems.categoryId] : [];
  const itemIds = Array.isArray(applicableItems.itemIds) ? applicableItems.itemIds.filter(Boolean) : [];
  return { scope, categoryIds, itemIds };
}

export function getEligibleCartItems(coupon, cartItems = [], menuItems = []) {
  const spec = normalizeApplicableItems(coupon?.applicableItems);
  if (spec.scope === 'all') return cartItems;
  const menuMap = new Map((menuItems || []).map(m => [m.id, m]));
  return (cartItems || []).filter(ci => {
    const catId = ci.categoryId || menuMap.get(ci.itemId)?.categoryId || '';
    if (spec.scope === 'category') {
      return spec.categoryIds.includes(catId);
    }
    if (spec.scope === 'itemIds') {
      return spec.itemIds.includes(ci.itemId);
    }
    return true;
  });
}

export function formatCouponBadge(coupon) {
  if (!coupon) return '';
  const type = coupon.discountType || 'percentage';
  const val = Number(coupon.discountValue) || 0;
  if (type === 'percentage') {
    const cap = Number(coupon.maxDiscount) > 0 ? ` (up to ₹${Math.round(Number(coupon.maxDiscount))})` : '';
    return `${val}% OFF${cap}`;
  }
  if (type === 'flat') return `FLAT ₹${Math.round(val)} OFF`;
  if (type === 'freeItem') return coupon.freeItemName ? `FREE ${coupon.freeItemName}` : `FREE ITEM (₹${Math.round(val)})`;
  if (type === 'bogo') return 'BUY 1 GET 1 FREE';
  return `${val} OFF`;
}

export function validateAndCalculateCoupon({
  coupon,
  code,
  coupons = [],
  cartItems = [],
  menuItems = [],
  pastOrders = [],
  customerPhone = '',
  nowDate = new Date()
} = {}) {
  const cleanCode = normalizeCouponCode(code || coupon?.code);
  const target = coupon || (coupons || []).find(c => normalizeCouponCode(c.code) === cleanCode);

  if (!cleanCode || !target) {
    return { valid: false, error: `Invalid coupon code "${cleanCode || ''}".`, coupon: null, discountAmount: 0, freeItemNote: '' };
  }
  if (target.blockedBySuperAdmin) {
    return { valid: false, error: 'This coupon has been blocked by platform admin.', coupon: target, discountAmount: 0, freeItemNote: '' };
  }
  if (target.isActive === false) {
    return { valid: false, error: `Coupon ${target.code} is currently inactive.`, coupon: target, discountAmount: 0, freeItemNote: '' };
  }

  const today = getTodayStr(nowDate);
  if (target.validFrom && today < target.validFrom) {
    return { valid: false, error: `Coupon ${target.code} starts on ${target.validFrom}.`, coupon: target, discountAmount: 0, freeItemNote: '' };
  }
  if (target.validTo && today > target.validTo) {
    return { valid: false, error: `Coupon ${target.code} expired on ${target.validTo}.`, coupon: target, discountAmount: 0, freeItemNote: '' };
  }

  const usageLimit = Number(target.usageLimit) || 0;
  const usedCount = Number(target.usedCount) || 0;
  if (usageLimit > 0 && usedCount >= usageLimit) {
    return { valid: false, error: `Coupon ${target.code} has reached its max usage limit.`, coupon: target, discountAmount: 0, freeItemNote: '' };
  }

  const perCustLimit = Number(target.perCustomerLimit) || 0;
  const cleanPhone = String(customerPhone || '').replace(/\D/g, '').slice(-10);
  if (perCustLimit > 0 && cleanPhone.length === 10) {
    const custUses = (pastOrders || []).filter(o => {
      if (!o || o.status === 'cancelled') return false;
      const op = String(o.customerPhone || o.phone || '').replace(/\D/g, '').slice(-10);
      return op === cleanPhone && normalizeCouponCode(o.couponCode) === cleanCode;
    }).length;
    if (custUses >= perCustLimit) {
      return { valid: false, error: `Per-customer limit reached (${custUses}/${perCustLimit} uses for ${cleanPhone}).`, coupon: target, discountAmount: 0, freeItemNote: '' };
    }
  }

  const totalSubtotal = (cartItems || []).reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.qty) || 1), 0);
  if (totalSubtotal <= 0) {
    return { valid: false, error: 'Add items to your cart before applying a coupon.', coupon: target, discountAmount: 0, freeItemNote: '' };
  }

  const minOrd = Number(target.minOrderAmount) || 0;
  if (totalSubtotal < minOrd) {
    return { valid: false, error: `Minimum order ₹${Math.round(minOrd)} required (add ₹${Math.ceil(minOrd - totalSubtotal)} more).`, coupon: target, discountAmount: 0, freeItemNote: '' };
  }

  const eligibleItems = getEligibleCartItems(target, cartItems, menuItems);
  const eligibleSubtotal = eligibleItems.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.qty) || 1), 0);
  if (!eligibleItems.length || eligibleSubtotal <= 0) {
    return { valid: false, error: `Coupon ${target.code} does not apply to items currently in your cart.`, coupon: target, discountAmount: 0, freeItemNote: '' };
  }

  const dtype = target.discountType || 'percentage';
  const dval = Math.max(0, Number(target.discountValue) || 0);
  const maxDisc = Number(target.maxDiscount) || 0;
  let discountAmount = 0;
  let freeItemNote = '';

  if (dtype === 'percentage') {
    discountAmount = Math.round(eligibleSubtotal * (dval / 100));
    if (maxDisc > 0) discountAmount = Math.min(discountAmount, maxDisc);
    discountAmount = Math.min(discountAmount, eligibleSubtotal);
  } else if (dtype === 'flat') {
    discountAmount = Math.min(eligibleSubtotal, dval);
    if (maxDisc > 0) discountAmount = Math.min(discountAmount, maxDisc);
  } else if (dtype === 'freeItem') {
    const inCartFree = target.freeItemId ? eligibleItems.find(i => i.itemId === target.freeItemId) : null;
    const menuRef = target.freeItemId ? (menuItems || []).find(m => m.id === target.freeItemId) : null;
    const freeVal = inCartFree
      ? Number(inCartFree.price) || dval
      : (dval > 0 ? dval : Number(menuRef?.price || 0));
    discountAmount = Math.min(totalSubtotal, freeVal);
    if (maxDisc > 0) discountAmount = Math.min(discountAmount, maxDisc);
    const label = target.freeItemName || inCartFree?.name || menuRef?.name || 'Complimentary Item';
    freeItemNote = inCartFree ? `FREE ITEM APPLIED: ${label}` : `COMPLIMENTARY: ${label}`;
  } else if (dtype === 'bogo') {
    const unitPrices = [];
    for (const it of eligibleItems) {
      const q = Math.max(1, Number(it.qty) || 1);
      const p = Math.max(0, Number(it.price) || 0);
      for (let k = 0; k < q; k++) unitPrices.push(p);
    }
    if (unitPrices.length < 2) {
      return { valid: false, error: `Buy 1 Get 1 requires at least 2 eligible items in cart.`, coupon: target, discountAmount: 0, freeItemNote: '' };
    }
    unitPrices.sort((a, b) => b - a);
    let bogoDisc = 0;
    for (let i = 1; i < unitPrices.length; i += 2) {
      bogoDisc += unitPrices[i];
    }
    discountAmount = bogoDisc;
    if (maxDisc > 0) discountAmount = Math.min(discountAmount, maxDisc);
    discountAmount = Math.min(discountAmount, eligibleSubtotal);
    freeItemNote = `BOGO APPLIED (${Math.floor(unitPrices.length / 2)} free unit)`;
  }

  discountAmount = Math.max(0, Math.round(discountAmount));
  return {
    valid: true,
    error: '',
    coupon: target,
    discountAmount,
    freeItemNote,
    eligibleSubtotal
  };
}

export function roundMoney2(n) {
  return Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;
}

export function resolveTaxConfig(restaurant = {}, paymentSettings = {}) {
  const r = restaurant || {};
  const p = paymentSettings || {};
  const gstin = String(r.gstin || '').trim().toUpperCase();
  const fssai = String(r.fssai || '').trim();
  const fssaiExpiry = String(r.fssaiExpiry || '').trim();
  const pan = String(r.pan || '').trim().toUpperCase();
  const gstType = ['registered', 'composition', 'unregistered'].includes(r.gstType)
    ? r.gstType
    : 'registered';
  const taxCalculation = r.taxCalculation === 'exclusive' ? 'exclusive' : 'inclusive';
  const legacyPct = Number(p.gstPercent ?? 5);
  const defaultHalf = Number.isFinite(legacyPct) ? roundMoney2(legacyPct / 2) : 2.5;
  const cgstPercent = (r.cgstPercent !== undefined && r.cgstPercent !== '' && r.cgstPercent !== null)
    ? Math.max(0, Number(r.cgstPercent) || 0)
    : defaultHalf;
  const sgstPercent = (r.sgstPercent !== undefined && r.sgstPercent !== '' && r.sgstPercent !== null)
    ? Math.max(0, Number(r.sgstPercent) || 0)
    : defaultHalf;
  const igstPercent = (r.igstPercent !== undefined && r.igstPercent !== '' && r.igstPercent !== null)
    ? Math.max(0, Number(r.igstPercent) || 0)
    : 5;
  const serviceChargePercent = Math.max(0, Number(r.serviceChargePercent ?? 0) || 0);
  const packingCharge = Math.max(0, Number(r.packingCharge ?? 0) || 0);
  const showTaxOnBill = r.showTaxOnBill !== false;
  const billFooterMessage = String(r.billFooterMessage || 'Thank you, Visit Again').trim();
  return {
    gstin,
    fssai,
    fssaiExpiry,
    pan,
    gstType,
    taxCalculation,
    cgstPercent,
    sgstPercent,
    igstPercent,
    serviceChargePercent,
    packingCharge,
    showTaxOnBill,
    billFooterMessage
  };
}

export function calculateOrderTotals({
  items = [],
  orderType = 'dine_in',
  isOutOfState = false,
  gstPct = null,
  restaurant = null,
  paymentSettings = null,
  packingChargeCfg = null,
  couponResult = null,
  hoursSettings = null,
  manualDiscount = null,
  nowDate = new Date()
} = {}) {
  const cfg = resolveTaxConfig(restaurant || {}, paymentSettings || {});
  const itemsSubtotal = roundMoney2((items || []).reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.qty) || 1), 0));

  let couponDiscount = 0;
  let happyHourDiscount = 0;
  let hh = { active: false, pct: 0, amount: 0 };
  let totalDiscount = 0;

  if (manualDiscount !== null && manualDiscount !== undefined) {
    totalDiscount = Math.min(itemsSubtotal, Math.max(0, roundMoney2(manualDiscount)));
  } else {
    const rawCouponDisc = couponResult?.valid ? Math.max(0, roundMoney2(couponResult.discountAmount)) : 0;
    couponDiscount = Math.min(itemsSubtotal, rawCouponDisc);
    hh = getHappyHourDiscount(itemsSubtotal, hoursSettings, nowDate);
    happyHourDiscount = Math.min(Math.max(0, roundMoney2(itemsSubtotal - couponDiscount)), hh.amount);
    totalDiscount = Math.min(itemsSubtotal, roundMoney2(couponDiscount + happyHourDiscount));
  }

  const afterDiscount = Math.max(0, roundMoney2(itemsSubtotal - totalDiscount));
  const useIgst = (orderType === 'takeaway') && !!isOutOfState;
  const packRate = packingChargeCfg !== null && packingChargeCfg !== undefined
    ? Number(packingChargeCfg)
    : cfg.packingCharge;
  const packingCharge = (orderType === 'takeaway' && itemsSubtotal > 0) ? Math.max(0, roundMoney2(packRate)) : 0;
  const serviceChargePercent = cfg.serviceChargePercent;

  // Allow explicit gstPct override only if restaurant tax fields aren't explicitly set
  const hasExplicitRestRates = restaurant && (
    restaurant.cgstPercent !== undefined ||
    restaurant.sgstPercent !== undefined ||
    restaurant.igstPercent !== undefined ||
    restaurant.gstType !== undefined
  );
  const fallbackHalf = (gstPct !== null && gstPct !== undefined) ? roundMoney2(Number(gstPct) / 2) : cfg.cgstPercent;
  const baseCgstPct = hasExplicitRestRates ? cfg.cgstPercent : fallbackHalf;
  const baseSgstPct = hasExplicitRestRates ? cfg.sgstPercent : fallbackHalf;
  const baseIgstPct = cfg.igstPercent;

  let taxableSubtotal = afterDiscount;
  let cgstPercent = 0;
  let sgstPercent = 0;
  let igstPercent = 0;
  let cgstAmount = 0;
  let sgstAmount = 0;
  let igstAmount = 0;
  let gstAmount = 0;
  let effectiveGstPct = 0;
  let serviceChargeAmount = roundMoney2(afterDiscount * (serviceChargePercent / 100));
  let total = roundMoney2(afterDiscount + serviceChargeAmount + packingCharge);

  if (cfg.gstType === 'registered') {
    if (useIgst) {
      igstPercent = baseIgstPct;
      effectiveGstPct = igstPercent;
    } else {
      cgstPercent = baseCgstPct;
      sgstPercent = baseSgstPct;
      effectiveGstPct = roundMoney2(cgstPercent + sgstPercent);
    }

    if (cfg.taxCalculation === 'inclusive' && effectiveGstPct > 0) {
      taxableSubtotal = roundMoney2(afterDiscount / (1 + effectiveGstPct / 100));
      const totalTaxInside = Math.max(0, roundMoney2(afterDiscount - taxableSubtotal));
      if (useIgst) {
        igstAmount = totalTaxInside;
      } else {
        cgstAmount = roundMoney2(totalTaxInside * (cgstPercent / effectiveGstPct));
        sgstAmount = roundMoney2(totalTaxInside - cgstAmount);
      }
      gstAmount = roundMoney2(cgstAmount + sgstAmount + igstAmount);
      total = roundMoney2(afterDiscount + serviceChargeAmount + packingCharge);
    } else {
      taxableSubtotal = afterDiscount;
      if (useIgst) {
        igstAmount = roundMoney2(taxableSubtotal * (igstPercent / 100));
      } else {
        cgstAmount = roundMoney2(taxableSubtotal * (cgstPercent / 100));
        sgstAmount = roundMoney2(taxableSubtotal * (sgstPercent / 100));
      }
      gstAmount = roundMoney2(cgstAmount + sgstAmount + igstAmount);
      total = roundMoney2(taxableSubtotal + gstAmount + serviceChargeAmount + packingCharge);
    }
  }

  return {
    itemsSubtotal,
    subtotal: taxableSubtotal,
    grossSubtotal: itemsSubtotal,
    couponDiscount,
    happyHourDiscount,
    happyHourPct: hh.active ? hh.pct : 0,
    happyHourActive: hh.active,
    discount: totalDiscount,
    netAfterDiscount: afterDiscount,
    gstType: cfg.gstType,
    taxCalculation: cfg.taxCalculation,
    isOutOfState: useIgst,
    cgstPercent,
    sgstPercent,
    igstPercent,
    cgstAmount,
    sgstAmount,
    igstAmount,
    gstPct: effectiveGstPct,
    gstAmount,
    serviceChargePercent,
    serviceChargeAmount,
    packingCharge,
    showTaxOnBill: cfg.showTaxOnBill,
    total
  };
}

export function buildCouponUsageReport(coupons = [], orders = [], takeawayOrders = []) {
  const map = new Map();
  for (const c of coupons || []) {
    const code = normalizeCouponCode(c.code);
    if (!code) continue;
    map.set(code, {
      id: c.id,
      code,
      title: c.title || formatCouponBadge(c),
      isGlobal: c.restaurantId === null || c.restaurantId === '',
      isActive: c.isActive !== false && !c.blockedBySuperAdmin,
      blockedBySuperAdmin: !!c.blockedBySuperAdmin,
      timesUsed: 0,
      discountGiven: 0,
      couponRevenue: 0
    });
  }

  const allOrders = [...(orders || []), ...(takeawayOrders || [])].filter(o => o && o.status !== 'cancelled');
  for (const o of allOrders) {
    const code = normalizeCouponCode(o.couponCode);
    if (!code) continue;
    const entry = map.get(code) || {
      id: code,
      code,
      title: o.couponTitle || code,
      isGlobal: false,
      isActive: true,
      blockedBySuperAdmin: false,
      timesUsed: 0,
      discountGiven: 0,
      couponRevenue: 0
    };
    entry.timesUsed += 1;
    entry.discountGiven += Math.max(0, Number(o.couponDiscount ?? o.discount) || 0);
    entry.couponRevenue += Math.max(0, Number(o.total) || 0);
    map.set(code, entry);
  }

  return Array.from(map.values()).sort((a, b) => (b.timesUsed - a.timesUsed) || (b.couponRevenue - a.couponRevenue));
}
