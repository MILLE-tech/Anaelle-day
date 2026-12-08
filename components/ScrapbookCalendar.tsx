"use client";
import { motion } from "framer-motion";
import { Check, Lock } from "lucide-react";
import type { DayBoxDTO } from "@/lib/types";
import { TypeIcon } from "./TypeIcon";

const KINDS = ["pol", "tic", "tag", "env", "stp", "stk", "rnd", "pol", "tic", "env", "tag", "rnd"] as const;
type Kind = (typeof KINDS)[number];
const ANIM: Record<Kind, "flip" | "tear" | "pop"> = { pol: "flip", tag: "flip", stk: "flip", tic: "tear", stp: "tear", env: "pop", rnd: "pop" };
const ROTS = [-6, 3, -3, 5, -5, 2, 6, -2, 4, -4, 1, -1];

interface Props {
  todayDay?: number | null;
  order: number[]; // permutation de 1..24
  byDay: Map<number, DayBoxDTO>;
  isOpened: (d: DayBoxDTO) => boolean;
  breakingDay: number | null;
  shakingDay: number | null;
  onClickDay: (n: number) => void;
  registerRef: (n: number, el: HTMLElement | null) => void;
}

export default function ScrapbookCalendar({ todayDay = null, order, byDay, isOpened, breakingDay, shakingDay, onClickDay, registerRef }: Props) {
  return (
    <div className="grid grid-cols-3 items-center justify-items-center gap-x-3 gap-y-7 py-4">
      {order.map((day) => {
        const box = byDay.get(day);
        if (!box) return null;
        const final = day === 24;
        const kind: Kind = final ? "tic" : KINDS[(day - 1) % KINDS.length];
        const rot = final ? 0 : ROTS[(day * 7) % ROTS.length];
        const locked = box.locked;
        const opened = !locked && isOpened(box);
        const available = !locked && !opened;
        const breaking = breakingDay === day;
        const cls = `sb-it sb-${kind}${final ? " sb-final" : ""}`;
        const face = (
          <div className={cls}>
            <span className="n">{day === 24 ? "⭐ 24" : day}</span>
          </div>
        );
        return (
          <div key={day} ref={(el) => registerRef(day, el)} className="flex min-h-[112px] items-center justify-center">
            <button
              onClick={() => onClickDay(day)}
              title={locked && box.hint ? `Indice : ${box.hint}` : undefined}
              aria-label={`Case ${day}${final ? " (dernier jour)" : ""}${locked ? " (verrouillée)" : opened ? " (ouverte)" : ""}`}
              className={`relative outline-none focus-visible:ring-2 focus-visible:ring-[#3B2410] ${shakingDay === day ? "animate-shake" : ""}`}
              style={{ transform: `rotate(${rot}deg)` }}
            >
              <div className={`relative ${available ? "sb-avail" : ""}`} style={{ opacity: locked ? 0.55 : 1, filter: locked ? "grayscale(.45)" : undefined }}>
                {/* version normale */}
                {!breaking && !opened && face}
                {!breaking && opened && (
                  <div className="relative" style={{ perspective: 600 }}>
                    {/* intérieur révélé */}
                    <div className={`${cls} sb-inner`} style={{ background: "#FFF8EA", boxShadow: "inset 0 0 0 1px #E3D6BF" }}>
                      <span className="text-[#C84B31]">
                        <TypeIcon type={box.type} size={26} />
                      </span>
                    </div>
                    {/* face entrouverte */}
                    {ANIM[kind] === "flip" && (
                      <div className="absolute inset-0" style={{ transformOrigin: "left center", transform: "rotateY(-42deg)" }}>
                        {face}
                      </div>
                    )}
                    {ANIM[kind] === "tear" &&
                      [0, 1].map((side) => (
                        <div
                          key={side}
                          className="absolute inset-0"
                          style={{
                            clipPath: side === 0 ? "polygon(0 0,52% 0,46% 33%,54% 66%,48% 100%,0 100%)" : "polygon(52% 0,100% 0,100% 100%,48% 100%,54% 66%,46% 33%)",
                            transform: side === 0 ? "translateX(-13px) rotate(-5deg)" : "translateX(13px) rotate(5deg)",
                          }}
                        >
                          {face}
                        </div>
                      ))}
                    {kind === "env" && (
                      <div className="absolute inset-0 sb-open">
                        {face}
                      </div>
                    )}
                    {kind === "rnd" && (
                      <div className="absolute inset-0" style={{ transform: "translate(12px,-10px) rotate(24deg)" }}>
                        {face}
                      </div>
                    )}
                  </div>
                )}

                {breaking && ANIM[kind] === "flip" && (
                  <motion.div animate={{ rotateY: [0, 90, 0], scale: [1, 1.2, 1.1], opacity: [1, 1, 0] }} transition={{ duration: 0.9, times: [0, 0.45, 1] }}>
                    {face}
                  </motion.div>
                )}
                {breaking && ANIM[kind] === "pop" && (
                  <motion.div animate={{ scale: [1, 1.25, 0.2], rotate: [0, -12, 25], opacity: [1, 1, 0] }} transition={{ duration: 0.85, times: [0, 0.45, 1] }}>
                    {face}
                  </motion.div>
                )}
                {breaking && ANIM[kind] === "tear" && (
                  <div className="relative">
                    <div className="invisible">{face}</div>
                    {[0, 1].map((side) => (
                      <motion.div
                        key={side}
                        className="absolute inset-0"
                        style={{ clipPath: side === 0 ? "polygon(0 0,52% 0,46% 33%,54% 66%,48% 100%,0 100%)" : "polygon(52% 0,100% 0,100% 100%,48% 100%,54% 66%,46% 33%)" }}
                        animate={{ x: side === 0 ? [0, -10, -46] : [0, 10, 46], y: [0, 2, 50], rotate: side === 0 ? [0, -6, -28] : [0, 6, 28], opacity: [1, 1, 0] }}
                        transition={{ duration: 0.9, times: [0, 0.3, 1], ease: "easeIn" }}
                      >
                        {face}
                      </motion.div>
                    ))}
                  </div>
                )}

                {day === todayDay && !opened && (
                  <span className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#C84B31] px-2 py-0.5 text-[9px] font-bold uppercase text-white shadow">✨ Aujourd&apos;hui</span>
                )}
                {locked && box.hint && <span className="absolute -left-1 -top-1 text-sm">💡</span>}
                {locked && <Lock size={13} className="absolute -bottom-2 -right-2 rounded-full bg-[#3B2410] p-[3px] text-white" />}
              </div>
            </button>
          </div>
        );
      })}
    </div>
  );
}
