// Shared Multi-Tenant Bill / Invoice, GST Breakdown, UPI QR & PDF / Excel Export Engine

export function escBill(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

export function formatMoney(n) {
  const num = Number(n || 0);
  return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: num % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export function normalizePaymentStatus(status) {
  const s = String(status || '').trim().toLowerCase();
  if (s === 'paid') return 'paid';
  if (s === 'payment_pending' || s === 'payment pending') return 'payment_pending';
  return 'unpaid';
}

export function getPaymentStatusMeta(status) {
  const key = normalizePaymentStatus(status);
  if (key === 'paid') {
    return { key, label: 'Paid', upper: 'PAID', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
  }
  if (key === 'payment_pending') {
    return { key, label: 'Payment Pending', upper: 'PAYMENT PENDING', badgeClass: 'bg-amber-100 text-amber-900 border-amber-400' };
  }
  return { key, label: 'Unpaid', upper: 'UNPAID', badgeClass: 'bg-red-100 text-red-800 border-red-300' };
}

export function formatBillNo(seqOrStr) {
  if (typeof seqOrStr === 'string' && seqOrStr.trim()) return seqOrStr.trim();
  const n = Number(seqOrStr) || 1001;
  return `INV-${n}`;
}

export function getOrderBillNo(order = {}) {
  if (order.billNo && String(order.billNo).trim()) return String(order.billNo).trim();
  if (order.kotNo) return `INV-${order.kotNo}`;
  return `INV-${String(order.id || '1001').slice(-6).toUpperCase()}`;
}

export function getGoogleReviewUrl(restaurant = {}) {
  return String(restaurant?.googleReviewLink || restaurant?.googleReviewUrl || '').trim();
}

export function resolveUpiConfig(restaurant = {}, paymentSettings = {}) {
  const upiId = String(paymentSettings?.upiId || restaurant?.upiId || '').trim();
  const upiName = String(paymentSettings?.upiName || paymentSettings?.merchantName || restaurant?.name || 'Restaurant').trim();
  const paymentMode = paymentSettings?.paymentMode === 'static' ? 'static' : 'dynamic';
  const showUPIQRonBill = paymentSettings?.showUPIQRonBill !== false && paymentSettings?.enableUPI !== false && !!upiId;
  return { upiId, upiName, paymentMode, showUPIQRonBill };
}

/**
 * Generates UPI URI per spec:
 * - Static mode: upi://pay?pa={upiId}&pn={upiName}&cu=INR (NO amount param)
 * - Dynamic mode: upi://pay?pa={upiId}&pn={upiName}&am={total}&tn=Bill {billNo}&cu=INR
 */
export function buildUpiUri({ upiId, upiName = 'Restaurant', paymentMode = 'dynamic', total = 0, billNo = '' }) {
  const pa = String(upiId || '').trim();
  if (!pa) return '';
  const pn = String(upiName || 'Restaurant').trim();
  if (paymentMode === 'static') {
    return `upi://pay?pa=${encodeURIComponent(pa)}&pn=${encodeURIComponent(pn)}&cu=INR`;
  }
  const amt = Math.max(0, Number(total) || 0).toFixed(2);
  const tn = `Bill ${String(billNo || '').trim()}`.trim();
  return `upi://pay?pa=${encodeURIComponent(pa)}&pn=${encodeURIComponent(pn)}&am=${amt}&tn=${encodeURIComponent(tn)}&cu=INR`;
}

import { resolveTaxConfig } from '/coupons.js';
import { getConfiguredPlatformDomain, sanitizeDomain } from '/firebase-config.js';

function getBillPoweredByText() {
  const cfgDomain = getConfiguredPlatformDomain();
  return cfgDomain ? `Powered by ${cfgDomain}` : 'Made by NextWave Services';
}

export function computeBillBreakdown(order = {}, paymentSettings = {}, restaurant = {}) {
  const items = Array.isArray(order.items) ? order.items : [];
  const cfg = resolveTaxConfig(restaurant || {}, paymentSettings || {});
  const rawSub = Number(order.subtotal);
  const itemsSum = items.reduce((s, it) => s + (Number(it.price) || 0) * (Number(it.qty) || 1), 0);
  const subtotal = Number.isFinite(rawSub) ? rawSub : itemsSum;
  const couponDiscount = Number(order.couponDiscount) || 0;
  const happyHourDiscount = Number(order.happyHourDiscount) || 0;
  const discount = Number(order.discount) || (couponDiscount + happyHourDiscount);
  const packingCharge = Number(order.packingCharge) || 0;
  const serviceChargePercent = Number(order.serviceChargePercent ?? cfg.serviceChargePercent ?? 0);
  const serviceChargeAmount = Number(order.serviceChargeAmount ?? 0);

  const gstType = ['registered', 'composition', 'unregistered'].includes(order.gstType)
    ? order.gstType
    : (Number(order.gstAmount) > 0 ? 'registered' : cfg.gstType);
  const taxCalculation = order.taxCalculation || cfg.taxCalculation || 'inclusive';
  const isOutOfState = !!order.isOutOfState;
  const showTaxOnBill = (order.showTaxOnBill !== undefined ? order.showTaxOnBill !== false : cfg.showTaxOnBill)
    && gstType === 'registered';

  const hasExplicitParts = order.cgstAmount !== undefined || order.sgstAmount !== undefined || order.igstAmount !== undefined;
  let cgst = 0;
  let sgst = 0;
  let igst = 0;
  let cgstPct = Number(order.cgstPercent ?? cfg.cgstPercent ?? 2.5);
  let sgstPct = Number(order.sgstPercent ?? cfg.sgstPercent ?? 2.5);
  let igstPct = Number(order.igstPercent ?? cfg.igstPercent ?? 5);
  let gstAmount = Number(order.gstAmount) || 0;

  if (gstType !== 'registered') {
    gstAmount = 0;
    cgstPct = 0;
    sgstPct = 0;
    igstPct = 0;
  } else if (hasExplicitParts) {
    cgst = Number(order.cgstAmount) || 0;
    sgst = Number(order.sgstAmount) || 0;
    igst = Number(order.igstAmount) || 0;
    gstAmount = Number.isFinite(Number(order.gstAmount)) ? Number(order.gstAmount) : +(cgst + sgst + igst).toFixed(2);
  } else if (isOutOfState) {
    igst = gstAmount;
    cgstPct = 0;
    sgstPct = 0;
  } else {
    const legacyPct = Number(order.gstPercent ?? paymentSettings?.gstPercent ?? +(cgstPct + sgstPct).toFixed(2));
    cgstPct = +(legacyPct / 2).toFixed(2);
    sgstPct = +(legacyPct / 2).toFixed(2);
    cgst = +(gstAmount / 2).toFixed(2);
    sgst = +(gstAmount - cgst).toFixed(2);
  }

  const gstPct = isOutOfState ? igstPct : +(cgstPct + sgstPct).toFixed(2);
  const total = Number.isFinite(Number(order.total))
    ? Number(order.total)
    : Math.max(0, subtotal - discount + gstAmount + serviceChargeAmount + packingCharge);

  return {
    items,
    subtotal,
    couponDiscount,
    happyHourDiscount,
    discount,
    serviceChargePercent,
    serviceChargeAmount,
    packingCharge,
    gstType,
    taxCalculation,
    isOutOfState,
    showTaxOnBill,
    gstPct,
    cgstPct,
    sgstPct,
    igstPct,
    halfGstPct: cgstPct,
    gstAmount,
    cgst,
    sgst,
    igst,
    total
  };
}

export function makeOffscreenQrCanvas(text, size = 180, colorDark = '#000000') {
  if (typeof document === 'undefined' || !window.QRCode || !text) return null;
  const box = document.createElement('div');
  box.style.position = 'fixed';
  box.style.left = '-9999px';
  box.style.top = '-9999px';
  document.body.appendChild(box);
  try {
    new window.QRCode(box, {
      text: String(text),
      width: size,
      height: size,
      colorDark,
      colorLight: '#FFFFFF',
      correctLevel: window.QRCode.CorrectLevel ? window.QRCode.CorrectLevel.M : 0
    });
    const canvas = box.querySelector('canvas');
    if (canvas) {
      const clone = document.createElement('canvas');
      clone.width = canvas.width;
      clone.height = canvas.height;
      clone.getContext('2d').drawImage(canvas, 0, 0);
      return clone;
    }
  } catch (_) {}
  finally {
    try { box.remove(); } catch (_) {}
  }
  return null;
}

export function buildMenuQrFallbackUrl(restaurant = {}) {
  if (restaurant?.customDomain) return `https://${sanitizeDomain(restaurant.customDomain)}`;
  const slug = restaurant?.slug || restaurant?.id || 'annapurna';
  const cfgDomain = getConfiguredPlatformDomain();
  if (cfgDomain) {
    return `https://${cfgDomain}/r/${encodeURIComponent(slug)}`;
  }
  if (typeof window !== 'undefined' && window.location?.origin?.startsWith('http')) {
    return `${window.location.origin}/r/${encodeURIComponent(slug)}`;
  }
  return `/r/${encodeURIComponent(slug)}`;
}

export function renderBillPreviewHtml({
  order = {},
  restaurant = {},
  paymentSettings = {},
  format = null,
  qrUidPrefix = `billqr_${Date.now()}`
}) {
  const fmt = format || restaurant?.billFormat || 'a4';
  const billNo = getOrderBillNo(order);
  const b = computeBillBreakdown(order, paymentSettings, restaurant);
  const payMeta = getPaymentStatusMeta(order.paymentStatus);
  const upiCfg = resolveUpiConfig(restaurant, paymentSettings);
  const upiUri = upiCfg.showUPIQRonBill
    ? buildUpiUri({ upiId: upiCfg.upiId, upiName: upiCfg.upiName, paymentMode: upiCfg.paymentMode, total: b.total, billNo })
    : '';
  const reviewUrl = getGoogleReviewUrl(restaurant);
  const menuQrUrl = reviewUrl || buildMenuQrFallbackUrl(restaurant);
  const isTakeaway = order.orderType === 'takeaway' || !!order.orderId;
  const orderTypeLabel = isTakeaway ? 'Takeaway' : 'Dine-In';
  const tableOrRef = isTakeaway ? (order.orderId || 'TAKEAWAY') : `Table ${order.tableNo || '-'}`;
  const custName = order.customerName || '';
  const custPhone = order.customerPhone || order.phone || '';
  const payMethod = String(order.paymentMethod || 'upi').toUpperCase();
  const createdStr = order.createdAt ? new Date(order.createdAt).toLocaleString('en-IN') : new Date().toLocaleString('en-IN');
  const footerMsg = restaurant?.billFooterMessage || 'Thank you, Visit Again';
  const isThermal = fmt === 'thermal_58' || fmt === 'thermal_80';

  const discLabelParts = [];
  if (order.couponCode) discLabelParts.push(`Coupon ${order.couponCode}`);
  if (order.happyHourDiscount > 0) discLabelParts.push(`Happy Hour ${order.happyHourPct || ''}%`);
  const discLabel = discLabelParts.length ? `Discount (${discLabelParts.join(' + ')})` : 'Discount';

  const upiSteps = upiCfg.paymentMode === 'static'
    ? ['1. Scan in GPay / PhonePe', '2. Enter Amount ₹' + b.total.toFixed(0), '3. Pay & Show Screenshot']
    : ['1. Scan in GPay / PhonePe', '2. Confirm Amount ₹' + b.total.toFixed(2), '3. Pay & Show Screenshot'];

  const showTaxRows = b.showTaxOnBill && b.gstType === 'registered' && (b.gstAmount > 0 || b.cgstPct > 0 || b.sgstPct > 0 || b.igstPct > 0);
  const gstFssaiLine = [
    restaurant?.gstin ? `GSTIN: ${escBill(restaurant.gstin)}` : '',
    restaurant?.fssai ? `FSSAI: ${escBill(restaurant.fssai)}` : ''
  ].filter(Boolean).join(' | ');

  const html = `
    <div class="bg-white text-black ${isThermal ? 'p-3 font-mono text-[11px]' : 'p-4 rounded-2xl border border-gray-200 text-xs'} space-y-2.5">
      <div class="text-center border-b border-dashed border-gray-400 pb-2.5 space-y-0.5">
        <div class="${isThermal ? 'text-sm' : 'font-serif-display text-lg'} font-extrabold">${escBill(restaurant?.name || 'Restaurant')}</div>
        ${restaurant?.address ? `<div class="text-[11px] text-gray-700">${escBill(restaurant.address)}</div>` : ''}
        ${restaurant?.phone ? `<div class="text-[11px] text-gray-700">Ph: ${escBill(restaurant.phone)}</div>` : ''}
        ${gstFssaiLine ? `<div class="text-[10px] font-bold text-gray-800 pt-0.5">${gstFssaiLine}</div>` : ''}
        ${b.gstType === 'composition' ? `<div class="text-[9px] font-bold uppercase text-gray-600">Composition Taxable Person (Not Eligible to Collect GST)</div>` : ''}
      </div>

      <div class="grid grid-cols-2 gap-1 text-[11px] border-b border-dashed border-gray-300 pb-2">
        <div><strong>Bill No:</strong> ${escBill(billNo)}</div>
        <div class="text-right"><strong>Type:</strong> ${escBill(orderTypeLabel)}</div>
        <div><strong>${isTakeaway ? 'Ref' : 'Table'}:</strong> ${escBill(tableOrRef)} • KOT #${escBill(order.kotNo || '-')}</div>
        <div class="text-right">${escBill(createdStr)}</div>
        ${(custName || custPhone) ? `<div class="col-span-2"><strong>Customer:</strong> ${escBill(custName)}${custPhone ? ` (${escBill(custPhone)})` : ''}</div>` : ''}
      </div>

      <div class="space-y-1 border-b border-dashed border-gray-300 pb-2">
        <div class="flex justify-between font-bold text-[10px] uppercase text-gray-600">
          <span>Item (Qty × Rate)</span>
          <span>Amount</span>
        </div>
        ${b.items.map((it) => {
          const qty = Number(it.qty) || 1;
          const price = Number(it.price) || 0;
          return `
            <div class="flex justify-between gap-2">
              <span class="flex-1">${qty} × ${escBill(it.name)}${it.addon ? ` <span class="text-gray-500">(${escBill(it.addon)})</span>` : ''} <span class="text-gray-500">@${formatMoney(price)}</span></span>
              <span class="font-semibold shrink-0">${formatMoney(qty * price)}</span>
            </div>
          `;
        }).join('')}
      </div>

      <div class="space-y-1">
        <div class="flex justify-between"><span>Subtotal</span><span>${formatMoney(b.subtotal)}</span></div>
        ${b.discount > 0 ? `<div class="flex justify-between text-emerald-700 font-bold"><span>${escBill(discLabel)}</span><span>-${formatMoney(b.discount)}</span></div>` : ''}
        ${b.serviceChargeAmount > 0 ? `<div class="flex justify-between"><span>Service Charge (${b.serviceChargePercent}%)</span><span>₹${b.serviceChargeAmount.toFixed(2)}</span></div>` : ''}
        ${showTaxRows ? (
          b.isOutOfState
            ? `<div class="flex justify-between"><span>IGST (${b.igstPct}%)</span><span>₹${b.igst.toFixed(2)}</span></div>`
            : `<div class="flex justify-between"><span>CGST (${b.cgstPct}%)</span><span>₹${b.cgst.toFixed(2)}</span></div>
               <div class="flex justify-between"><span>SGST (${b.sgstPct}%)</span><span>₹${b.sgst.toFixed(2)}</span></div>`
        ) : ''}
        ${b.packingCharge > 0 ? `<div class="flex justify-between"><span>Packing Charge</span><span>${formatMoney(b.packingCharge)}</span></div>` : ''}
        ${order.freeItemNote ? `<div class="text-[11px] font-bold text-indigo-700">🎁 ${escBill(order.freeItemNote)}</div>` : ''}
        <div class="flex justify-between font-extrabold ${isThermal ? 'text-sm' : 'text-base'} pt-1.5 border-t border-gray-400">
          <span>TOTAL</span>
          <span>${formatMoney(b.total)}</span>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-dashed border-gray-300 text-[11px]">
        <span><strong>Method:</strong> ${escBill(payMethod)}</span>
        <span class="px-2 py-0.5 rounded-full border font-extrabold ${payMeta.badgeClass}">${escBill(payMeta.upper)}</span>
      </div>

      ${(upiCfg.showUPIQRonBill || menuQrUrl) ? `
        <div class="grid ${upiCfg.showUPIQRonBill && menuQrUrl ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5 pt-2 border-t border-dashed border-gray-400">
          ${upiCfg.showUPIQRonBill ? `
            <div class="border border-gray-300 rounded-xl p-2 text-center bg-gray-50 space-y-1">
              <div class="font-extrabold text-[11px] uppercase text-emerald-900">Scan To Pay (UPI QR)</div>
              <div id="${escBill(qrUidPrefix)}-upi" class="inline-block bg-white p-1 rounded border border-gray-200"></div>
              <div class="font-mono text-[10px] font-bold break-all">${escBill(upiCfg.upiId)}</div>
              <div class="text-[10px] font-semibold">${escBill(upiCfg.upiName)} • <strong>${formatMoney(b.total)}</strong></div>
              <div class="text-[9px] text-gray-600 leading-tight text-left pt-0.5">
                ${upiSteps.map(s => `<div>${escBill(s)}</div>`).join('')}
              </div>
            </div>
          ` : ''}
          ${menuQrUrl ? `
            <div class="border border-gray-300 rounded-xl p-2 text-center bg-gray-50 space-y-1">
              <div class="font-extrabold text-[11px] uppercase text-indigo-900">${reviewUrl ? 'Rate Us on Google' : 'Digital Menu QR'}</div>
              <div id="${escBill(qrUidPrefix)}-review" class="inline-block bg-white p-1 rounded border border-gray-200"></div>
              <div class="text-[10px] font-semibold text-gray-700">${reviewUrl ? 'Scan to post a 5★ Google Review' : 'Scan for Menu & Re-order'}</div>
              <div class="text-[9px] text-gray-500 truncate">${escBill(menuQrUrl)}</div>
            </div>
          ` : ''}
        </div>
      ` : ''}

      <div class="text-center text-[10px] text-gray-600 pt-1 border-t border-dashed border-gray-300 space-y-0.5">
        <div class="font-semibold text-gray-800">${escBill(footerMsg)}</div>
        ${restaurant?.fssai ? `<div class="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-gray-300 text-[9px] font-extrabold text-gray-800"><span>FSSAI</span><span>Lic. No. ${escBill(restaurant.fssai)}</span></div>` : ''}
        <div>${escBill(getBillPoweredByText())}</div>
      </div>
    </div>
  `;

  return {
    html,
    upiUri,
    menuQrUrl,
    upiSlotId: `${qrUidPrefix}-upi`,
    reviewSlotId: `${qrUidPrefix}-review`,
    billNo
  };
}

export function mountBillQrCodes(renderMeta) {
  if (!renderMeta || !window.QRCode || typeof document === 'undefined') return;
  if (renderMeta.upiUri) {
    const upiEl = document.getElementById(renderMeta.upiSlotId);
    if (upiEl) {
      upiEl.innerHTML = '';
      new window.QRCode(upiEl, { text: renderMeta.upiUri, width: 92, height: 92, colorDark: '#0F3D2E', colorLight: '#FFFFFF' });
    }
  }
  if (renderMeta.menuQrUrl) {
    const revEl = document.getElementById(renderMeta.reviewSlotId);
    if (revEl) {
      revEl.innerHTML = '';
      new window.QRCode(revEl, { text: renderMeta.menuQrUrl, width: 92, height: 92, colorDark: '#111827', colorLight: '#FFFFFF' });
    }
  }
}

function drawOrderPageOnPdf(pdf, { order, restaurant = {}, paymentSettings = {}, format = 'a4' }) {
  const b = computeBillBreakdown(order, paymentSettings, restaurant);
  const billNo = getOrderBillNo(order);
  const payMeta = getPaymentStatusMeta(order.paymentStatus);
  const upiCfg = resolveUpiConfig(restaurant, paymentSettings);
  const upiUri = upiCfg.showUPIQRonBill
    ? buildUpiUri({ upiId: upiCfg.upiId, upiName: upiCfg.upiName, paymentMode: upiCfg.paymentMode, total: b.total, billNo })
    : '';
  const reviewUrl = getGoogleReviewUrl(restaurant);
  const menuQrUrl = reviewUrl || buildMenuQrFallbackUrl(restaurant);
  const isTakeaway = order.orderType === 'takeaway' || !!order.orderId;
  const custName = order.customerName || '';
  const custPhone = order.customerPhone || order.phone || '';
  const createdStr = order.createdAt ? new Date(order.createdAt).toLocaleString('en-IN') : new Date().toLocaleString('en-IN');
  const footerMsg = restaurant?.billFooterMessage || 'Thank you, Visit Again';

  const pageW = pdf.internal.pageSize.getWidth();
  const isNarrow = pageW <= 85;
  const margin = isNarrow ? 4 : 14;
  const maxW = pageW - margin * 2;
  let y = isNarrow ? 7 : 15;

  const line = () => {
    pdf.setDrawColor(180, 180, 180);
    pdf.line(margin, y, pageW - margin, y);
    y += isNarrow ? 3 : 5;
  };

  pdf.setTextColor(15, 23, 42);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(isNarrow ? 11 : 17);
  pdf.text(String(restaurant?.name || 'Restaurant').slice(0, 48), pageW / 2, y, { align: 'center' });
  y += isNarrow ? 4 : 6;

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(isNarrow ? 7 : 9.5);
  const addrPhoneLine = [restaurant?.address || '', restaurant?.phone ? `Ph: ${restaurant.phone}` : ''].filter(Boolean).join(' • ');
  if (addrPhoneLine) {
    const addrLines = pdf.splitTextToSize(addrPhoneLine, maxW);
    pdf.text(addrLines, pageW / 2, y, { align: 'center' });
    y += addrLines.length * (isNarrow ? 3 : 4.2);
  }
  const taxMeta = [
    restaurant?.gstin ? `GSTIN: ${restaurant.gstin}` : '',
    restaurant?.fssai ? `FSSAI: ${restaurant.fssai}` : ''
  ].filter(Boolean).join(' | ');
  if (taxMeta) {
    pdf.setFont('helvetica', 'bold');
    const tmLines = pdf.splitTextToSize(taxMeta, maxW);
    pdf.text(tmLines, pageW / 2, y, { align: 'center' });
    y += tmLines.length * (isNarrow ? 3 : 4.2);
    pdf.setFont('helvetica', 'normal');
  }
  if (b.gstType === 'composition') {
    pdf.setFontSize(isNarrow ? 6.5 : 8);
    pdf.text('Composition Taxable Person (Not Eligible to Collect GST)', pageW / 2, y, { align: 'center' });
    y += isNarrow ? 3 : 4;
  }

  y += 1.5;
  line();

  // Invoice Metadata
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(isNarrow ? 7.5 : 10);
  pdf.text(`Bill No: ${billNo}`, margin, y);
  pdf.text(`${isTakeaway ? 'Takeaway' : 'Dine-In'} | ${isTakeaway ? (order.orderId || 'TK') : `Table ${order.tableNo || '-'}`}`, pageW - margin, y, { align: 'right' });
  y += isNarrow ? 3.5 : 5;

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(isNarrow ? 7 : 9.5);
  pdf.text(`Date: ${createdStr}`, margin, y);
  pdf.text(`KOT #${order.kotNo || '-'}`, pageW - margin, y, { align: 'right' });
  y += isNarrow ? 3.5 : 5;

  if (custName || custPhone) {
    pdf.text(`Customer: ${custName}${custPhone ? ` (${custPhone})` : ''}`, margin, y);
    y += isNarrow ? 3.5 : 5;
  }

  line();

  // Items Header
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(isNarrow ? 7.5 : 10);
  pdf.text('Item', margin, y);
  pdf.text('Qty x Rate', pageW - margin - (isNarrow ? 16 : 30), y, { align: 'right' });
  pdf.text('Amt', pageW - margin, y, { align: 'right' });
  y += isNarrow ? 3.5 : 5;

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(isNarrow ? 7 : 9.5);
  for (const it of b.items) {
    const qty = Number(it.qty) || 1;
    const price = Number(it.price) || 0;
    const itemName = `${it.name || 'Dish'}${it.addon ? ` (${it.addon})` : ''}`;
    const nameLines = pdf.splitTextToSize(itemName, maxW * 0.56);
    pdf.text(nameLines, margin, y);
    pdf.text(`${qty} x ${price}`, pageW - margin - (isNarrow ? 16 : 30), y, { align: 'right' });
    pdf.text(`Rs.${(qty * price).toFixed(0)}`, pageW - margin, y, { align: 'right' });
    y += Math.max(isNarrow ? 3.6 : 5, nameLines.length * (isNarrow ? 3.2 : 4.3));
  }

  y += 1;
  line();

  const addTotalRow = (label, val, bold = false) => {
    pdf.setFont('helvetica', bold ? 'bold' : 'normal');
    pdf.setFontSize(bold ? (isNarrow ? 9 : 12) : (isNarrow ? 7.5 : 10));
    pdf.text(label, margin, y);
    pdf.text(val, pageW - margin, y, { align: 'right' });
    y += bold ? (isNarrow ? 4.5 : 6.5) : (isNarrow ? 3.5 : 5);
  };

  addTotalRow('Subtotal', `Rs.${b.subtotal.toFixed(2)}`);
  if (b.discount > 0) {
    const discTag = order.couponCode ? ` (${order.couponCode})` : (order.happyHourDiscount > 0 ? ' (Happy Hour)' : '');
    addTotalRow(`Discount${discTag}`, `-Rs.${b.discount.toFixed(2)}`);
  }
  if (b.serviceChargeAmount > 0) {
    addTotalRow(`Service Charge (${b.serviceChargePercent}%)`, `Rs.${b.serviceChargeAmount.toFixed(2)}`);
  }
  const showTaxRows = b.showTaxOnBill && b.gstType === 'registered' && (b.gstAmount > 0 || b.cgstPct > 0 || b.sgstPct > 0 || b.igstPct > 0);
  if (showTaxRows) {
    if (b.isOutOfState) {
      addTotalRow(`IGST (${b.igstPct}%)`, `Rs.${b.igst.toFixed(2)}`);
    } else {
      addTotalRow(`CGST (${b.cgstPct}%)`, `Rs.${b.cgst.toFixed(2)}`);
      addTotalRow(`SGST (${b.sgstPct}%)`, `Rs.${b.sgst.toFixed(2)}`);
    }
  }
  if (b.packingCharge > 0) {
    addTotalRow('Packing Charge', `Rs.${b.packingCharge.toFixed(2)}`);
  }
  addTotalRow('TOTAL', `Rs.${b.total.toFixed(2)}`, true);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(isNarrow ? 7.5 : 9.5);
  pdf.text(`Payment: ${String(order.paymentMethod || 'upi').toUpperCase()}  •  Status: ${payMeta.upper}`, margin, y);
  y += isNarrow ? 4 : 6;
  line();

  // Dual QRs Section (UPI Payment QR + Menu / Google Review QR)
  const upiCanvas = upiUri ? makeOffscreenQrCanvas(upiUri, 200, '#0F3D2E') : null;
  const revCanvas = menuQrUrl ? makeOffscreenQrCanvas(menuQrUrl, 200, '#111827') : null;

  if (upiCanvas || revCanvas) {
    const qrMm = isNarrow ? 22 : 34;
    if (!isNarrow && upiCanvas && revCanvas) {
      const leftX = margin + 10;
      const rightX = pageW - margin - qrMm - 16;

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      pdf.text('SCAN TO PAY (UPI QR)', leftX + qrMm / 2, y, { align: 'center' });
      pdf.text(reviewUrl ? 'GOOGLE REVIEW QR' : 'DIGITAL MENU QR', rightX + qrMm / 2, y, { align: 'center' });
      y += 3;

      pdf.addImage(upiCanvas.toDataURL('image/png'), 'PNG', leftX, y, qrMm, qrMm);
      pdf.addImage(revCanvas.toDataURL('image/png'), 'PNG', rightX, y, qrMm, qrMm);

      const textStart = y + qrMm + 4;
      pdf.setFontSize(8.5);
      pdf.text(`UPI ID: ${upiCfg.upiId}`, leftX + qrMm / 2, textStart, { align: 'center' });
      pdf.text(`Name: ${upiCfg.upiName} | Total: Rs.${b.total.toFixed(2)}`, leftX + qrMm / 2, textStart + 4, { align: 'center' });
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.text('1. Scan in GPay/PhonePe', leftX + qrMm / 2, textStart + 8.5, { align: 'center' });
      pdf.text(upiCfg.paymentMode === 'static' ? '2. Enter Amount' : '2. Confirm Amount', leftX + qrMm / 2, textStart + 12.5, { align: 'center' });
      pdf.text('3. Pay & Show Screenshot', leftX + qrMm / 2, textStart + 16.5, { align: 'center' });

      pdf.setFont('helvetica', 'normal');
      pdf.text(reviewUrl ? 'Scan to rate us 5 Stars on Google' : 'Scan to view Menu & Order Again', rightX + qrMm / 2, textStart, { align: 'center' });
      y = textStart + 22;
    } else {
      if (upiCanvas) {
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(isNarrow ? 8 : 10);
        pdf.text('SCAN TO PAY (UPI QR)', pageW / 2, y, { align: 'center' });
        y += 2.5;
        pdf.addImage(upiCanvas.toDataURL('image/png'), 'PNG', (pageW - qrMm) / 2, y, qrMm, qrMm);
        y += qrMm + 3.5;
        pdf.setFontSize(isNarrow ? 7 : 8.5);
        pdf.text(`${upiCfg.upiId} | Rs.${b.total.toFixed(2)}`, pageW / 2, y, { align: 'center' });
        y += isNarrow ? 3 : 4;
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Name: ${upiCfg.upiName}`, pageW / 2, y, { align: 'center' });
        y += isNarrow ? 3 : 4;
        pdf.text('1. Scan GPay/PhonePe  2. Enter Amount  3. Pay & Show Screenshot', pageW / 2, y, { align: 'center', maxWidth: maxW });
        y += isNarrow ? 5 : 7;
      }
      if (revCanvas) {
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(isNarrow ? 8 : 10);
        pdf.text(reviewUrl ? 'GOOGLE REVIEW QR' : 'MENU QR', pageW / 2, y, { align: 'center' });
        y += 2.5;
        pdf.addImage(revCanvas.toDataURL('image/png'), 'PNG', (pageW - qrMm) / 2, y, qrMm, qrMm);
        y += qrMm + 4;
      }
    }
  }

  // Footer
  pdf.setFont('helvetica', 'italic');
  pdf.setFontSize(isNarrow ? 7 : 9);
  const footLines = pdf.splitTextToSize(String(footerMsg), maxW);
  pdf.text(footLines, pageW / 2, y, { align: 'center' });
  y += footLines.length * (isNarrow ? 3 : 4.2);
  if (restaurant?.fssai) {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(isNarrow ? 6.5 : 8);
    pdf.text(`FSSAI Lic. No. ${restaurant.fssai}`, pageW / 2, y, { align: 'center' });
    y += isNarrow ? 3 : 4;
  }
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(isNarrow ? 6.5 : 8);
  pdf.text(getBillPoweredByText(), pageW / 2, y, { align: 'center' });
}

export function downloadBillPdf({ order, restaurant = {}, paymentSettings = {}, format = null }) {
  if (!window.jspdf?.jsPDF) return false;
  const fmt = format || restaurant?.billFormat || 'a4';
  const { jsPDF } = window.jspdf;
  const itemCount = (order?.items || []).length;
  const pdfFormat = fmt === 'thermal_58'
    ? [58, Math.max(175, 130 + itemCount * 7)]
    : fmt === 'thermal_80'
      ? [80, Math.max(195, 145 + itemCount * 7)]
      : 'a4';

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: pdfFormat });
  drawOrderPageOnPdf(pdf, { order, restaurant, paymentSettings, format: fmt });
  const billNo = getOrderBillNo(order).replace(/[^a-zA-Z0-9_-]/g, '_');
  const slug = String(restaurant?.slug || restaurant?.id || 'bill').replace(/[^a-zA-Z0-9_-]/g, '_');
  pdf.save(`${slug}_${billNo}_${fmt}.pdf`);
  return true;
}

export function filterOrdersByDateRange(allOrders = [], fromDate = '', toDate = '') {
  return (allOrders || []).filter((o) => {
    if (!o || o.status === 'cancelled') return false;
    if (!o.createdAt) return !fromDate && !toDate;
    const d = new Date(o.createdAt).toISOString().slice(0, 10);
    if (fromDate && d < fromDate) return false;
    if (toDate && d > toDate) return false;
    return true;
  }).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}

export function downloadBillsDateRangePdf({ orders = [], restaurant = {}, paymentSettings = {}, fromDate = '', toDate = '' }) {
  if (!window.jspdf?.jsPDF) return { ok: false, count: 0 };
  const list = filterOrdersByDateRange(orders, fromDate, toDate);
  if (!list.length) return { ok: false, count: 0 };

  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  list.forEach((ord, idx) => {
    if (idx > 0) pdf.addPage('a4', 'portrait');
    drawOrderPageOnPdf(pdf, { order: ord, restaurant, paymentSettings, format: 'a4' });
  });
  const slug = String(restaurant?.slug || restaurant?.id || 'restaurant').replace(/[^a-zA-Z0-9_-]/g, '_');
  pdf.save(`${slug}_Bills_${fromDate || 'start'}_to_${toDate || 'today'}.pdf`);
  return { ok: true, count: list.length };
}

export function buildBillsExcelCsvContent(orders = [], paymentSettings = {}, restaurant = {}) {
  const headers = [
    'Bill No', 'KOT No', 'Date', 'Time', 'Order Type', 'Table / Ref',
    'Customer Name', 'Customer Phone', 'Items', 'Subtotal', 'Coupon Code',
    'Discount', 'Service Charge', 'CGST', 'SGST', 'IGST', 'GST Total', 'Packing Charge', 'Grand Total',
    'Payment Method', 'Payment Status', 'Order Status'
  ];
  const escCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const rows = [headers.map(escCsv).join(',')];

  for (const o of orders) {
    const dt = o.createdAt ? new Date(o.createdAt) : new Date();
    const b = computeBillBreakdown(o, paymentSettings, restaurant);
    const itemsText = b.items.map(i => `${i.qty}x ${i.name}`).join('; ');
    const payLabel = getPaymentStatusMeta(o.paymentStatus).label;
    const isTk = o.orderType === 'takeaway' || !!o.orderId;
    const cols = [
      getOrderBillNo(o),
      o.kotNo || '',
      dt.toISOString().slice(0, 10),
      dt.toLocaleTimeString('en-IN'),
      isTk ? 'Takeaway' : 'Dine-In',
      isTk ? (o.orderId || 'TAKEAWAY') : (o.tableNo || ''),
      o.customerName || '',
      o.customerPhone || o.phone || '',
      itemsText,
      b.subtotal.toFixed(2),
      o.couponCode || '',
      b.discount.toFixed(2),
      b.serviceChargeAmount.toFixed(2),
      b.cgst.toFixed(2),
      b.sgst.toFixed(2),
      b.igst.toFixed(2),
      b.gstAmount.toFixed(2),
      b.packingCharge.toFixed(2),
      b.total.toFixed(2),
      String(o.paymentMethod || 'upi').toUpperCase(),
      payLabel,
      String(o.status || '').toUpperCase()
    ];
    rows.push(cols.map(escCsv).join(','));
  }

  return '\uFEFF' + rows.join('\n');
}

export function buildWhatsAppBillShareUrl(order = {}, restaurant = {}, paymentSettings = {}) {
  const billNo = getOrderBillNo(order);
  const b = computeBillBreakdown(order, paymentSettings, restaurant);
  const payMeta = getPaymentStatusMeta(order.paymentStatus);
  const rName = restaurant?.name || 'Restaurant';
  const menuLink = buildMenuQrFallbackUrl(restaurant);
  const cfgDomain = getConfiguredPlatformDomain();
  const itemsLines = b.items.map(i => `• ${i.qty}x ${i.name} - Rs.${(Number(i.price) * Number(i.qty)).toFixed(0)}`).join('\n');
  const taxLine = (b.showTaxOnBill && b.gstType === 'registered' && b.gstAmount > 0)
    ? (b.isOutOfState ? `IGST (${b.igstPct}%): Rs.${b.igst.toFixed(2)}` : `CGST (${b.cgstPct}%): Rs.${b.cgst.toFixed(2)} | SGST (${b.sgstPct}%): Rs.${b.sgst.toFixed(2)}`)
    : '';
  const msg = [
    `*${rName}* — Tax Invoice`,
    [restaurant?.gstin ? `GSTIN: ${restaurant.gstin}` : '', restaurant?.fssai ? `FSSAI: ${restaurant.fssai}` : ''].filter(Boolean).join(' | '),
    `Bill No: *${billNo}* | ${order.orderId ? `Takeaway ${order.orderId}` : `Table ${order.tableNo || '-'}`}`,
    itemsLines,
    `Subtotal: Rs.${b.subtotal.toFixed(2)}`,
    b.discount > 0 ? `Discount: -Rs.${b.discount.toFixed(2)}` : '',
    b.serviceChargeAmount > 0 ? `Service Charge: Rs.${b.serviceChargeAmount.toFixed(2)}` : '',
    taxLine,
    b.packingCharge > 0 ? `Packing Charge: Rs.${b.packingCharge.toFixed(2)}` : '',
    `*Grand Total: Rs.${b.total.toFixed(2)}*`,
    `Payment Status: *${payMeta.label}* (${String(order.paymentMethod || 'upi').toUpperCase()})`,
    `View Menu / Re-order: ${menuLink}`,
    cfgDomain ? `_Powered by ${cfgDomain}_` : ''
  ].filter(Boolean).join('\n');

  return `https://wa.me/?text=${encodeURIComponent(msg)}`;
}
