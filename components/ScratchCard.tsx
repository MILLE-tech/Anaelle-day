"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";

interface Props {
  text: string;
  title?: string;
  height?: number;
  onReveal?: () => void;
}

/** Carte à gratter tactile : pellicule dorée sur canvas, révélation à ~55 %. */
export default function ScratchCard({ text, title, height = 200, onReveal }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const moves = useRef(0);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [revealed, setRevealed] = useState(false);
  const revealedRef = useRef(false);

  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const dpr = window.devicePixelRatio || 1;
    const w = wrap.clientWidth;
    canvas.width = w * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    const g = ctx.createLinearGradient(0, 0, w, height);
    g.addColorStop(0, "#E8C79C");
    g.addColorStop(0.35, "#D4A373");
    g.addColorStop(0.6, "#F0D7B0");
    g.addColorStop(1, "#B98450");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, height);
    // grain métallique
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.22)" : "rgba(120,80,30,0.18)";
      ctx.fillRect(Math.random() * w, Math.random() * height, 1.5, 1.5);
    }
    ctx.fillStyle = "rgba(90,55,20,0.75)";
    ctx.font = "600 18px var(--font-jakarta), sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✨ Gratte-moi ✨", w / 2, height / 2);
  }, [height]);

  useEffect(() => {
    paint();
    revealedRef.current = false;
    setRevealed(false);
  }, [paint, text]);

  const finish = useCallback(() => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    setRevealed(true);
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 }, colors: ["#D4A373", "#C84B31", "#2D4739", "#F3E4D2"] });
    onReveal?.();
  }, [onReveal]);

  const checkProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const { width, height: h } = canvas;
    const step = 12;
    const data = ctx.getImageData(0, 0, width, h).data;
    let cleared = 0;
    let total = 0;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < width; x += step) {
        total++;
        if (data[(y * width + x) * 4 + 3] < 128) cleared++;
      }
    }
    if (cleared / total > 0.5) {
      ctx.clearRect(0, 0, width, h);
      finish();
    }
  };

  const BRUSH = 44; // rayon de la gomme (px)

  const scratch = (e: React.PointerEvent) => {
    const canvas = canvasRef.current;
    if (!canvas || !drawing.current || revealedRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ctx = canvas.getContext("2d")!;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = BRUSH * 2;
    ctx.beginPath();
    // trait continu entre deux positions : pas de trous quand on va vite
    ctx.moveTo(last.current?.x ?? x, last.current?.y ?? y);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, BRUSH, 0, Math.PI * 2);
    ctx.fill();
    last.current = { x, y };
    moves.current++;
    if (moves.current % 4 === 0) checkProgress();
  };

  return (
    <div
      ref={wrapRef}
      className="relative w-full select-none overflow-hidden rounded-2xl border border-gold/60 bg-gradient-to-br from-gold-soft to-white shadow-inner"
      style={{ height }}
    >
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-5 text-center">
        {title && <p className="font-display text-sm font-semibold text-terracotta">{title}</p>}
        <p className="font-display text-lg leading-snug text-ink">{text}</p>
      </div>
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 touch-none transition-opacity duration-700 ${revealed ? "pointer-events-none opacity-0" : "cursor-crosshair"}`}
        style={{ touchAction: "none" }}
        onPointerDown={(e) => {
          drawing.current = true;
          (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
          scratch(e);
        }}
        onPointerMove={scratch}
        onPointerUp={() => {
          drawing.current = false;
          last.current = null;
          checkProgress();
        }}
        onPointerCancel={() => {
          drawing.current = false;
          last.current = null;
        }}
        aria-label="Zone à gratter"
      />
    </div>
  );
}
