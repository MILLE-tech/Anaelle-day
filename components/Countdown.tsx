"use client";
import { useEffect, useState } from "react";
import { Hourglass } from "lucide-react";

function format(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  return d > 0 ? `${d} j ${p(h)} h ${p(m)} min` : `${p(h)} h ${p(m)} min ${p(s)} s`;
}

/** Compte à rebours jusqu'à la prochaine case ; recharge le calendrier à zéro. */
export default function Countdown({ at, day, onDone, className = "" }: { at: string; day: number; onDone: () => void; className?: string }) {
  const target = new Date(at).getTime();
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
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
  }, [target, onDone]);

  if (left === null) return null;
  return (
    <p className={`mt-2 flex items-center justify-center gap-1.5 text-sm ${className}`} aria-live="off">
      <Hourglass size={14} />
      {left <= 0 ? "Une nouvelle case vient de s'ouvrir !" : <>Case {day} dans <strong className="tabular-nums">{format(left)}</strong></>}
    </p>
  );
}
