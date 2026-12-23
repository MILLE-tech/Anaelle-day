"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { FlaskConical, X, Eye, ArrowLeft, LayoutGrid, Snowflake, StickyNote, Volume2, VolumeX, BellRing, BookHeart, Copy } from "lucide-react";
import { api, getToken, setToken } from "@/lib/client";
import type { CalendarDTO, DayBoxDTO, Design } from "@/lib/types";
import { seededOrder } from "@/lib/order";
import { deName } from "@/lib/names";
import { playOpen, setSoundEnabled, soundEnabled } from "@/lib/sound";
import { BoxContents } from "./BoxContent";
import Toast from "./Toast";
import { useToast } from "./useToast";
import ClassicCalendar from "./ClassicCalendar";
import Countdown from "./Countdown";
import ScrapbookCalendar from "./ScrapbookCalendar";
import FallingItems from "./FallingItems";
import Garland from "./Garland";
import HeartBonus from "./HeartBonus";
import ReplyBox from "./ReplyBox";
import { whenLabel } from "./HeartBonus";


const SIM_OPTIONS: { label: string; value: number | null }[] = [
  { label: "Réel", value: null },
  { label: "Avant déc.", value: 0 },
  { label: "Simuler le 1er déc.", value: 1 },
  { label: "Simuler le 15 déc.", value: 15 },
  { label: "Simuler le 24 déc.", value: 24 },
  { label: "Simuler le 26 déc. 14h30", value: 26 },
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
  const [design, setDesign] = useState<Design | null>(null);
  const [bonusView, setBonusView] = useState<{ title: string; message: string } | null>(null);
  const [sound, setSound] = useState(true);
  const [askWord, setAskWord] = useState(false);
  const [wordInput, setWordInput] = useState("");
  const toast = useToast();

  useEffect(() => {
    setSound(soundEnabled());
  }, []);
  const chooseDesign = (d: Design) => {
    setDesign(d);
    try {
      localStorage.setItem("pc_design", d);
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

  // design : choix du visiteur (localStorage) > design par défaut du créateur
  const activeDesign: Design = design ?? (() => {
    try {
      const d = localStorage.getItem("pc_design");
      if (d === "classic" || d === "noel" || d === "scrap") return d;
    } catch {
      /* ignore */
    }
    return cal?.defaultDesign ?? "classic";
  })();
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
          : `Patience ! Cette case s'ouvrira le ${n === 1 ? "1er" : n} décembre${box.hint ? ` — 💡 Indice : ${box.hint}` : ""}`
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
        playOpen();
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
  const dsg = activeDesign;
  const classic = dsg === "classic";
  const noel = dsg === "noel";
  const scrap = dsg === "scrap";
  const dark = noel;
  const today = cal.currentDay >= 1 && cal.currentDay <= 24 ? cal.currentDay : null;
  const states = Array.from({ length: 24 }, (_, i) => {
    const d = byDay.get(i + 1);
    return !d || d.locked ? "locked" : isOpened(d) ? "opened" : "ready";
  }) as ("locked" | "ready" | "opened")[];

  const q = new URLSearchParams();
  if (preview) q.set("preview", "1");
  if (sim !== null) q.set("simulate", String(sim));
  const tk = token ?? tokenParam;
  if (tk) q.set("token", tk);

  const openBonus = async () => {
    if (!cal.bonus) return;
    if (!cal.bonus.unlocked) {
      toast.show(`Patience ! Cette case s'ouvre le ${whenLabel(cal.bonus.opensAt, cal.timezone)} 💝`);
      return;
    }
    if (cal.bonus.needsWord && !preview && !askWord) {
      setAskWord(true);
      return;
    }
    try {
      const r = await api<{ title: string; message: string }>(`/api/calendars/${slug}/bonus?${q}`, {
        method: "POST",
        body: JSON.stringify({ word: wordInput }),
      });
      setAskWord(false);
      playOpen();
      confetti({ particleCount: 160, spread: 120, startVelocity: 30, scalar: 0.9, origin: { y: 0.6 }, colors: ["#C84B31", "#F5D98B", "#F2606B", "#FFFFFF"] });
      setBonusView(r);
    } catch (e) {
      toast.show((e as Error).message);
    }
  };

  const toggleSound = () => {
    const on = !sound;
    setSound(on);
    setSoundEnabled(on);
    if (on) playOpen();
  };

  const makeReminder = () => {
    const time = window.prompt("À quelle heure veux-tu être prévenu·e chaque jour ? (HH:MM)", "08:00") ?? "";
    const m = time.match(/^(\d{1,2})[:h](\d{2})$/);
    if (!m) return;
    const now = new Date();
    const year = now.getMonth() === 11 && now.getDate() > 24 ? now.getFullYear() + 1 : now.getFullYear();
    const startDay = now.getFullYear() === year && now.getMonth() === 11 && now.getDate() >= 1 ? now.getDate() : 1;
    const p2 = (n: number) => String(n).padStart(2, "0");
    const hh = p2(Math.min(23, Number(m[1])));
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Petites Cases//FR", "BEGIN:VEVENT",
      `UID:advent-${slug}-${year}@petites-cases`,
      `DTSTAMP:${now.toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
      `DTSTART:${year}12${p2(startDay)}T${hh}${m[2]}00`,
      `DTEND:${year}12${p2(startDay)}T${hh}${p2(Math.min(59, Number(m[2]) + 15))}00`,
      `RRULE:FREQ=DAILY;UNTIL=${year}1224T235959`,
      "SUMMARY:🎄 Ouvre ta case du calendrier de l'Avent",
      `DESCRIPTION:${location.origin}/c/${slug}`,
      `URL:${location.origin}/c/${slug}`,
      "BEGIN:VALARM", "TRIGGER:PT0M", "ACTION:DISPLAY", "DESCRIPTION:Ta case du jour t'attend 🎁", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "rappel-calendrier-avent.ics";
    a.click();
    URL.revokeObjectURL(a.href);
    toast.show("Rappel quotidien prêt — ouvre le fichier pour l'ajouter à ton agenda 🔔");
  };

  const sub = dark ? "text-white/80" : classic ? "text-ink/70" : "text-[#3B2410]/75";
  const chip = dark ? "border-white/25 bg-white/10 text-white" : classic ? "border-line bg-white text-ink/70" : "border-[#3B2410]/20 bg-white/55 text-[#3B2410]/85";
  const calProps = {
    todayDay: today,
    order: fullOrder,
    byDay,
    isOpened,
    breakingDay,
    shakingDay: shaking,
    onClickDay,
    registerRef: (n: number, el: HTMLElement | null) => {
      refs.current[n] = el;
    },
  };
  const DESIGNS: { id: Design; label: string; Icon: typeof LayoutGrid }[] = [
    { id: "classic", label: "Classique", Icon: LayoutGrid },
    { id: "noel", label: "Noël", Icon: Snowflake },
    { id: "scrap", label: "Carnet", Icon: StickyNote },
  ];
  const showSouvenirs = openedCount > 0 || cal.currentDay >= 24;

  return (
    <main className={`relative mx-auto min-h-screen max-w-none overflow-hidden px-4 pb-28 pt-6 ${noel ? "noel-bg text-white" : classic ? "paper-texture text-ink" : "cork text-[#3B2410]"}`}>
      <Toast message={toast.message} />
      {noel && <FallingItems />}

      <div className="relative z-20 mx-auto mb-3 flex max-w-2xl items-center justify-between gap-2">
        <button
          onClick={toggleSound}
          className={`rounded-full border p-2 backdrop-blur ${dark ? "border-white/25 bg-white/10 text-white" : "border-line bg-white/80 text-ink/70"}`}
          aria-label={sound ? "Couper le son" : "Activer le son"}
        >
          {sound ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
        <div className={`flex gap-1 rounded-full border p-1 backdrop-blur ${dark ? "border-white/25 bg-white/10" : "border-line bg-white/80"}`} role="group" aria-label="Choisir le design">
          {DESIGNS.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => chooseDesign(id)}
              aria-pressed={dsg === id}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold transition ${
                dsg === id ? (dark ? "bg-white text-[#14492F]" : "bg-fir text-white") : dark ? "text-white/80" : "text-ink/70"
              }`}
            >
              <Icon size={13} /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className={`relative z-10 mx-auto ${scrap ? "max-w-md" : "max-w-2xl"}`}>
        {cal.preview && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-fir px-4 py-3 text-sm text-white">
            <span className="flex items-center gap-2"><Eye size={16} /> Prévisualisation — rien n&apos;est enregistré</span>
            <Link href={`/creer/${slug}`} className="flex items-center gap-1 font-semibold text-gold">
              <ArrowLeft size={14} /> Éditer
            </Link>
          </div>
        )}

        <header className="mb-6 text-center">
          {cal.daysToChristmas !== null && (
            <p className={`mx-auto mb-3 inline-block rounded-full px-4 py-1 text-sm font-bold ${dark ? "bg-[#C0392B] text-white" : "bg-terracotta text-white"}`}>
              {cal.daysToChristmas === 0 ? "🎄 Joyeux Noël !" : `🎄 J-${cal.daysToChristmas} avant Noël`}
            </p>
          )}
          <p className={`text-xs font-semibold uppercase tracking-[0.25em] ${dark ? "text-[#F5D98B]" : classic ? "text-terracotta" : "text-[#6B4A27]"}`}>Décembre {new Date().getFullYear()}</p>
          <h1 className={`mt-2 leading-tight ${scrap ? "font-hand text-5xl sm:text-6xl" : `font-display text-4xl font-semibold sm:text-5xl ${dark ? "text-white" : "text-fir"}`}`}>
            {cal.recipientName ? `Pour ${cal.recipientName}` : "Ton calendrier de l'Avent"}
          </h1>
          {cal.senderName && <p className={`mt-2 ${sub}`}>avec tout l&apos;amour {deName(cal.senderName)} ✨</p>}
          <p className={`mt-3 inline-block rounded-full border px-4 py-1.5 text-sm ${chip}`}>
            {cal.currentDay === 0 ? "Les cases s'ouvrent à partir du 1er décembre" : `${openedCount} / ${Math.min(cal.currentDay, 24)} cases ouvertes`}
          </p>
          <Garland states={states} />
          {cal.nextUnlockAt && cal.nextUnlockDay && (
            <Countdown at={cal.nextUnlockAt} day={cal.nextUnlockDay} onDone={load} className={dark ? "text-[#F5D98B]" : classic ? "text-fir" : "text-[#3B2410]"} />
          )}
        </header>

        {scrap ? <ScrapbookCalendar {...calProps} /> : <ClassicCalendar {...calProps} skin={noel ? "noel" : "classic"} />}

        {cal.bonus?.enabled && (
          <HeartBonus bonus={cal.bonus} timezone={cal.timezone} unlocked={cal.bonus.unlocked} onClick={openBonus} onDone={load} />
        )}

        <p className={`mt-6 text-center text-sm ${dark ? "text-white/75" : classic ? "text-ink/60" : "text-[#3B2410]/70"}`}>
          {available > 0 ? "✨ Touche une case qui brille pour l'ouvrir" : cal.currentDay === 0 ? "Reviens le 1er décembre" : "Tout est ouvert pour aujourd'hui — à demain !"}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {cal.currentDay < 24 && (
            <button onClick={makeReminder} className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${chip}`}>
              <BellRing size={14} /> Me rappeler chaque jour
            </button>
          )}
          {cal.treasureEnabled && (
            <Link href={`/tresor/${slug}`} className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${chip}`}>
              🗺️ Chasse au trésor
            </Link>
          )}
          {showSouvenirs && (
            <Link href={`/c/${slug}/souvenirs${preview ? `?preview=1` : ""}`} className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${chip}`}>
              <BookHeart size={14} /> Revoir mes cases
            </Link>
          )}
        </div>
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
              {!preview && (
                <ReplyBox
                  key={viewing.dayNumber}
                  url={`/api/calendars/${slug}/reply/${viewing.dayNumber}?${q}`}
                  initial={viewing.reply ?? ""}
                  onSaved={(r) => setCal((c) => (c ? { ...c, days: c.days.map((d) => (d.dayNumber === viewing.dayNumber ? { ...d, reply: r || null } : d)) } : c))}
                />
              )}
              <button onClick={() => setViewing(null)} className="btn btn-fir mt-4 w-full">
                Merci ❤️
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {askWord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3a0a12]/90 p-4" onClick={() => setAskWord(false)}>
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              openBonus();
            }}
            className="paper-texture w-full max-w-sm rounded-3xl bg-paper p-6 text-center text-ink shadow-2xl"
          >
            <p className="text-4xl">🔑</p>
            <h3 className="mt-2 font-display text-xl font-semibold">Entre le mot mystère</h3>
            <p className="mt-1 text-sm text-ink/70">Celui que tu as reconstitué pour ouvrir le cœur.</p>
            <input autoFocus value={wordInput} onChange={(e) => setWordInput(e.target.value)} className="input mt-3 w-full text-center" placeholder="Le mot…" />
            <button className="btn btn-primary mt-3 w-full" disabled={!wordInput.trim()}>Ouvrir</button>
          </form>
        </div>
      )}
      <AnimatePresence>
        {bonusView && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3a0a12]/90 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setBonusView(null)}>
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 16, stiffness: 180 }}
              onClick={(e) => e.stopPropagation()}
              className="paper-texture relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-paper p-6 text-center shadow-2xl"
            >
              <button onClick={() => setBonusView(null)} className="absolute right-3 top-3 rounded-full bg-white p-2 shadow-soft" aria-label="Fermer"><X size={18} /></button>
              <p className="text-5xl">💝</p>
              {bonusView.title && <h3 className="mt-2 font-display text-2xl font-semibold text-terracotta">{bonusView.title}</h3>}
              {bonusView.message && (
                <p className="mt-4 select-all whitespace-pre-wrap break-words rounded-2xl border-2 border-dashed border-gold bg-gold-soft/60 p-4 font-display text-xl text-ink">{bonusView.message}</p>
              )}
              {bonusView.message && (
                <button
                  onClick={() => navigator.clipboard?.writeText(bonusView.message).then(() => toast.show("Copié ✓"))}
                  className="btn btn-ghost mt-3 w-full"
                >
                  <Copy size={16} /> Copier
                </button>
              )}
              <button onClick={() => setBonusView(null)} className="btn btn-fir mt-3 w-full">Merci ❤️</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
