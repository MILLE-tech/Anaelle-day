"use client";
import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/client";

interface Step { place: string; prompt: string; answers: string; hint1: string; hint2: string; givesKey: boolean }
interface Cfg { hint1Min: number; hint2Min: number; enabled: boolean; intro: string; final: string; solved: number; steps: Step[] }

export default function TreasureEditor({ slug, token, onToast }: { slug: string; token: string; onToast: (m: string) => void }) {
  const [cfg, setCfg] = useState<Cfg | null>(null);
  const [dirty, setDirty] = useState(false);
  const url = `/api/calendars/${slug}/treasure`;
  useEffect(() => {
    api<Cfg>(`${url}?edit=1`, { token }).then(setCfg, () => undefined);
  }, [url, token]);
  if (!cfg) return null;

  const toggle = async (on: boolean) => {
    if (on && cfg.steps.length === 0) {
      await api(url, { method: "PUT", token, body: JSON.stringify({ enabled: true }) });
      setCfg(await api<Cfg>(`${url}?edit=1`, { token }));
      onToast("Exemples pré-remplis — modifie-les à ta guise !");
      return;
    }
    set({ enabled: on });
  };

  const set = (patch: Partial<Cfg>) => {
    setCfg({ ...cfg, ...patch });
    setDirty(true);
  };
  const setStep = (i: number, patch: Partial<Step>) => set({ steps: cfg.steps.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
  const keys = cfg.steps.filter((s) => s.givesKey).length;

  const save = async () => {
    try {
      await api(url, { method: "PUT", token, body: JSON.stringify({ enabled: cfg.enabled, intro: cfg.intro, final: cfg.final, hint1Min: cfg.hint1Min, hint2Min: cfg.hint2Min, steps: cfg.steps }) });
      setDirty(false);
      onToast("Chasse au trésor enregistrée ✓");
    } catch (e) {
      onToast((e as Error).message);
    }
  };
  const defaults = async () => {
    if (cfg.steps.length && !confirm("Remplacer les étapes actuelles par les exemples ?")) return;
    await api(url, { method: "PUT", token, body: JSON.stringify({ useDefaults: true }) });
    setCfg(await api<Cfg>(`${url}?edit=1`, { token }));
    onToast("Exemples chargés — personnalise-les !");
  };
  const reset = async () => {
    if (!confirm("Remettre la progression à zéro ?")) return;
    await api(`${url}/reset`, { method: "POST", token });
    onToast("Progression remise à zéro");
  };

  return (
    <section className="card mt-3 space-y-3 p-4">
      <label className="flex items-center justify-between text-sm font-semibold">
        <span>🗺️ Chasse au trésor</span>
        <input type="checkbox" className="h-5 w-5 accent-[#C84B31]" checked={cfg.enabled} onChange={(e) => toggle(e.target.checked)} />
      </label>
      {cfg.enabled && (
        <>
          <p className="text-xs text-ink/60">
            Les réponses ne quittent jamais le serveur. Accents et majuscules sont ignorés ; sépare plusieurs réponses acceptées par « | ». 3 erreurs d&apos;affilée bloquent 1 min (puis 2, 4…).
          </p>
          <label className="block text-xs font-semibold text-ink/60">
            Texte d&apos;introduction
            <textarea className="input mt-1 text-base font-normal text-ink" rows={2} value={cfg.intro} maxLength={600} onChange={(e) => set({ intro: e.target.value })} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-semibold text-ink/60">
              Indice 1 après (minutes)
              <input type="number" min={0} max={240} className="input mt-1 text-base font-normal text-ink" value={cfg.hint1Min} onChange={(e) => set({ hint1Min: Number(e.target.value) })} />
            </label>
            <label className="block text-xs font-semibold text-ink/60">
              Indice 2 après (minutes)
              <input type="number" min={0} max={240} className="input mt-1 text-base font-normal text-ink" value={cfg.hint2Min} onChange={(e) => set({ hint2Min: Number(e.target.value) })} />
            </label>
          </div>
          <p className="-mt-1 text-xs text-ink/50">Compté depuis le début de chaque étape. 0 = indice dispo tout de suite.</p>
          {cfg.steps.map((s, i) => (
            <div key={i} className="space-y-2 rounded-2xl border border-line bg-white p-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Étape {i + 1}</span>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1"><input type="checkbox" checked={s.givesKey} onChange={(e) => setStep(i, { givesKey: e.target.checked })} /> 🗝️ clé</label>
                  <button onClick={() => set({ steps: cfg.steps.filter((_, j) => j !== i) })} aria-label="Supprimer"><Trash2 size={14} /></button>
                </div>
              </div>
              <input className="input text-sm" placeholder="Nom du lieu (affiché sur la carte)" value={s.place} maxLength={60} onChange={(e) => setStep(i, { place: e.target.value })} />
              <textarea className="input text-sm" rows={2} placeholder="Énigme / question" value={s.prompt} maxLength={600} onChange={(e) => setStep(i, { prompt: e.target.value })} />
              <input className="input text-sm" placeholder="Réponse(s) acceptée(s), séparées par |" value={s.answers} onChange={(e) => setStep(i, { answers: e.target.value })} />
              <input className="input text-sm" placeholder="Indice 1" value={s.hint1} onChange={(e) => setStep(i, { hint1: e.target.value })} />
              <input className="input text-sm" placeholder="Indice 2 (plus explicite)" value={s.hint2} onChange={(e) => setStep(i, { hint2: e.target.value })} />
            </div>
          ))}
          <p className={`text-xs font-semibold ${keys === 5 ? "text-fir" : "text-terracotta"}`}>{cfg.steps.length} étapes — {keys} clé(s) (prévoir 5)</p>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-ghost !px-3 !py-1.5 !text-xs" onClick={() => set({ steps: [...cfg.steps, { place: "", prompt: "", answers: "", hint1: "", hint2: "", givesKey: false }] })}><Plus size={14} /> Ajouter une étape</button>
            <button className="btn btn-ghost !px-3 !py-1.5 !text-xs" onClick={defaults}>Charger des exemples</button>
            <button className="btn btn-ghost !px-3 !py-1.5 !text-xs" onClick={reset}>Réinitialiser la progression ({cfg.solved} résolue(s))</button>
          </div>
          <label className="block text-xs font-semibold text-ink/60">
            Message final dans le coffre
            <textarea className="input mt-1 min-h-[80px] text-base font-normal text-ink" value={cfg.final} maxLength={1500} onChange={(e) => set({ final: e.target.value })} />
          </label>
        </>
      )}
      <div className="flex items-center gap-3">
        <button disabled={!dirty} onClick={save} className="btn btn-fir !py-2 text-sm disabled:opacity-40">Enregistrer la chasse</button>
        {cfg.enabled && <a className="text-sm font-semibold text-terracotta" href={`/tresor/${slug}?token=${token}`} target="_blank" rel="noreferrer">Tester →</a>}
      </div>
    </section>
  );
}
