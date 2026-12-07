/**
 * Multi-Tenant Customer Homepage Templates (10 Themes), 6 Color Presets & Dynamic Menu Renderer
 */

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

export const COLOR_THEME_PRESETS = [
  { id: 'green', name: 'Emerald Green', hex: '#0F3D2E', accent: '#E85D2A' },
  { id: 'red', name: 'Royal Red', hex: '#991B1B', accent: '#D97706' },
  { id: 'blue', name: 'Ocean Blue', hex: '#075985', accent: '#0EA5E9' },
  { id: 'orange', name: 'Sunset Orange', hex: '#C2410C', accent: '#F59E0B' },
  { id: 'black', name: 'Charcoal Black', hex: '#18181B', accent: '#D4AF37' },
  { id: 'purple', name: 'Imperial Purple', hex: '#5B21B6', accent: '#EC4899' }
];

export const HOMEPAGE_TEMPLATES = [
  {
    id: 'classic_list',
    name: 'Classic List',
    badge: 'Timeless',
    layoutMode: 'list',
    isDark: false,
    bg: '#FFF8F0',
    surface: '#FFFFFF',
    muted: '#F5ECE1',
    text: '#1A1A18',
    textMuted: '#66635B',
    border: '#E8DDD0',
    defaultColor: '#0F3D2E',
    accent: '#E85D2A',
    displayFont: "'Playfair Display', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bannerStyle: 'rounded-hero',
    cardStyle: 'classic-row',
    defaultBanner: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Warm Heritage Dining • Freshly Prepared',
    desc: 'Balanced list rows with crisp right thumbnails & warm cream palette.'
  },
  {
    id: 'biryani_king',
    name: 'Biryani King Big Photo',
    badge: 'Popular',
    layoutMode: 'big_photo',
    isDark: false,
    bg: '#FFF5EB',
    surface: '#FFFFFF',
    muted: '#FCE9D5',
    text: '#231308',
    textMuted: '#78563A',
    border: '#F1D2B2',
    defaultColor: '#7C2D12',
    accent: '#EA580C',
    displayFont: "'Playfair Display', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bannerStyle: 'full-photo-hero',
    cardStyle: 'big-photo',
    defaultBanner: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Royal Dum Handi • Slow-Cooked Perfection',
    desc: 'Giant appetizing dish photography, bold price badges & royal spice banner.'
  },
  {
    id: 'cafe_grid',
    name: 'Cafe Grid',
    badge: 'Modern',
    layoutMode: 'grid_2col',
    isDark: false,
    bg: '#FAF6F2',
    surface: '#FFFFFF',
    muted: '#EFE7DE',
    text: '#2D241E',
    textMuted: '#7B6B60',
    border: '#E6DBD0',
    defaultColor: '#4A3525',
    accent: '#D97706',
    displayFont: "'Space Grotesk', system-ui, sans-serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bannerStyle: 'soft-split',
    cardStyle: 'cafe-square',
    defaultBanner: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Artisan Brews, Bites & Fresh Bowls',
    desc: '2-column square photo cards, clean latte tones & minimalist tags.'
  },
  {
    id: 'royal_palace',
    name: 'Royal Palace Black+Gold',
    badge: 'Luxury',
    layoutMode: 'royal_dark',
    isDark: true,
    bg: '#0C0B09',
    surface: '#171410',
    muted: '#231E16',
    text: '#F7EFE0',
    textMuted: '#B8A889',
    border: '#6E5623',
    defaultColor: '#1E1910',
    accent: '#D4AF37',
    displayFont: "'Cinzel', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bannerStyle: 'gold-framed',
    cardStyle: 'gold-luxe',
    defaultBanner: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Fine Nizam & Mughal Culinary Experience',
    desc: 'Obsidian dark canvas, champagne gold borders & regal serif titles.'
  },
  {
    id: 'street_food',
    name: 'Street Food Fun',
    badge: 'Vibrant',
    layoutMode: 'grid_2col',
    isDark: false,
    bg: '#FFFBEB',
    surface: '#FFFFFF',
    muted: '#FEF08A',
    text: '#1C1917',
    textMuted: '#57534E',
    border: '#1C1917',
    defaultColor: '#DC2626',
    accent: '#EAB308',
    displayFont: "'Fredoka', system-ui, sans-serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bannerStyle: 'pop-sticker',
    cardStyle: 'street-pop',
    defaultBanner: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Hot, Crispy & Bursting with Chaat Masala!',
    desc: 'Playful bold borders, high-energy colors & punchy street-style cards.'
  },
  {
    id: 'veg_garden',
    name: 'Veg Green Garden',
    badge: 'Pure Veg',
    layoutMode: 'list',
    isDark: false,
    bg: '#F2F9F4',
    surface: '#FFFFFF',
    muted: '#DCFCE7',
    text: '#0F291A',
    textMuted: '#4B6B56',
    border: '#BBF7D0',
    defaultColor: '#166534',
    accent: '#16A34A',
    displayFont: "'Playfair Display', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bannerStyle: 'leaf-botanical',
    cardStyle: 'botanical-soft',
    defaultBanner: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Farm-Fresh • Sattvic • Pure Vegetarian Kitchen',
    desc: 'Lush botanical greens, leaf-soft rounded cards & serene organic tones.'
  },
  {
    id: 'seafood_blue',
    name: 'Seafood Blue',
    badge: 'Coastal',
    layoutMode: 'grid_2col',
    isDark: false,
    bg: '#F0F9FF',
    surface: '#FFFFFF',
    muted: '#E0F2FE',
    text: '#0C2D48',
    textMuted: '#476A86',
    border: '#BAE6FD',
    defaultColor: '#0369A1',
    accent: '#0284C7',
    displayFont: "'Space Grotesk', system-ui, sans-serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bannerStyle: 'ocean-wave',
    cardStyle: 'coastal-card',
    defaultBanner: 'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Catch of the Day • Coastal Spices & Grills',
    desc: 'Breezy ocean blues, coastal wave banner & crisp photo cards.'
  },
  {
    id: 'minimal_beige',
    name: 'Minimal Beige',
    badge: 'Clean',
    layoutMode: 'list',
    isDark: false,
    bg: '#F7F4EE',
    surface: '#FCFBF8',
    muted: '#ECE6DA',
    text: '#292524',
    textMuted: '#78716C',
    border: '#DED7C8',
    defaultColor: '#44403C',
    accent: '#A16207',
    displayFont: "'Cormorant Garamond', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bannerStyle: 'editorial-clean',
    cardStyle: 'minimal-hairline',
    defaultBanner: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Thoughtfully Curated Kitchen',
    desc: 'Airy Nordic sand tones, editorial serif headings & subtle hairline cards.'
  },
  {
    id: 'telugu_traditional',
    name: 'Telugu Traditional',
    badge: 'Heritage',
    layoutMode: 'list',
    isDark: false,
    bg: '#FFF7E6',
    surface: '#FFFDF7',
    muted: '#FDE8B9',
    text: '#3B180C',
    textMuted: '#7C4B32',
    border: '#D97706',
    defaultColor: '#881337',
    accent: '#D97706',
    displayFont: "'Noto Sans Telugu', 'Playfair Display', serif",
    bodyFont: "'Plus Jakarta Sans', 'Noto Sans Telugu', sans-serif",
    bannerStyle: 'toranam-heritage',
    cardStyle: 'temple-framed',
    defaultBanner: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80',
    tagline: 'స్వాగతం • సాంప్రదాయ తెలుగు రుచులు',
    desc: 'Festive turmeric & vermilion palette, heritage borders & Telugu header accent.'
  },
  {
    id: 'night_neon',
    name: 'Night Neon',
    badge: 'Lounge',
    layoutMode: 'grid_2col',
    isDark: true,
    bg: '#060814',
    surface: '#0F152A',
    muted: '#192242',
    text: '#F0F6FF',
    textMuted: '#94A3B8',
    border: '#22D3EE',
    defaultColor: '#0F172A',
    accent: '#EC4899',
    displayFont: "'Space Grotesk', system-ui, sans-serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bannerStyle: 'neon-glow',
    cardStyle: 'neon-cyber',
    defaultBanner: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Late Night Kitchen • Cocktails, Grills & Vibes',
    desc: 'Midnight lounge mode with electric cyan & magenta glowing cards.'
  }
];

export function getHomepageTemplate(templateId) {
  return HOMEPAGE_TEMPLATES.find(t => t.id === templateId) || HOMEPAGE_TEMPLATES[0];
}

export function loadHomepageFonts() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('hp-google-fonts')) return;
  const link = document.createElement('link');
  link.id = 'hp-google-fonts';
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Cormorant+Garamond:wght@600;700&family=Fredoka:wght@500;600;700&family=Noto+Sans+Telugu:wght@500;700;800&family=Space+Grotesk:wght@500;700&display=swap';
  document.head.appendChild(link);
}

/**
 * Applies the selected Homepage Template + optional Color Theme override to Customer Menu
 */
export function applyHomepageTheme(restaurant) {
  if (typeof document === 'undefined' || !restaurant) return getHomepageTemplate('classic_list');
  loadHomepageFonts();
  const tpl = getHomepageTemplate(restaurant.homepageTemplate || 'classic_list');
  const root = document.documentElement;
  const body = document.body;

  // Respect explicit dark/light template palette unless user toggled dark manually
  const userDark = localStorage.getItem('annapurna_dark') === '1';
  const useDark = tpl.isDark || userDark;
  root.classList.toggle('dark', useDark);

  const chosenColor = (restaurant.themeColor || '').trim();
  const brandPrimary = chosenColor || tpl.defaultColor;

  if (tpl.isDark) {
    root.style.setProperty('--bg-cream', tpl.bg);
    root.style.setProperty('--surface-card', tpl.surface);
    root.style.setProperty('--surface-muted', tpl.muted);
    root.style.setProperty('--text-main', tpl.text);
    root.style.setProperty('--text-muted', tpl.textMuted);
    root.style.setProperty('--border-warm', tpl.border);
  } else if (!userDark) {
    root.style.setProperty('--bg-cream', tpl.bg);
    root.style.setProperty('--surface-card', tpl.surface);
    root.style.setProperty('--surface-muted', tpl.muted);
    root.style.setProperty('--text-main', tpl.text);
    root.style.setProperty('--text-muted', tpl.textMuted);
    root.style.setProperty('--border-warm', tpl.border);
  } else {
    root.style.removeProperty('--bg-cream');
    root.style.removeProperty('--surface-card');
    root.style.removeProperty('--surface-muted');
    root.style.removeProperty('--text-main');
    root.style.removeProperty('--text-muted');
    root.style.removeProperty('--border-warm');
  }

  root.style.setProperty('--brand-green', brandPrimary);
  root.style.setProperty('--brand-terracotta', tpl.accent);
  root.style.setProperty('--hp-font-display', tpl.displayFont);
  root.style.setProperty('--hp-font-body', tpl.bodyFont);

  body.dataset.homepageTemplate = tpl.id;
  body.style.fontFamily = tpl.bodyFont;
  document.querySelectorAll('.font-serif-display').forEach(el => {
    el.style.fontFamily = tpl.displayFont;
  });

  // Update theme-color meta tag
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', brandPrimary);

  return tpl;
}

/**
 * Renders the Hero Banner inside #hero-banner-slot based on template + bannerImage
 */
export function renderCustomerHeroBanner(containerEl, restaurant, tpl) {
  if (!containerEl || !tpl) return;
  const imgUrl = (restaurant?.bannerImage || '').trim() || tpl.defaultBanner;
  const name = esc(restaurant?.name || 'Restaurant');
  const tagline = esc(tpl.tagline);

  if (tpl.id === 'biryani_king') {
    containerEl.innerHTML = `
      <div class="relative rounded-2xl overflow-hidden shadow-md border-2" style="border-color:${esc(tpl.accent)}">
        <img src="${esc(imgUrl)}" alt="${name} Banner" class="w-full h-[84px] sm:h-36 object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex flex-col justify-end p-2.5 sm:p-4 text-white">
          <div class="flex items-center gap-1.5 mb-0.5">
            <span class="inline-block w-fit px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider" style="background:${esc(tpl.accent)}">👑 Signature</span>
            <span class="text-[11px] text-amber-100 truncate">${tagline}</span>
          </div>
          <h2 class="text-[15px] sm:text-xl font-extrabold leading-tight truncate" style="font-family:${tpl.displayFont}">${name}</h2>
        </div>
      </div>
    `;
    return;
  }

  if (tpl.id === 'royal_palace') {
    containerEl.innerHTML = `
      <div class="relative rounded-2xl overflow-hidden border-2 shadow-lg" style="border-color:#D4AF37; background:#120F0A">
        <img src="${esc(imgUrl)}" alt="${name} Banner" class="w-full h-[84px] sm:h-36 object-cover opacity-55" />
        <div class="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent flex flex-col justify-center p-3 sm:p-4 text-[#F7EFE0]">
          <span class="text-[9px] tracking-[0.18em] uppercase font-bold" style="color:#D4AF37">✦ ROYAL DINING ✦</span>
          <h2 class="text-[15px] sm:text-xl font-bold mt-0.5 truncate" style="font-family:${tpl.displayFont}; color:#D4AF37">${name}</h2>
          <p class="text-[11px] text-[#D6C7A8] truncate">${tagline}</p>
        </div>
      </div>
    `;
    return;
  }

  if (tpl.id === 'night_neon') {
    containerEl.innerHTML = `
      <div class="relative rounded-2xl overflow-hidden border-2" style="border-color:#22D3EE; box-shadow:0 0 18px rgba(34,211,238,0.24)">
        <img src="${esc(imgUrl)}" alt="${name} Banner" class="w-full h-[84px] sm:h-36 object-cover opacity-65" />
        <div class="absolute inset-0 bg-gradient-to-t from-[#060814] via-[#060814]/50 to-transparent flex flex-col justify-end p-2.5 sm:p-4 text-white">
          <div class="flex items-center gap-1.5 mb-0.5">
            <span class="w-fit px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider" style="background:#EC4899">⚡ NIGHT LIVE</span>
            <span class="text-[11px] text-cyan-200 truncate">${tagline}</span>
          </div>
          <h2 class="text-[15px] sm:text-xl font-extrabold truncate" style="font-family:${tpl.displayFont}; text-shadow:0 0 12px rgba(34,211,238,0.65)">${name}</h2>
        </div>
      </div>
    `;
    return;
  }

  if (tpl.id === 'telugu_traditional') {
    containerEl.innerHTML = `
      <div class="relative rounded-2xl overflow-hidden border-2 shadow-md" style="border-color:#D97706">
        <img src="${esc(imgUrl)}" alt="${name} Banner" class="w-full h-[84px] sm:h-36 object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-[#3B180C]/90 via-[#3B180C]/35 to-transparent flex flex-col justify-end p-2.5 sm:p-4 text-amber-50">
          <div class="text-[10px] font-extrabold text-amber-300 truncate">🪔 శుభ స్వాగతం • ${tagline}</div>
          <h2 class="text-[15px] sm:text-xl font-extrabold truncate" style="font-family:${tpl.displayFont}">${name}</h2>
        </div>
      </div>
    `;
    return;
  }

  if (tpl.id === 'street_food') {
    containerEl.innerHTML = `
      <div class="relative rounded-2xl overflow-hidden border-2 border-stone-900 shadow-[4px_4px_0px_#1C1917]">
        <img src="${esc(imgUrl)}" alt="${name} Banner" class="w-full h-[84px] sm:h-36 object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-2.5 sm:p-4 text-white">
          <div class="flex items-center gap-1.5 mb-0.5">
            <span class="w-fit px-2 py-0.5 rounded-md bg-yellow-400 text-black text-[9px] font-black uppercase">🔥 FRESH</span>
            <span class="text-[11px] text-yellow-100 truncate">${tagline}</span>
          </div>
          <h2 class="text-[15px] sm:text-xl font-extrabold truncate" style="font-family:${tpl.displayFont}">${name}</h2>
        </div>
      </div>
    `;
    return;
  }

  // Classic / Cafe / Veg Garden / Seafood Blue / Minimal Beige banner
  const extraBorder = tpl.id === 'minimal_beige' ? 'border border-[#DED7C8]' : 'border border-warm shadow-sm';
  containerEl.innerHTML = `
    <div class="relative rounded-2xl overflow-hidden ${extraBorder}">
      <img src="${esc(imgUrl)}" alt="${name} Banner" class="w-full h-[84px] sm:h-36 object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex flex-col justify-end p-2.5 sm:p-4 text-white">
        <span class="text-[10px] font-bold uppercase tracking-wider opacity-90 truncate">${esc(tpl.badge)} • ${tagline}</span>
        <h2 class="text-[15px] sm:text-xl font-bold mt-0.5 truncate" style="font-family:${tpl.displayFont}">${name}</h2>
      </div>
    </div>
  `;
}

export function getMenuGridClass(tplId) {
  if (tplId === 'biryani_king') return 'grid grid-cols-1 gap-3';
  if (['cafe_grid', 'street_food', 'seafood_blue', 'night_neon'].includes(tplId)) {
    return 'grid grid-cols-2 gap-2.5';
  }
  return 'grid grid-cols-1 gap-2.5';
}

export function renderDishCardByTemplate(item, tpl, { effPrice, mrp, formatINR, soldOut, addLabel, soldOutLabel }) {
  const imgSrc = esc(item.image || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=75');
  const vegDot = `<span class="fssai-badge ${item.isVeg ? 'fssai-veg' : 'fssai-nonveg'}"></span>`;
  const priceStr = formatINR(effPrice);
  const mrpStr = mrp > effPrice ? `<span class="text-[11px] line-through text-muted-warm">${formatINR(mrp)}</span>` : '';
  const btnCls = soldOut
    ? 'bg-gray-400 text-gray-800 cursor-not-allowed'
    : 'bg-brand-terracotta text-white shadow active:scale-95';
  const nameEsc = esc(item.name);
  const telEsc = item.teluguName ? esc(item.teluguName) : '';
  const descEsc = esc(item.description || '');
  const spiceEsc = esc(item.spiceLevel || 'Medium');

  // 1. BIRYANI KING BIG PHOTO CARD (max 140px image, Price + ADD in one clean bottom row)
  if (tpl.id === 'biryani_king') {
    return `
      <div class="bg-card border border-warm rounded-2xl overflow-hidden shadow-sm flex flex-col ${soldOut ? 'opacity-55 grayscale' : ''}">
        <div class="relative h-[140px] w-full bg-muted-warm">
          <img loading="lazy" src="${imgSrc}" alt="${nameEsc}" class="w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"></div>
          <div class="absolute top-2 left-2 flex items-center gap-1.5">
            <span class="bg-white/95 px-1.5 py-1 rounded-md flex items-center">${vegDot}</span>
            ${item.isTodaySpecial ? '<span class="px-2 py-0.5 rounded-full bg-brand-terracotta text-white text-[10px] font-extrabold shadow">👑 SPECIAL</span>' : ''}
          </div>
          <div class="absolute bottom-2 right-2 flex items-center gap-1.5">
            ${item.prepTime ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/65 text-white">⏱ ${Number(item.prepTime)}m</span>` : ''}
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/65 text-white">${spiceEsc}</span>
          </div>
        </div>
        <div class="p-3 flex-1 flex flex-col justify-between">
          <div>
            <h3 class="text-[15px] font-bold leading-snug line-clamp-2" style="font-family:${tpl.displayFont}">${nameEsc}</h3>
            ${telEsc ? `<div class="text-[12px] font-semibold text-brand-terracotta/90 mt-0.5 line-clamp-1">${telEsc}</div>` : ''}
            <p class="text-[12px] text-muted-warm line-clamp-2 mt-0.5">${descEsc}</p>
          </div>
          <div class="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-warm">
            <div class="flex items-baseline gap-1.5">
              <span class="text-[15px] font-extrabold text-brand-green">${priceStr}</span>
              ${mrpStr}
            </div>
            <button data-add-id="${esc(item.id)}" ${soldOut ? 'disabled' : ''} class="btn-compact h-[36px] min-w-[84px] px-3.5 rounded-xl text-[13px] font-extrabold whitespace-nowrap ${btnCls}">
              ${soldOut ? soldOutLabel : `+ ${addLabel}`}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // 2. GRID PHOTO-TOP CARDS (Cafe Grid, Street Food Fun, Seafood Blue, Night Neon)
  if (['cafe_grid', 'street_food', 'seafood_blue', 'night_neon'].includes(tpl.id)) {
    const cardExtra = tpl.id === 'street_food'
      ? 'border-2 border-stone-900 shadow-[3px_3px_0px_#1C1917] rounded-2xl'
      : tpl.id === 'night_neon'
        ? 'border border-cyan-400/70 shadow-[0_0_12px_rgba(34,211,238,0.16)] rounded-2xl'
        : 'border border-warm rounded-2xl shadow-sm';
    return `
      <div class="bg-card ${cardExtra} overflow-hidden flex flex-col ${soldOut ? 'opacity-55 grayscale' : ''}">
        <div class="relative h-[120px] w-full bg-muted-warm">
          <img loading="lazy" src="${imgSrc}" alt="${nameEsc}" class="w-full h-full object-cover" />
          <span class="absolute top-2 left-2 bg-white/95 p-1 rounded-md flex items-center">${vegDot}</span>
          ${item.isTodaySpecial ? `<span class="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[9px] font-extrabold ${tpl.id === 'street_food' ? 'bg-yellow-400 text-black' : 'bg-brand-terracotta text-white'}">★ HOT</span>` : ''}
        </div>
        <div class="p-2.5 flex-1 flex flex-col justify-between">
          <div>
            <h3 class="text-[15px] font-bold leading-snug line-clamp-2" style="font-family:${tpl.displayFont}">${nameEsc}</h3>
            ${telEsc ? `<div class="text-[12px] font-semibold text-brand-terracotta/90 truncate mt-0.5">${telEsc}</div>` : ''}
            <p class="text-[12px] text-muted-warm line-clamp-2 mt-0.5">${descEsc}</p>
          </div>
          <div class="flex items-center justify-between gap-1 mt-2">
            <div class="min-w-0">
              <div class="text-[14px] font-extrabold ${tpl.isDark ? 'text-amber-300' : 'text-brand-green'}">${priceStr}</div>
              ${mrpStr}
            </div>
            <button data-add-id="${esc(item.id)}" ${soldOut ? 'disabled' : ''} class="btn-compact h-[36px] min-w-[84px] px-2.5 rounded-xl text-[13px] font-extrabold whitespace-nowrap ${btnCls}">
              ${soldOut ? soldOutLabel : `+ ${addLabel}`}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // 3. ROYAL PALACE BLACK+GOLD / TELUGU TRADITIONAL / VEG GARDEN / MINIMAL BEIGE / CLASSIC LIST
  let wrapperExtra = 'bg-card border border-warm rounded-2xl p-3 shadow-sm';
  let imgWrapExtra = 'w-24 h-24 rounded-xl';
  if (tpl.id === 'royal_palace') {
    wrapperExtra = 'bg-card border border-[#6E5623] rounded-2xl p-3 shadow-md';
    imgWrapExtra = 'w-24 h-24 rounded-xl border border-[#D4AF37]/60';
  } else if (tpl.id === 'telugu_traditional') {
    wrapperExtra = 'bg-card border-2 border-amber-500/70 rounded-2xl p-3 shadow-sm';
    imgWrapExtra = 'w-24 h-24 rounded-2xl border-2 border-amber-400';
  } else if (tpl.id === 'veg_garden') {
    wrapperExtra = 'bg-card border border-emerald-200 rounded-2xl p-3 shadow-sm';
    imgWrapExtra = 'w-24 h-24 rounded-full border-2 border-emerald-300';
  } else if (tpl.id === 'minimal_beige') {
    wrapperExtra = 'bg-card border border-warm rounded-xl p-3';
    imgWrapExtra = 'w-24 h-24 rounded-lg';
  }

  return `
    <div class="${wrapperExtra} flex gap-2.5 ${soldOut ? 'opacity-55 grayscale' : ''}">
      <div class="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <div class="flex items-center gap-1.5">
            ${vegDot}
            <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-muted-warm text-muted-warm">${spiceEsc}</span>
            ${item.isJain ? '<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">Jain</span>' : ''}
            ${item.prepTime ? `<span class="text-[10px] text-muted-warm">⏱ ${Number(item.prepTime)}m</span>` : ''}
          </div>
          <h3 class="text-[15px] font-bold mt-1 leading-snug line-clamp-2" style="font-family:${tpl.displayFont}">${nameEsc}</h3>
          ${telEsc ? `<div class="text-[12px] font-semibold ${tpl.isDark ? 'text-amber-300/90' : 'text-brand-terracotta'} mt-0.5 line-clamp-1">${telEsc}</div>` : ''}
          <p class="text-[12px] text-muted-warm line-clamp-2 mt-0.5">${descEsc}</p>
        </div>
        <div class="flex items-center justify-between gap-2 mt-2">
          <div class="flex items-baseline gap-1.5">
            <span class="font-extrabold text-[15px] ${tpl.isDark ? 'text-amber-300' : 'text-brand-green'}">${priceStr}</span>
            ${mrpStr}
          </div>
          <button data-add-id="${esc(item.id)}" ${soldOut ? 'disabled' : ''} class="btn-compact h-[36px] min-w-[84px] px-3.5 rounded-xl text-[13px] font-extrabold whitespace-nowrap ${btnCls}">
            ${soldOut ? soldOutLabel : `+ ${addLabel}`}
          </button>
        </div>
      </div>
      <div class="${imgWrapExtra} shrink-0 overflow-hidden bg-muted-warm relative">
        <img loading="lazy" src="${imgSrc}" alt="${nameEsc}" class="w-full h-full object-cover" />
        ${item.isTodaySpecial ? '<span class="absolute top-1 left-1 bg-brand-terracotta text-white text-[9px] font-bold px-1.5 py-0.5 rounded">SPECIAL</span>' : ''}
      </div>
    </div>
  `;
}

/**
 * Renders the 10-Template Visual Picker Grid for Manager > Settings > Homepage Theme
 */
export function renderHomepageTemplatePickerHtml(selectedId, customColor = '') {
  return HOMEPAGE_TEMPLATES.map(tpl => {
    const active = tpl.id === selectedId;
    const hdrBg = (active && customColor) ? customColor : tpl.defaultColor;
    return `
      <button type="button" data-hp-tpl="${esc(tpl.id)}"
        class="w-full text-left rounded-2xl p-3 border-2 transition flex flex-col gap-2 ${active ? 'border-brand-green ring-2 ring-emerald-500/30 bg-emerald-50/40' : 'border-warm bg-card hover:border-amber-400'}">
        <div class="w-full rounded-xl overflow-hidden border" style="background:${tpl.bg}; border-color:${tpl.border}; color:${tpl.text}">
          <div class="px-2.5 py-1.5 text-white text-[10px] font-bold flex items-center justify-between gap-1.5" style="background:${hdrBg}">
            <span class="leading-snug break-words flex-1 min-w-0" style="font-family:${tpl.displayFont}">${esc(tpl.name)}</span>
            <span class="px-1.5 py-0.5 rounded text-[8px] font-extrabold shrink-0" style="background:${tpl.accent}">${esc(tpl.badge)}</span>
          </div>
          <div class="p-2 space-y-1.5">
            <div class="h-6 rounded-md opacity-90 bg-cover bg-center" style="background-image:url('${esc(tpl.defaultBanner)}')"></div>
            ${tpl.layoutMode === 'grid_2col' ? `
              <div class="grid grid-cols-2 gap-1">
                <div class="h-6 rounded border" style="background:${tpl.surface}; border-color:${tpl.border}"></div>
                <div class="h-6 rounded border" style="background:${tpl.surface}; border-color:${tpl.border}"></div>
              </div>
            ` : `
              <div class="h-5 rounded border flex items-center justify-between px-1.5" style="background:${tpl.surface}; border-color:${tpl.border}">
                <span class="w-8 h-1.5 rounded" style="background:${tpl.textMuted}"></span>
                <span class="w-3 h-3 rounded" style="background:${tpl.accent}"></span>
              </div>
            `}
          </div>
        </div>
        <div class="px-0.5 w-full min-w-0">
          <div class="flex items-start justify-between gap-1.5">
            <span class="font-bold text-[13px] text-main leading-snug break-words flex-1 min-w-0">${esc(tpl.name)}</span>
            ${active ? '<span class="text-[10px] font-extrabold text-emerald-700 shrink-0">✓ Active</span>' : ''}
          </div>
          <p class="text-[11px] text-muted-warm line-clamp-2 mt-0.5 leading-snug">${esc(tpl.desc)}</p>
        </div>
      </button>
    `;
  }).join('');
}
