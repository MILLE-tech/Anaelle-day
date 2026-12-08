"use client";
import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import type { BonusDTO } from "@/lib/types";

function fmt(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  return d > 0 ? `${d} j ${p(h)} h ${p(m)} min` : `${p(h)} h ${p(m)} min ${p(s)} s`;
}

export function whenLabel(iso: string, timezone: string): string {
  const d = new Date(iso);
  const date = new Intl.DateTimeFormat("fr-FR", { timeZone: timezone, day: "numeric", month: "long" }).format(d);
  const time = new Intl.DateTimeFormat("fr-FR", { timeZone: timezone, hour: "2-digit", minute: "2-digit" }).format(d).replace(":", "h");
  return `${date} à ${time}`;
}

/** Grande case en forme de cœur. */
export default function HeartBonus({ bonus, timezone, unlocked, onClick, onDone }: { bonus: BonusDTO; timezone: string; unlocked: boolean; onClick: () => void; onDone: () => void }) {
  const target = new Date(bonus.opensAt).getTime();
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (unlocked) return;
    const tick = () => {
      const ms = target - Date.now();
      setLeft(ms);
      if (ms <= 0) {
        clearInterval(id);
        setTimeout(onDone, 800);
      }
    };
    const id = setInterval(tick, 1000);
    tick();
    return () => clearInterval(id);
  }, [target, unlocked, onDone]);

  return (
    <div className="mt-8 flex flex-col items-center">
      <button
        onClick={onClick}
        aria-label={unlocked ? "Ouvrir la case cœur" : "Case cœur (verrouillée)"}
        className={`relative h-44 w-52 outline-none transition active:scale-95 ${unlocked ? "animate-[heartbeat_1.4s_ease-in-out_infinite]" : ""}`}
      >
        <svg viewBox="0 0 100 90" className="h-full w-full drop-shadow-xl" aria-hidden>
          <defs>
            <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={unlocked ? "#F2606B" : "#9b7f7f"} />
              <stop offset="1" stopColor={unlocked ? "#B3192B" : "#6e5757"} />
            </linearGradient>
          </defs>
          <path d="M50 84C20 62 4 46 4 28 4 15 14 6 26 6c9 0 18 5 24 14C56 11 65 6 74 6c12 0 22 9 22 22 0 18-16 34-46 56z" fill="url(#hg)" stroke="#F5D98B" strokeWidth="2.5" />
          <path d="M20 22c3-7 10-10 16-8" stroke="rgba(255,255,255,.55)" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center pb-3 text-white">
          {unlocked ? <span className="font-hand text-4xl drop-shadow">Ouvre-moi</span> : <Lock size={28} />}
          {!unlocked && <span className="mt-1 font-hand text-2xl leading-none">Bonus</span>}
        </span>
      </button>
      {!unlocked && (
        <p className="mt-1 max-w-xs text-center text-sm font-medium opacity-90">
          S&apos;ouvre le {whenLabel(bonus.opensAt, timezone)}
          {left !== null && left > 0 && <span className="block tabular-nums text-xs opacity-80">dans {fmt(left)}</span>}
        </p>
      )}
    </div>
  );
}
