"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { FlaskConical, Lock, X, Eye, ArrowLeft } from "lucide-react";
import { api, getToken, setToken } from "@/lib/client";
import type { CalendarDTO, DayBoxDTO } from "@/lib/types";
import BoxContent from "./BoxContent";
import Toast from "./Toast";
import { useToast } from "./useToast";
import { TypeIcon } from "./TypeIcon";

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

const SKINS = [
  "bg-terracotta text-white",
  "bg-fir text-white",
  "bg-gold text-ink",
  "bg-[#8E3B2A] text-white",
  "bg-[#3F6350] text-white",
  "bg-[#E2B98C] text-ink",
];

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
  const [openingDay, setOpeningDay] = useState<number | null>(null);
  const [viewing, setViewing] = useState<DayBoxDTO | null>(null);
  const [shaking, setShaking] = useState<number | null>(null);
  const toast = useToast();
  const refs = useRef<Record<number, HTMLButtonElement | null>>({});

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

  const order = useMemo(() => seededOrder(slug), [slug]);
  const byDay = useMemo(() => new Map(cal?.days.map((d) => [d.dayNumber, d])), [cal]);

  const isOpened = (d: DayBoxDTO) => d.isOpened || localOpened.has(d.dayNumber);

  const onClickDay = async (n: number) => {
    const box = byDay.get(n);
    if (!box || !cal || openingDay) return;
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
    setOpeningDay(n);
    if (!already) {
      const el = refs.current[n]?.getBoundingClientRect();
      confetti({
        particleCount: 90,
        spread: 75,
        startVelocity: 35,
        origin: el ? { x: (el.left + el.width / 2) / window.innerWidth, y: (el.top + el.height / 2) / window.innerHeight } : { y: 0.6 },
        colors: ["#C84B31", "#2D4739", "#D4A373", "#FAF7F2"],
      });
    }
    try {
      const q = new URLSearchParams();
      if (preview) q.set("preview", "1");
      if (sim !== null) q.set("simulate", String(sim));
      const tk = token ?? tokenParam;
      if (tk) q.set("token", tk);
      const full = await api<DayBoxDTO>(`/api/calendars/${slug}/open/${n}?${q}`, { method: "POST" });
      setLocalOpened((s) => new Set(s).add(n));
      setCal((c) => (c ? { ...c, days: c.days.map((d) => (d.dayNumber === n ? { ...full, isOpened: !preview && sim === null ? true : d.isOpened } : d)) } : c));
      await new Promise((r) => setTimeout(r, already ? 150 : 650));
      setViewing(full);
    } catch (e) {
      toast.show((e as Error).message);
    } finally {
      setOpeningDay(null);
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

  return (
    <main className="paper-texture mx-auto min-h-screen max-w-2xl px-4 pb-28 pt-6">
      <Toast message={toast.message} />

      {cal.preview && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-fir px-4 py-3 text-sm text-white">
          <span className="flex items-center gap-2"><Eye size={16} /> Prévisualisation — rien n&apos;est enregistré</span>
          <Link href={`/creer/${slug}`} className="flex items-center gap-1 font-semibold text-gold">
            <ArrowLeft size={14} /> Éditer
          </Link>
        </div>
      )}

      <header className="mb-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-terracotta">Décembre {new Date().getFullYear()}</p>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-tight text-fir sm:text-5xl">
          {cal.recipientName ? `Pour ${cal.recipientName}` : "Ton calendrier de l'Avent"}
        </h1>
        {cal.senderName && <p className="mt-2 text-ink/70">avec tout l&apos;amour de {cal.senderName} ✨</p>}
        <p className="mt-3 inline-block rounded-full border border-line bg-white px-4 py-1.5 text-sm text-ink/70">
          {cal.currentDay === 0 ? "Les cases s'ouvrent à partir du 1er décembre" : `${openedCount} / ${Math.min(cal.currentDay, 24)} cases ouvertes`}
        </p>
      </header>

      <section className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 sm:gap-3" aria-label="Calendrier de l'Avent">
        {order.map((n, idx) => {
          const box = byDay.get(n);
          if (!box) return null;
          const opened = !box.locked && isOpened(box);
          const available = !box.locked && !opened;
          const skin = SKINS[(n * 7 + idx) % SKINS.length];
          const doorOpen = opened || openingDay === n;
          return (
            <button
              key={n}
              ref={(el) => {
                refs.current[n] = el;
              }}
              onClick={() => onClickDay(n)}
              aria-label={`Case ${n}${box.locked ? " (verrouillée)" : opened ? " (ouverte)" : ""}`}
              className={`door-perspective relative aspect-square rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
                shaking === n ? "animate-shake" : ""
              } ${available ? "animate-halo" : ""}`}
            >
              {/* intérieur */}
              <div className="absolute inset-0 flex items-center justify-center rounded-2xl border border-gold/60 bg-gradient-to-br from-gold-soft to-white text-terracotta">
                {!box.locked && <TypeIcon type={box.type} size={26} />}
              </div>
              {/* volet */}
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
              <BoxContent box={viewing} />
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
