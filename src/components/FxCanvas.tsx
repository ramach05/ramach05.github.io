import { useEffect, useRef } from 'react';

interface Dot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  a: number;
}

interface Palette {
  dot: string;
  line: string;
  glow: string;
  light: boolean;
}

/** Canvas background: a constellation of dots that leans to the pointer. */
export function FxCanvas({ theme }: { theme: 'light' | 'dark' | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const refreshRef = useRef<(() => void) | null>(null);

  // Build the constellation: density follows the screen, palette the theme.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }
    const surface = canvas;
    const painting = context;

    const root = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pixelBudget = 20_000_000;
    const levels = 6;
    const spriteSpan = 2.2;
    const maxRadius = 2.3;

    let dpr = 1;
    let width = 0;
    let height = 0;
    let dots: Dot[] = [];
    let frameId = 0;
    let lastTime = 0;
    let slowFrames = 0;
    let idle = 0;
    let dprCheck = 0;
    let sprites: HTMLCanvasElement[] = [];
    let palette: Palette = { dot: '', line: '', glow: '', light: false };
    let bolt: {
      born: number;
      points: { x: number; y: number }[];
      fork: { x: number; y: number };
    } | null = null;
    let lastBolt = -20_000;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false };

    const readPalette = () => {
      const styles = getComputedStyle(root);
      palette = {
        dot: styles.getPropertyValue('--fx-dot').trim(),
        line: styles.getPropertyValue('--fx-line').trim(),
        glow: styles.getPropertyValue('--fx-glow').trim(),
        light: root.dataset.theme === 'light',
      };
      buildSprites();
    };

    function buildSprites() {
      if (!palette.dot) {
        return;
      }
      const box = Math.max(8, Math.ceil(maxRadius * spriteSpan * dpr));
      const shades = [0.3, 0.42, 0.56];
      const tint = palette.light ? 0.85 : 1;
      sprites = shades.map((alpha) => {
        const layer = document.createElement('canvas');
        layer.width = box;
        layer.height = box;
        const layerContext = layer.getContext('2d');
        const mid = box / 2;
        if (!layerContext) {
          return layer;
        }
        const glow = layerContext.createRadialGradient(mid, mid, 0, mid, mid, mid);
        glow.addColorStop(0, 'rgba(' + palette.dot + ',' + (alpha * tint).toFixed(3) + ')');
        glow.addColorStop(0.72, 'rgba(' + palette.dot + ',' + (alpha * tint).toFixed(3) + ')');
        glow.addColorStop(1, 'rgba(' + palette.dot + ',0)');
        layerContext.fillStyle = glow;
        layerContext.beginPath();
        layerContext.arc(mid, mid, mid, 0, Math.PI * 2);
        layerContext.fill();
        return layer;
      });
    }

    function makeDots(count: number) {
      dots = [];
      for (let index = 0; index < count; index += 1) {
        dots.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.2,
          vy: (Math.random() - 0.5) * 0.2,
          r: 0.9 + Math.random() * 1.4,
          a: 0.3 + Math.random() * 0.45,
        });
      }
    }

    // Density is per area, so a bigger screen gets more dots, up to a cap.
    function targetCount() {
      return Math.round(Math.min(200, Math.max(40, (width * height) / 9000)));
    }

    function idealDpr() {
      // Pinch zoom leaves devicePixelRatio alone, so scale it by the visual zoom.
      const zoom = window.visualViewport?.scale ?? 1;
      const raw = (window.devicePixelRatio || 1) * zoom;
      const budget = Math.sqrt(pixelBudget / Math.max(1, width * height));
      return Math.max(1, Math.min(raw, 6, budget));
    }

    function resize() {
      const rect = surface.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = idealDpr();
      surface.width = Math.round(width * dpr);
      surface.height = Math.round(height * dpr);
      painting.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildSprites();
      if (dots.length !== targetCount()) {
        makeDots(targetCount());
      }
    }

    function addSegment(paths: (Path2D | null)[], level: number, x1: number, y1: number, x2: number, y2: number) {
      let path = paths[level];
      if (!path) {
        path = new Path2D();
        paths[level] = path;
      }
      path.moveTo(x1, y1);
      path.lineTo(x2, y2);
    }

    function emptyPaths() {
      return [null, null, null, null, null, null] as (Path2D | null)[];
    }

    function draw(now = performance.now()) {
      painting.clearRect(0, 0, width, height);
      const baseAlpha = palette.light ? 0.85 : 1;
      const link = Math.min(240, Math.max(120, 152 * Math.sqrt((width * height) / 1_300_000)));
      const link2 = link * link;

      // Six Path2D buckets by opacity beat one stroke per pair.
      const links = emptyPaths();
      for (let aIndex = 0; aIndex < dots.length; aIndex += 1) {
        const a = dots[aIndex];
        for (let bIndex = aIndex + 1; bIndex < dots.length; bIndex += 1) {
          const b = dots[bIndex];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > link2) {
            continue;
          }
          addSegment(links, Math.min(levels - 1, Math.floor((1 - d2 / link2) * levels)), a.x, a.y, b.x, b.y);
        }
      }

      const spokes = emptyPaths();
      if (pointer.active) {
        const reach = 190;
        const reach2 = reach * reach;
        for (const near of dots) {
          const pdx = near.x - pointer.x;
          const pdy = near.y - pointer.y;
          const pd2 = pdx * pdx + pdy * pdy;
          if (pd2 > reach2) {
            continue;
          }
          addSegment(spokes, Math.min(levels - 1, Math.floor((1 - pd2 / reach2) * levels)), pointer.x, pointer.y, near.x, near.y);
        }
      }

      painting.lineWidth = 1;
      painting.lineCap = 'round';
      for (let level = 0; level < levels; level += 1) {
        const strength = (level + 1) / levels;
        const linkPath = links[level];
        if (linkPath) {
          painting.strokeStyle = 'rgba(' + palette.line + ',' + (strength * 0.34 * baseAlpha).toFixed(3) + ')';
          painting.stroke(linkPath);
        }
        const spokePath = spokes[level];
        if (spokePath) {
          painting.strokeStyle = 'rgba(' + palette.line + ',' + (strength * 0.5 * baseAlpha).toFixed(3) + ')';
          painting.stroke(spokePath);
        }
      }

      if (pointer.active) {
        const glow = painting.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 132);
        glow.addColorStop(0, 'rgba(' + palette.glow + ',0.16)');
        glow.addColorStop(1, 'rgba(' + palette.glow + ',0)');
        painting.fillStyle = glow;
        painting.beginPath();
        painting.arc(pointer.x, pointer.y, 132, 0, Math.PI * 2);
        painting.fill();
      }

      // Dots are sprites: a soft edge reads better than a hard circle.
      for (const point of dots) {
        const pick = point.a > 0.58 ? 2 : point.a > 0.44 ? 1 : 0;
        const sprite = sprites[pick];
        if (!sprite) {
          continue;
        }
        const span = point.r * spriteSpan;
        painting.drawImage(sprite, point.x - span / 2, point.y - span / 2, span, span);
      }

      // A bolt is a single slow flash, never a strobe.
      if (bolt) {
        const age = now - bolt.born;
        if (age > 380) {
          bolt = null;
        } else {
          const fade = 1 - age / 380;
          const path = new Path2D();
          bolt.points.forEach((point, index) => {
            if (index === 0) {
              path.moveTo(point.x, point.y);
            } else {
              path.lineTo(point.x, point.y);
            }
          });
          const forkAt = bolt.points[Math.floor(bolt.points.length * 0.6)];
          if (forkAt) {
            path.moveTo(forkAt.x, forkAt.y);
            path.lineTo(bolt.fork.x, bolt.fork.y);
          }
          painting.save();
          painting.globalCompositeOperation = 'lighter';
          painting.lineCap = 'round';
          painting.lineJoin = 'round';
          painting.strokeStyle = `rgba(${palette.glow},${(fade * 0.28).toFixed(3)})`;
          painting.lineWidth = 3.5;
          painting.stroke(path);
          const core = palette.light ? '79,92,224' : '255,255,255';
          painting.strokeStyle = `rgba(${core},${(fade * 0.42).toFixed(3)})`;
          painting.lineWidth = 1;
          painting.stroke(path);
          painting.restore();
        }
      }
    }

    // Rare by design: one bolt per twelve seconds at most, and none with reduced motion.
    function strike(now: number) {
      if (reduced.matches || document.hidden || now - lastBolt < 12_000) {
        return;
      }
      lastBolt = now;
      const startX = width * (0.12 + Math.random() * 0.76);
      const endY = height * (0.14 + Math.random() * 0.22);
      const steps = 8;
      const points = [{ x: startX, y: -8 }];
      let x = startX;
      for (let step = 1; step <= steps; step += 1) {
        x += (Math.random() - 0.5) * 18;
        points.push({
          x,
          y: -8 + ((endY + 8) * step) / steps,
        });
      }
      const anchor = points[Math.floor(points.length * 0.6)];
      bolt = {
        born: now,
        points,
        fork: {
          x: anchor.x + (Math.random() < 0.5 ? -1 : 1) * (18 + Math.random() * 26),
          y: anchor.y + 24 + Math.random() * 30,
        },
      };
      idle = 0;
      if (!frameId && !reduced.matches) {
        start();
      }
    }

    function step(now: number) {
      frameId = requestAnimationFrame(step);
      const delta = now - lastTime || 16;
      lastTime = now;

      // Recheck density every second: zoom may skip both resize and media query.
      if (now - dprCheck > 1000) {
        dprCheck = now;
        if (Math.abs(idealDpr() - dpr) > 0.01) {
          resize();
          draw();
        }
      }

      // With a still pointer a slow constellation can skip every second frame.
      if (idle > 3600 && now % 32 > 16) {
        return;
      }

      if (delta > 26) {
        slowFrames += 1;
        if (slowFrames > 48 && dots.length > 34) {
          makeDots(Math.round(dots.length * 0.75));
          slowFrames = 0;
        }
      } else if (slowFrames > 0) {
        slowFrames -= 1;
      }

      pointer.x += (pointer.tx - pointer.x) * 0.16;
      pointer.y += (pointer.ty - pointer.y) * 0.16;
      idle += delta;

      for (const dot of dots) {
        dot.x += dot.vx * (delta / 16);
        dot.y += dot.vy * (delta / 16);

        if (pointer.active) {
          const dx = pointer.x - dot.x;
          const dy = pointer.y - dot.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 26000 && d2 > 1) {
            const pull = 0.00022 * (1 - d2 / 26000);
            dot.x += dx * pull * 16;
            dot.y += dy * pull * 16;
          }
        }

        if (dot.x < -20) dot.x = width + 20;
        if (dot.x > width + 20) dot.x = -20;
        if (dot.y < -20) dot.y = height + 20;
        if (dot.y > height + 20) dot.y = -20;
      }

      draw(now);
    }

    function start() {
      if (!frameId && !reduced.matches) {
        if (Math.abs(idealDpr() - dpr) > 0.01) {
          resize();
          draw();
        }
        lastTime = performance.now();
        frameId = requestAnimationFrame(step);
      }
    }

    function stop() {
      if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    }

    readPalette();
    resize();
    draw();
    canvas.classList.add('is-ready');
    start();

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        draw();
      }, 150);
    };

    let resolution: MediaQueryList | null = null;
    const onResolution = () => {
      watchResolution();
      resize();
      draw();
    };
    const watchResolution = () => {
      if (!window.matchMedia) {
        return;
      }
      resolution?.removeEventListener('change', onResolution);
      resolution = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
      resolution.addEventListener('change', onResolution);
    };
    watchResolution();

    let zoomFrame = 0;
    const onZoom = () => {
      if (zoomFrame) {
        return;
      }
      zoomFrame = requestAnimationFrame(() => {
        zoomFrame = 0;
        if (Math.abs(idealDpr() - dpr) > 0.01) {
          resize();
          draw();
        }
      });
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      if (!pointer.active) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
        pointer.active = true;
      }
      idle = 0;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    const onReducedChange = () => {
      if (reduced.matches) {
        stop();
      } else {
        start();
      }
      draw();
    };

    let scrollY = window.scrollY;
    let scrollAt = performance.now();
    const onScroll = () => {
      const now = performance.now();
      const delta = Math.abs(window.scrollY - scrollY);
      const elapsed = now - scrollAt;
      scrollY = window.scrollY;
      scrollAt = now;
      if (delta > 650 && elapsed < 240) {
        strike(now);
      }
    };
    const onBolt = () => strike(performance.now());

    window.addEventListener('resize', onResize, { passive: true });
    window.visualViewport?.addEventListener('resize', onZoom, { passive: true });
    window.visualViewport?.addEventListener('scroll', onZoom, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hub:bolt', onBolt);
    document.addEventListener('visibilitychange', onVisibility);
    reduced.addEventListener('change', onReducedChange);

    refreshRef.current = () => {
      readPalette();
      draw();
    };

    return () => {
      stop();
      window.clearTimeout(resizeTimer);
      cancelAnimationFrame(zoomFrame);
      window.removeEventListener('resize', onResize);
      window.visualViewport?.removeEventListener('resize', onZoom);
      window.visualViewport?.removeEventListener('scroll', onZoom);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hub:bolt', onBolt);
      document.removeEventListener('visibilitychange', onVisibility);
      reduced.removeEventListener('change', onReducedChange);
      resolution?.removeEventListener('change', onResolution);
      refreshRef.current = null;
    };
  }, []);

  // A theme switch repaints the palette.
  useEffect(() => {
    refreshRef.current?.();
  }, [theme]);

  return <canvas id="fx" aria-hidden="true" ref={canvasRef} />;
}
