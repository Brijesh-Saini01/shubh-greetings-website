import React, { memo, useEffect, useRef } from "react";

const PALETTES = {
  sparkles: ["#fde047", "#fbbf24", "#ffffff", "#f59e0b"],
  colors: ["#f472b6", "#facc15", "#38bdf8", "#a3e635", "#c084fc"],
  petals: ["#fb7185", "#f472b6", "#fbbf24", "#fde68a"],
  snow: ["#ffffff", "#e0f2fe", "#f1f5f9"],
  crescent: ["#fde047", "#a7f3d0", "#ffffff", "#fcd34d"],
  peacock: ["#38bdf8", "#2dd4bf", "#fde047", "#818cf8"],
  confetti: ["#fbbf24", "#f472b6", "#38bdf8", "#a78bfa", "#4ade80"],
  kites: ["#f97316", "#ec4899", "#facc15", "#38bdf8", "#22c55e"],
};

function FestivalParticles({ effect = "sparkles", active = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return undefined;
    if (
      typeof window === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const palette = PALETTES[effect] || PALETTES.sparkles;

    const resize = () => {
      const parent = canvas.parentElement;
      canvas.width = parent ? parent.clientWidth : window.innerWidth;
      canvas.height = parent ? parent.clientHeight : window.innerHeight;
    };
    resize();

    const baseCount = effect === "snow" ? 48 : effect === "kites" ? 16 : 36;
    const count = canvas.width < 600 ? Math.max(12, Math.round(baseCount * 0.6)) : baseCount;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size:
        effect === "kites"
          ? Math.random() * 8 + 10
          : effect === "colors"
          ? Math.random() * 9 + 4
          : Math.random() * 5 + 2.5,
      speedY:
        effect === "sparkles" || effect === "crescent" || effect === "kites"
          ? -(Math.random() * 0.85 + 0.35)
          : Math.random() * 1.8 + 0.7,
      speedX:
        effect === "kites"
          ? Math.random() * 0.7 + 0.25
          : Math.random() * 0.9 - 0.45,
      phase: Math.random() * Math.PI * 2,
      alpha: effect === "kites" ? Math.random() * 0.35 + 0.55 : Math.random() * 0.6 + 0.3,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));

    let rafId = null;
    let resizeRaf = null;
    let running = !document.hidden;

    const draw = () => {
      if (!running) {
        rafId = null;
        return;
      }
      const w = canvas.width;
      const h = canvas.height;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.phase += 0.03;
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.phase) * 0.55;

        if (p.y > h + 16) {
          p.y = -12;
          p.x = Math.random() * w;
        } else if (p.y < -16) {
          p.y = h + 12;
          p.x = Math.random() * w;
        }
        if (p.x > w + 16) p.x = -12;
        if (p.x < -16) p.x = w + 12;

        ctx.globalAlpha =
          effect === "sparkles" || effect === "crescent"
            ? 0.45 + Math.sin(p.phase * 2) * 0.4
            : p.alpha;
        ctx.fillStyle = p.color;

        if (effect === "snow" || effect === "colors" || effect === "peacock") {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (effect === "petals") {
          const cos = Math.cos(p.phase);
          const sin = Math.sin(p.phase);
          ctx.setTransform(cos, sin, -sin, cos, p.x, p.y);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.7, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (effect === "sparkles" || effect === "crescent") {
          ctx.setTransform(1, 0, 0, 1, p.x, p.y);
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, -s * 1.4);
          ctx.lineTo(s * 0.35, -s * 0.35);
          ctx.lineTo(s * 1.4, 0);
          ctx.lineTo(s * 0.35, s * 0.35);
          ctx.lineTo(0, s * 1.4);
          ctx.lineTo(-s * 0.35, s * 0.35);
          ctx.lineTo(-s * 1.4, 0);
          ctx.lineTo(-s * 0.35, -s * 0.35);
          ctx.closePath();
          ctx.fill();
        } else if (effect === "kites") {
          const angle = Math.sin(p.phase) * 0.22 + 0.15;
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          ctx.setTransform(cos, sin, -sin, cos, p.x, p.y);
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.72, 0);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.72, 0);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(0, s);
          ctx.quadraticCurveTo(
            Math.sin(p.phase * 2) * 8,
            s + 10,
            Math.cos(p.phase * 2) * 5,
            s + 22
          );
          ctx.stroke();
        } else {
          const cos = Math.cos(p.phase);
          const sin = Math.sin(p.phase);
          ctx.setTransform(cos, sin, -sin, cos, p.x, p.y);
          ctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size);
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        running = false;
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (!running) {
        running = true;
        if (rafId === null) {
          rafId = window.requestAnimationFrame(draw);
        }
      }
    };

    const handleResize = () => {
      if (resizeRaf !== null) return;
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = null;
        resize();
      });
    };

    if (running) {
      draw();
    }
    window.addEventListener("resize", handleResize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      running = false;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (resizeRaf !== null) window.cancelAnimationFrame(resizeRaf);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [effect, active]);

  return (
    <canvas
      ref={canvasRef}
      className="fs-particles"
      aria-hidden="true"
    />
  );
}

export default memo(FestivalParticles);
