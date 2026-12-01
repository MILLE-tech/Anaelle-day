"use client";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import type { ReactNode } from "react";

export const BAUBLE_COLORS = [
  { base: "#C84B31", light: "#F08A6E", dark: "#7E2214", text: "#fff" },
  { base: "#B8872F", light: "#F5D98B", dark: "#7A5413", text: "#2A1B05" },
  { base: "#2F6B52", light: "#7CC4A0", dark: "#173A2B", text: "#fff" },
  { base: "#B22D45", light: "#F27F94", dark: "#681428", text: "#fff" },
  { base: "#5C86B3", light: "#BBD6F0", dark: "#2B4768", text: "#fff" },
  { base: "#E9DFCF", light: "#FFFFFF", dark: "#B3A58C", text: "#3B2A18" },
] as const;

const SHARDS = 9;

const sphereBg = (c: (typeof BAUBLE_COLORS)[number]) =>
  `radial-gradient(circle at 32% 28%, ${c.light} 0%, ${c.base} 48%, ${c.dark} 100%)`;

interface Props {
  day: number;
  colorIndex: number;
  state: "locked" | "available" | "opened";
  breaking: boolean;
  shaking: boolean;
  icon?: ReactNode;
  onClick: () => void;
}

/** Boule de Noël : verrouillée, disponible (halo), cassée (éclats) ou déjà ouverte (coque vide). */
export default function Bauble({ day, colorIndex, state, breaking, shaking, icon, onClick }: Props) {
  const c = BAUBLE_COLORS[colorIndex % BAUBLE_COLORS.length];
  const label = `Case ${day}${state === "locked" ? " (verrouillée)" : state === "opened" ? " (ouverte)" : ""}`;

  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`relative block h-full w-full rounded-full outline-none focus-visible:ring-2 focus-visible:ring-gold ${shaking ? "animate-shake" : ""}`}
    >
      {/* capuchon doré */}
      <span
        className="absolute left-1/2 top-[-9%] h-[17%] w-[34%] -translate-x-1/2 rounded-[3px]"
        style={{ background: "linear-gradient(180deg,#F5D98B,#B8872F)", boxShadow: "0 1px 2px rgba(0,0,0,.4)" }}
      />
      <span className="absolute left-1/2 top-[-17%] h-[10%] w-[18%] -translate-x-1/2 rounded-t-full border-2 border-b-0 border-[#D9B25C]" />

      {/* boule intacte */}
      {!breaking && state !== "opened" && (
        <motion.span
          className={`absolute inset-0 flex items-center justify-center rounded-full ${state === "available" ? "glow-pulse" : ""}`}
          style={{
            background: sphereBg(c),
            boxShadow: "inset -3px -4px 8px rgba(0,0,0,.28), inset 2px 2px 5px rgba(255,255,255,.35), 0 3px 6px rgba(0,0,0,.4)",
            opacity: state === "locked" ? 0.62 : 1,
            filter: state === "locked" ? "saturate(.6)" : undefined,
          }}
          whileTap={state === "locked" ? undefined : { scale: 0.9 }}
          animate={state === "available" ? { rotate: [0, -3, 3, 0] } : undefined}
          transition={state === "available" ? { duration: 3.2, repeat: Infinity, ease: "easeInOut" } : undefined}
        >
          <span className="absolute left-[22%] top-[14%] h-[24%] w-[30%] rotate-[-30deg] rounded-full bg-white/50 blur-[1px]" />
          <span className="font-display text-[1.05em] font-semibold leading-none" style={{ color: c.text, textShadow: "0 1px 1px rgba(0,0,0,.35)" }}>
            {day}
          </span>
          {state === "locked" && <Lock size={9} className="absolute bottom-[14%] opacity-70" style={{ color: c.text }} />}
        </motion.span>
      )}

      {/* éclats */}
      {breaking && (
        <>
          <motion.span
            className="absolute inset-0 flex items-center justify-center rounded-full"
            style={{ background: sphereBg(c) }}
            initial={{ scale: 1, rotate: 0, opacity: 1 }}
            animate={{ scale: [1, 1.14, 0.94, 1.1], rotate: [0, -9, 9, -5], opacity: [1, 1, 1, 0] }}
            transition={{ duration: 0.36, times: [0, 0.3, 0.65, 1] }}
          />
          <motion.svg
            viewBox="0 0 100 100"
            className="pointer-events-none absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{ duration: 0.34 }}
          >
            <path d="M52 8 L44 30 L58 40 L40 58 L56 70 L46 94" stroke="#fff" strokeWidth="3" fill="none" strokeLinejoin="round" />
          </motion.svg>
          {Array.from({ length: SHARDS }).map((_, i) => {
            const a0 = (i / SHARDS) * Math.PI * 2;
            const a1 = ((i + 1) / SHARDS) * Math.PI * 2;
            const mid = (a0 + a1) / 2;
            const pt = (a: number) => `${50 + 75 * Math.cos(a)}% ${50 + 75 * Math.sin(a)}%`;
            const dist = 70 + ((i * 37) % 60);
            return (
              <motion.span
                key={i}
                className="absolute inset-0 rounded-full"
                style={{ background: sphereBg(c), clipPath: `polygon(50% 50%, ${pt(a0)}, ${pt(mid)}, ${pt(a1)})` }}
                initial={{ x: "0%", y: "0%", rotate: 0, opacity: 0 }}
                animate={{
                  x: `${Math.cos(mid) * dist}%`,
                  y: `${Math.sin(mid) * dist + 90}%`,
                  rotate: (i % 2 ? 1 : -1) * (40 + i * 17),
                  opacity: [0, 1, 1, 0],
                }}
                transition={{ delay: 0.3, duration: 0.85, ease: "easeOut", times: [0, 0.05, 0.7, 1] }}
              />
            );
          })}
        </>
      )}

      {/* coque vide : déjà cassée */}
      {state === "opened" && !breaking && (
        <motion.span
          className="absolute inset-0 flex items-center justify-center rounded-full border-2 border-dashed"
          style={{ borderColor: `${c.light}99`, background: "rgba(255,255,255,.06)", color: c.light }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {icon}
        </motion.span>
      )}
    </button>
  );
}
