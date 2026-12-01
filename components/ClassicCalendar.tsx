"use client";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import type { DayBoxDTO } from "@/lib/types";
import { TypeIcon } from "./TypeIcon";

const SKINS = [
  "bg-terracotta text-white",
  "bg-fir text-white",
  "bg-gold text-ink",
  "bg-[#8E3B2A] text-white",
  "bg-[#3F6350] text-white",
  "bg-[#E2B98C] text-ink",
];

interface Props {
  order: number[]; // permutation de 1..24
  byDay: Map<number, DayBoxDTO>;
  isOpened: (d: DayBoxDTO) => boolean;
  breakingDay: number | null;
  shakingDay: number | null;
  onClickDay: (n: number) => void;
  registerRef: (n: number, el: HTMLElement | null) => void;
}

/** Design classique : grille de volets numérotés façon calendrier de l'Avent en carton. */
export default function ClassicCalendar({ order, byDay, isOpened, breakingDay, shakingDay, onClickDay, registerRef }: Props) {
  return (
    <section className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 sm:gap-3" aria-label="Calendrier de l'Avent">
      {order.map((n, idx) => {
        const box = byDay.get(n);
        if (!box) return null;
        const opened = !box.locked && isOpened(box);
        const available = !box.locked && !opened;
        const skin = SKINS[(n * 7 + idx) % SKINS.length];
        const doorOpen = opened || breakingDay === n;
        return (
          <button
            key={n}
            ref={(el) => registerRef(n, el)}
            onClick={() => onClickDay(n)}
            aria-label={`Case ${n}${box.locked ? " (verrouillée)" : opened ? " (ouverte)" : ""}`}
            className={`door-perspective relative aspect-square rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
              shakingDay === n ? "animate-shake" : ""
            } ${available ? "animate-halo" : ""}`}
          >
            <div className="absolute inset-0 flex items-center justify-center rounded-2xl border border-gold/60 bg-gradient-to-br from-gold-soft to-white text-terracotta">
              {!box.locked && <TypeIcon type={box.type} size={26} />}
            </div>
            <motion.div
              className={`absolute inset-0 flex origin-left items-center justify-center rounded-2xl shadow-soft ${skin} ${box.locked ? "opacity-90 saturate-[.7]" : ""}`}
              animate={{ rotateY: doorOpen ? -112 : 0 }}
              transition={{ type: "spring", stiffness: 120, damping: 16 }}
              style={{
                backfaceVisibility: "hidden",
                backgroundImage:
                  "radial-gradient(rgba(255,255,255,.14) 1px, transparent 1px), linear-gradient(135deg, rgba(255,255,255,.12), rgba(0,0,0,.08))",
                backgroundSize: "6px 6px, 100% 100%",
              }}
              whileTap={doorOpen ? undefined : { scale: 0.94 }}
            >
              <span className="absolute inset-1.5 rounded-xl border border-white/30" />
              <span className="font-display text-2xl font-semibold sm:text-3xl">{n}</span>
              {box.locked && <Lock size={12} className="absolute bottom-2 right-2 opacity-70" />}
            </motion.div>
          </button>
        );
      })}
    </section>
  );
}
