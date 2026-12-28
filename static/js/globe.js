import createGlobe from '/static/vendor/cobe.esm.js';

const MARKERS = [
  { location: [14.5995, 120.9842], size: 0.04 },
  { location: [19.076, 72.8777], size: 0.1 },
  { location: [23.8103, 90.4125], size: 0.05 },
  { location: [30.0444, 31.2357], size: 0.07 },
  { location: [39.9042, 116.4074], size: 0.08 },
  { location: [-23.5505, -46.6333], size: 0.09 },
  { location: [19.4326, -99.1332], size: 0.08 },
  { location: [40.7128, -74.006], size: 0.1 },
  { location: [34.6937, 135.5022], size: 0.05 },
  { location: [41.0082, 28.9784], size: 0.06 },
  { location: [51.5072, -0.1276], size: 0.07 },
  { location: [1.3521, 103.8198], size: 0.05 },
];

function getThemeOpts(theme) {
  if (theme === 'light') {
    return {
      dark: 0,
      diffuse: 0.6,
      mapBrightness: 2.4,
      baseColor: [0.95, 0.96, 0.96],
      markerColor: [251 / 255, 100 / 255, 21 / 255],
      glowColor: [0.9, 0.94, 0.92],
    };
  }
  if (theme === 'legacy') {
    return {
      dark: 1,
      diffuse: 1.15,
      mapBrightness: 3.2,
      baseColor: [0.16, 0.44, 0.34],
      markerColor: [52 / 255, 224 / 255, 161 / 255],
      glowColor: [0.16, 0.55, 0.4],
    };
  }
  return {
    dark: 1,
    diffuse: 1.15,
    mapBrightness: 6,
    baseColor: [0.9, 0.9, 0.92],
    markerColor: [251 / 255, 100 / 255, 21 / 255],
    glowColor: [0.82, 0.82, 0.85],
  };
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function initGlobe(card, canvas) {
  if (!hasWebGL()) return;

  const isLowEnd =
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
    window.innerWidth < 640;

  const dpr = isLowEnd ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
  const mapSamples = isLowEnd ? 6500 : 12000;
  const stage = canvas.parentElement;

  const calcWidth = () => {
    const minW = window.innerWidth < 640 ? 220 : 280;
    const maxW = window.innerWidth < 640 ? 280 : 440;
    return Math.min(Math.max(canvas.offsetWidth, minW), maxW);
  };
  let width = calcWidth();
  let phi = 0;
  let theta = 0.3;
  let targetOffsetX = 0;
  let currentOffsetX = 0;
  let dragStartX = null;
  let dragStartY = null;
  let dragBaseX = 0;
  let dragBaseY = 0;
  let dragPointerType = 'mouse';
  let touchAxis = null;
  let inView = true;
  let rafId = 0;

  const theme = document.documentElement.getAttribute('data-theme') || 'dark';
  let globe;
  try {
    globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: width * dpr,
      height: width * dpr,
      phi,
      theta,
      mapSamples,
      markerElevation: 0,
      markers: MARKERS,
      ...getThemeOpts(theme),
    });
  } catch {
    return;
  }

  stage.classList.add('has-webgl');
  canvas.classList.add('is-ready');

  const tick = () => {
    rafId = 0;
    if (!inView || document.hidden) return;
    if (dragStartX === null) phi += 0.0045;
    currentOffsetX += (targetOffsetX - currentOffsetX) * 0.14;
    globe.update({
      phi: phi + currentOffsetX,
      theta,
      width: width * dpr,
      height: width * dpr,
    });
    rafId = requestAnimationFrame(tick);
  };

  const ensureRunning = () => {
    if (rafId === 0 && inView && !document.hidden) {
      rafId = requestAnimationFrame(tick);
    }
  };

  // Pause automatically when off-screen or tab is hidden
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      inView = entries.some((e) => e.isIntersecting);
      if (inView) ensureRunning();
    }).observe(card);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) ensureRunning();
  });

  window.addEventListener('resize', () => {
    width = calcWidth();
  }, { passive: true });

  // Update colors in-place (no WebGL context destroy/recreate!)
  window.addEventListener('mq-theme-change', (e) => {
    globe.update(getThemeOpts(e.detail));
    if (rafId === 0) {
      globe.update({
        phi: phi + currentOffsetX,
        theta,
        width: width * dpr,
        height: width * dpr,
      });
    }
  });

  // Pointer drag (preserve vertical page scrolling on touchscreens)
  canvas.addEventListener('pointerdown', (e) => {
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragBaseX = targetOffsetX;
    dragBaseY = theta;
    dragPointerType = e.pointerType || 'mouse';
    touchAxis = null;
    if (dragPointerType !== 'touch') {
      try { canvas.setPointerCapture(e.pointerId); } catch {}
    }
    ensureRunning();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (dragStartX === null) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (dragPointerType === 'touch') {
      if (touchAxis === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
        touchAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }
      if (touchAxis !== 'x') return;
      targetOffsetX = dragBaseX + dx / 130;
      ensureRunning();
      return;
    }
    targetOffsetX = dragBaseX + dx / 130;
    theta = Math.max(-0.5, Math.min(1.1, dragBaseY + dy / 220));
    ensureRunning();
  });
  const endDrag = (e) => {
    if (dragPointerType !== 'touch') {
      try { canvas.releasePointerCapture(e.pointerId); } catch {}
    }
    dragStartX = null;
    dragStartY = null;
    touchAxis = null;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  ensureRunning();
}
