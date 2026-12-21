import { useEffect, useRef } from "react";
import logo from "@/assets/logo.png";

type P = { x: number; y: number; tx: number; ty: number; vx: number; vy: number; s: number; a: number };

const ParticleLogo = ({ className = "" }: { className?: string }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let particles: P[] = [];
    let raf = 0;
    const mouse = { x: -9999, y: -9999 };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const img = new Image();
    img.src = logo;

    const build = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Sample the logo's opaque pixels into particle targets.
      const off = document.createElement("canvas");
      const scale = Math.min((w * 0.9) / img.width, (h * 0.8) / img.height);
      off.width = Math.floor(img.width * scale);
      off.height = Math.floor(img.height * scale);
      const octx = off.getContext("2d");
      if (!octx) return;
      octx.drawImage(img, 0, 0, off.width, off.height);
      const data = octx.getImageData(0, 0, off.width, off.height).data;
      const step = w < 500 ? 4 : 5;
      const ox = (w - off.width) / 2;
      const oy = (h - off.height) / 2;

      particles = [];
      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          const i = (y * off.width + x) * 4;
          const r = data[i], g = data[i + 1], b = data[i + 2], al = data[i + 3];
          // Keep the gold body and dark outline, skip the white background.
          if (al > 128 && !(r > 230 && g > 230 && b > 230)) {
            particles.push({
              x: Math.random() * w,
              y: Math.random() * h,
              tx: ox + x,
              ty: oy + y,
              vx: 0,
              vy: 0,
              s: Math.random() * 1.4 + 0.6,
              a: Math.random() * 0.5 + 0.5,
            });
          }
        }
      }
    };

    const tick = (t: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 6400) {
          const f = (6400 - d2) / 6400;
          p.vx += (dx / 40) * f;
          p.vy += (dy / 40) * f;
        }
        const drift = Math.sin(t / 900 + p.tx * 0.05) * 0.6;
        p.vx += (p.tx - p.x) * 0.02;
        p.vy += (p.ty + drift - p.y) * 0.02;
        p.vx *= 0.86;
        p.vy *= 0.86;
        p.x += p.vx;
        p.y += p.vy;
        const twinkle = 0.6 + 0.4 * Math.sin(t / 400 + p.tx);
        ctx.fillStyle = `rgba(245, 184, 0, ${p.a * twinkle})`;
        ctx.fillRect(p.x, p.y, p.s, p.s);
      }
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -9999;
    };

    img.onload = () => {
      build();
      raf = requestAnimationFrame(tick);
    };
    const onResize = () => img.complete && build();
    window.addEventListener("resize", onResize);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
};

export default ParticleLogo;
