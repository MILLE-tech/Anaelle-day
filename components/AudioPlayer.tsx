"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) s = 0;
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

interface Props {
  src?: string | null;
  /** Mode synthèse vocale (démo) : appelle onToggle au lieu de lire un fichier */
  synthetic?: { playing: boolean; onToggle: () => void; label?: string };
  tone?: "light" | "dark";
}

export default function AudioPlayer({ src, synthetic, tone = "light" }: Props) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    setPlaying(false);
    setTime(0);
    setDuration(0);
  }, [src]);

  const isPlaying = synthetic ? synthetic.playing : playing;

  const toggle = () => {
    if (synthetic) return synthetic.onToggle();
    const a = ref.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => undefined);
    else a.pause();
  };

  const onMeta = () => {
    const a = ref.current!;
    // Les .webm issus de MediaRecorder annoncent une durée infinie : on force le calcul.
    if (a.duration === Infinity) {
      a.currentTime = 1e101;
      a.ontimeupdate = () => {
        a.ontimeupdate = null;
        a.currentTime = 0;
        setDuration(a.duration);
      };
    } else setDuration(a.duration);
  };

  const dark = tone === "dark";
  const bars = Array.from({ length: 28 });
  const progress = duration ? time / duration : 0;

  return (
    <div className={`flex items-center gap-3 rounded-2xl p-3 ${dark ? "bg-white/10" : "border border-line bg-white"}`}>
      {src && (
        <audio
          ref={ref}
          src={src}
          preload="metadata"
          onLoadedMetadata={onMeta}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            setTime(0);
          }}
          onTimeUpdate={() => setTime(ref.current?.currentTime ?? 0)}
        />
      )}
      <button
        onClick={toggle}
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-terracotta text-white shadow-soft transition active:scale-95"
        aria-label={isPlaying ? "Pause" : "Lecture"}
      >
        {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
      </button>
      <div className="flex-1">
        <div className="flex h-9 items-end gap-[3px]">
          {bars.map((_, i) => {
            const h = 25 + ((i * 37) % 70);
            const active = !synthetic && i / bars.length <= progress;
            return (
              <span
                key={i}
                className={`w-full rounded-full ${isPlaying ? "bar-anim" : ""} ${
                  active ? "bg-terracotta" : dark ? "bg-white/40" : "bg-gold/70"
                }`}
                style={{ height: `${h}%`, animationDelay: `${(i % 7) * 0.09}s` }}
              />
            );
          })}
        </div>
        <div className={`mt-1 flex justify-between text-xs ${dark ? "text-white/70" : "text-ink/60"}`}>
          <span>{synthetic ? synthetic.label ?? "Message vocal" : fmt(time)}</span>
          {!synthetic && <span>{fmt(duration)}</span>}
        </div>
      </div>
      {!synthetic && src && (
        <input
          type="range"
          min={0}
          max={duration || 1}
          step={0.1}
          value={time}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (ref.current) ref.current.currentTime = v;
            setTime(v);
          }}
          className="sr-only"
          aria-label="Position"
        />
      )}
    </div>
  );
}
