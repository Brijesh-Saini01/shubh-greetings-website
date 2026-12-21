import React, { useEffect, useRef } from "react";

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

export default function FestivalParticles({ effect = "sparkles", active = true }) {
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

    const count = effect === "snow" ? 55 : effect === "kites" ? 18 : 44;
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

    let rafId;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.phase += 0.03;
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.phase) * 0.55;

        if (p.y > canvas.height + 16) {
          p.y = -12;
          p.x = Math.random() * canvas.width;
        } else if (p.y < -16) {
          p.y = canvas.height + 12;
          p.x = Math.random() * canvas.width;
        }
        if (p.x > canvas.width + 16) p.x = -12;
        if (p.x < -16) p.x = canvas.width + 12;

        ctx.save();
        ctx.globalAlpha =
          effect === "sparkles" || effect === "crescent"
            ? 0.45 + Math.sin(p.phase * 2) * 0.4
            : p.alpha;
        ctx.fillStyle = p.color;

        if (effect === "snow" || effect === "colors" || effect === "peacock") {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (effect === "petals") {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.phase);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.7, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (effect === "sparkles" || effect === "crescent") {
          ctx.translate(p.x, p.y);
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
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.sin(p.phase) * 0.22 + 0.15);
          const s = p.size;
          // Diamond kite body
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.72, 0);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.72, 0);
          ctx.closePath();
          ctx.fill();
          // Flowing tail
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
          ctx.translate(p.x, p.y);
          ctx.rotate(p.phase);
          ctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size);
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener("resize", resize);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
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
