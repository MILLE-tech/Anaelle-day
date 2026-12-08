"use client";
import { useEffect, useState } from "react";

function Gingerbread({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <g fill="#B5713A" stroke="#8A4F22" strokeWidth="1.2" strokeLinejoin="round">
        <circle cx="20" cy="9" r="6" />
        <path d="M13 17h14l8 2-1 6-7-1-1 6 3 8h-5l-3-6-3 6H9l3-8-1-6-7 1-1-6z" />
      </g>
      <g fill="#fff">
        <circle cx="18" cy="8" r="1" />
        <circle cx="22" cy="8" r="1" />
        <circle cx="20" cy="22" r="1.2" />
        <circle cx="20" cy="27" r="1.2" />
      </g>
      <path d="M17.5 11.5q2.5 2 5 0" stroke="#fff" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

const KINDS = ["❄️", "❅", "gb", "❄️", "🦌", "❆", "🎄", "❄️", "gb", "🔔", "❅", "⭐", "🍪", "❄️", "🦌", "❆"];

/** Flocons, pains d'épices, cerfs… qui tombent doucement (décoratif, ne gêne pas les clics). */
export default function FallingItems() {
  const [items, setItems] = useState<{ k: string; left: number; size: number; dur: number; delay: number; sway: number }[]>([]);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    setItems(
      Array.from({ length: 26 }, (_, i) => ({
        k: KINDS[i % KINDS.length],
        left: Math.random() * 100,
        size: 14 + Math.random() * 20,
        dur: 9 + Math.random() * 12,
        delay: -Math.random() * 20,
        sway: 10 + Math.random() * 30,
      }))
    );
  }, []);
  return (
    <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden no-print" aria-hidden>
      {items.map((it, i) => (
        <span
          key={i}
          className="fall-item absolute top-0"
          style={{
            left: `${it.left}%`,
            fontSize: it.size,
            animationDuration: `${it.dur}s`,
            animationDelay: `${it.delay}s`,
            ["--sway" as string]: `${it.sway}px`,
            opacity: 0.85,
          }}
        >
          {it.k === "gb" ? <Gingerbread size={it.size * 1.4} /> : it.k}
        </span>
      ))}
    </div>
  );
}
