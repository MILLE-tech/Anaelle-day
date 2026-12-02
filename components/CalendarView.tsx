"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { FlaskConical, X, Eye, ArrowLeft, Palette } from "lucide-react";
import { api, getToken, setToken } from "@/lib/client";
import type { CalendarDTO, DayBoxDTO } from "@/lib/types";
import { BoxContents } from "./BoxContent";
import Toast from "./Toast";
import { useToast } from "./useToast";
import ClassicCalendar from "./ClassicCalendar";
import Countdown from "./Countdown";
import ScrapbookCalendar from "./ScrapbookCalendar";


function seededOrder(seed: string): number[] {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  const rnd = () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  const arr = Array.from({ length: 24 }, (_, i) => i + 1);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const SIM_OPTIONS: { label: string; value: number | null }[] = [
  { label: "Réel", value: null },
  { label: "Avant déc.", value: 0 },
  { label: "Simuler le 1er déc.", value: 1 },
  { label: "Simuler le 15 déc.", value: 15 },
  { label: "Simuler le 24 déc.", value: 24 },
];

export default function CalendarView({ slug, preview, tokenParam }: { slug: string; preview: boolean; tokenParam: string | null }) {
  const [cal, setCal] = useState<CalendarDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sim, setSim] = useState<number | null>(null);
  const [token, setTok] = useState<string | null>(null);
  const [localOpened, setLocalOpened] = useState<Set<number>>(new Set());
  const [breakingDay, setBreakingDay] = useState<number | null>(null);
  const [viewing, setViewing] = useState<DayBoxDTO | null>(null);
  const [shaking, setShaking] = useState<number | null>(null);
  const [design, setDesign] = useState<"classic" | "scrap">("classic");
  const toast = useToast();

  useEffect(() => {
    try {
      const d = localStorage.getItem("pc_design");
      if (d === "scrap" || d === "classic") setDesign(d);
    } catch {
      /* ignore */
    }
  }, []);
  const switchDesign = () => {
    const next = design === "classic" ? "scrap" : "classic";
    setDesign(next);
    try {
      localStorage.setItem("pc_design", next);
    } catch {
      /* ignore */
    }
  };
  const refs = useRef<Record<number, HTMLElement | null>>({});

  useEffect(() => {
    const t = tokenParam ?? getToken(slug);
    if (tokenParam) setToken(slug, tokenParam);
    setTok(t);
  }, [slug, tokenParam]);

  const load = useCallback(async () => {
    const q = new URLSearchParams();
    if (preview) q.set("preview", "1");
    if (sim !== null) q.set("simulate", String(sim));
    const tk = tokenParam ?? getToken(slug);
    if (tk) q.set("token", tk);
    try {
      setCal(await api<CalendarDTO>(`/api/calendars/${slug}?${q}`));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [slug, preview, sim, tokenParam]);

  useEffect(() => {
    load();
  }, [load]);

  const fullOrder = useMemo(() => seededOrder(slug), [slug]);
  const order = useMemo(() => fullOrder.filter((n) => n !== 24), [fullOrder]);
  const byDay = useMemo(() => new Map(cal?.days.map((d) => [d.dayNumber, d])), [cal]);

  const isOpened = (d: DayBoxDTO) => d.isOpened || localOpened.has(d.dayNumber);

  const onClickDay = async (n: number) => {
    const box = byDay.get(n);
    if (!box || !cal || breakingDay) return;
    if (box.locked) {
      setShaking(n);
      setTimeout(() => setShaking(null), 500);
      toast.show(
        cal.currentDay === 0
          ? "Patience ! Le calendrier s'ouvrira le 1er décembre 🎄"
          : `Patience ! Cette case s'ouvrira le ${n === 1 ? "1er" : n} décembre`
      );
      return;
    }
    const already = isOpened(box);
    if (!already) setBreakingDay(n);
    else setBreakingDay(null);
    try {
      const q = new URLSearchParams();
      if (preview) q.set("preview", "1");
      if (sim !== null) q.set("simulate", String(sim));
      const tk = token ?? tokenParam;
      if (tk) q.set("token", tk);
      const reqP = api<DayBoxDTO>(`/api/calendars/${slug}/open/${n}?${q}`, { method: "POST" });
      if (!already) {
        const el = refs.current[n]?.getBoundingClientRect();
        confetti({
          particleCount: n === 24 ? 140 : 50,
          spread: n === 24 ? 120 : 70,
          startVelocity: 28,
          scalar: 0.8,
          origin: el ? { x: (el.left + el.width / 2) / window.innerWidth, y: (el.top + el.height / 2) / window.innerHeight } : { y: 0.5 },
          colors: ["#C84B31", "#F5D98B", "#2F6B52", "#FFFFFF"],
        });
      }
      const [full] = await Promise.all([reqP, new Promise((r) => setTimeout(r, already ? 100 : 950))]);
      setLocalOpened((s) => new Set(s).add(n));
      setCal((c) => (c ? { ...c, days: c.days.map((d) => (d.dayNumber === n ? { ...full, isOpened: !preview && sim === null ? true : d.isOpened } : d)) } : c));
      setBreakingDay(null);
      setViewing(full);
    } catch (e) {
      setBreakingDay(null);
      toast.show((e as Error).message);
    }
  };

  if (error)
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-display text-3xl">🎄 Oups…</p>
        <p className="text-ink/70">{error}</p>
        <Link href="/" className="btn btn-primary">Retour à l&apos;accueil</Link>
      </main>
    );
  if (!cal)
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gold border-t-terracotta" />
      </main>
    );

  const openedCount = cal.days.filter((d) => !d.locked && isOpened(d)).length;
  const available = cal.days.filter((d) => !d.locked && !isOpened(d)).length;
  const classic = design === "classic";

  return (
    <main className={`relative mx-auto min-h-screen max-w-none overflow-hidden px-4 pb-28 pt-6 ${classic ? "paper-texture text-ink" : "cork text-[#3B2410]"}`}>
      <Toast message={toast.message} />

      <button
        onClick={switchDesign}
        className={`absolute right-3 top-3 z-20 flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur ${classic ? "border-line bg-white text-ink/80" : "border-[#3B2410]/25 bg-white/60 text-[#3B2410]"}`}
        aria-label="Changer de design"
      >
        <Palette size={14} /> {classic ? "Carnet" : "Classique"}
      </button>

      <div className={`relative mx-auto ${classic ? "max-w-2xl" : "max-w-md"}`}>
        {cal.preview && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-fir px-4 py-3 text-sm text-white">
            <span className="flex items-center gap-2"><Eye size={16} /> Prévisualisation — rien n&apos;est enregistré</span>
            <Link href={`/creer/${slug}`} className="flex items-center gap-1 font-semibold text-gold">
              <ArrowLeft size={14} /> Éditer
            </Link>
          </div>
        )}

        <header className="mb-6 text-center">
          <p className={`text-xs font-semibold uppercase tracking-[0.25em] ${classic ? "text-terracotta" : "text-[#6B4A27]"}`}>Décembre {new Date().getFullYear()}</p>
          <h1 className={`mt-2 leading-tight ${classic ? "font-display text-4xl font-semibold text-fir sm:text-5xl" : "font-hand text-5xl sm:text-6xl"}`}>
            {cal.recipientName ? `Pour ${cal.recipientName}` : "Ton calendrier de l'Avent"}
          </h1>
          {cal.senderName && <p className={`mt-2 ${classic ? "text-ink/70" : "text-[#3B2410]/75"}`}>avec tout l&apos;amour de {cal.senderName} ✨</p>}
          <p className={`mt-3 inline-block rounded-full border px-4 py-1.5 text-sm ${classic ? "border-line bg-white text-ink/70" : "border-[#3B2410]/20 bg-white/55 text-[#3B2410]/85"}`}>
            {cal.currentDay === 0 ? "Les cases s'ouvrent à partir du 1er décembre" : `${openedCount} / ${Math.min(cal.currentDay, 24)} cases ouvertes`}
          </p>
          {cal.nextUnlockAt && cal.nextUnlockDay && (
            <Countdown at={cal.nextUnlockAt} day={cal.nextUnlockDay} onDone={load} className={classic ? "text-fir" : "text-[#3B2410]"} />
          )}
        </header>

        {classic ? (
          <ClassicCalendar
            order={fullOrder}
            byDay={byDay}
            isOpened={isOpened}
            breakingDay={breakingDay}
            shakingDay={shaking}
            onClickDay={onClickDay}
            registerRef={(n, el) => {
              refs.current[n] = el;
            }}
          />
        ) : (
          <ScrapbookCalendar
            order={fullOrder}
            byDay={byDay}
            isOpened={isOpened}
            breakingDay={breakingDay}
            shakingDay={shaking}
            onClickDay={onClickDay}
            registerRef={(n, el) => {
              refs.current[n] = el;
            }}
          />
        )}

        <p className={`mt-4 text-center text-sm ${classic ? "text-ink/60" : "text-[#3B2410]/70"}`}>
          {available > 0 ? "✨ Touche une case qui brille pour l'ouvrir" : cal.currentDay === 0 ? "Reviens le 1er décembre" : "Tout est ouvert pour aujourd'hui — à demain !"}
        </p>
      </div>

      {/* Barre de simulation de date (réservée au créateur) */}
      {cal.owner && <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center gap-2 overflow-x-auto px-3 py-2 text-xs">
          <span className="flex shrink-0 items-center gap-1 text-ink/50">
            <FlaskConical size={14} /> Test
          </span>
          {SIM_OPTIONS.map((o) => (
            <button
              key={o.label}
              onClick={() => setSim(o.value)}
              className={`shrink-0 rounded-full border px-3 py-1.5 font-medium transition ${
                sim === o.value ? "border-fir bg-fir text-white" : "border-line bg-paper text-ink/70 hover:bg-gold-soft"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>}

      {/* Modale immersive */}
      <AnimatePresence>
        {viewing && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-fir-dark/90 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setViewing(null)}
          >
            <motion.div
              initial={{ scale: 0.8, y: 40, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 20, stiffness: 220 }}
              onClick={(e) => e.stopPropagation()}
              className="paper-texture relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-paper p-6 shadow-2xl"
            >
              <button onClick={() => setViewing(null)} className="absolute right-3 top-3 rounded-full bg-white p-2 shadow-soft" aria-label="Fermer">
                <X size={18} />
              </button>
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-terracotta font-display text-3xl font-semibold text-white shadow-soft">
                {viewing.dayNumber}
              </div>
              <BoxContents box={viewing} />
              <button onClick={() => setViewing(null)} className="btn btn-fir mt-6 w-full">
                Merci ❤️
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
