"use client";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import type { DayBoxDTO } from "@/lib/types";
import Bauble from "./Bauble";
import { TypeIcon } from "./TypeIcon";

const W = 400;
const H = 560;
const env = (y: number) => 22 + (y - 60) * 0.36; // demi-largeur du sapin à la hauteur y

// 23 boules réparties sur 8 rangées (la 24e est l'étoile)
const ROWS: { y: number; n: number }[] = [
  { y: 108, n: 1 },
  { y: 152, n: 1 },
  { y: 196, n: 2 },
  { y: 242, n: 3 },
  { y: 288, n: 3 },
  { y: 338, n: 4 },
  { y: 392, n: 4 },
  { y: 450, n: 5 },
];

function positions() {
  const out: { x: number; y: number }[] = [];
  ROWS.forEach((r, ri) => {
    const span = env(r.y) - 20;
    for (let i = 0; i < r.n; i++) {
      const base = r.n === 1 ? 0 : (-1 + (2 * i + 1) / r.n) * span;
      const wobble = r.n === 1 ? (ri % 2 ? 9 : -9) : ((i + ri) % 2 ? 4 : -4);
      out.push({ x: 200 + base + wobble, y: r.y + ((i + ri) % 3) * 3 });
    }
  });
  return out; // 23
}

function tierPath(apexY: number, baseY: number) {
  const hw = env(baseY) + 14;
  return `M200 ${apexY} L${200 + hw} ${baseY} Q${200 + hw / 2} ${baseY + 18} 200 ${baseY} Q${200 - hw / 2} ${baseY + 18} ${200 - hw} ${baseY} Z`;
}
const TIERS: [number, number][] = [
  [250, 505],
  [200, 432],
  [150, 352],
  [105, 262],
  [62, 172],
];

const LIGHT_COLORS = ["#FFE08A", "#FF8A7A", "#9CD3FF", "#FFE08A", "#B4F0B0"];

function garland(y: number) {
  const hw = env(y) + 6;
  return { d: `M${200 - hw} ${y} Q200 ${y + 36} ${200 + hw} ${y}`, hw, y };
}

function starPoints(cx: number, cy: number, R: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? R : r;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

interface Props {
  order: number[]; // permutation de 1..23
  byDay: Map<number, DayBoxDTO>;
  isOpened: (d: DayBoxDTO) => boolean;
  breakingDay: number | null;
  shakingDay: number | null;
  onClickDay: (n: number) => void;
  registerRef: (n: number, el: HTMLElement | null) => void;
}

export default function TreeCalendar({ order, byDay, isOpened, breakingDay, shakingDay, onClickDay, registerRef }: Props) {
  const pos = useMemo(positions, []);
  const star = byDay.get(24);
  const starState = !star ? "locked" : star.locked ? "locked" : isOpened(star) ? "opened" : "available";
  const starBreaking = breakingDay === 24;

  const stateOf = (d: DayBoxDTO) => (d.locked ? "locked" : isOpened(d) ? "opened" : "available") as "locked" | "opened" | "available";

  return (
    <div className="relative mx-auto w-full max-w-md select-none" style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="tierG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2F7A55" />
            <stop offset="1" stopColor="#14412C" />
          </linearGradient>
          <linearGradient id="trunkG" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#5A3A22" />
            <stop offset="0.5" stopColor="#8A5C37" />
            <stop offset="1" stopColor="#4B2F1B" />
          </linearGradient>
          <radialGradient id="groundG" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#CFE0EA" />
          </radialGradient>
        </defs>

        <ellipse cx="200" cy="548" rx="196" ry="20" fill="url(#groundG)" opacity=".95" />
        <rect x="183" y="500" width="34" height="46" rx="4" fill="url(#trunkG)" />

        {TIERS.map(([a, b], i) => (
          <g key={i}>
            <path d={tierPath(a, b)} fill="url(#tierG)" stroke="#0E3322" strokeWidth="2" />
            <path d={tierPath(a, b)} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="1.5" transform="translate(-1 -1)" />
          </g>
        ))}

        {/* guirlandes + lumières */}
        {[150, 232, 322, 410].map((y, gi) => {
          const g = garland(y);
          return (
            <g key={y}>
              <path d={g.d} fill="none" stroke="#E8C27A" strokeWidth="2.5" strokeDasharray="1 6" strokeLinecap="round" opacity=".9" />
              {Array.from({ length: 7 }).map((_, i) => {
                const t = (i + 0.5) / 7;
                const x = (1 - t) * (1 - t) * (200 - g.hw) + 2 * (1 - t) * t * 200 + t * t * (200 + g.hw);
                const yy = (1 - t) * (1 - t) * g.y + 2 * (1 - t) * t * (g.y + 36) + t * t * g.y;
                return (
                  <circle key={i} cx={x} cy={yy + 2} r="2.6" fill={LIGHT_COLORS[(i + gi) % LIGHT_COLORS.length]} className="twinkle" style={{ animationDelay: `${(i * 0.37 + gi * 0.5) % 2}s` }} />
                );
              })}
            </g>
          );
        })}

        {/* cadeaux au pied du sapin */}
        <g>
          <rect x="52" y="512" width="38" height="30" rx="3" fill="#C84B31" />
          <rect x="68" y="512" width="6" height="30" fill="#F5D98B" />
          <rect x="52" y="523" width="38" height="6" fill="#F5D98B" />
          <rect x="305" y="520" width="34" height="24" rx="3" fill="#5C86B3" />
          <rect x="319" y="520" width="6" height="24" fill="#fff" />
          <rect x="338" y="526" width="24" height="18" rx="3" fill="#B8872F" />
          <rect x="347" y="526" width="6" height="18" fill="#C84B31" />
        </g>
      </svg>

      {/* Étoile = case 24 */}
      <div className="absolute" style={{ left: `${(200 / W) * 100}%`, top: `${(44 / H) * 100}%`, width: `${(76 / W) * 100}%`, aspectRatio: "1", transform: "translate(-50%,-50%)" }}>
        <button
          ref={(el) => registerRef(24, el)}
          onClick={() => onClickDay(24)}
          aria-label={`Case 24 (étoile)${starState === "locked" ? " (verrouillée)" : starState === "opened" ? " (ouverte)" : ""}`}
          className={`relative block h-full w-full outline-none focus-visible:ring-2 focus-visible:ring-gold ${shakingDay === 24 ? "animate-shake" : ""}`}
        >
          <motion.svg
            viewBox="0 0 100 100"
            className={`h-full w-full ${starState === "available" ? "glow-pulse" : ""}`}
            style={{ opacity: starState === "locked" ? 0.55 : 1, filter: starState === "locked" ? "saturate(.5)" : undefined }}
            animate={starBreaking ? { scale: [1, 1.5, 1.15], rotate: [0, 20, 0] } : starState === "available" ? { rotate: [0, -4, 4, 0] } : undefined}
            transition={starBreaking ? { duration: 0.6 } : { duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <defs>
              <linearGradient id="starG" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#FFF3B0" />
                <stop offset="0.5" stopColor="#F5C94A" />
                <stop offset="1" stopColor="#C58A1A" />
              </linearGradient>
            </defs>
            <polygon points={starPoints(50, 54, 46, 20)} fill="url(#starG)" stroke="#9A6A10" strokeWidth="2" strokeLinejoin="round" />
            <text x="50" y="61" textAnchor="middle" fontSize="19" fontWeight="700" fill="#5B3A06" style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}>
              24
            </text>
          </motion.svg>
          {starState === "locked" && <Lock size={11} className="absolute bottom-[10%] left-1/2 -translate-x-1/2 text-[#5B3A06]/80" />}
          {starBreaking &&
            Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return (
                <motion.span
                  key={i}
                  className="absolute left-1/2 top-1/2 h-2 w-2 rounded-full bg-[#FFE08A]"
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{ x: Math.cos(a) * 70, y: Math.sin(a) * 70, opacity: 0, scale: 0.3 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              );
            })}
        </button>
      </div>

      {/* Boules : jours 1 à 23 mélangés (ordre fixé par le calendrier) */}
      {order.map((day, i) => {
        const box = byDay.get(day);
        const p = pos[i];
        if (!box || !p) return null;
        return (
          <div
            key={day}
            ref={(el) => registerRef(day, el)}
            className="absolute text-[15px]"
            style={{
              left: `${(p.x / W) * 100}%`,
              top: `${(p.y / H) * 100}%`,
              width: `${(40 / W) * 100}%`,
              aspectRatio: "1",
              transform: "translate(-50%,-50%)",
            }}
          >
            <Bauble
              day={day}
              colorIndex={(day * 5 + i) % 6}
              state={stateOf(box)}
              breaking={breakingDay === day}
              shaking={shakingDay === day}
              icon={<TypeIcon type={box.type} size={16} />}
              onClick={() => onClickDay(day)}
            />
          </div>
        );
      })}
    </div>
  );
}
