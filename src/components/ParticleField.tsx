import { useEffect, useRef } from "react";
import { PARTY_COLORS } from "@/data/parties";

interface Particle {
  originX: number;
  originY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  from: number;
  to: number;
  t: number;
  partyColor: number;
  colorHold: number;
}

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ] as const;
}

const RGB = PARTY_COLORS.map(hexToRgb);
const DOT = 1.45;
const DOT_ALPHA = 0.4;

function neutralRgb() {
  const dark = document.documentElement.classList.contains("dark");
  return dark ? ([186, 198, 216] as const) : ([148, 163, 184] as const);
}

function wrap(val: number, min: number, span: number) {
  return min + ((((val - min) % span) + span) % span);
}

/**
 * Tło: równa siatka kropek.
 * Na urządzeniach mobilnych/dotykowych renderowana jednokrotnie przy starcie i scrollu (oszczędność CPU i baterii).
 * Na desktopie animowana interaktywnie przy kursorze (ze zmianą kolorów partii) i zsynchronizowana ze scrollem.
 */
export function ParticleField({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isTouch =
      window.matchMedia("(hover: none) and (pointer: coarse)").matches ||
      window.innerWidth < 768;
    const reduced =
      isTouch ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset["reduceMotion"] === "true";

    let width = 0;
    let height = 0;
    let dpr = 1;
    let minX = 0;
    let minY = 0;
    let gridW = 1;
    let gridH = 1;
    let particles: Particle[] = [];
    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };
    let lastScrollX = window.scrollX;
    let lastScrollY = window.scrollY;
    let raf = 0;
    let isRunning = false;

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const spacing = width < 640 ? 18 : 22;
      const baseCols = Math.max(1, Math.floor(width / spacing));
      const baseRows = Math.max(1, Math.floor(height / spacing));
      const cols = baseCols + 2;
      const rows = baseRows + 2;
      gridW = cols * spacing;
      gridH = rows * spacing;
      minX = (width - (baseCols - 1) * spacing) / 2 - spacing;
      minY = (height - (baseRows - 1) * spacing) / 2 - spacing;

      particles = [];
      let index = 0;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const ox = minX + col * spacing;
          const oy = minY + row * spacing;
          particles.push({
            originX: ox,
            originY: oy,
            x: ox,
            y: oy,
            vx: 0,
            vy: 0,
            from: -1,
            to: -1,
            t: 1,
            partyColor: index % RGB.length,
            colorHold: 60 + Math.random() * 300,
          });
          index += 1;
        }
      }
      lastScrollX = window.scrollX;
      lastScrollY = window.scrollY;
    };

    const paintStatic = () => {
      ctx.clearRect(0, 0, width, height);
      const neutral = neutralRgb();
      ctx.fillStyle = `rgba(${neutral[0]}, ${neutral[1]}, ${neutral[2]}, ${DOT_ALPHA})`;
      ctx.beginPath();
      for (const p of particles) {
        ctx.moveTo(p.originX + DOT, p.originY);
        ctx.arc(p.originX, p.originY, DOT, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    const radius = 130;
    const radiusSq = radius * radius;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const neutral = neutralRgb();
      let moving = false;

      // Batch neutral dots into a single path; draw colored/highlighted dots individually
      ctx.beginPath();
      const coloredDots: { x: number; y: number; from: number; to: number; t: number; alpha: number }[] = [];

      for (const p of particles) {
        let near = 0;
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < radiusSq) {
            const d = Math.sqrt(d2) || 1;
            const norm = 1 - d / radius;
            const force = norm * norm * 1.15;
            p.vx += (dx / d) * force + pointer.vx * norm * 0.05;
            p.vy += (dy / d) * force + pointer.vy * norm * 0.05;
            near = force;
            if (norm > 0.15) {
              if (p.to !== p.partyColor) {
                p.from = p.to;
                p.to = p.partyColor;
                p.t = 0;
              }
              p.colorHold = 45;
            }
          }
        }

        const homeDx = p.originX - p.x;
        const homeDy = p.originY - p.y;
        p.vx += homeDx * 0.03;
        p.vy += homeDy * 0.03;
        p.vx *= 0.88;
        p.vy *= 0.88;
        p.x += p.vx;
        p.y += p.vy;

        if (
          Math.abs(p.vx) > 0.015 ||
          Math.abs(p.vy) > 0.015 ||
          Math.abs(homeDx) > 0.05 ||
          Math.abs(homeDy) > 0.05
        ) {
          moving = true;
        }

        if (p.t < 1) {
          p.t = Math.min(1, p.t + 0.045);
          moving = true;
        } else if (p.to === -1 && p.from !== -1) {
          p.from = -1;
        }
        if (p.colorHold > 0) {
          p.colorHold -= 1;
          moving = true;
        } else if (p.t >= 1 && p.to !== -1) {
          p.from = p.to;
          p.to = -1;
          p.t = 0;
          p.colorHold = 60 + Math.random() * 120;
          moving = true;
        }

        const isColored = p.to !== -1 || p.from !== -1;
        if (isColored || near > 0.02) {
          const alpha = (isColored ? 0.68 : DOT_ALPHA) + Math.min(0.25, near * 0.25);
          coloredDots.push({ x: p.x, y: p.y, from: p.from, to: p.to, t: p.t, alpha });
        } else {
          ctx.moveTo(p.x + DOT, p.y);
          ctx.arc(p.x, p.y, DOT, 0, Math.PI * 2);
        }
      }

      ctx.fillStyle = `rgba(${neutral[0]}, ${neutral[1]}, ${neutral[2]}, ${DOT_ALPHA})`;
      ctx.fill();

      for (const dot of coloredDots) {
        const a = dot.from === -1 ? neutral : (RGB[dot.from] ?? neutral);
        const b = dot.to === -1 ? neutral : (RGB[dot.to] ?? neutral);
        const r = Math.round(a[0] + (b[0] - a[0]) * dot.t);
        const g = Math.round(a[1] + (b[1] - a[1]) * dot.t);
        const bl = Math.round(a[2] + (b[2] - a[2]) * dot.t);
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, DOT, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${bl}, ${dot.alpha})`;
        ctx.fill();
      }

      pointer.vx *= 0.75;
      pointer.vy *= 0.75;

      if (pointer.active || moving) {
        raf = requestAnimationFrame(draw);
      } else {
        isRunning = false;
      }
    };

    const startAnimation = () => {
      if (!isRunning) {
        isRunning = true;
        raf = requestAnimationFrame(draw);
      }
    };

    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (pointer.active) {
        pointer.vx = Math.max(-28, Math.min(28, nx - pointer.x));
        pointer.vy = Math.max(-28, Math.min(28, ny - pointer.y));
      } else {
        pointer.vx = 0;
        pointer.vy = 0;
      }
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;
      startAnimation();
    };

    const onLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const onScroll = () => {
      const sx = window.scrollX;
      const sy = window.scrollY;
      const dx = sx - lastScrollX;
      const dy = sy - lastScrollY;
      lastScrollX = sx;
      lastScrollY = sy;
      if (dx === 0 && dy === 0) return;

      for (const p of particles) {
        const nextOx = wrap(p.originX - dx, minX, gridW);
        const nextOy = wrap(p.originY - dy, minY, gridH);
        const wrapped =
          Math.abs(nextOx - (p.originX - dx)) > 1 ||
          Math.abs(nextOy - (p.originY - dy)) > 1;
        p.originX = nextOx;
        p.originY = nextOy;

        if (wrapped) {
          // Reset state when a dot wraps across the viewport edge so displaced/colored dots don't teleport under the cursor
          p.x = nextOx;
          p.y = nextOy;
          p.vx = 0;
          p.vy = 0;
          p.from = -1;
          p.to = -1;
          p.t = 1;
          p.colorHold = 0;
        } else {
          p.x -= dx;
          p.y -= dy;
        }
      }

      if (reduced) {
        paintStatic();
      } else {
        startAnimation();
      }
    };

    build();

    let idleTimer: ReturnType<typeof setTimeout> | null = null;

    if (reduced) {
      paintStatic();
    } else {
      // Defer initial loop until idle to keep main thread completely unblocked for TBT/FCP
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(() => startAnimation());
      } else {
        idleTimer = setTimeout(() => startAnimation(), 400);
      }
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerleave", onLeave);
    }

    window.addEventListener("scroll", onScroll, { passive: true });

    const ro = new ResizeObserver(() => {
      build();
      if (reduced) {
        paintStatic();
      } else {
        startAnimation();
      }
    });
    ro.observe(canvas);

    return () => {
      if (idleTimer) clearTimeout(idleTimer);
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      ro.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" data-particle-field />;
}
