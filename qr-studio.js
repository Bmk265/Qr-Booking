// QR Card Template Gallery (12 Templates) + Color Theme Picker + Promote My Restaurant Poster Generator (4 Templates)
import { getConfiguredPlatformDomain, getRestaurantPublicBaseUrl } from '/firebase-config.js';

function getQrFooterLabel() {
  const d = getConfiguredPlatformDomain();
  return d ? `Powered by ${d}` : 'Made by NextWave Services';
}

function getQrFooterHtml(highlightColor, escFn) {
  const d = getConfiguredPlatformDomain();
  return d
    ? `Powered by <span style="color:${escFn(highlightColor)};">${escFn(d)}</span>`
    : `Made by <span style="color:${escFn(highlightColor)};">NextWave Services</span>`;
}

export const QR_COLOR_THEMES = [
  { id: 'green', name: 'Green', hex: '#0F3D2E' },
  { id: 'red', name: 'Red', hex: '#B91C1C' },
  { id: 'blue', name: 'Blue', hex: '#1D4ED8' },
  { id: 'orange', name: 'Orange', hex: '#EA580C' },
  { id: 'black', name: 'Black', hex: '#111827' },
  { id: 'purple', name: 'Purple', hex: '#7C3AED' }
];

export const QR_TEMPLATES = [
  {
    id: 'classic_white',
    name: 'Classic White',
    tag: 'Timeless',
    isDark: false,
    bg: '#FFFFFF',
    bgGrad: null,
    headerBg: null, // uses accent
    textColor: '#111827',
    mutedColor: '#4B5563',
    borderColor: null, // uses accent
    borderStyle: 'double',
    fontCss: "'Playfair Display', Georgia, serif",
    canvasFont: 'Georgia, serif',
    qrFrameStyle: 'rounded-shadow',
    graphic: 'classic',
    footerBg: '#F9FAFB',
    footerText: '#374151'
  },
  {
    id: 'black_gold',
    name: 'Premium Black+Gold',
    tag: 'Luxury',
    isDark: true,
    bg: '#0E0E10',
    bgGrad: ['#141418', '#09090B'],
    headerBg: '#181510',
    textColor: '#F5E6C4',
    mutedColor: '#D4AF37',
    borderColor: '#D4AF37',
    borderStyle: 'ornate-gold',
    fontCss: "'Playfair Display', Georgia, serif",
    canvasFont: 'Georgia, serif',
    qrFrameStyle: 'gold-island',
    graphic: 'gold-corners',
    footerBg: '#17140E',
    footerText: '#E7C873'
  },
  {
    id: 'fresh_green',
    name: 'Fresh Green Veg',
    tag: 'Pure & Fresh',
    isDark: false,
    bg: '#F0FDF4',
    bgGrad: ['#ECFDF5', '#FFFFFF'],
    headerBg: '#15803D',
    textColor: '#052E16',
    mutedColor: '#166534',
    borderColor: '#16A34A',
    borderStyle: 'leaf-solid',
    fontCss: "'Plus Jakarta Sans', system-ui, sans-serif",
    canvasFont: 'sans-serif',
    qrFrameStyle: 'emerald-glow',
    graphic: 'leaves',
    footerBg: '#DCFCE7',
    footerText: '#14532D'
  },
  {
    id: 'royal_red',
    name: 'Royal Red',
    tag: 'Heritage',
    isDark: false,
    bg: '#FFFBF5',
    bgGrad: ['#FFF7ED', '#FFFDF9'],
    headerBg: '#7F1D1D',
    textColor: '#450A0A',
    mutedColor: '#991B1B',
    borderColor: '#991B1B',
    borderStyle: 'royal-crest',
    fontCss: "'Playfair Display', Georgia, serif",
    canvasFont: 'Georgia, serif',
    qrFrameStyle: 'crimson-arch',
    graphic: 'royal',
    footerBg: '#FEE2E2',
    footerText: '#7F1D1D'
  },
  {
    id: 'wooden_rustic',
    name: 'Wooden Rustic',
    tag: 'Bistro Craft',
    isDark: false,
    bg: '#F3E5D0',
    bgGrad: ['#EFE0C9', '#E6CFAF'],
    headerBg: '#5C3A21',
    textColor: '#3E2412',
    mutedColor: '#6F482B',
    borderColor: '#5C3A21',
    borderStyle: 'wood-frame',
    fontCss: "Georgia, 'Times New Roman', serif",
    canvasFont: 'Georgia, serif',
    qrFrameStyle: 'craft-paper',
    graphic: 'wood',
    footerBg: '#E2CBAF',
    footerText: '#3E2412'
  },
  {
    id: 'ocean_blue',
    name: 'Ocean Blue',
    tag: 'Coastal',
    isDark: false,
    bg: '#EFF6FF',
    bgGrad: ['#E0F2FE', '#FFFFFF'],
    headerBg: '#0369A1',
    textColor: '#0C4A6E',
    mutedColor: '#0284C7',
    borderColor: '#0284C7',
    borderStyle: 'wave-clean',
    fontCss: "'Plus Jakarta Sans', system-ui, sans-serif",
    canvasFont: 'sans-serif',
    qrFrameStyle: 'aqua-ring',
    graphic: 'waves',
    footerBg: '#E0F2FE',
    footerText: '#0C4A6E'
  },
  {
    id: 'sunset_orange',
    name: 'Sunset Orange',
    tag: 'Warm Spice',
    isDark: false,
    bg: '#FFF7ED',
    bgGrad: ['#FFEDD5', '#FFF7ED'],
    headerBg: '#C2410C',
    textColor: '#7C2D12',
    mutedColor: '#EA580C',
    borderColor: '#EA580C',
    borderStyle: 'solid-bold',
    fontCss: "'Plus Jakarta Sans', system-ui, sans-serif",
    canvasFont: 'sans-serif',
    qrFrameStyle: 'sun-halo',
    graphic: 'sunburst',
    footerBg: '#FFEDD5',
    footerText: '#7C2D12'
  },
  {
    id: 'minimal_beige',
    name: 'Minimal Beige',
    tag: 'Editorial',
    isDark: false,
    bg: '#F7F3EB',
    bgGrad: ['#F7F3EB', '#F2ECE1'],
    headerBg: '#292524',
    textColor: '#1C1917',
    mutedColor: '#78716C',
    borderColor: '#A8A29E',
    borderStyle: 'hairline-inset',
    fontCss: "'Playfair Display', Georgia, serif",
    canvasFont: 'Georgia, serif',
    qrFrameStyle: 'minimal-thin',
    graphic: 'minimal',
    footerBg: '#ECE5D8',
    footerText: '#44403C'
  },
  {
    id: 'festival_colorful',
    name: 'Festival Colorful',
    tag: 'Utsav',
    isDark: false,
    bg: '#FFFDF7',
    bgGrad: ['#FEF9C3', '#FFF1F2'],
    headerBg: '#9D174D',
    textColor: '#1E1B4B',
    mutedColor: '#BE185D',
    borderColor: '#D97706',
    borderStyle: 'festival-multi',
    fontCss: "'Plus Jakarta Sans', system-ui, sans-serif",
    canvasFont: 'sans-serif',
    qrFrameStyle: 'marigold-frame',
    graphic: 'bunting',
    footerBg: '#FEF3C7',
    footerText: '#831843'
  },
  {
    id: 'neon_night',
    name: 'Neon Night',
    tag: 'Lounge / Bar',
    isDark: true,
    bg: '#090D16',
    bgGrad: ['#0B1120', '#110B22'],
    headerBg: '#0F172A',
    textColor: '#F8FAFC',
    mutedColor: '#38BDF8',
    borderColor: '#22D3EE',
    borderStyle: 'neon-glow',
    fontCss: "'Courier New', ui-monospace, monospace",
    canvasFont: 'monospace',
    qrFrameStyle: 'neon-island',
    graphic: 'neon',
    footerBg: '#0F172A',
    footerText: '#67E8F9'
  },
  {
    id: 'cartoon_fun',
    name: 'Cartoon Fun',
    tag: 'Cafe & Pop',
    isDark: false,
    bg: '#FEF08A',
    bgGrad: ['#FEF9C3', '#FDE047'],
    headerBg: '#111827',
    textColor: '#111827',
    mutedColor: '#1F2937',
    borderColor: '#111827',
    borderStyle: 'comic-pop',
    fontCss: "'Plus Jakarta Sans', system-ui, sans-serif",
    canvasFont: 'sans-serif',
    qrFrameStyle: 'comic-sticker',
    graphic: 'comic-dots',
    footerBg: '#FFFFFF',
    footerText: '#111827'
  },
  {
    id: 'photo_frame',
    name: 'Photo Frame',
    tag: 'Food Showcase',
    isDark: false,
    bg: '#FFFFFF',
    bgGrad: ['#FFFFFF', '#FAF5F0'],
    headerBg: '#271C19',
    textColor: '#1F1715',
    mutedColor: '#7C2D12',
    borderColor: '#432818',
    borderStyle: 'photo-gallery',
    fontCss: "'Playfair Display', Georgia, serif",
    canvasFont: 'Georgia, serif',
    qrFrameStyle: 'gallery-mat',
    graphic: 'photo-strip',
    footerBg: '#271C19',
    footerText: '#FDE68A'
  }
];

export const DEFAULT_FOOD_PHOTOS = [
  'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1080&q=85',
  'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1080&q=85',
  'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=1080&q=85',
  'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=1080&q=85'
];

export function escHtml(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

export function getTemplateById(id) {
  return QR_TEMPLATES.find(t => t.id === id) || QR_TEMPLATES[0];
}

export function loadImageSafe(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function getHeroPhotoUrl(menuItems = [], customPhotoUrl = '') {
  if (customPhotoUrl) return customPhotoUrl;
  const withImg = (menuItems || []).find(m => m.isAvailable !== false && m.image);
  return withImg?.image || DEFAULT_FOOD_PHOTOS[0];
}

function getTemplateDecorationHtml(tpl, accent, heroPhoto) {
  switch (tpl.graphic) {
    case 'gold-corners':
      return `<div class="pointer-events-none px-4 pt-2 flex justify-between text-[11px] font-serif tracking-widest" style="color:#D4AF37;"><span>✦ LUXURY DINING</span><span>✦</span></div>`;
    case 'leaves':
      return `<div class="px-4 py-1 text-center text-[11px] font-extrabold tracking-wider bg-emerald-600/10 text-emerald-800">🌿 100% FRESH &amp; HYGIENIC KITCHEN 🌿</div>`;
    case 'royal':
      return `<div class="px-4 py-1 text-center text-[11px] font-bold tracking-widest uppercase" style="color:${accent};border-bottom:1px dashed ${accent}55;">👑 ROYAL TABLE SERVICE 👑</div>`;
    case 'wood':
      return `<div class="h-2 w-full" style="background:repeating-linear-gradient(90deg,#5C3A21 0 18px,#8B5A2B 18px 36px,#6F4E37 36px 54px);"></div>`;
    case 'waves':
      return `<div class="h-2.5 w-full" style="background:repeating-radial-gradient(circle at 12px 0, #38BDF8 0 8px, transparent 8px 16px);"></div>`;
    case 'sunburst':
      return `<div class="px-4 py-1 text-center text-[11px] font-extrabold" style="background:${accent}18;color:${accent};">☀️ HOT &amp; FRESH TO YOUR TABLE ☀️</div>`;
    case 'bunting':
      return `<div class="h-3 w-full" style="background:repeating-linear-gradient(135deg,#F59E0B 0 14px,#EC4899 14px 28px,#10B981 28px 42px,#3B82F6 42px 56px);"></div>`;
    case 'neon':
      return `<div class="px-4 py-1 text-center text-[10px] font-mono tracking-[0.25em] uppercase" style="color:#22D3EE;text-shadow:0 0 8px #22D3EE88;">⚡ TAP • SCAN • ORDER LIVE ⚡</div>`;
    case 'comic-dots':
      return `<div class="px-4 py-1 text-center text-[11px] font-black uppercase bg-white border-b-2 border-black">💥 YUMMY FOOD AHEAD! 💥</div>`;
    case 'photo-strip':
      return `<div class="h-20 w-full overflow-hidden relative border-b-4" style="border-color:${accent};">
        <img src="${escHtml(heroPhoto)}" alt="Food Showcase" class="w-full h-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end px-4 pb-1.5">
          <span class="text-[10px] font-bold tracking-widest uppercase text-amber-200">🍽️ Fresh Signature Dishes Ready</span>
        </div>
      </div>`;
    default:
      return '';
  }
}

export function renderTemplateGalleryHtml({ selectedTemplateId, accentColor }) {
  return QR_TEMPLATES.map(tpl => {
    const active = tpl.id === selectedTemplateId;
    const hdr = tpl.id === 'classic_white' || tpl.id === 'sunset_orange' || tpl.id === 'photo_frame'
      ? accentColor
      : (tpl.headerBg || accentColor);
    const border = tpl.borderColor || accentColor;
    const shadow = tpl.id === 'comic_dots' || tpl.borderStyle === 'comic-pop'
      ? 'box-shadow: 4px 4px 0 #111827;'
      : tpl.isDark ? `box-shadow: 0 0 12px ${border}44;` : '';
    return `
      <button type="button" data-tpl-pick="${tpl.id}"
        class="w-full text-left rounded-2xl p-2.5 border-2 transition relative overflow-hidden flex flex-col justify-between gap-2 ${active ? 'ring-4 ring-offset-1 ring-amber-400 sm:scale-[1.02]' : 'opacity-90 hover:opacity-100'}"
        style="background:${tpl.bg}; border-color:${border}; color:${tpl.textColor}; font-family:${tpl.fontCss}; ${shadow}">
        <div class="w-full rounded-xl px-2 py-1.5 text-white text-[11px] font-extrabold flex items-center justify-between gap-1" style="background:${hdr};">
          <span class="leading-tight break-words flex-1 min-w-0">${esc(tpl.name)}</span>
          ${active ? '<span class="ml-1 px-1.5 py-0.5 rounded bg-white text-black text-[9px] shrink-0">✓</span>' : ''}
        </div>
        <div class="flex items-center justify-center py-1.5">
          <div class="w-11 h-11 rounded-lg bg-white p-1 border-2 flex items-center justify-center" style="border-color:${accentColor};">
            <div class="w-full h-full grid grid-cols-3 gap-0.5">
              <span style="background:${accentColor}"></span><span></span><span style="background:${accentColor}"></span>
              <span></span><span style="background:${accentColor}"></span><span></span>
              <span style="background:${accentColor}"></span><span></span><span style="background:${accentColor}"></span>
            </div>
          </div>
        </div>
        <div class="text-center text-[10px] font-extrabold uppercase tracking-wide leading-tight break-words" style="color:${tpl.isDark ? border : accentColor};">
          ${esc(tpl.tag)}
        </div>
      </button>
    `;
  }).join('');
}

export function renderQrCardsHtml({ cards, templateId, accentColor, restaurant, city, menuItems, upiSpec = null }) {
  const tpl = getTemplateById(templateId);
  const restName = restaurant?.name || 'Shree Annapurna';
  const logo = restaurant?.logo || '';
  const initials = restName.split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase() || 'QR';
  const heroPhoto = getHeroPhotoUrl(menuItems);
  const headerBg = ['classic_white', 'sunset_orange', 'ocean_blue'].includes(tpl.id) ? accentColor : (tpl.headerBg || accentColor);
  const borderCol = ['classic_white', 'sunset_orange', 'fresh_green'].includes(tpl.id) ? accentColor : (tpl.borderColor || accentColor);
  const headlineColor = tpl.isDark ? (tpl.id === 'black_gold' ? '#FBBF24' : '#38BDF8') : accentColor;
  const extraShadow = tpl.borderStyle === 'comic-pop'
    ? 'box-shadow: 8px 8px 0 #111827;'
    : tpl.borderStyle === 'neon-glow'
      ? `box-shadow: 0 0 24px ${borderCol}55;`
      : '';
  const cardBgStyle = tpl.bgGrad
    ? `background: linear-gradient(160deg, ${tpl.bgGrad[0]}, ${tpl.bgGrad[1]});`
    : `background: ${tpl.bg};`;

  return cards.map(c => {
    const isPaymentCard = c.kind === 'payment';
    const headerPillText = isPaymentCard ? 'COUNTER UPI PAY' : (c.subtitle || '');
    const stepsHtml = (c.steps || []).map((st, idx) => {
      const mobileShort = c.kind === 'takeaway'
        ? ['1. Scan', '2. Add', '3. Pay'][idx] || st
        : isPaymentCard
          ? ['1. Scan', '2. Enter ₹', '3. Pay'][idx] || st
          : ['1. Scan', '2. Add', '3. Pay'][idx] || st;
      return `
        <div class="flex-1 min-w-0 py-[8px] px-[4px] rounded-xl border text-[11px] font-extrabold text-center whitespace-normal leading-tight flex items-center justify-center"
          style="background:${tpl.isDark ? 'rgba(255,255,255,0.08)' : `${accentColor}14`}; border-color:${tpl.isDark ? `${borderCol}88` : `${accentColor}44`}; color:${tpl.isDark ? '#FFFFFF' : accentColor};">
          <span class="sm:hidden">${esc(mobileShort)}</span>
          <span class="hidden sm:inline">${esc(st)}</span>
        </div>
      `;
    }).join('');

    return `
    <article class="qr-card-print-item w-full max-w-[420px] mx-auto rounded-3xl overflow-hidden shadow-md border-4 flex flex-col justify-between box-border"
      style="${cardBgStyle} border-color:${escHtml(borderCol)}; color:${escHtml(tpl.textColor)}; font-family:${tpl.fontCss}; ${extraShadow}">
      <div>
        <!-- Top: Restaurant Logo (56x56) + Wrapped Name Column + Safe Pill -->
        <div class="px-4 py-3.5 text-white flex items-center gap-3 overflow-x-hidden" style="background:${escHtml(headerBg)};">
          ${logo
            ? `<img src="${escHtml(logo)}" alt="${escHtml(restName)}" class="w-[56px] h-[56px] rounded-2xl object-cover bg-white p-0.5 shrink-0 border border-white/30" />`
            : `<div class="w-[56px] h-[56px] rounded-2xl bg-white/20 flex items-center justify-center text-xl font-extrabold shrink-0 border border-white/30">${escHtml(initials)}</div>`}
          <div class="min-w-0 flex-1" style="word-break: break-word;">
            <div class="text-[20px] font-extrabold leading-tight line-clamp-2 break-words">${escHtml(restName)}</div>
            <div class="flex flex-wrap items-center gap-1.5 mt-1">
              <span class="text-xs font-semibold opacity-90 truncate">📍 ${escHtml(city)}</span>
              ${headerPillText ? `<span class="inline-block px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-extrabold uppercase max-w-[150px] truncate">${escHtml(headerPillText)}</span>` : ''}
            </div>
          </div>
        </div>
        ${getTemplateDecorationHtml(tpl, accentColor, heroPhoto)}
      </div>

      <!-- Middle: Responsive QR Code (max 320px aspect-square) -->
      <div class="px-4 pt-4 pb-4 text-center space-y-3 overflow-x-hidden">
        <div class="w-full max-w-[320px] aspect-square mx-auto p-[12px] rounded-[16px] bg-white border-4 shadow-sm flex items-center justify-center" style="border-color:${escHtml(accentColor)};">
          <div id="qr-box-${c.cardId}" class="w-full h-full flex items-center justify-center"></div>
        </div>

        <!-- Below QR: TABLE - {tableNo} / TAKEAWAY / COUNTER PAY -->
        <div class="font-black tracking-tight leading-none uppercase pt-1 break-words" style="font-size: clamp(28px, 8.5vw, 44px); color: ${escHtml(headlineColor)};">
          ${escHtml(c.headline)}
        </div>

        <!-- Below: SCAN & ORDER + 3 single-row steps -->
        <div class="pt-1 space-y-2 w-full">
          <div class="text-sm font-black tracking-widest uppercase">${escHtml(c.ctaTitle)}</div>
          <div class="flex items-stretch gap-1.5 w-full max-w-sm mx-auto">
            ${stepsHtml}
          </div>
        </div>

        <!-- Telugu Translation -->
        <div class="text-sm sm:text-base font-extrabold pt-1 break-words">${escHtml(c.telugu)}</div>

        ${isPaymentCard && c.subtitle ? `
          <div class="mx-auto max-w-xs px-3 py-2 rounded-xl border text-center break-all" style="border-color:${escHtml(borderCol)}55; background:${tpl.isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF'};">
            <div class="text-[10px] font-extrabold uppercase tracking-wide" style="color:${escHtml(headlineColor)};">💳 Pay via GPay / PhonePe / Paytm</div>
            <div class="text-xs font-mono font-bold mt-0.5 leading-snug break-all">${escHtml(c.subtitle)}</div>
          </div>
        ` : `
          <div class="text-[10px] font-mono opacity-70 truncate max-w-xs mx-auto">${escHtml(c.url)}</div>
        `}

        ${(upiSpec?.showOnTableCard && upiSpec?.upiId && (c.kind === 'table' || c.kind === 'takeaway')) ? `
          <div class="mt-2 pt-2.5 border-t border-dashed flex items-center justify-center gap-3 text-left max-w-xs mx-auto" style="border-color:${escHtml(borderCol)}55;">
            <div class="bg-white p-1 rounded-xl border-2 shrink-0" style="border-color:${escHtml(accentColor)};">
              <div id="qr-upi-box-${c.cardId}" style="width:68px;height:68px;"></div>
            </div>
            <div class="min-w-0 flex-1">
              <div class="text-[11px] font-black uppercase tracking-wide" style="color:${escHtml(headlineColor)};">💳 Scan To Pay</div>
              <div class="text-[11px] font-mono font-bold break-all leading-tight">${escHtml(upiSpec.upiId)}</div>
              <div class="text-[10px] opacity-80 break-words leading-tight">${escHtml(upiSpec.upiName || restName)} • UPI</div>
            </div>
          </div>
        ` : ''}
      </div>

      <!-- Action Buttons (screen only) + Footer -->
      <div>
        <div class="px-4 pb-3 flex flex-wrap gap-2 justify-center no-print">
          <button type="button" data-dl-card-png="${c.cardId}" class="px-3.5 py-2 rounded-xl text-white text-xs font-bold shadow" style="background:${escHtml(accentColor)};">⬇️ Download Single QR (PNG)</button>
          ${c.deletable ? `<button type="button" data-del-tb="${c.tableId}" class="px-3 py-2 rounded-xl bg-red-100 text-red-700 text-xs font-bold">Delete</button>` : ''}
        </div>
        <div class="px-4 py-2.5 text-center text-xs font-extrabold tracking-wide border-t"
          style="background:${escHtml(tpl.footerBg)}; color:${escHtml(tpl.footerText)}; border-color:${escHtml(borderCol)}44;">
          ${getQrFooterHtml(tpl.isDark ? borderCol : accentColor, escHtml)}
        </div>
      </div>
    </article>
  `;
  }).join('');
}

export async function renderQrCardToCanvas({ cardSpec, templateId, accentColor, restaurant, city, menuItems, upiSpec = null, getQrCanvas }) {
  // A5 ratio (148mm x 210mm) at 150 DPI -> 874 x 1240 px
  const W = 874, H = 1240;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const tpl = getTemplateById(templateId);
  const restName = restaurant?.name || 'Shree Annapurna';

  const headerBg = ['classic_white', 'sunset_orange', 'ocean_blue'].includes(tpl.id) ? accentColor : (tpl.headerBg || accentColor);
  const borderCol = ['classic_white', 'sunset_orange', 'fresh_green'].includes(tpl.id) ? accentColor : (tpl.borderColor || accentColor);
  const headlineColor = tpl.isDark ? (tpl.id === 'black_gold' ? '#FBBF24' : '#38BDF8') : accentColor;

  // Card Background
  if (tpl.bgGrad) {
    const grd = ctx.createLinearGradient(0, 0, W, H);
    grd.addColorStop(0, tpl.bgGrad[0]);
    grd.addColorStop(1, tpl.bgGrad[1]);
    ctx.fillStyle = grd;
  } else {
    ctx.fillStyle = tpl.bg;
  }
  ctx.fillRect(0, 0, W, H);

  // Template graphic motifs on canvas
  if (tpl.graphic === 'comic-dots') {
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    for (let y = 180; y < H - 100; y += 36) {
      for (let x = 30; x < W - 20; x += 36) {
        ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (tpl.graphic === 'wood') {
    ctx.strokeStyle = 'rgba(92,58,33,0.12)';
    ctx.lineWidth = 3;
    for (let y = 190; y < H - 90; y += 44) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  } else if (tpl.graphic === 'neon') {
    ctx.strokeStyle = `${borderCol}33`;
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 195, W - 48, H - 305);
  } else if (tpl.graphic === 'bunting') {
    const colors = ['#F59E0B', '#EC4899', '#10B981', '#3B82F6'];
    for (let x = 0, i = 0; x < W; x += 48, i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.moveTo(x, 175); ctx.lineTo(x + 48, 175); ctx.lineTo(x + 24, 206);
      ctx.closePath(); ctx.fill();
    }
  }

  // Outer Frame
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = tpl.borderStyle === 'comic-pop' ? 14 : 10;
  ctx.strokeRect(5, 5, W - 10, H - 10);
  if (tpl.borderStyle === 'double' || tpl.borderStyle === 'ornate-gold' || tpl.borderStyle === 'hairline-inset') {
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, W - 40, H - 40);
  }

  // Header Band
  ctx.fillStyle = headerBg;
  ctx.fillRect(10, 10, W - 20, 165);

  const hasUpiBox = !!(upiSpec?.showOnTableCard && upiSpec?.upiId && upiSpec?.upiUri && (cardSpec.kind === 'table' || cardSpec.kind === 'takeaway'));

  // Photo Frame banner strip right below header
  let qrY = hasUpiBox ? 220 : 235;
  if (tpl.graphic === 'photo-strip') {
    const heroImg = await loadImageSafe(getHeroPhotoUrl(menuItems));
    ctx.save();
    ctx.beginPath();
    ctx.rect(10, 175, W - 20, 110);
    ctx.clip();
    if (heroImg) {
      try { ctx.drawImage(heroImg, 10, 140, W - 20, 180); } catch (_) {}
    } else {
      ctx.fillStyle = accentColor;
      ctx.fillRect(10, 175, W - 20, 110);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(10, 175, W - 20, 110);
    ctx.fillStyle = '#FDE68A';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FRESH SIGNATURE DISHES  •  SCAN & ORDER BELOW', W / 2, 265);
    ctx.restore();
    qrY = hasUpiBox ? 295 : 305;
  }

  // Logo or Initials
  const logoImg = await loadImageSafe(restaurant?.logo);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(42, 38, 108, 108, 22);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(42, 38, 108, 108);
  if (logoImg) {
    try { ctx.drawImage(logoImg, 42, 38, 108, 108); } catch (_) {}
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold 42px ${tpl.canvasFont}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const initials = restName.split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase() || 'QR';
    ctx.fillText(initials, 96, 94);
  }
  ctx.restore();

  // Name + City
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `bold 38px ${tpl.canvasFont}`;
  ctx.fillText(restName.slice(0, 26), 174, 86);
  ctx.font = '600 23px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fillText(`City: ${city}  •  ${cardSpec.subtitle}`, 174, 128);

  // QR Box (always pure white background for 100% scan reliability)
  const qrSize = hasUpiBox
    ? (tpl.graphic === 'photo-strip' ? 345 : 395)
    : (tpl.graphic === 'photo-strip' ? 420 : 470);
  const qrX = (W - qrSize) / 2;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(qrX - 24, qrY - 24, qrSize + 48, qrSize + 48, 28);
  ctx.fill();
  ctx.stroke();

  const qrCanvas = getQrCanvas(cardSpec, accentColor);
  if (qrCanvas) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);
    ctx.imageSmoothingEnabled = true;
  }

  // Headline: TABLE - {tableNo}
  const headlineY = qrY + qrSize + (hasUpiBox ? 72 : 92);
  ctx.textAlign = 'center';
  ctx.fillStyle = headlineColor;
  ctx.font = `900 ${hasUpiBox ? 58 : 66}px ${tpl.canvasFont}`;
  ctx.fillText(cardSpec.headline, W / 2, headlineY);

  // SCAN & ORDER + 3 Steps
  ctx.fillStyle = tpl.textColor;
  ctx.font = '800 26px sans-serif';
  ctx.fillText(cardSpec.ctaTitle, W / 2, headlineY + (hasUpiBox ? 48 : 56));

  const stepW = 240, stepH = hasUpiBox ? 56 : 62, gap = 22;
  const startX = (W - (stepW * 3 + gap * 2)) / 2;
  const stepY = headlineY + (hasUpiBox ? 66 : 80);
  cardSpec.steps.forEach((step, idx) => {
    const sx = startX + idx * (stepW + gap);
    ctx.fillStyle = tpl.isDark ? 'rgba(255,255,255,0.1)' : `${accentColor}16`;
    ctx.strokeStyle = tpl.isDark ? borderCol : `${accentColor}66`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(sx, stepY, stepW, stepH, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = tpl.isDark ? '#FFFFFF' : accentColor;
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText(step, sx + stepW / 2, stepY + (hasUpiBox ? 35 : 39));
  });

  // Telugu Translation
  ctx.fillStyle = tpl.textColor;
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(cardSpec.telugu, W / 2, stepY + (hasUpiBox ? 98 : 114));

  // URL hint
  ctx.fillStyle = tpl.mutedColor;
  ctx.font = '500 16px monospace';
  ctx.fillText(cardSpec.url.slice(0, 62), W / 2, stepY + (hasUpiBox ? 130 : 154));

  // Compact Scan To Pay (UPI QR) Section on Table Cards
  if (hasUpiBox) {
    const upiBoxX = 110, upiBoxY = H - 236, upiBoxW = W - 220, upiBoxH = 128;
    ctx.fillStyle = tpl.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.88)';
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(upiBoxX, upiBoxY, upiBoxW, upiBoxH, 20);
    ctx.fill();
    ctx.stroke();

    const upiCanvas = getQrCanvas({ cardId: `upi_${cardSpec.cardId}`, url: upiSpec.upiUri }, accentColor);
    const uqSize = 100;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(upiBoxX + 16, upiBoxY + 14, uqSize, uqSize);
    if (upiCanvas) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(upiCanvas, upiBoxX + 20, upiBoxY + 18, uqSize - 8, uqSize - 8);
      ctx.imageSmoothingEnabled = true;
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = headlineColor;
    ctx.font = '900 22px sans-serif';
    ctx.fillText('SCAN TO PAY (UPI)', upiBoxX + 138, upiBoxY + 46);
    ctx.fillStyle = tpl.textColor;
    ctx.font = 'bold 22px monospace';
    ctx.fillText(String(upiSpec.upiId).slice(0, 34), upiBoxX + 138, upiBoxY + 78);
    ctx.fillStyle = tpl.mutedColor;
    ctx.font = '600 18px sans-serif';
    ctx.fillText(`${String(upiSpec.upiName || restName).slice(0, 28)} • GPay / PhonePe / Paytm`, upiBoxX + 138, upiBoxY + 108);
    ctx.textAlign = 'center';
  }

  // Footer
  ctx.fillStyle = tpl.footerBg;
  ctx.fillRect(10, H - 90, W - 20, 80);
  ctx.fillStyle = tpl.footerText;
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(getQrFooterLabel(), W / 2, H - 40);

  return canvas;
}

// =========================================================================
// PROMOTE MY RESTAURANT — 4 HIGH-RES POSTER TEMPLATES (CANVAS 1080x1920 / 1080x1080)
// =========================================================================

export const POSTER_TEMPLATES = [
  { id: 'launch', name: 'Launch Poster', sizeLabel: '1080×1920 Story', width: 1080, height: 1920, badge: 'DIGITAL QR ORDERING LIVE' },
  { id: 'menu', name: 'Menu Poster', sizeLabel: '1080×1080 Square', width: 1080, height: 1080, badge: 'SIGNATURE DISHES & MENU' },
  { id: 'offer', name: 'Offer Poster', sizeLabel: '1080×1080 Square', width: 1080, height: 1080, badge: 'LIMITED TIME OFFER' },
  { id: 'review', name: 'Review Poster', sizeLabel: '1080×1080 Square', width: 1080, height: 1080, badge: 'RATE US 5 STARS ★' }
];

function computeWrappedLines(ctx, text, maxWidth) {
  const rawWords = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!rawWords.length) return [];
  const lines = [];
  let current = '';

  const pushBrokenWord = (word) => {
    let chunk = '';
    for (const ch of Array.from(word)) {
      const next = chunk + ch;
      if (ctx.measureText(next).width > maxWidth && chunk) {
        lines.push(chunk);
        chunk = ch;
      } else {
        chunk = next;
      }
    }
    return chunk;
  };

  for (const word of rawWords) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (ctx.measureText(word).width <= maxWidth) {
        current = word;
      } else {
        current = pushBrokenWord(word);
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

function fitTextBlock(ctx, text, {
  maxWidth,
  maxLines = 2,
  maxFontSize = 64,
  minFontSize = 24,
  fontWeight = 'bold',
  fontFamily = 'sans-serif',
  lineHeightRatio = 1.15
}) {
  const cleanText = String(text || '').trim();
  if (!cleanText) return { fontSize: maxFontSize, lineHeight: Math.round(maxFontSize * lineHeightRatio), lines: [] };

  let chosenSize = minFontSize;
  let chosenLines = [];
  for (let fs = maxFontSize; fs >= minFontSize; fs -= 2) {
    ctx.font = `${fontWeight} ${fs}px ${fontFamily}`;
    const lines = computeWrappedLines(ctx, cleanText, maxWidth);
    if (lines.length <= maxLines) {
      chosenSize = fs;
      chosenLines = lines;
      break;
    }
    if (fs === minFontSize) {
      chosenSize = minFontSize;
      const clipped = lines.slice(0, maxLines);
      if (lines.length > maxLines && clipped.length) {
        let last = clipped[clipped.length - 1];
        while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
          last = last.slice(0, -1).trim();
        }
        clipped[clipped.length - 1] = `${last}…`;
      }
      chosenLines = clipped;
    }
  }
  return {
    fontSize: chosenSize,
    lineHeight: Math.round(chosenSize * lineHeightRatio),
    lines: chosenLines
  };
}

function drawFittedText(ctx, fitted, x, yTop, { fontWeight = 'bold', fontFamily = 'sans-serif', align = 'center', color = '#FFFFFF' } = {}) {
  if (!fitted.lines.length) return yTop;
  ctx.save();
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillStyle = color;
  ctx.font = `${fontWeight} ${fitted.fontSize}px ${fontFamily}`;
  fitted.lines.forEach((ln, idx) => {
    ctx.fillText(ln, x, yTop + idx * fitted.lineHeight);
  });
  ctx.restore();
  return yTop + fitted.lines.length * fitted.lineHeight;
}

function makePosterQrCanvas(url, colorDark = '#0F3D2E', size = 260) {
  const host = document.createElement('div');
  if (window.QRCode) {
    new window.QRCode(host, {
      text: url,
      width: size,
      height: size,
      colorDark,
      colorLight: '#FFFFFF',
      correctLevel: window.QRCode.CorrectLevel ? window.QRCode.CorrectLevel.H : 2
    });
  }
  return host.querySelector('canvas');
}

function drawCoverImage(ctx, img, x, y, w, h) {
  if (!img) return;
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0, sy = 0, sw = img.width, sh = img.height;
  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }
  try { ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h); } catch (_) {}
}

export async function renderPromotionPosterCanvas({
  posterType = 'launch',
  restaurant = {},
  menuItems = [],
  accentColor = '#0F3D2E',
  foodPhotoUrl = '',
  offerHeadline = '20% OFF ON DINE-IN & TAKEAWAY!',
  offerSubtext = 'Scan Table QR & Order Direct • Valid Today Only • Use Code: DINE20',
  qrUrl = '',
  superAdminPhone = '+91 77300 48665'
}) {
  const effectiveQrUrl = qrUrl || `${getRestaurantPublicBaseUrl(restaurant)}?table=T1`;
  const spec = POSTER_TEMPLATES.find(p => p.id === posterType) || POSTER_TEMPLATES[0];
  const W = spec.width;
  const H = spec.height;
  const SAFE = 80;
  const SAFE_W = W - SAFE * 2; // 920px exact safe width
  const SAFE_RIGHT = W - SAFE; // 1000px
  const SAFE_BOTTOM = H - SAFE; // 1000px (square) or 1840px (story)

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const restName = (restaurant.name || 'Shree Annapurna').trim();
  const restAddress = (restaurant.address || 'Banjara Hills, Hyderabad').trim();
  const restPhone = (restaurant.phone || '+91 77300 48665').trim();
  const accent = accentColor || restaurant.themeColor || '#0F3D2E';
  const rawSaDigits = String(superAdminPhone || '').replace(/\D/g, '');
  const displaySaPhone = (!rawSaDigits || rawSaDigits === '919849000001') ? '+91 77300 48665' : String(superAdminPhone).trim();

  const heroSrc = foodPhotoUrl || getHeroPhotoUrl(menuItems);
  const [heroImg, logoImg] = await Promise.all([
    loadImageSafe(heroSrc),
    loadImageSafe(restaurant.logo)
  ]);

  // 1. Background Base
  const bgGrd = ctx.createLinearGradient(0, 0, 0, H);
  if (posterType === 'offer') {
    bgGrd.addColorStop(0, '#450A0A');
    bgGrd.addColorStop(0.55, '#7C2D12');
    bgGrd.addColorStop(1, '#1C0D08');
  } else if (posterType === 'review') {
    bgGrd.addColorStop(0, '#0F172A');
    bgGrd.addColorStop(1, '#1E1B4B');
  } else {
    bgGrd.addColorStop(0, '#0A261D');
    bgGrd.addColorStop(0.5, accent);
    bgGrd.addColorStop(1, '#091510');
  }
  ctx.fillStyle = bgGrd;
  ctx.fillRect(0, 0, W, H);

  // 2. Backdrop Food Photography
  if (posterType === 'launch') {
    ctx.save();
    if (heroImg) drawCoverImage(ctx, heroImg, 0, 0, W, 900);
    const overlay = ctx.createLinearGradient(0, 0, 0, 920);
    overlay.addColorStop(0, 'rgba(0,0,0,0.72)');
    overlay.addColorStop(0.55, 'rgba(0,0,0,0.42)');
    overlay.addColorStop(1, '#091E17');
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, W, 920);
    ctx.restore();
  } else if (posterType === 'offer') {
    // Full background food photo with >=72% dark overlay so center offer text never overlaps a side photo
    ctx.save();
    ctx.globalAlpha = 0.28;
    if (heroImg) drawCoverImage(ctx, heroImg, 0, 0, W, H);
    ctx.restore();
    ctx.fillStyle = 'rgba(18, 6, 4, 0.72)';
    ctx.fillRect(0, 0, W, H);
  } else {
    ctx.save();
    ctx.globalAlpha = 0.24;
    if (heroImg) drawCoverImage(ctx, heroImg, 0, 0, W, H);
    ctx.restore();
    const sqVignette = ctx.createLinearGradient(0, 0, 0, H);
    sqVignette.addColorStop(0, 'rgba(10, 18, 16, 0.86)');
    sqVignette.addColorStop(0.5, 'rgba(10, 18, 16, 0.68)');
    sqVignette.addColorStop(1, 'rgba(8, 12, 11, 0.92)');
    ctx.fillStyle = sqVignette;
    ctx.fillRect(0, 0, W, H);
  }

  // Outer Luxury Framing Border (keeps all content strictly inside 80px SAFE area)
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 5;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  // Shared Header inside 80px safe zone: Top Badge + 120x120 Logo (when available or emblem) + Wrapped Name
  const drawHeaderBrand = (yStart, { logoSize = 120, nameMaxFont = 72, nameMinFont = 44 } = {}) => {
    const badgeW = Math.min(480, SAFE_W);
    const badgeH = 38;
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.roundRect(W / 2 - badgeW / 2, yStart, badgeW, badgeH, 19);
    ctx.fill();
    ctx.save();
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 20px sans-serif';
    ctx.fillText(spec.badge, W / 2, yStart + badgeH / 2 + 1, badgeW - 32);
    ctx.restore();

    let cursorY = yStart + badgeH + 10;

    // 120x120 Centered Logo
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, cursorY + logoSize / 2, logoSize / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(W / 2 - logoSize / 2, cursorY, logoSize, logoSize);
    if (logoImg) {
      drawCoverImage(ctx, logoImg, W / 2 - logoSize / 2, cursorY, logoSize, logoSize);
    } else {
      ctx.fillStyle = accent;
      ctx.fillRect(W / 2 - logoSize / 2, cursorY, logoSize, logoSize);
      ctx.fillStyle = '#FDE68A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round(logoSize * 0.48)}px Georgia, serif`;
      ctx.fillText((restName[0] || 'R').toUpperCase(), W / 2, cursorY + logoSize / 2 + 2);
    }
    ctx.restore();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(W / 2, cursorY + logoSize / 2, logoSize / 2, 0, Math.PI * 2);
    ctx.stroke();

    cursorY += logoSize + 10;

    // Restaurant Name: <= 72px, 1 line if fits cleanly, else auto-shrink to <= 58px and wrap max 2 lines inside 920px
    ctx.font = `bold ${nameMaxFont}px Georgia, serif`;
    const singleWidth = ctx.measureText(restName).width;
    const effectiveMax = singleWidth <= SAFE_W ? nameMaxFont : Math.min(58, nameMaxFont);
    const fittedName = fitTextBlock(ctx, restName, {
      maxWidth: SAFE_W,
      maxLines: 2,
      maxFontSize: effectiveMax,
      minFontSize: nameMinFont,
      fontWeight: 'bold',
      fontFamily: 'Georgia, serif',
      lineHeightRatio: 1.12
    });
    cursorY = drawFittedText(ctx, fittedName, W / 2, cursorY, {
      fontWeight: 'bold',
      fontFamily: 'Georgia, serif',
      align: 'center',
      color: '#FFFFFF'
    });
    return cursorY;
  };

  // Helper to draw QR inside white card with strict 16px padding on all sides
  const drawQrWithPad = (x, y, qrSize, qrPad = 16, extraBottomH = 0) => {
    const boxW = qrSize + qrPad * 2;
    const boxH = qrSize + qrPad * 2 + extraBottomH;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(x, y, boxW, boxH, 20);
    ctx.fill();
    const qrCanvas = makePosterQrCanvas(effectiveQrUrl, accent, qrSize);
    if (qrCanvas) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(qrCanvas, x + qrPad, y + qrPad, qrSize, qrSize);
      ctx.imageSmoothingEnabled = true;
    }
    return { boxW, boxH };
  };

  // Helper to draw Mandatory Footer strictly inside 80px safe zone (y <= SAFE_BOTTOM)
  const cfgDomain = getConfiguredPlatformDomain();
  const footerText = cfgDomain
    ? `Powered by ${cfgDomain} - Call ${displaySaPhone}`
    : `Made by NextWave Services - Call ${displaySaPhone}`;
  const footerFitted = fitTextBlock(ctx, footerText, {
    maxWidth: SAFE_W - 24,
    maxLines: 2,
    maxFontSize: 28,
    minFontSize: 22,
    fontWeight: 'bold',
    fontFamily: 'sans-serif',
    lineHeightRatio: 1.15
  });
  const footerH = Math.max(38, footerFitted.lines.length * footerFitted.lineHeight + 10);
  const footerTopY = SAFE_BOTTOM - footerH;

  if (posterType === 'launch') {
    const afterHdr = drawHeaderBrand(SAFE, { logoSize: 120, nameMaxFont: 72, nameMinFont: 44 });

    // Circular Hero Food Photo cleanly centered below header
    const dishR = 200;
    const dishCy = Math.max(afterHdr + dishR + 24, 650);
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, dishCy, dishR + 10, 0, Math.PI * 2);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(W / 2, dishCy, dishR, 0, Math.PI * 2);
    ctx.clip();
    if (heroImg) drawCoverImage(ctx, heroImg, W / 2 - dishR, dishCy - dishR, dishR * 2, dishR * 2);
    ctx.restore();

    let textY = dishCy + dishR + 36;
    const enHead = fitTextBlock(ctx, 'NOW ORDER VIA TABLE QR!', {
      maxWidth: SAFE_W,
      maxLines: 2,
      maxFontSize: 58,
      minFontSize: 40,
      fontWeight: '900',
      fontFamily: 'sans-serif',
      lineHeightRatio: 1.15
    });
    textY = drawFittedText(ctx, enHead, W / 2, textY, { fontWeight: '900', fontFamily: 'sans-serif', align: 'center', color: '#FDE68A' }) + 12;

    const teHead = fitTextBlock(ctx, 'ఇప్పుడు మీ టేబుల్ నుంచే QR స్కాన్ చేసి ఆర్డర్ చేయండి!', {
      maxWidth: SAFE_W,
      maxLines: 2,
      maxFontSize: 44,
      minFontSize: 30,
      fontWeight: 'bold',
      fontFamily: 'sans-serif',
      lineHeightRatio: 1.2
    });
    textY = drawFittedText(ctx, teHead, W / 2, textY, { fontWeight: 'bold', fontFamily: 'sans-serif', align: 'center', color: '#FFFFFF' }) + 24;

    // 3 Feature Pills strictly inside SAFE..SAFE_RIGHT (920px wide)
    const feats = ['⚡ Instant Menu', '🍛 Hot Fresh Food', '💳 Easy UPI / Card'];
    const pillW = 290;
    const pillGap = 25;
    feats.forEach((ft, i) => {
      const fx = SAFE + i * (pillW + pillGap);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(fx, textY, pillW, 60, 18);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(ft, fx + pillW / 2, textY + 31, pillW - 18);
      ctx.restore();
    });

    // Large Scannable QR Block (260x260 QR + >=16px white padding)
    const qrY = textY + 86;
    const qrSize = 260;
    const qrPad = 24;
    const cardW = qrSize + qrPad * 2;
    drawQrWithPad(W / 2 - cardW / 2, qrY, qrSize, qrPad, 48);
    ctx.save();
    ctx.fillStyle = accent;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 26px sans-serif';
    ctx.fillText('SCAN FOR LIVE MENU', W / 2, qrY + qrSize + qrPad + 24, cardW - 20);
    ctx.restore();

    // Contact Strip inside 920px safe zone above footer
    const contactY = qrY + qrSize + qrPad * 2 + 72;
    const contactLine = fitTextBlock(ctx, `📞 ${restPhone}  •  📍 ${restAddress}`, {
      maxWidth: SAFE_W,
      maxLines: 2,
      maxFontSize: 26,
      minFontSize: 20,
      fontWeight: 'bold',
      fontFamily: 'sans-serif',
      lineHeightRatio: 1.2
    });
    const afterContact = drawFittedText(ctx, contactLine, W / 2, contactY, { fontWeight: 'bold', fontFamily: 'sans-serif', align: 'center', color: '#FDE68A' }) + 8;

    const teCta = fitTextBlock(ctx, 'స్కాన్ చేయండి • మెనూ చూడండి • ఆర్డర్ పెట్టండి', {
      maxWidth: SAFE_W,
      maxLines: 2,
      maxFontSize: 28,
      minFontSize: 20,
      fontWeight: 'bold',
      fontFamily: 'sans-serif'
    });
    if (afterContact + 34 < footerTopY) {
      drawFittedText(ctx, teCta, W / 2, afterContact, { fontWeight: 'bold', fontFamily: 'sans-serif', align: 'center', color: '#FFFFFF' });
    }
  } else if (posterType === 'menu') {
    // MENU POSTER (1080x1080): Top Badge, 120x120 Logo, Name, 2-col (400px Food Photo Left + Specials max 4 items Right), Bottom QR 220x220 Left + CTA Right
    const afterHdr = drawHeaderBrand(SAFE, { logoSize: 120, nameMaxFont: 72, nameMinFont: 40 });

    const qrSize = 220;
    const qrPad = 16;
    const qrBoxSize = qrSize + qrPad * 2; // 252
    const qrTopY = footerTopY - 14 - qrBoxSize;

    const midTopY = afterHdr + 14;
    const availMidH = qrTopY - 16 - midTopY;
    const photoW = 400;
    const photoH = Math.max(250, Math.min(400, availMidH));
    const photoX = SAFE;
    const photoY = midTopY + Math.max(0, Math.floor((availMidH - photoH) / 2));

    // Left: Rounded Food Photo (400px wide, max 400px height inside safe area)
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(photoX, photoY, photoW, photoH, 26);
    ctx.clip();
    if (heroImg) drawCoverImage(ctx, heroImg, photoX, photoY, photoW, photoH);
    ctx.restore();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(photoX, photoY, photoW, photoH, 26);
    ctx.stroke();

    // Right: TODAY'S SPECIALS (max 4 items, each 1 line cleanly truncated inside SAFE_RIGHT)
    const listX = photoX + photoW + 24;
    const listW = SAFE_RIGHT - listX; // 496px
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#FDE68A';
    ctx.font = '900 26px sans-serif';
    ctx.fillText("TODAY'S SPECIALS", listX, photoY, listW);
    ctx.restore();

    const topDishes = (menuItems || []).filter(m => m.isAvailable !== false).slice(0, 4);
    const rowGap = Math.max(46, Math.min(62, Math.floor((photoH - 42) / 4)));
    topDishes.forEach((d, idx) => {
      const dy = photoY + 40 + idx * rowGap;
      const rowH = rowGap - 8;
      ctx.fillStyle = 'rgba(255,255,255,0.13)';
      ctx.beginPath();
      ctx.roundRect(listX, dy, listW, rowH, 12);
      ctx.fill();

      const priceLabel = `₹${d.price}`;
      ctx.save();
      ctx.font = 'bold 22px sans-serif';
      const priceW = ctx.measureText(priceLabel).width + 20;
      const maxNameW = Math.max(120, listW - priceW - 24);
      let labelText = `${d.isVeg ? '🟢' : '🔴'} ${d.name || 'Dish'}`;
      while (labelText.length > 4 && ctx.measureText(labelText).width > maxNameW) {
        labelText = `${labelText.slice(0, -2)}…`;
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelText, listX + 14, dy + rowH / 2);

      ctx.fillStyle = '#FDE68A';
      ctx.textAlign = 'right';
      ctx.fillText(priceLabel, listX + listW - 14, dy + rowH / 2);
      ctx.restore();
    });

    // Bottom Row: QR 220x220 LEFT (with 16px white padding) + Text RIGHT
    drawQrWithPad(SAFE, qrTopY, qrSize, qrPad, 0);
    const infoX = SAFE + qrBoxSize + 28;
    const infoW = SAFE_RIGHT - infoX; // 640px
    let infoY = qrTopY + 4;

    const scanHead = fitTextBlock(ctx, 'SCAN FOR FULL MENU!', {
      maxWidth: infoW,
      maxLines: 2,
      maxFontSize: 36,
      minFontSize: 26,
      fontWeight: '900',
      fontFamily: 'sans-serif'
    });
    infoY = drawFittedText(ctx, scanHead, infoX, infoY, { fontWeight: '900', fontFamily: 'sans-serif', align: 'left', color: '#FDE68A' }) + 8;

    const teMenu = fitTextBlock(ctx, 'పూర్తి మెనూ కోసం QR స్కాన్ చేయండి', {
      maxWidth: infoW,
      maxLines: 2,
      maxFontSize: 36,
      minFontSize: 24,
      fontWeight: 'bold',
      fontFamily: 'sans-serif',
      lineHeightRatio: 1.2
    });
    infoY = drawFittedText(ctx, teMenu, infoX, infoY, { fontWeight: 'bold', fontFamily: 'sans-serif', align: 'left', color: '#FFFFFF' }) + 10;

    const phoneFit = fitTextBlock(ctx, `📞 ${restPhone}`, {
      maxWidth: infoW,
      maxLines: 1,
      maxFontSize: 24,
      minFontSize: 18,
      fontWeight: '600',
      fontFamily: 'sans-serif'
    });
    infoY = drawFittedText(ctx, phoneFit, infoX, infoY, { fontWeight: '600', fontFamily: 'sans-serif', align: 'left', color: '#E5E7EB' }) + 6;

    const addrFit = fitTextBlock(ctx, `📍 ${restAddress}`, {
      maxWidth: infoW,
      maxLines: 2,
      maxFontSize: 22,
      minFontSize: 17,
      fontWeight: '600',
      fontFamily: 'sans-serif',
      lineHeightRatio: 1.15
    });
    drawFittedText(ctx, addrFit, infoX, infoY, { fontWeight: '600', fontFamily: 'sans-serif', align: 'left', color: '#D1D5DB' });
  } else if (posterType === 'offer') {
    // OFFER POSTER (1080x1080): Background Food Photo w/ 72% dark overlay, Centered Offer Headline (64px, max 3 lines, 920px safe), Subtext, Telugu line, Bottom QR + Claim Offer
    const afterHdr = drawHeaderBrand(SAFE, { logoSize: 100, nameMaxFont: 72, nameMinFont: 38 });

    const qrSize = 220;
    const qrPad = 16;
    const qrBoxSize = qrSize + qrPad * 2; // 252
    const qrTopY = footerTopY - 14 - qrBoxSize;

    // Centered Offer Text Block inside SAFE_W (920px) — auto-fits Headline (64px) + Subtext (28px) + Telugu (40px) together cleanly
    let centerY = afterHdr + 12;
    const offerBudgetH = qrTopY - 12 - centerY;

    let headlineMaxFs = 64;
    let teMaxFs = 40;
    let headlineFit, subFit, teFit;
    for (let step = 0; step < 6; step++) {
      headlineFit = fitTextBlock(ctx, String(offerHeadline || '20% OFF ON DINE-IN & TAKEAWAY!').toUpperCase(), {
        maxWidth: SAFE_W,
        maxLines: 3,
        maxFontSize: headlineMaxFs,
        minFontSize: 36,
        fontWeight: '900',
        fontFamily: 'sans-serif',
        lineHeightRatio: 1.15
      });
      subFit = offerSubtext ? fitTextBlock(ctx, offerSubtext, {
        maxWidth: SAFE_W,
        maxLines: 2,
        maxFontSize: 28,
        minFontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'sans-serif',
        lineHeightRatio: 1.15
      }) : { lines: [], lineHeight: 0 };
      teFit = fitTextBlock(ctx, 'ప్రత్యేక ఆఫర్! ఇప్పుడే QR స్కాన్ చేసి ఆర్డర్ చేయండి!', {
        maxWidth: SAFE_W,
        maxLines: 2,
        maxFontSize: teMaxFs,
        minFontSize: 24,
        fontWeight: 'bold',
        fontFamily: 'sans-serif',
        lineHeightRatio: 1.15
      });
      const neededH = headlineFit.lines.length * headlineFit.lineHeight + 8 +
        (subFit.lines.length ? subFit.lines.length * subFit.lineHeight + 8 : 0) +
        teFit.lines.length * teFit.lineHeight;
      if (neededH <= offerBudgetH) break;
      headlineMaxFs = Math.max(40, headlineMaxFs - 6);
      teMaxFs = Math.max(26, teMaxFs - 4);
    }

    centerY = drawFittedText(ctx, headlineFit, W / 2, centerY, { fontWeight: '900', fontFamily: 'sans-serif', align: 'center', color: '#FDE047' }) + 8;
    if (subFit.lines.length) {
      centerY = drawFittedText(ctx, subFit, W / 2, centerY, { fontWeight: 'bold', fontFamily: 'sans-serif', align: 'center', color: '#FFFFFF' }) + 8;
    }
    drawFittedText(ctx, teFit, W / 2, centerY, { fontWeight: 'bold', fontFamily: 'sans-serif', align: 'center', color: '#FED7AA' });

    // Bottom Row: QR 220x220 LEFT + Claim Offer CTA RIGHT
    drawQrWithPad(SAFE, qrTopY, qrSize, qrPad, 0);
    const infoX = SAFE + qrBoxSize + 28;
    const infoW = SAFE_RIGHT - infoX;
    let infoY = qrTopY + 10;

    const ctaFit = fitTextBlock(ctx, 'CLAIM OFFER NOW →', {
      maxWidth: infoW,
      maxLines: 1,
      maxFontSize: 36,
      minFontSize: 24,
      fontWeight: '900',
      fontFamily: 'sans-serif'
    });
    infoY = drawFittedText(ctx, ctaFit, infoX, infoY, { fontWeight: '900', fontFamily: 'sans-serif', align: 'left', color: '#FDE047' }) + 10;

    const subCtaFit = fitTextBlock(ctx, 'Dine-In & Takeaway Available', {
      maxWidth: infoW,
      maxLines: 1,
      maxFontSize: 26,
      minFontSize: 20,
      fontWeight: 'bold',
      fontFamily: 'sans-serif'
    });
    infoY = drawFittedText(ctx, subCtaFit, infoX, infoY, { fontWeight: 'bold', fontFamily: 'sans-serif', align: 'left', color: '#FFFFFF' }) + 12;

    const phoneFit = fitTextBlock(ctx, `📞 ${restPhone}`, {
      maxWidth: infoW,
      maxLines: 1,
      maxFontSize: 24,
      minFontSize: 18,
      fontWeight: '600',
      fontFamily: 'sans-serif'
    });
    infoY = drawFittedText(ctx, phoneFit, infoX, infoY, { fontWeight: '600', fontFamily: 'sans-serif', align: 'left', color: '#E5E7EB' }) + 8;

    const addrFit = fitTextBlock(ctx, `📍 ${restAddress}`, {
      maxWidth: infoW,
      maxLines: 2,
      maxFontSize: 22,
      minFontSize: 17,
      fontWeight: '600',
      fontFamily: 'sans-serif',
      lineHeightRatio: 1.15
    });
    drawFittedText(ctx, addrFit, infoX, infoY, { fontWeight: '600', fontFamily: 'sans-serif', align: 'left', color: '#D1D5DB' });
  } else if (posterType === 'review') {
    // REVIEW POSTER (1080x1080): Top Badge, Logo, Name, 5 Stars (70px, gap 8px), Headline 48px, Telugu line 44px, Bottom QR LEFT (220x220 + 16px white pad + SCAN TO REVIEW 26px under QR) + Food Photo RIGHT (400px)
    const afterHdr = drawHeaderBrand(SAFE, { logoSize: 96, nameMaxFont: 72, nameMinFont: 38 });

    // 5 Stars centered (font 70px, gap 8px)
    let curY = afterHdr + 4;
    ctx.save();
    ctx.fillStyle = '#FACC15';
    ctx.font = '900 70px sans-serif';
    ctx.textBaseline = 'top';
    const starW = ctx.measureText('★').width;
    const starGap = 8;
    const totalStarsW = starW * 5 + starGap * 4;
    let sx = W / 2 - totalStarsW / 2;
    ctx.textAlign = 'left';
    for (let i = 0; i < 5; i++) {
      ctx.fillText('★', sx + i * (starW + starGap), curY);
    }
    ctx.restore();
    curY += 68;

    const revHead = fitTextBlock(ctx, 'LOVED OUR FOOD & SERVICE?', {
      maxWidth: SAFE_W,
      maxLines: 2,
      maxFontSize: 48,
      minFontSize: 32,
      fontWeight: '900',
      fontFamily: 'sans-serif',
      lineHeightRatio: 1.12
    });
    curY = drawFittedText(ctx, revHead, W / 2, curY, { fontWeight: '900', fontFamily: 'sans-serif', align: 'center', color: '#FFFFFF' }) + 4;

    const teRev = fitTextBlock(ctx, 'మా వంటకాలు నచ్చాయా? దయచేసి 5★ రేటింగ్ ఇవ్వండి!', {
      maxWidth: SAFE_W,
      maxLines: 2,
      maxFontSize: 38,
      minFontSize: 22,
      fontWeight: 'bold',
      fontFamily: 'sans-serif',
      lineHeightRatio: 1.15
    });
    curY = drawFittedText(ctx, teRev, W / 2, curY, { fontWeight: 'bold', fontFamily: 'sans-serif', align: 'center', color: '#A5B4FC' }) + 10;

    // Contact strip fits cleanly right above footer
    const contactFit = fitTextBlock(ctx, `📞 ${restPhone}  •  📍 ${restAddress}`, {
      maxWidth: SAFE_W,
      maxLines: 1,
      maxFontSize: 22,
      minFontSize: 17,
      fontWeight: 'bold',
      fontFamily: 'sans-serif'
    });
    const contactH = contactFit.lineHeight + 8;
    const contactTopY = footerTopY - contactH - 6;

    // Bottom Row: QR LEFT (220x220 + 16px white padding + SCAN TO REVIEW 26px under QR) & Food Photo RIGHT (400px wide)
    const availBotH = contactTopY - 10 - curY;
    const qrSize = 220;
    const qrPad = 16;
    const labelZoneH = 44; // room for 26px "SCAN TO REVIEW" inside white card
    const qrCardW = Math.max(qrSize + qrPad * 2, 276); // >= 16px white padding & wide enough for "SCAN TO REVIEW" at 26px
    const qrCardH = qrSize + qrPad * 2 + labelZoneH; // 296px
    const botY = curY + Math.max(0, Math.floor((availBotH - qrCardH) / 2));

    // White QR card with 16px+ padding around 220x220 QR and centered label below QR
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(SAFE, botY, qrCardW, qrCardH, 22);
    ctx.fill();
    const revQrCanvas = makePosterQrCanvas(effectiveQrUrl, accent, qrSize);
    if (revQrCanvas) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(revQrCanvas, SAFE + Math.floor((qrCardW - qrSize) / 2), botY + qrPad, qrSize, qrSize);
      ctx.imageSmoothingEnabled = true;
    }
    ctx.save();
    ctx.fillStyle = '#1E1B4B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 26px sans-serif';
    ctx.fillText('SCAN TO REVIEW', SAFE + qrCardW / 2, botY + qrPad + qrSize + labelZoneH / 2 + 2, qrCardW - 20);
    ctx.restore();

    // Food Photo RIGHT (400px wide, height matched cleanly inside bottom safe area)
    const rightPhotoW = 400;
    const rightPhotoH = Math.max(qrCardH, Math.min(400, availBotH));
    const rightPhotoX = SAFE_RIGHT - rightPhotoW; // 600..1000
    const rightPhotoY = curY + Math.max(0, Math.floor((availBotH - rightPhotoH) / 2));
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rightPhotoX, rightPhotoY, rightPhotoW, rightPhotoH, 24);
    ctx.clip();
    if (heroImg) drawCoverImage(ctx, heroImg, rightPhotoX, rightPhotoY, rightPhotoW, rightPhotoH);
    ctx.restore();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(rightPhotoX, rightPhotoY, rightPhotoW, rightPhotoH, 24);
    ctx.stroke();

    // Contact strip cleanly inside SAFE..SAFE_RIGHT above footer
    drawFittedText(ctx, contactFit, W / 2, contactTopY, { fontWeight: 'bold', fontFamily: 'sans-serif', align: 'center', color: '#FDE68A' });
  }

  // Mandatory Footer on ALL posters strictly inside 80px safe margins (x: 80..1000, y <= H - 80)
  ctx.fillStyle = 'rgba(0,0,0,0.72)';
  ctx.beginPath();
  ctx.roundRect(SAFE, footerTopY, SAFE_W, footerH, 12);
  ctx.fill();
  drawFittedText(ctx, footerFitted, W / 2, footerTopY + 7, {
    fontWeight: 'bold',
    fontFamily: 'sans-serif',
    align: 'center',
    color: '#FDE68A'
  });

  return canvas;
}
