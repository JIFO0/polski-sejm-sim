import { useEffect, useRef } from "react";

interface Particle {
  originX: number;
  originY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const DOT = 1.45;
const DOT_ALPHA = 0.4;

function neutralFillStyle() {
  const dark = document.documentElement.classList.contains("dark");
  const rgb = dark ? "186, 198, 216" : "148, 163, 184";
  return `rgba(${rgb}, ${DOT_ALPHA})`;
}

function wrap(val: number, min: number, span: number) {
  return min + ((((val - min) % span) + span) % span);
}

/**
 * Tło: równa siatka kropek.
 * Na urządzeniach mobilnych/dotykowych renderowana jednokrotnie przy starcie i scrollu (oszczędność CPU i baterii).
 * Na desktopie animowana interaktywnie przy kursorze i zsynchronizowana ze scrollem.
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
          });
        }
      }
      lastScrollX = window.scrollX;
      lastScrollY = window.scrollY;
    };

    const paintStatic = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = neutralFillStyle();
      ctx.beginPath();
      for (const p of particles) {
        ctx.moveTo(p.originX + DOT, p.originY);
        ctx.arc(p.originX, p.originY, DOT, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    const radius = 210;
    const radiusSq = radius * radius;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = neutralFillStyle();
      ctx.beginPath();
      let moving = false;

      for (const p of particles) {
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < radiusSq) {
            const d = Math.sqrt(d2) || 1;
            const norm = 1 - d / radius;
            const force = norm * norm * 3.8 + norm * 1.4;
            p.vx += (dx / d) * force + pointer.vx * norm * 0.14;
            p.vy += (dy / d) * force + pointer.vy * norm * 0.14;
          }
        }

        const homeDx = p.originX - p.x;
        const homeDy = p.originY - p.y;
        p.vx += homeDx * 0.006;
        p.vy += homeDy * 0.006;
        p.vx *= 0.9;
        p.vy *= 0.9;
        p.x += p.vx;
        p.y += p.vy;

        if (
          Math.abs(p.vx) > 0.005 ||
          Math.abs(p.vy) > 0.005 ||
          Math.abs(homeDx) > 0.05 ||
          Math.abs(homeDy) > 0.05
        ) {
          moving = true;
        }

        ctx.moveTo(p.x + DOT, p.y);
        ctx.arc(p.x, p.y, DOT, 0, Math.PI * 2);
      }

      ctx.fill();

      pointer.vx *= 0.8;
      pointer.vy *= 0.8;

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
        pointer.vx = Math.max(-40, Math.min(40, nx - pointer.x));
        pointer.vy = Math.max(-40, Math.min(40, ny - pointer.y));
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
        const dispX = p.x - p.originX;
        const dispY = p.y - p.originY;
        p.originX = wrap(p.originX - dx, minX, gridW);
        p.originY = wrap(p.originY - dy, minY, gridH);
        p.x = p.originX + dispX;
        p.y = p.originY + dispY;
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
