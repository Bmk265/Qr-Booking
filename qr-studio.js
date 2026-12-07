// QR Card Template Gallery (12 Templates) + Color Theme Picker + Promote My Restaurant Poster Generator (4 Templates)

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
        class="text-left rounded-2xl p-2.5 border-2 transition relative overflow-hidden flex flex-col justify-between gap-2 ${active ? 'ring-4 ring-offset-1 ring-amber-400 scale-[1.02]' : 'opacity-90 hover:opacity-100'}"
        style="background:${tpl.bg}; border-color:${border}; color:${tpl.textColor}; font-family:${tpl.fontCss}; ${shadow}">
        <div class="rounded-xl px-2 py-1.5 text-white text-[10px] font-extrabold truncate flex items-center justify-between" style="background:${hdr};">
          <span class="truncate">${escHtml(tpl.name)}</span>
          ${active ? '<span class="ml-1 px-1.5 py-0.5 rounded bg-white text-black text-[9px]">✓</span>' : ''}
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
        <div class="text-center text-[10px] font-extrabold uppercase tracking-wide truncate" style="color:${tpl.isDark ? border : accentColor};">
          ${escHtml(tpl.tag)}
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

  return cards.map(c => `
    <article class="qr-card-print-item rounded-3xl overflow-hidden shadow-md border-4 flex flex-col justify-between"
      style="${cardBgStyle} border-color:${escHtml(borderCol)}; color:${escHtml(tpl.textColor)}; font-family:${tpl.fontCss}; ${extraShadow}">
      <div>
        <!-- Top: Restaurant Logo + Name + City -->
        <div class="px-5 py-4 text-white flex items-center gap-3.5" style="background:${escHtml(headerBg)};">
          ${logo
            ? `<img src="${escHtml(logo)}" alt="${escHtml(restName)}" class="w-14 h-14 rounded-2xl object-cover bg-white p-0.5 shrink-0 border border-white/30" />`
            : `<div class="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-xl font-extrabold shrink-0 border border-white/30">${escHtml(initials)}</div>`}
          <div class="min-w-0 flex-1">
            <div class="text-xl font-extrabold leading-tight truncate">${escHtml(restName)}</div>
            <div class="text-xs font-semibold opacity-90 mt-0.5">📍 ${escHtml(city)}</div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-white/20 text-[10px] font-extrabold uppercase shrink-0">${escHtml(c.subtitle)}</span>
        </div>
        ${getTemplateDecorationHtml(tpl, accentColor, heroPhoto)}
      </div>

      <!-- Middle: Large 300x300 QR Code -->
      <div class="px-5 pt-4 pb-4 text-center space-y-3">
        <div class="inline-block p-3.5 rounded-3xl bg-white border-4 shadow-sm" style="border-color:${escHtml(accentColor)};">
          <div id="qr-box-${c.cardId}" class="flex items-center justify-center" style="width: 300px; height: 300px; max-width: 100%; margin: 0 auto;"></div>
        </div>

        <!-- Below QR: TABLE - {tableNo} in large bold 48px -->
        <div class="font-black tracking-tight leading-none uppercase pt-1" style="font-size: 48px; color: ${escHtml(headlineColor)};">
          ${escHtml(c.headline)}
        </div>

        <!-- Below: SCAN & ORDER + 3 steps -->
        <div class="pt-1 space-y-2">
          <div class="text-sm font-black tracking-widest uppercase">${escHtml(c.ctaTitle)}</div>
          <div class="grid grid-cols-3 gap-2 max-w-sm mx-auto text-xs font-extrabold">
            ${c.steps.map(st => `
              <div class="py-2 px-2 rounded-xl border"
                style="background:${tpl.isDark ? 'rgba(255,255,255,0.08)' : `${accentColor}14`}; border-color:${tpl.isDark ? `${borderCol}88` : `${accentColor}44`}; color:${tpl.isDark ? '#FFFFFF' : accentColor};">
                ${escHtml(st)}
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Telugu Translation -->
        <div class="text-base font-extrabold pt-1">${escHtml(c.telugu)}</div>

        <!-- QR URL preview -->
        <div class="text-[10px] font-mono opacity-70 truncate max-w-xs mx-auto">${escHtml(c.url)}</div>

        ${(upiSpec?.showOnTableCard && upiSpec?.upiId && (c.kind === 'table' || c.kind === 'takeaway')) ? `
          <div class="mt-2 pt-2.5 border-t border-dashed flex items-center justify-center gap-3 text-left max-w-xs mx-auto" style="border-color:${escHtml(borderCol)}55;">
            <div class="bg-white p-1 rounded-xl border-2 shrink-0" style="border-color:${escHtml(accentColor)};">
              <div id="qr-upi-box-${c.cardId}" style="width:68px;height:68px;"></div>
            </div>
            <div class="min-w-0">
              <div class="text-[11px] font-black uppercase tracking-wide" style="color:${escHtml(headlineColor)};">💳 Scan To Pay</div>
              <div class="text-[11px] font-mono font-bold truncate">${escHtml(upiSpec.upiId)}</div>
              <div class="text-[10px] opacity-80 truncate">${escHtml(upiSpec.upiName || restName)} • UPI</div>
            </div>
          </div>
        ` : ''}
      </div>

      <!-- Action Buttons (screen only) + Footer -->
      <div>
        <div class="px-5 pb-3 flex flex-wrap gap-2 justify-center no-print">
          <button type="button" data-dl-card-png="${c.cardId}" class="px-3.5 py-2 rounded-xl text-white text-xs font-bold shadow" style="background:${escHtml(accentColor)};">⬇️ Download Single QR (PNG)</button>
          ${c.deletable ? `<button type="button" data-del-tb="${c.tableId}" class="px-3 py-2 rounded-xl bg-red-100 text-red-700 text-xs font-bold">Delete</button>` : ''}
        </div>
        <div class="px-4 py-2.5 text-center text-xs font-extrabold tracking-wide border-t"
          style="background:${escHtml(tpl.footerBg)}; color:${escHtml(tpl.footerText)}; border-color:${escHtml(borderCol)}44;">
          Powered by <span style="color:${escHtml(tpl.isDark ? borderCol : accentColor)};">MyQRorder.com</span>
        </div>
      </div>
    </article>
  `).join('');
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
  ctx.fillText('Powered by MyQRorder.com', W / 2, H - 40);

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

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let lines = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines++;
      line = words[i];
      if (lines >= maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (line && lines < maxLines) {
    ctx.fillText(line, x, y + lines * lineHeight);
  }
}

function makePosterQrCanvas(url, colorDark = '#0F3D2E') {
  const host = document.createElement('div');
  if (window.QRCode) {
    new window.QRCode(host, {
      text: url,
      width: 280,
      height: 280,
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
  offerHeadline = 'FLAT 20% OFF ON DINE-IN & TAKEAWAY!',
  offerSubtext = 'Scan Table QR & Order Direct • Valid Today Only • Use Code: DINE20',
  qrUrl = 'https://annapurna.myqrorder.com/?table=T1',
  superAdminPhone = '+91 98490 00001'
}) {
  const spec = POSTER_TEMPLATES.find(p => p.id === posterType) || POSTER_TEMPLATES[0];
  const W = spec.width;
  const H = spec.height;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const restName = restaurant.name || 'Shree Annapurna';
  const restAddress = restaurant.address || 'Banjara Hills, Hyderabad';
  const restPhone = restaurant.phone || '+91 98490 12345';
  const accent = accentColor || restaurant.themeColor || '#0F3D2E';

  const heroSrc = foodPhotoUrl || getHeroPhotoUrl(menuItems);
  const [heroImg, logoImg] = await Promise.all([
    loadImageSafe(heroSrc),
    loadImageSafe(restaurant.logo)
  ]);

  // Background Base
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

  // Food Photography Backdrop / Hero Zone
  if (posterType === 'launch') {
    // 1080x1920 Story: top 860px dramatic food photography hero
    ctx.save();
    if (heroImg) {
      drawCoverImage(ctx, heroImg, 0, 0, W, 900);
    }
    const overlay = ctx.createLinearGradient(0, 0, 0, 920);
    overlay.addColorStop(0, 'rgba(0,0,0,0.65)');
    overlay.addColorStop(0.5, 'rgba(0,0,0,0.22)');
    overlay.addColorStop(1, '#091E17');
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, W, 920);
    ctx.restore();
  } else {
    // 1080x1080 Square: rich right/top food showcase with radial vignette
    ctx.save();
    ctx.globalAlpha = 0.34;
    if (heroImg) drawCoverImage(ctx, heroImg, 0, 0, W, H);
    ctx.restore();
    const sqVignette = ctx.createLinearGradient(0, 0, 0, H);
    sqVignette.addColorStop(0, 'rgba(10, 18, 16, 0.88)');
    sqVignette.addColorStop(0.45, 'rgba(10, 18, 16, 0.62)');
    sqVignette.addColorStop(1, 'rgba(8, 12, 11, 0.94)');
    ctx.fillStyle = sqVignette;
    ctx.fillRect(0, 0, W, H);
  }

  // Gold Luxury Framing Border
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  // Header Badge + Restaurant Logo + Name
  const drawHeaderBrand = (yTop) => {
    // Pill badge
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.roundRect(W / 2 - 250, yTop, 500, 52, 26);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'center';
    ctx.font = '900 22px sans-serif';
    ctx.fillText(spec.badge, W / 2, yTop + 34);

    // Logo & Restaurant Name
    const nameY = yTop + 135;
    if (logoImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(W / 2, yTop + 98, 42, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(W / 2 - 42, yTop + 56, 84, 84);
      drawCoverImage(ctx, logoImg, W / 2 - 42, yTop + 56, 84, 84);
      ctx.restore();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 58px Georgia, serif';
    ctx.fillText(restName.slice(0, 26), W / 2, logoImg ? nameY + 56 : nameY);
    return logoImg ? nameY + 86 : nameY + 34;
  };

  const qrCanvas = makePosterQrCanvas(qrUrl, accent);

  if (posterType === 'launch') {
    const afterHdr = drawHeaderBrand(64);

    // Circular Framed Hero Dish Highlight at center of Story
    const dishR = 230;
    const dishCy = 590;
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, dishCy, dishR + 12, 0, Math.PI * 2);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(W / 2, dishCy, dishR, 0, Math.PI * 2);
    ctx.clip();
    if (heroImg) drawCoverImage(ctx, heroImg, W / 2 - dishR, dishCy - dishR, dishR * 2, dishR * 2);
    ctx.restore();

    // Story Main Headlines (English + Telugu)
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FDE68A';
    ctx.font = '900 54px sans-serif';
    ctx.fillText('NOW ORDER VIA TABLE QR!', W / 2, 920);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText('ఇప్పుడు మీ టేబుల్ నుంచే QR స్కాన్ చేసి ఆర్డర్ చేయండి!', W / 2, 985);

    // 3 Feature Pills
    const feats = ['⚡ Instant Menu', '🍛 Hot Fresh Food', '💳 Easy UPI / Card'];
    feats.forEach((ft, i) => {
      const fx = 90 + i * 310;
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(fx, 1040, 280, 68, 20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(ft, fx + 140, 1083);
    });

    // Large Scannable QR Card Block
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(W / 2 - 210, 1150, 420, 440, 34);
    ctx.fill();
    if (qrCanvas) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(qrCanvas, W / 2 - 165, 1185, 330, 330);
      ctx.imageSmoothingEnabled = true;
    }
    ctx.fillStyle = accent;
    ctx.font = '900 28px sans-serif';
    ctx.fillText('SCAN FOR LIVE MENU', W / 2, 1558);

    // Contact Strip
    ctx.fillStyle = '#FDE68A';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`📞 ${restPhone}   •   📍 ${restAddress.slice(0, 40)}`, W / 2, 1660);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 24px sans-serif';
    ctx.fillText('స్కాన్ చేయండి • మెనూ చూడండి • ఆర్డర్ పెట్టండి', W / 2, 1715);
  } else if (posterType === 'menu') {
    const startY = drawHeaderBrand(52);

    // Circular Photo + Top 4 Menu Items Card
    const photoX = 70, photoY = startY + 25, photoSize = 360;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(photoX, photoY, photoSize, photoSize, 32);
    ctx.clip();
    if (heroImg) drawCoverImage(ctx, heroImg, photoX, photoY, photoSize, photoSize);
    ctx.restore();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(photoX, photoY, photoSize, photoSize, 32);
    ctx.stroke();

    // Right side dish list
    const topDishes = (menuItems || []).filter(m => m.isAvailable !== false).slice(0, 5);
    const listX = 465;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FDE68A';
    ctx.font = '900 30px sans-serif';
    ctx.fillText('TODAY\'S SPECIALS / ప్రత్యేక వంటకాలు', listX, photoY + 34);

    topDishes.forEach((d, idx) => {
      const dy = photoY + 90 + idx * 56;
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.roundRect(listX, dy - 34, 540, 46, 12);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${d.isVeg ? '🟢' : '🔴'} ${(d.name || '').slice(0, 24)}`, listX + 14, dy - 3);
      ctx.fillStyle = '#FDE68A';
      ctx.textAlign = 'right';
      ctx.fillText(`₹${d.price}`, listX + 522, dy - 3);
    });

    // Bottom Strip: Bilingual CTA + QR Code
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(70, 680, 250, 250, 24);
    ctx.fill();
    if (qrCanvas) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(qrCanvas, 90, 700, 210, 210);
      ctx.imageSmoothingEnabled = true;
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = '#FDE68A';
    ctx.font = '900 38px sans-serif';
    ctx.fillText('SCAN FOR FULL MENU!', 355, 745);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('పూర్తి మెనూ కోసం QR స్కాన్ చేయండి', 355, 800);
    ctx.fillStyle = '#E5E7EB';
    ctx.font = '600 24px sans-serif';
    ctx.fillText(`📞 ${restPhone}`, 355, 858);
    ctx.fillText(`📍 ${restAddress.slice(0, 42)}`, 355, 900);
  } else if (posterType === 'offer') {
    const startY = drawHeaderBrand(52);

    // Food Circle on Right
    ctx.save();
    ctx.beginPath();
    ctx.arc(820, 470, 175, 0, Math.PI * 2);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(820, 470, 165, 0, Math.PI * 2);
    ctx.clip();
    if (heroImg) drawCoverImage(ctx, heroImg, 655, 305, 330, 330);
    ctx.restore();

    // Offer Headline Box on Left
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FDE047';
    ctx.font = '900 54px sans-serif';
    wrapCanvasText(ctx, offerHeadline.toUpperCase(), 70, startY + 80, 560, 66, 3);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px sans-serif';
    wrapCanvasText(ctx, offerSubtext, 70, startY + 290, 560, 38, 2);

    ctx.fillStyle = '#FED7AA';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('ప్రత్యేక ఆఫర్! ఇప్పుడే QR స్కాన్ చేసి ఆర్డర్ చేయండి!', 70, 625);

    // Bottom QR + Address
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(70, 680, 250, 250, 24);
    ctx.fill();
    if (qrCanvas) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(qrCanvas, 90, 700, 210, 210);
      ctx.imageSmoothingEnabled = true;
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FDE047';
    ctx.font = '900 34px sans-serif';
    ctx.fillText('CLAIM OFFER NOW →', 355, 745);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('Dine-In & Takeaway Available', 355, 800);
    ctx.fillStyle = '#E5E7EB';
    ctx.font = '600 24px sans-serif';
    ctx.fillText(`📞 ${restPhone}`, 355, 855);
    ctx.fillText(`📍 ${restAddress.slice(0, 42)}`, 355, 898);
  } else if (posterType === 'review') {
    const startY = drawHeaderBrand(52);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FACC15';
    ctx.font = '900 68px sans-serif';
    ctx.fillText('★ ★ ★ ★ ★', W / 2, startY + 82);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 44px sans-serif';
    ctx.fillText('LOVED OUR FOOD & SERVICE?', W / 2, startY + 152);

    ctx.fillStyle = '#A5B4FC';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('మా వంటకాలు నచ్చాయా? దయచేసి 5★ రేటింగ్ ఇవ్వండి!', W / 2, startY + 205);

    // Center QR Box + Dish Photo side by side
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(140, 495, 360, 360, 28);
    ctx.fill();
    if (qrCanvas) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(qrCanvas, 175, 520, 290, 290);
      ctx.imageSmoothingEnabled = true;
    }
    ctx.fillStyle = '#1E1B4B';
    ctx.font = '900 24px sans-serif';
    ctx.fillText('SCAN TO REVIEW', 320, 838);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(545, 495, 395, 360, 28);
    ctx.clip();
    if (heroImg) drawCoverImage(ctx, heroImg, 545, 495, 395, 360);
    ctx.restore();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(545, 495, 395, 360, 28);
    ctx.stroke();

    ctx.fillStyle = '#FDE68A';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`📞 ${restPhone}   •   📍 ${restAddress.slice(0, 40)}`, W / 2, 922);
  }

  // Mandatory Footer on ALL posters: Powered by MyQRorder.com - Call Super Admin Phone
  ctx.fillStyle = 'rgba(0,0,0,0.72)';
  ctx.fillRect(27, H - 96, W - 54, 70);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FDE68A';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`Powered by MyQRorder.com  -  Call ${superAdminPhone}`, W / 2, H - 52);

  return canvas;
}
