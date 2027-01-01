export interface ViewportMetrics {
  rotated: boolean;
  dpr: number;
  logicalWidth: number;
  logicalHeight: number;
  renderWidth: number;
  renderHeight: number;
  physicalWidth: number;
  physicalHeight: number;
}

const MAX_DPR = 2;
const MAX_BACKING_PIXELS = 2_073_600;

export function getEffectiveDpr(logicalWidth: number, logicalHeight: number): number {
  if (typeof window === 'undefined') return 1;
  const raw = Number(window.devicePixelRatio);
  const deviceDpr =
    Number.isFinite(raw) && raw > 0 ? Math.min(Math.max(raw, 1), MAX_DPR) : 1;
  // Ensure small mobile/tablet logical viewports render at least 720p backing height
  // even in WebViews/iframes that report DPR=1, without overscaling large desktop viewports.
  const minHeightScale =
    logicalHeight > 0 && logicalHeight < 720 ? Math.min(MAX_DPR, 720 / logicalHeight) : 1;
  let dpr = Math.max(deviceDpr, minHeightScale);
  const basePixels = Math.max(1, logicalWidth * logicalHeight);
  if (basePixels * dpr * dpr > MAX_BACKING_PIXELS) {
    dpr = Math.sqrt(MAX_BACKING_PIXELS / basePixels);
  }
  return Math.max(1, Math.min(dpr, MAX_DPR));
}

let currentMetrics: ViewportMetrics = {
  rotated: false,
  dpr: 1,
  logicalWidth: typeof window !== 'undefined' ? window.innerWidth : 1280,
  logicalHeight: typeof window !== 'undefined' ? window.innerHeight : 720,
  renderWidth: typeof window !== 'undefined' ? window.innerWidth : 1280,
  renderHeight: typeof window !== 'undefined' ? window.innerHeight : 720,
  physicalWidth: typeof window !== 'undefined' ? window.innerWidth : 1280,
  physicalHeight: typeof window !== 'undefined' ? window.innerHeight : 720,
};

function isTouchOrMobileDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const isCoarsePointer =
    typeof window.matchMedia === 'function' &&
    (window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(any-pointer: coarse)').matches);
  const hasTouch =
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ||
    'ontouchstart' in window;
  return isCoarsePointer || hasTouch;
}

export function shouldForceLandscape(): boolean {
  if (typeof window === 'undefined') return false;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (vh <= vw) return false;

  // Trigger on mobile phones and tablets in portrait orientation:
  // any portrait viewport <= 900px wide, or touch/coarse-pointer tablet up to 1024px wide.
  return vw <= 900 || (vw <= 1024 && isTouchOrMobileDevice());
}

export function tryLockLandscapeOrientation(): void {
  if (typeof window === 'undefined' || typeof screen === 'undefined') return;
  try {
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (orientation: string) => Promise<void>;
    };
    if (orientation && typeof orientation.lock === 'function') {
      const result = orientation.lock('landscape');
      if (result && typeof result.catch === 'function') {
        result.catch(() => {
          // Browsers often require fullscreen for orientation.lock; CSS rotation fallback handles it.
        });
      }
    }
  } catch {
    // Ignore unsupported environments
  }
}

export function getViewportMetrics(): ViewportMetrics {
  return { ...currentMetrics };
}

export function applyViewportLayout(): ViewportMetrics {
  const physicalWidth = Math.max(1, Math.round(window.innerWidth));
  const physicalHeight = Math.max(1, Math.round(window.innerHeight));
  const rotated = shouldForceLandscape();
  const logicalWidth = rotated ? physicalHeight : physicalWidth;
  const logicalHeight = rotated ? physicalWidth : physicalHeight;
  const dpr = getEffectiveDpr(logicalWidth, logicalHeight);
  const renderWidth = Math.max(1, Math.round(logicalWidth * dpr));
  const renderHeight = Math.max(1, Math.round(logicalHeight * dpr));

  currentMetrics = {
    rotated,
    dpr,
    logicalWidth,
    logicalHeight,
    renderWidth,
    renderHeight,
    physicalWidth,
    physicalHeight,
  };

  const stage = document.getElementById('app-stage');
  if (stage) {
    stage.style.width = `${logicalWidth}px`;
    stage.style.height = `${logicalHeight}px`;
    stage.classList.toggle('rotated-landscape', rotated);
  }

  document.body.classList.toggle('force-landscape', rotated);
  document.body.classList.toggle(
    'compact-landscape',
    logicalHeight <= 480 || logicalWidth <= 920,
  );
  document.body.classList.toggle(
    'tiny-landscape',
    logicalHeight <= 395 || logicalWidth <= 720,
  );

  return { ...currentMetrics };
}

export function initViewportManager(
  onResize: (metrics: ViewportMetrics) => void,
): ViewportMetrics {
  const initial = applyViewportLayout();

  if (initial.rotated || isTouchOrMobileDevice()) {
    tryLockLandscapeOrientation();
  }

  const handleResize = () => {
    const prev = currentMetrics;
    const next = applyViewportLayout();
    if (
      next.rotated !== prev.rotated ||
      next.dpr !== prev.dpr ||
      next.logicalWidth !== prev.logicalWidth ||
      next.logicalHeight !== prev.logicalHeight ||
      next.renderWidth !== prev.renderWidth ||
      next.renderHeight !== prev.renderHeight
    ) {
      onResize(next);
    }
    if (next.rotated) {
      tryLockLandscapeOrientation();
    }
  };

  window.addEventListener('resize', handleResize);
  window.addEventListener('orientationchange', () => {
    // Some mobile browsers report updated innerWidth/innerHeight one frame after orientationchange
    handleResize();
    window.setTimeout(handleResize, 120);
  });

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', handleResize);
  }

  if (screen.orientation && typeof screen.orientation.addEventListener === 'function') {
    screen.orientation.addEventListener('change', handleResize);
  }

  // Retry native orientation lock on first user gesture (some browsers require gesture)
  const onFirstGesture = () => {
    if (shouldForceLandscape() || isTouchOrMobileDevice()) {
      tryLockLandscapeOrientation();
    }
  };
  window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true });

  return initial;
}

function extractClientCoords(
  ev: Event | undefined,
  identifier?: number,
): { x: number; y: number } | null {
  if (!ev) return null;

  if ('clientX' in ev && 'clientY' in ev) {
    const me = ev as MouseEvent | PointerEvent;
    if (typeof me.clientX === 'number' && typeof me.clientY === 'number') {
      return { x: me.clientX, y: me.clientY };
    }
  }

  if ('changedTouches' in ev) {
    const te = ev as TouchEvent;
    const list = te.changedTouches.length > 0 ? te.changedTouches : te.touches;
    if (list && list.length > 0) {
      let touch = list[0];
      if (typeof identifier === 'number') {
        for (let i = 0; i < list.length; i++) {
          if (list[i].identifier === identifier) {
            touch = list[i];
            break;
          }
        }
      }
      return { x: touch.clientX, y: touch.clientY };
    }
  }

  return null;
}

export function mapPointerToCanvas(
  pointer: { x: number; y: number; event?: Event; identifier?: number },
  canvas: HTMLCanvasElement | null,
  canvasWidth: number,
  canvasHeight: number,
): { x: number; y: number } {
  if (!canvas) {
    return { x: pointer.x, y: pointer.y };
  }

  const client = extractClientCoords(pointer.event, pointer.identifier);
  if (!client) {
    return { x: pointer.x, y: pointer.y };
  }

  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return { x: pointer.x, y: pointer.y };
  }

  if (currentMetrics.rotated) {
    // Stage is rotated +90deg clockwise around center:
    // Local X (0..canvasWidth) maps along physical top -> bottom (rect.top .. rect.bottom).
    // Local Y (0..canvasHeight) maps along physical right -> left (rect.right .. rect.left).
    const localX = ((client.y - rect.top) / rect.height) * canvasWidth;
    const localY = ((rect.right - client.x) / rect.width) * canvasHeight;
    return { x: localX, y: localY };
  }

  const localX = ((client.x - rect.left) / rect.width) * canvasWidth;
  const localY = ((client.y - rect.top) / rect.height) * canvasHeight;
  return { x: localX, y: localY };
}
