"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

// Festive season: 1 Dec 2026 to Epiphany (6 Jan 2027), Italian time
const SNOW_START = Date.parse("2026-12-01T00:00:00+01:00");
const SNOW_END = Date.parse("2027-01-06T23:59:59+01:00");

// Keep the checkout flow distraction-free
const isExcludedPath = (path: string) => /\/(checkout|order-received)(\/|$)/.test(path);

type Flake = { x: number; y: number; r: number; speed: number; drift: number; phase: number; alpha: number };

export default function Snowfall() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Off until mount so server and client render the same markup
  const [active, setActive] = useState(false);

  useEffect(() => {
    const now = Date.now();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setActive(now >= SNOW_START && now <= SNOW_END && !reducedMotion);
  }, []);

  const visible = active && !isExcludedPath(pathname ?? "");

  useEffect(() => {
    if (!visible) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let frame = 0;

    const makeFlake = (y: number): Flake => ({
      x: Math.random() * width,
      y,
      r: 1 + Math.random() * 2.5,
      speed: 0.4 + Math.random() * 0.9,
      drift: 0.3 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.5 + Math.random() * 0.4,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Light density: fewer flakes on phones so products stay readable
      const count = Math.round(Math.min(90, (width * height) / 16000));
      flakes = Array.from({ length: count }, () => makeFlake(Math.random() * height));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.y += f.speed;
        f.phase += 0.01;
        f.x += Math.sin(f.phase) * f.drift * 0.5;
        if (f.y - f.r > height) Object.assign(f, makeFlake(-f.r));
        if (f.x > width + f.r) f.x = -f.r;
        else if (f.x < -f.r) f.x = width + f.r;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${f.alpha})`;
        ctx.shadowColor = "rgba(120,150,180,0.6)";
        ctx.shadowBlur = 2;
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[998] h-full w-full"
    />
  );
}
