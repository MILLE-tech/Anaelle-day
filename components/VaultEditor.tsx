"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { letters } from "@/lib/vault";
import type { DayBoxDTO } from "@/lib/types";
import { DEFAULT_VAULT_EXOS, DEFAULT_VAULT_WORD } from "@/lib/vaultDefaults";

interface Exo { prompt: string; answers: string; hint: string; kind: string; data: string }
interface Cfg { enabled: boolean; password: string; word: string; bonusNeedsWord: boolean; solved: number; exos: Exo[] }

const RIDDLE_TITLE = "La devinette de la veille";
const RIDDLE =
  "Je n'ai pas de tête, et pourtant on me pose dessus. Je n'ai pas de royaume, et pourtant c'est moi qui fais les rois et les reines. " +
  "On me fabrique en or, en fleurs, en carton ou en papier doré, et un jour de janvier on me cache même dans une galette. " +
  "Je suis un cercle sans fin que beaucoup convoitent, mais qui pèse lourd à porter. " +
  "Mon nom commence par ce qui relie ta tête à tes épaules, contient « rond » auquel on aurait retiré sa dernière lettre, et se termine comme « reine ». " +
  "Quel est ce mot ? (c'est ton mot de passe)";

export default function VaultEditor({ slug, token, box24, onBox24, onToast }: { slug: string; token: string; box24?: DayBoxDTO; onBox24: (b: DayBoxDTO) => void; onToast: (m: string) => void }) {
  const [cfg, setCfg] = useState<Cfg | null>(null);
  const [dirty, setDirty] = useState(false);
  const url = `/api/calendars/${slug}/vault`;
  useEffect(() => {
    api<Cfg>(url, { token }).then(setCfg, () => undefined);
  }, [url, token]);
  if (!cfg) return null;

  const L = letters(cfg.word);
  const set = (patch: Partial<Cfg>) => {
    setCfg({ ...cfg, ...patch });
    setDirty(true);
  };
  const setWord = (word: string) => {
    const n = letters(word).length;
    const exos = cfg.exos.slice(0, n);
    while (exos.length < n) exos.push({ prompt: "", answers: "", hint: "", kind: "TEXT", data: "" });
    set({ word, exos });
  };
  const setExo = (i: number, patch: Partial<Exo>) => set({ exos: cfg.exos.map((e, j) => (j === i ? { ...e, ...patch } : e)) });

  const save = async () => {
    try {
      await api(url, { method: "PUT", token, body: JSON.stringify({ enabled: cfg.enabled, password: cfg.password, word: cfg.word, bonusNeedsWord: cfg.bonusNeedsWord, exos: cfg.exos }) });
      setDirty(false);
      onToast("Portail secret enregistré ✓");
    } catch (e) {
      onToast((e as Error).message);
    }
  };
  const putRiddle = async () => {
    if (!box24) return;
    if (!confirm("Remplacer le contenu 1 de la case 24 par la devinette (mot de passe : couronne) ?")) return;
    try {
      const saved = await api<DayBoxDTO>(`/api/calendars/${slug}/days/24`, {
        method: "PUT",
        token,
        body: JSON.stringify({ type: "NOTE", title: RIDDLE_TITLE, message: RIDDLE, mediaUrl: null, musicLink: null, ...(box24.second ? { second: box24.second } : {}) }),
      });
      onBox24(saved);
      set({ password: "couronne" });
      onToast("Devinette placée dans la case 24 · mot de passe : « couronne » — pense à enregistrer");
    } catch (e) {
      onToast((e as Error).message);
    }
  };
  const loadDefaults = () => {
    if (cfg.exos.some((e) => e.prompt) && !confirm("Remplacer les exercices actuels par les 6 exercices proposés ?")) return;
    set({ word: DEFAULT_VAULT_WORD, exos: DEFAULT_VAULT_EXOS.map((e) => ({ ...e })), password: cfg.password || "couronne" });
    onToast("6 exercices chargés (mot final : minuit) — pense à enregistrer");
  };
  const putLink = async () => {
    if (!box24) return;
    if (!confirm("Ajouter le lien du portail dans la case 24 (contenu 2) ?")) return;
    try {
      const saved = await api<DayBoxDTO>(`/api/calendars/${slug}/days/24`, {
        method: "PUT",
        token,
        body: JSON.stringify({
          type: box24.type,
          title: box24.title ?? "",
          message: box24.message ?? "",
          mediaUrl: box24.mediaUrl,
          musicLink: box24.musicLink,
          second: { type: "NOTE", title: "Le portail secret 🔐", message: `Une fois la devinette résolue, rends-toi ici et entre le mot de passe :\n${location.origin}/secret/${slug}` },
        }),
      });
      onBox24(saved);
      onToast("Lien du portail ajouté dans la case 24 (contenu 2) ✓");
    } catch (e) {
      onToast((e as Error).message);
    }
  };
  const copyLink = async () => {
    await navigator.clipboard?.writeText(`${location.origin}/secret/${slug}`).catch(() => undefined);
    onToast("Lien du portail copié");
  };

  return (
    <section className="card mt-3 space-y-3 p-4">
      <label className="flex items-center justify-between text-sm font-semibold">
        <span>🔐 Portail secret (mot de passe + exercices)</span>
        <input type="checkbox" className="h-5 w-5 accent-[#C84B31]" checked={cfg.enabled} onChange={(e) => set({ enabled: e.target.checked })} />
      </label>
      {cfg.enabled && (
        <>
          <p className="text-xs text-ink/60">
            Case 24 → devinette → mot de passe du portail → un exercice par lettre du mot final (affichés dans le désordre) → le mot final ouvre la case bonus. Rien de secret n&apos;est envoyé avant la bonne réponse.
          </p>
          {box24 && (
            <button onClick={putRiddle} className="btn btn-ghost !px-3 !py-1.5 !text-xs">Mettre une devinette dans la case 24 (contenu 1)</button>
          )}
          <label className="block text-xs font-semibold text-ink/60">
            Mot de passe d&apos;entrée (réponse de la devinette)
            <input className="input mt-1 text-base font-normal text-ink" value={cfg.password} maxLength={60} onChange={(e) => set({ password: e.target.value })} />
          </label>
          <label className="block text-xs font-semibold text-ink/60">
            Mot final à reconstituer (une lettre par exercice)
            <input className="input mt-1 text-base font-normal text-ink" value={cfg.word} maxLength={40} onChange={(e) => setWord(e.target.value)} />
            <span className="mt-1 block font-normal text-ink/50">{L.length} lettre(s) = {L.length} exercice(s).</span>
          </label>
          <button className="btn btn-ghost !px-3 !py-1.5 !text-xs" onClick={loadDefaults}>✨ Charger les 6 exercices (maths, mots croisés, fléchés, charade, rébus, mots mêlés)</button>
          {cfg.exos.map((e, i) => (
            <div key={i} className="space-y-2 rounded-2xl border border-line bg-white p-3">
              <p className="text-xs font-semibold">Exercice {i + 1} → donne la lettre <span className="rounded bg-gold px-1.5 text-ink">{L[i]}</span></p>
              <select className="input text-sm" value={e.kind} onChange={(ev) => setExo(i, { kind: ev.target.value })}>
                <option value="TEXT">Texte (maths, charade, rébus, devinette…)</option>
                <option value="CROSSWORD">Mots croisés (grille)</option>
                <option value="ARROWS">Mots fléchés (grille)</option>
                <option value="WORDSEARCH">Mots mêlés (grille)</option>
              </select>
              <textarea className="input text-sm" rows={3} placeholder="Énoncé de l'exercice" value={e.prompt} onChange={(ev) => setExo(i, { prompt: ev.target.value })} />
              {e.kind !== "TEXT" && (
                <details className="text-xs">
                  <summary className="cursor-pointer font-semibold text-ink/60">Grille (JSON — avancé)</summary>
                  <textarea className="input mt-1 font-mono text-[11px]" rows={6} value={e.data} onChange={(ev) => setExo(i, { data: ev.target.value })} />
                </details>
              )}
              <input className="input text-sm" placeholder="Réponse(s) acceptée(s), séparées par |" value={e.answers} onChange={(ev) => setExo(i, { answers: ev.target.value })} />
              <input className="input text-sm" placeholder="Indice (facultatif)" value={e.hint} onChange={(ev) => setExo(i, { hint: ev.target.value })} />
            </div>
          ))}
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={cfg.bonusNeedsWord} onChange={(e) => set({ bonusNeedsWord: e.target.checked })} />
            Le mot final est aussi demandé pour ouvrir la case bonus
          </label>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-ghost !px-3 !py-1.5 !text-xs" onClick={putLink}>📍 Mettre le lien dans la case 24 (contenu 2)</button>
            <button className="btn btn-ghost !px-3 !py-1.5 !text-xs" onClick={copyLink}>Copier le lien du portail</button>
            <button
              className="btn btn-ghost !px-3 !py-1.5 !text-xs"
              onClick={async () => {
                await api(url, { method: "PUT", token, body: JSON.stringify({ reset: true }) });
                onToast("Progression du portail remise à zéro");
              }}
            >
              Réinitialiser la progression ({cfg.solved} résolu(s))
            </button>
          </div>
        </>
      )}
      <div className="flex items-center gap-3">
        <button disabled={!dirty} onClick={save} className="btn btn-fir !py-2 text-sm disabled:opacity-40">Enregistrer le portail</button>
        {cfg.enabled && <a className="text-sm font-semibold text-terracotta" href={`/secret/${slug}?token=${token}`} target="_blank" rel="noreferrer">Tester →</a>}
      </div>
    </section>
  );
}
