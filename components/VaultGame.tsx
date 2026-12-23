"use client";
import { useState } from "react";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";
import { KeyRound, Lock } from "lucide-react";
import { api } from "@/lib/client";
import type { VaultView } from "@/lib/vault";
import FallingItems from "./FallingItems";
import { LetterGrid, WordSearch } from "./VaultGrids";

type Ans = Record<string, string>;

export default function VaultGame({ slug }: { slug: string }) {
  const [pass, setPass] = useState("");
  const [view, setView] = useState<VaultView | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Ans>({});
  const [msgs, setMsgs] = useState<Record<string, string>>({});
  const [word, setWord] = useState("");
  const [finalMsg, setFinalMsg] = useState<string | null>(null);
  const base = `/api/calendars/${slug}/vault`;

  const enter = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      setView(await api<VaultView>(`${base}/enter`, { method: "POST", body: JSON.stringify({ password: pass }) }));
    } catch (x) {
      setErr((x as Error).message);
    }
  };
  const answer = async (id: string) => {
    try {
      const r = await api<VaultView & { correct: boolean }>(`${base}/answer`, { method: "POST", body: JSON.stringify({ password: pass, id, answer: answers[id] ?? "" }) });
      setView(r);
      setMsgs((m) => ({ ...m, [id]: r.correct ? "✅ Bonne réponse !" : "❌ Raté, réfléchis encore…" }));
      if (r.correct) confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
    } catch (x) {
      setMsgs((m) => ({ ...m, [id]: (x as Error).message }));
    }
  };
  const submitWord = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const r = await api<VaultView & { correct: boolean; message?: string }>(`${base}/final`, { method: "POST", body: JSON.stringify({ password: pass, word }) });
      setView(r);
      setFinalMsg(r.correct ? null : r.message ?? "Ce n'est pas le bon mot… remets les lettres dans l'ordre 🔤");
      if (r.correct) confetti({ particleCount: 200, spread: 120, origin: { y: 0.6 } });
    } catch (x) {
      setFinalMsg((x as Error).message);
    }
  };

  return (
    <main className="noel-bg relative min-h-screen px-4 py-8 text-white">
      <FallingItems />
      <div className="relative z-10 mx-auto max-w-md">
        {!view ? (
          <form onSubmit={enter} className="mt-16 rounded-3xl bg-white/10 p-6 text-center backdrop-blur">
            <Lock className="mx-auto" size={36} />
            <h1 className="mt-3 font-display text-3xl font-semibold">Accès sécurisé</h1>
            <p className="mt-1 text-sm text-white/75">Entre le mot de passe pour continuer.</p>
            <input value={pass} onChange={(e) => setPass(e.target.value)} type="password" autoComplete="off" placeholder="Mot de passe" className="input mt-4 w-full text-center text-ink" />
            {err && <p className="mt-2 text-sm text-[#F5D98B]">{err}</p>}
            <button className="btn btn-primary mt-4 w-full" disabled={!pass.trim()}><KeyRound size={16} /> Entrer</button>
          </form>
        ) : (
          <>
            <h1 className="text-center font-display text-3xl font-semibold">🔐 Le coffre secret</h1>
            <p className="mt-1 text-center text-sm text-white/80">
              Résous chaque exercice : il te donne une lettre. Les lettres sont dans le désordre… à toi de retrouver le mot !
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {view.exos.map((e, i) => (
                <motion.span key={e.id} animate={{ scale: e.letter ? [1, 1.3, 1] : 1 }} className={`flex h-11 w-11 items-center justify-center rounded-xl border-2 font-display text-xl font-bold ${e.letter ? "border-[#F5D98B] bg-[#F5D98B] text-[#14492F]" : "border-white/30 text-white/40"}`}>
                  {e.letter ?? i + 1}
                </motion.span>
              ))}
            </div>
            <p className="mt-2 text-center text-xs text-white/70">{view.solved} / {view.total} lettres trouvées</p>

            <div className="mt-5 space-y-3">
              {view.exos.map((e, i) => (
                <section key={e.id} className="rounded-2xl bg-paper p-4 text-ink shadow-xl">
                  <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">Exercice {i + 1}{e.solved && " — ✅ résolu"}</p>
                  <p className="mt-1 whitespace-pre-wrap font-display text-lg leading-snug">{e.prompt}</p>
                  {e.solved ? (
                    <p className="mt-2 text-sm">Lettre obtenue : <strong className="text-2xl text-fir">{e.letter}</strong></p>
                  ) : (
                    <>
                      {(e.kind === "CROSSWORD" || e.kind === "ARROWS") && (
                        <LetterGrid raw={e.data} onKey={(w) => setAnswers((a) => ({ ...a, [e.id]: w }))} />
                      )}
                      {e.kind === "WORDSEARCH" && <WordSearch raw={e.data} />}
                      <div className="mt-2 flex gap-2">
                        <input value={answers[e.id] ?? ""} onChange={(ev) => setAnswers((a) => ({ ...a, [e.id]: ev.target.value }))} onKeyDown={(ev) => ev.key === "Enter" && answer(e.id)} placeholder={e.kind === "TEXT" ? "Ta réponse…" : "Le mot à trouver…"} className="input flex-1" />
                        <button onClick={() => answer(e.id)} className="btn btn-primary">OK</button>
                      </div>
                      {msgs[e.id] && <p className="mt-1 text-sm">{msgs[e.id]}</p>}
                      {e.hint && <details className="mt-1 text-sm text-ink/70"><summary className="cursor-pointer">💡 Indice</summary>{e.hint}</details>}
                    </>
                  )}
                </section>
              ))}
            </div>

            {view.solved === view.total && view.total > 0 && (
              <form onSubmit={submitWord} className="mt-6 rounded-3xl bg-white/10 p-5 text-center backdrop-blur">
                {view.finalOk ? (
                  <>
                    <p className="text-5xl">🎉</p>
                    <h2 className="mt-2 font-display text-2xl font-semibold">Bravo, c&apos;est le bon mot !</h2>
                    <p className="mt-2 text-sm text-white/85">Garde-le précieusement : il te servira à ouvrir la dernière surprise, le cœur, le moment venu 💝</p>
                  </>
                ) : (
                  <>
                    <h2 className="font-display text-xl font-semibold">Remets les lettres dans l&apos;ordre</h2>
                    <input value={word} onChange={(e) => setWord(e.target.value)} placeholder="Le mot mystère" className="input mt-3 w-full text-center text-ink" />
                    {finalMsg && <p className="mt-2 text-sm text-[#F5D98B]">{finalMsg}</p>}
                    <button className="btn btn-primary mt-3 w-full" disabled={!word.trim()}>Valider le mot</button>
                  </>
                )}
              </form>
            )}
          </>
        )}
      </div>
    </main>
  );
}
