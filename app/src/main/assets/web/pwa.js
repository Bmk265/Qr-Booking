/**
 * Full Multi-Tenant PWA Engine:
 * - Dynamic per-restaurant Web App Manifest (name, short_name, 192/512 PNG icons from logo, themeColor, #FFFFFF, standalone, start_url)
 * - Super Admin Manifest ("MyQRorder Admin")
 * - Branded Splash Screen (restaurant logo + name)
 * - "Add To Home Screen" Install Banner (Android Chrome beforeinstallprompt + iPhone Safari Share instructions)
 * - Standalone detection & Service Worker registration
 */

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

let currentManifestBlobUrl = null;
let deferredInstallPrompt = null;
let installListenerBound = false;
let splashTimer = null;
let splashMountedAt = 0;

export function isStandalonePwa() {
  if (typeof window === 'undefined') return false;
  const mq = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
  const iosStandalone = window.navigator && window.navigator.standalone === true;
  const pwaQuery = new URLSearchParams(window.location.search || '').get('source') === 'pwa';
  return !!(mq || iosStandalone || pwaQuery);
}

export function isIosSafari() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIos = /iphone|ipad|ipod/i.test(ua);
  const isWebkit = /webkit/i.test(ua);
  const isOtherIosBrowser = /crios|fxios|edgios|opios/i.test(ua);
  return isIos && isWebkit && !isOtherIosBrowser;
}

export function applyStandaloneModeClass() {
  if (typeof document === 'undefined') return false;
  const standalone = isStandalonePwa();
  document.documentElement.classList.toggle('pwa-standalone', standalone);
  return standalone;
}

export function registerServiceWorker() {
  if (typeof navigator === 'undefined' || typeof location === 'undefined') return;
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
  }
}

function ensureHeadTag(selector, tagName, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(tagName);
    document.head.appendChild(el);
  }
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  return el;
}

async function generatePngIconFromLogo(logoUrl, size, themeColor = '#0F3D2E', label = 'M') {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // White rounded backdrop + theme color frame
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, size, size);

  const pad = Math.round(size * 0.08);
  const r = Math.round(size * 0.22);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(pad, pad, size - pad * 2, size - pad * 2, r);
  ctx.clip();

  ctx.fillStyle = themeColor || '#0F3D2E';
  ctx.fillRect(pad, pad, size - pad * 2, size - pad * 2);

  if (logoUrl) {
    const loaded = await new Promise((resolve) => {
      const img = new Image();
      if (/^https?:\/\//i.test(logoUrl)) img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = logoUrl;
    });
    if (loaded) {
      const iw = loaded.naturalWidth || size;
      const ih = loaded.naturalHeight || size;
      const box = size - pad * 2;
      const scale = Math.max(box / iw, box / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.drawImage(loaded, pad + (box - dw) / 2, pad + (box - dh) / 2, dw, dh);
      ctx.restore();
      try {
        return canvas.toDataURL('image/png');
      } catch (_) {
        // Fallback if tainted canvas
        ctx.save();
      }
    }
  }

  // Branded monogram fallback (guaranteed non-tainted PNG for Android Chrome PWA install)
  ctx.fillStyle = themeColor || '#0F3D2E';
  ctx.fillRect(pad, pad, size - pad * 2, size - pad * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${Math.round(size * 0.42)}px "Playfair Display", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((String(label || 'M').trim()[0] || 'M').toUpperCase(), size / 2, size / 2 + size * 0.02);
  ctx.restore();
  return canvas.toDataURL('image/png');
}

export function buildManifestObject({ restaurant = null, mode = 'customer', origin = '', icon192 = '', icon512 = '' } = {}) {
  const safeOrigin = origin && origin.startsWith('http') ? origin.replace(/\/$/, '') : '';
  if (mode === 'superAdmin') {
    const startUrl = safeOrigin ? `${safeOrigin}/super-admin?source=pwa` : '/super-admin?source=pwa';
    return {
      id: '/super-admin',
      name: 'MyQRorder Admin',
      short_name: 'MyQRorder Admin',
      description: 'MyQRorder Multi-Tenant SaaS Super Admin Control Console.',
      start_url: startUrl,
      scope: safeOrigin ? `${safeOrigin}/` : '/',
      display: 'standalone',
      background_color: '#FFFFFF',
      theme_color: '#0F3D2E',
      orientation: 'portrait-primary',
      icons: [
        { src: icon192, sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
        { src: icon512, sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
      ].filter(i => i.src)
    };
  }

  const slug = restaurant?.slug || restaurant?.id || 'annapurna';
  const restName = String(restaurant?.name || 'MyQRorder Restaurant').trim();
  const themeColor = restaurant?.themeColor || '#0F3D2E';
  const targetPath = mode === 'manager'
    ? `/manager.html?restaurant=${encodeURIComponent(slug)}&source=pwa`
    : `/?restaurant=${encodeURIComponent(slug)}&source=pwa`;
  const startUrl = safeOrigin ? `${safeOrigin}${targetPath}` : targetPath;

  const icons = [];
  if (icon192) icons.push({ src: icon192, sizes: '192x192', type: 'image/png', purpose: 'any maskable' });
  if (icon512) icons.push({ src: icon512, sizes: '512x512', type: 'image/png', purpose: 'any maskable' });
  if (!icons.length && restaurant?.logo) {
    icons.push({ src: restaurant.logo, sizes: '192x192', type: 'image/png' });
    icons.push({ src: restaurant.logo, sizes: '512x512', type: 'image/png' });
  }

  return {
    id: `/?restaurant=${encodeURIComponent(slug)}`,
    name: restName,
    short_name: restName,
    description: `${restName} — QR Menu, Table Ordering, Takeaway & Reservations.`,
    start_url: startUrl,
    scope: safeOrigin ? `${safeOrigin}/` : '/',
    display: 'standalone',
    background_color: '#FFFFFF',
    theme_color: themeColor,
    orientation: 'portrait-primary',
    icons
  };
}

export async function applyDynamicPwaManifest({ restaurant = null, mode = 'customer' } = {}) {
  if (typeof document === 'undefined') return null;

  const isSA = mode === 'superAdmin';
  const themeColor = isSA ? '#0F3D2E' : (restaurant?.themeColor || '#0F3D2E');
  const titleName = isSA ? 'MyQRorder Admin' : (restaurant?.name || 'MyQRorder Restaurant');
  const logoSrc = isSA ? '' : (restaurant?.logo || '');

  const [icon192, icon512] = await Promise.all([
    generatePngIconFromLogo(logoSrc, 192, themeColor, titleName),
    generatePngIconFromLogo(logoSrc, 512, themeColor, titleName)
  ]);

  const origin = (typeof window !== 'undefined' && window.location.origin.startsWith('http')) ? window.location.origin : '';
  const manifestObj = buildManifestObject({ restaurant, mode, origin, icon192, icon512 });

  if (currentManifestBlobUrl) {
    try { URL.revokeObjectURL(currentManifestBlobUrl); } catch (_) {}
  }
  const blob = new Blob([JSON.stringify(manifestObj)], { type: 'application/manifest+json' });
  currentManifestBlobUrl = URL.createObjectURL(blob);

  ensureHeadTag('link[rel="manifest"]', 'link', { rel: 'manifest', id: 'dynamic-manifest', href: currentManifestBlobUrl });
  ensureHeadTag('meta[name="theme-color"]', 'meta', { name: 'theme-color', content: manifestObj.theme_color });
  ensureHeadTag('meta[name="apple-mobile-web-app-capable"]', 'meta', { name: 'apple-mobile-web-app-capable', content: 'yes' });
  ensureHeadTag('meta[name="mobile-web-app-capable"]', 'meta', { name: 'mobile-web-app-capable', content: 'yes' });
  ensureHeadTag('meta[name="apple-mobile-web-app-status-bar-style"]', 'meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' });
  ensureHeadTag('meta[name="apple-mobile-web-app-title"]', 'meta', { name: 'apple-mobile-web-app-title', content: manifestObj.short_name });
  if (icon192) {
    ensureHeadTag('link[rel="apple-touch-icon"]', 'link', { rel: 'apple-touch-icon', sizes: '192x192', href: icon192 });
    ensureHeadTag('link[rel="icon"]', 'link', { rel: 'icon', type: 'image/png', href: icon192 });
  }

  return manifestObj;
}

/* ==================== SPLASH SCREEN ==================== */

export function showPwaSplash({ name = 'Loading...', logo = '', themeColor = '#0F3D2E', subtitle = 'Powered by MyQRorder.com' } = {}) {
  if (typeof document === 'undefined') return;
  let el = document.getElementById('pwa-splash-screen');
  if (!el) {
    el = document.createElement('div');
    el.id = 'pwa-splash-screen';
    el.className = 'fixed inset-0 z-[10000] flex flex-col items-center justify-center p-6 text-white transition-opacity duration-500 no-print';
    document.body.prepend(el);
    splashMountedAt = Date.now();
  }
  el.style.background = `linear-gradient(155deg, ${themeColor || '#0F3D2E'} 0%, #091E16 100%)`;
  el.style.opacity = '1';
  el.style.pointerEvents = 'auto';
  el.innerHTML = `
    <div class="flex flex-col items-center text-center space-y-4 max-w-xs animate-slide-up">
      ${logo
        ? `<img src="${esc(logo)}" alt="${esc(name)}" class="w-24 h-24 rounded-3xl object-cover border-4 border-white/25 shadow-2xl bg-white" />`
        : `<div class="w-24 h-24 rounded-3xl bg-white/15 border-2 border-white/30 flex items-center justify-center text-4xl font-extrabold shadow-2xl">🍽️</div>`
      }
      <div>
        <h2 class="font-serif-display text-2xl font-extrabold tracking-tight">${esc(name)}</h2>
        <p class="text-xs text-white/80 mt-1">${esc(subtitle)}</p>
      </div>
      <div class="w-8 h-8 rounded-full border-[3px] border-white/25 border-t-white animate-spin"></div>
    </div>
  `;

  clearTimeout(splashTimer);
  const minHold = isStandalonePwa() ? 1050 : 650;
  splashTimer = setTimeout(() => hidePwaSplash(), minHold);
}

export function hidePwaSplash() {
  if (typeof document === 'undefined') return;
  const el = document.getElementById('pwa-splash-screen');
  if (!el) return;
  const elapsed = Date.now() - splashMountedAt;
  const waitMore = Math.max(0, 450 - elapsed);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.pointerEvents = 'none';
    setTimeout(() => el.remove(), 480);
  }, waitMore);
}

/* ==================== INSTALL PROMPT (ANDROID + IPHONE SAFARI) ==================== */

let cartBarActive = false;

function renderInstallBanner({ name = 'This App', logo = '', themeColor = '#0F3D2E', mode = 'customer' } = {}) {
  if (typeof document === 'undefined') return;
  if (isStandalonePwa()) return;
  if (sessionStorage.getItem('pwa_install_dismissed') === '1') return;

  const ios = isIosSafari();
  const hasNative = !!deferredInstallPrompt;
  if (!ios && !hasNative) return;

  let banner = document.getElementById('pwa-install-banner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'pwa-install-banner';
    const posCls = mode === 'customer'
      ? 'fixed left-0 right-0 z-[39] max-w-[480px] mx-auto px-3 no-print animate-slide-up'
      : 'fixed bottom-4 left-3 right-3 z-[80] max-w-md mx-auto no-print animate-slide-up';
    banner.className = posCls;
    if (mode === 'customer') {
      banner.style.bottom = 'calc(66px + env(safe-area-inset-bottom, 0px))';
    }
    document.body.appendChild(banner);
  }

  if (mode === 'customer' && cartBarActive) {
    banner.classList.add('hidden');
  } else {
    banner.classList.remove('hidden');
  }

  const label = mode === 'superAdmin' ? 'MyQRorder Admin' : name;
  banner.innerHTML = `
    <div class="h-[44px] bg-card border rounded-xl px-2.5 shadow-lg flex items-center justify-between gap-2 flex-nowrap" style="border-color:${esc(themeColor)}">
      <div class="flex items-center gap-2 min-w-0 flex-1">
        ${logo
          ? `<img src="${esc(logo)}" alt="${esc(label)}" class="w-7 h-7 rounded-lg object-cover border border-warm shrink-0 bg-white" />`
          : `<span class="text-sm shrink-0">📲</span>`
        }
        <div class="min-w-0 flex-1">
          <div class="text-[11px] font-bold text-main truncate">
            ${ios ? `Tap Share ⬆️ &gt; Add to Home Screen` : `Install ${esc(label)} App`}
          </div>
        </div>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        ${hasNative ? `<button id="pwa-install-now-btn" class="btn-compact h-[30px] px-2.5 rounded-lg text-white text-[11px] font-extrabold whitespace-nowrap" style="background:${esc(themeColor)}">Install</button>` : ''}
        <button id="pwa-install-dismiss" aria-label="Dismiss install banner" class="btn-compact w-[28px] h-[28px] rounded-lg bg-muted-warm text-[11px] font-bold flex items-center justify-center">✕</button>
      </div>
    </div>
  `;

  const installBtn = banner.querySelector('#pwa-install-now-btn');
  if (installBtn) {
    installBtn.onclick = async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      try {
        const choice = await deferredInstallPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          banner.remove();
        }
      } catch (_) {}
      deferredInstallPrompt = null;
    };
  }

  banner.querySelector('#pwa-install-dismiss').onclick = () => {
    sessionStorage.setItem('pwa_install_dismissed', '1');
    banner.remove();
  };
}

export function syncInstallBannerForCart(isCartVisible) {
  cartBarActive = !!isCartVisible;
  if (typeof document === 'undefined') return;
  const banner = document.getElementById('pwa-install-banner');
  if (banner) {
    banner.classList.toggle('hidden', cartBarActive);
  }
}

let lastBannerCtx = { name: 'MyQRorder', logo: '', themeColor: '#0F3D2E', mode: 'customer' };

export function initPwaFeatures({ restaurant = null, mode = 'customer', showSplash = true } = {}) {
  applyStandaloneModeClass();
  registerServiceWorker();

  const isSA = mode === 'superAdmin';
  lastBannerCtx = {
    name: isSA ? 'MyQRorder Admin' : (restaurant?.name || 'MyQRorder'),
    logo: isSA ? '' : (restaurant?.logo || ''),
    themeColor: isSA ? '#0F3D2E' : (restaurant?.themeColor || '#0F3D2E'),
    mode
  };

  if (showSplash) {
    showPwaSplash({
      name: lastBannerCtx.name,
      logo: lastBannerCtx.logo,
      themeColor: lastBannerCtx.themeColor,
      subtitle: isSA ? 'Super Admin SaaS Console' : (mode === 'manager' ? 'Manager Operations Suite' : 'QR Menu & Table Ordering')
    });
  }

  applyDynamicPwaManifest({ restaurant, mode });

  if (!installListenerBound && typeof window !== 'undefined') {
    installListenerBound = true;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      renderInstallBanner(lastBannerCtx);
      window.dispatchEvent(new CustomEvent('pwa-install-available'));
    });
    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      document.getElementById('pwa-install-banner')?.remove();
    });
  }

  renderInstallBanner(lastBannerCtx);
}

export function canInstallPwa() {
  return !!deferredInstallPrompt || (isIosSafari() && !isStandalonePwa());
}

export async function promptInstallPwa() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const res = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    return res?.outcome === 'accepted';
  }
  if (isIosSafari() && !isStandalonePwa()) {
    sessionStorage.removeItem('pwa_install_dismissed');
    renderInstallBanner(lastBannerCtx);
    return true;
  }
  return false;
}
