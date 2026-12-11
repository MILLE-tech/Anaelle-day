"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Lightbulb, Lock } from "lucide-react";
import { api, getToken } from "@/lib/client";
import type { TreasureDTO } from "@/lib/treasure";
import { playOpen } from "@/lib/sound";
import FallingItems from "./FallingItems";

// Points du chemin sur la carte (viewBox 360 × 520)
const PTS = [
  [60, 470], [150, 420], [270, 440], [300, 350], [190, 300], [70, 250], [110, 150], [250, 100],
] as const;

const mmss = (ms: number) => {
  const t = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

export default function TreasureGame({ slug }: { slug: string }) {
  const [t, setT] = useState<TreasureDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [opening, setOpening] = useState(0); // clés tournées

  const token = typeof window !== "undefined" ? getToken(slug) : null;
  const load = useCallback(async () => {
    try {
      setT(await api<TreasureDTO>(`/api/calendars/${slug}/treasure${token ? `?token=${token}` : ""}`));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [slug, token]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // Recharge quand un indice vient de se débloquer ou quand la pénalité se termine
  const c = t?.current;
  useEffect(() => {
    if (!c) return;
    const due = (!c.hint1 && now >= new Date(c.hint1At).getTime()) || (!c.hint2 && now >= new Date(c.hint2At).getTime());
    if (due) load();
  }, [now, c, load]);
  useEffect(() => {
    if (t?.finished && opening < t.keysNeeded) {
      const id = setTimeout(() => setOpening((o) => o + 1), 900);
      return () => clearTimeout(id);
    }
  }, [t?.finished, t?.keysNeeded, opening]);
  useEffect(() => {
    if (t?.finished && opening === t.keysNeeded) {
      playOpen();
      confetti({ particleCount: 220, spread: 140, startVelocity: 35, origin: { y: 0.55 }, colors: ["#F5D98B", "#C84B31", "#FFFFFF", "#2F6B52"] });
    }
  }, [t?.finished, t?.keysNeeded, opening]);

  const lockLeft = t?.lockUntil ? new Date(t.lockUntil).getTime() - now : 0;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim() || lockLeft > 0) return;
    try {
      const r = await api<TreasureDTO & { correct: boolean }>(`/api/calendars/${slug}/treasure/answer`, {
        method: "POST",
        token,
        body: JSON.stringify({ answer }),
      });
      setT(r);
      setAnswer("");
      if (r.correct) {
        const gotKey = t && r.keys > t.keys;
        playOpen();
        confetti({ particleCount: gotKey ? 90 : 40, spread: 80, origin: { y: 0.7 }, colors: ["#F5D98B", "#C84B31", "#2F6B52"] });
        setMsg(gotKey ? `🗝️ Clé n°${r.keys} trouvée !` : "✅ Bonne réponse, la piste continue…");
      } else {
        setShake((s) => s + 1);
        setMsg(r.lockUntil ? "Trop d'erreurs d'affilée… reprends ton souffle ⏳" : "❌ Ce n'est pas ça. Réfléchis encore !");
      }
    } catch (err) {
      const e2 = err as Error;
      setMsg(e2.message);
      load();
    }
  };

  if (error) return <main className="p-8 text-center">{error} <Link href={`/c/${slug}`} className="underline">Retour</Link></main>;
  if (!t) return <main className="p-8 text-center text-ink/60">Chargement de la carte…</main>;

  const cur = t.current;
  return (
    <main className="noel-bg relative min-h-screen px-4 pb-16 pt-5 text-[#3B2410]">
      <FallingItems />
      <div className="relative z-10 mx-auto max-w-md">
        <div className="mb-3 flex items-center justify-between text-[#F5D98B]">
          <Link href={`/c/${slug}`} className="flex items-center gap-1 text-sm font-semibold"><ArrowLeft size={16} /> Calendrier</Link>
          <div className="flex gap-1 text-xl" aria-label={`${t.keys} clés sur ${t.keysNeeded}`}>
            {Array.from({ length: t.keysNeeded }, (_, i) => (
              <span key={i} className={i < t.keys ? "" : "opacity-25 grayscale"}>🗝️</span>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-[#F3E2B8] p-3 shadow-2xl" style={{ backgroundImage: "radial-gradient(rgba(120,80,20,.12) 1px, transparent 1px)", backgroundSize: "7px 7px" }}>
          <h1 className="text-center font-display text-2xl font-semibold">🗺️ La chasse au trésor</h1>
          {t.intro && <p className="mt-1 text-center text-sm opacity-80">{t.intro}</p>}

          <svg viewBox="0 0 360 520" className="mt-2 w-full" role="img" aria-label="Carte au trésor">
            <path
              d={`M${PTS.slice(0, t.total).map((p) => p.join(",")).join(" L")}`}
              fill="none" stroke="#8A5A22" strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" opacity=".55"
            />
            {PTS.slice(0, t.total).map(([x, y], i) => {
              const done = i < t.solved;
              const isCur = i === t.solved && !t.finished;
              const place = done ? t.done[i]?.place : isCur ? cur?.place : "";
              return (
                <g key={i} transform={`translate(${x} ${y})`}>
                  {isCur && <circle r="26" fill="#C84B31" opacity=".25"><animate attributeName="r" values="20;32;20" dur="1.8s" repeatCount="indefinite" /></circle>}
                  <circle r="18" fill={done ? "#2F6B52" : isCur ? "#C84B31" : "#B9A47A"} stroke="#5a3c14" strokeWidth="2" />
                  <text textAnchor="middle" y="6" fontSize="16" fill="#fff" fontWeight="700">{done ? (t.done[i]?.givesKey ? "🗝" : "✓") : isCur ? i + 1 : "?"}</text>
                  {place && <text textAnchor="middle" y="38" fontSize="11" fill="#3B2410" fontWeight="600">{place}</text>}
                </g>
              );
            })}
            {t.finished && (
              <text x={PTS[t.total - 1][0]} y={PTS[t.total - 1][1] - 28} textAnchor="middle" fontSize="30" fill="#C84B31" fontWeight="800">✖</text>
            )}
          </svg>
        </div>

        {!t.finished && cur && (
          <motion.section key={cur.position} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-3xl bg-paper p-4 shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">Étape {cur.position} / {t.total} — {cur.place}</p>
            <p className="mt-2 font-display text-xl leading-snug">{cur.prompt}</p>
            <form onSubmit={submit} className="mt-3 flex gap-2">
              <motion.input
                key={shake}
                animate={{ x: shake ? [0, -8, 8, -5, 5, 0] : 0 }}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                disabled={lockLeft > 0}
                placeholder="Ta réponse…"
                autoComplete="off"
                className="input flex-1"
              />
              <button disabled={lockLeft > 0 || !answer.trim()} className="btn btn-primary">Valider</button>
            </form>
            {lockLeft > 0 && <p className="mt-2 flex items-center gap-1.5 text-sm text-terracotta"><Lock size={14} /> Réessaie dans {mmss(lockLeft)}</p>}
            {msg && lockLeft <= 0 && <p className="mt-2 text-sm">{msg}</p>}

            <div className="mt-4 space-y-2 border-t border-line pt-3 text-sm">
              {[1, 2].map((n) => {
                const text = n === 1 ? cur.hint1 : cur.hint2;
                const at = new Date(n === 1 ? cur.hint1At : cur.hint2At).getTime();
                return text ? (
                  <p key={n} className="flex gap-2 rounded-xl bg-gold-soft/70 p-2"><Lightbulb size={16} className="mt-0.5 shrink-0 text-gold-dark" /> {text}</p>
                ) : (
                  <p key={n} className="flex items-center gap-2 text-ink/50"><Lightbulb size={16} /> Indice {n} dans {mmss(at - now)}</p>
                );
              })}
            </div>
          </motion.section>
        )}

        {t.finished && (
          <section className="mt-4 rounded-3xl bg-paper p-5 text-center shadow-xl">
            <div className="flex justify-center gap-1 text-3xl">
              {Array.from({ length: t.keysNeeded }, (_, i) => (
                <motion.span key={i} animate={{ rotate: i < opening ? 360 : 0, scale: i < opening ? 1.15 : 0.9, opacity: i < opening ? 1 : 0.35 }}>🗝️</motion.span>
              ))}
            </div>
            <AnimatePresence mode="wait">
              {opening < t.keysNeeded ? (
                <motion.p key="o" className="mt-4 font-display text-xl" animate={{ x: [0, -4, 4, 0] }} transition={{ repeat: Infinity, duration: 0.5 }}>
                  📦 Le coffre s&apos;ouvre… {opening}/{t.keysNeeded}
                </motion.p>
              ) : (
                <motion.div key="f" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                  <p className="mt-3 text-6xl">🎁</p>
                  <h2 className="mt-2 font-display text-2xl font-semibold text-terracotta">Le coffre est ouvert !</h2>
                  {t.final && <p className="mt-3 select-all whitespace-pre-wrap break-words rounded-2xl border-2 border-dashed border-gold bg-gold-soft/60 p-4 font-display text-xl">{t.final}</p>}
                  {t.startedAt && t.finishedAt && (
                    <p className="mt-3 text-sm text-ink/60">Chasse terminée en {Math.max(1, Math.round((new Date(t.finishedAt).getTime() - new Date(t.startedAt).getTime()) / 60000))} min 🏆</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        )}
      </div>
    </main>
  );
}
