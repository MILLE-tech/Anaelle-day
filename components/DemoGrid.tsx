"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Camera, Heart, Mic, Ticket, X } from "lucide-react";
import ScratchCard from "./ScratchCard";
import Bauble from "./Bauble";
import AudioPlayer from "./AudioPlayer";

type Demo = "note" | "photo" | "voice" | "scratch";

const CASES: { id: Demo; day: number; label: string; icon: React.ReactNode; color: number }[] = [
  { id: "note", day: 3, label: "Mot doux", icon: <Heart size={18} />, color: 0 },
  { id: "photo", day: 8, label: "Photo souvenir", icon: <Camera size={18} />, color: 2 },
  { id: "voice", day: 14, label: "Vocal", icon: <Mic size={18} />, color: 1 },
  { id: "scratch", day: 21, label: "À gratter", icon: <Ticket size={18} />, color: 4 },
];

export default function DemoGrid() {
  const [open, setOpen] = useState<Demo | null>(null);
  const [breaking, setBreaking] = useState<Demo | null>(null);
  const [done, setDone] = useState<Set<Demo>>(new Set());
  const [speaking, setSpeaking] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  const stopVoice = () => {
    clearTimeout(timer.current);
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    ctxRef.current?.close().catch(() => undefined);
    ctxRef.current = null;
    setSpeaking(false);
  };

  useEffect(() => () => stopVoice(), []);

  // Vocal d'exemple : synthèse vocale du navigateur, sinon petite mélodie Web Audio.
  const toggleVoice = () => {
    if (speaking) return stopVoice();
    setSpeaking(true);
    const text = "Coucou toi ! J'espère que ta journée est douce. Je voulais juste te dire que je pense à toi. Joyeux Noël en avance, je t'aime fort.";
    if ("speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined") {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "fr-FR";
      u.rate = 0.95;
      u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
      return;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    ctxRef.current = ctx;
    [392, 440, 523.25, 440, 392, 329.63, 392, 523.25].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      o.type = "sine";
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.4);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + i * 0.4 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.4 + 0.38);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.4);
      o.stop(ctx.currentTime + i * 0.4 + 0.4);
    });
    timer.current = setTimeout(stopVoice, 3300);
  };

  const close = () => {
    stopVoice();
    setOpen(null);
  };

  const openCase = (id: Demo, el: HTMLElement) => {
    if (breaking) return;
    if (done.has(id)) return setOpen(id);
    const r = el.getBoundingClientRect();
    setBreaking(id);
    confetti({
      particleCount: 50,
      spread: 70,
      scalar: 0.8,
      origin: { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight },
      colors: ["#C84B31", "#F5D98B", "#2F6B52", "#FFFFFF"],
    });
    setTimeout(() => {
      setBreaking(null);
      setDone((d) => new Set(d).add(id));
      setOpen(id);
    }, 950);
  };

  return (
    <div>
      <div className="night-sky relative overflow-hidden rounded-3xl px-4 pb-6 pt-10 shadow-soft">
        <div className="grid grid-cols-4 gap-3 sm:gap-6">
          {CASES.map((c) => (
            <div key={c.id} className="text-center">
              <div className="mx-auto aspect-square w-full max-w-[84px] text-[22px]" onClick={(e) => openCase(c.id, e.currentTarget)}>
                <Bauble
                  day={c.day}
                  colorIndex={c.color}
                  state={done.has(c.id) ? "opened" : "available"}
                  breaking={breaking === c.id}
                  shaking={false}
                  icon={c.icon}
                  onClick={() => undefined}
                />
              </div>
              <p className="mt-2 text-[11px] font-medium text-white/70 sm:text-xs">{c.label}</p>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-3 text-center text-sm text-ink/60">👆 Touche une boule pour la casser</p>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-fir-dark/90 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
            <motion.div
              initial={{ scale: 0.8, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl bg-paper p-6 text-center shadow-2xl"
            >
              <button onClick={close} className="absolute right-3 top-3 rounded-full bg-white p-2 shadow-soft" aria-label="Fermer"><X size={18} /></button>
              {open === "note" && (
                <div className="space-y-3">
                  <h3 className="font-display text-2xl font-semibold text-fir">Un petit mot du matin</h3>
                  <p className="font-display text-lg leading-relaxed">Rien que pour te dire que tu rends mes journées plus lumineuses. J&apos;ai hâte de te retrouver pour Noël ❤️</p>
                </div>
              )}
              {open === "photo" && (
                <div className="space-y-3">
                  <h3 className="font-display text-2xl font-semibold text-fir">Notre plus beau souvenir</h3>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/demo/souvenir.svg" alt="Photo souvenir de démonstration" className="w-full rounded-2xl border-4 border-white shadow-soft" />
                  <p className="font-display text-lg">Cette soirée-là, je m&apos;en souviendrai toute ma vie.</p>
                </div>
              )}
              {open === "voice" && (
                <div className="space-y-3">
                  <h3 className="font-display text-2xl font-semibold text-fir">Un message pour toi</h3>
                  <AudioPlayer synthetic={{ playing: speaking, onToggle: toggleVoice, label: "Vocal d'exemple (voix de synthèse)" }} />
                  <p className="text-sm text-ink/60">Dans ton vrai calendrier, c&apos;est ta propre voix !</p>
                </div>
              )}
              {open === "scratch" && (
                <div className="space-y-3">
                  <h3 className="font-display text-2xl font-semibold text-fir">Gratte pour découvrir 🎁</h3>
                  <ScratchCard title="Bon pour un week-end surprise" text="Prépare ta valise : escapade à la montagne, je m'occupe de tout ! ✈️" />
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
