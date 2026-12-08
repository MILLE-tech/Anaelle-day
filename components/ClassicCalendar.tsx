"use client";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import type { DayBoxDTO } from "@/lib/types";
import { TypeIcon } from "./TypeIcon";

const SKINS_CLASSIC = [
  "bg-terracotta text-white",
  "bg-fir text-white",
  "bg-gold text-ink",
  "bg-[#8E3B2A] text-white",
  "bg-[#3F6350] text-white",
  "bg-[#E2B98C] text-ink",
];

const SKINS_NOEL = [
  "bg-[#C0392B] text-white",
  "bg-[#FBF3E4] text-[#8E2A20]",
  "bg-[#E8B84A] text-[#4A2E0B]",
  "bg-[#8E2A20] text-white",
  "bg-[#F4F1EA] text-[#1F5A3A]",
  "bg-[#D9A441] text-[#3B2410]",
];

interface Props {
  skin?: "classic" | "noel";
  todayDay?: number | null;
  order: number[]; // permutation de 1..24
  byDay: Map<number, DayBoxDTO>;
  isOpened: (d: DayBoxDTO) => boolean;
  breakingDay: number | null;
  shakingDay: number | null;
  onClickDay: (n: number) => void;
  registerRef: (n: number, el: HTMLElement | null) => void;
}

/** Design classique : grille de volets numérotés façon calendrier de l'Avent en carton. */
export default function ClassicCalendar({ skin: skinSet = "classic", todayDay = null, order, byDay, isOpened, breakingDay, shakingDay, onClickDay, registerRef }: Props) {
  return (
    <section className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 sm:gap-3" aria-label="Calendrier de l'Avent">
      {order.map((n, idx) => {
        const box = byDay.get(n);
        if (!box) return null;
        const opened = !box.locked && isOpened(box);
        const available = !box.locked && !opened;
        const SK = skinSet === "noel" ? SKINS_NOEL : SKINS_CLASSIC;
        const skin = SK[(n * 7 + idx) % SK.length];
        const doorOpen = opened || breakingDay === n;
        return (
          <button
            key={n}
            ref={(el) => registerRef(n, el)}
            onClick={() => onClickDay(n)}
            aria-label={`Case ${n}${box.locked ? " (verrouillée)" : opened ? " (ouverte)" : ""}${n === todayDay ? " — aujourd'hui" : ""}`}
            title={box.locked && box.hint ? `Indice : ${box.hint}` : undefined}
            className={`door-perspective relative aspect-square rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
              shakingDay === n ? "animate-shake" : ""
            } ${available ? "animate-halo" : ""}`}
          >
            <div className="absolute inset-0 flex items-center justify-center rounded-2xl border border-gold/60 bg-gradient-to-br from-gold-soft to-white text-terracotta">
              {!box.locked && <TypeIcon type={box.type} size={26} />}
            </div>
            <motion.div
              className={`absolute inset-0 flex origin-left items-center justify-center rounded-2xl shadow-soft ${skin} ${box.locked ? "opacity-90 saturate-[.7]" : ""}`}
              animate={{ rotateY: doorOpen ? -42 : 0 }}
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
              {box.locked && box.hint && <span className="absolute left-1.5 top-1 text-[11px]">💡</span>}
            </motion.div>
            {n === todayDay && !opened && (
              <span className="absolute -top-2 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-gold px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-ink shadow-soft">
                ✨ Aujourd&apos;hui
              </span>
            )}
          </button>
        );
      })}
    </section>
  );
}
