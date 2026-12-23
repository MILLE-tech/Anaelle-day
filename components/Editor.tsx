"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Eye, Gift, Link2 } from "lucide-react";
import { api, getToken, setToken } from "@/lib/client";
import { TIMEZONES, type CalendarDTO, type DayBoxDTO, type Design } from "@/lib/types";
import { zonedTime } from "@/lib/dates";
import { TypeIcon } from "./TypeIcon";
import { IDEAS_BY_TYPE, ideaKey } from "@/lib/ideas";
import DayEditor from "./DayEditor";
import PublishSheet from "./PublishSheet";
import TreasureEditor from "./TreasureEditor";
import VaultEditor from "./VaultEditor";
import Toast from "./Toast";
import { useToast } from "./useToast";

/** ISO → valeur d'un <input type=datetime-local> dans le fuseau donné. */
function localInput(iso: string, tz: string): string {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date(iso))
      .map((x) => [x.type, x.value])
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

function itemFilled(d: { type: string; title: string | null; message: string | null; mediaUrl: string | null; musicLink: string | null }): boolean {
  switch (d.type) {
    case "PHOTO":
    case "VOICE":
      return !!d.mediaUrl;
    case "MUSIC":
      return !!(d.musicLink || d.title);
    default:
      return !!d.message?.trim();
  }
}

export function isFilled(d: DayBoxDTO): boolean {
  return itemFilled(d) && (!d.second || itemFilled(d.second));
}

export default function Editor({ slug, tokenParam }: { slug: string; tokenParam: string | null }) {
  const router = useRouter();
  const toast = useToast();
  const [token, setTok] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [cal, setCal] = useState<CalendarDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<number | null>(null);
  const [publishing, setPublishing] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const t = tokenParam ?? getToken(slug);
    if (tokenParam) {
      setToken(slug, tokenParam);
      // on retire le token de l'URL visible (il reste en localStorage)
      router.replace(`/creer/${slug}`);
    }
    setTok(t);
    setReady(true);
  }, [slug, tokenParam, router]);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      setCal(await api<CalendarDTO>(`/api/calendars/${slug}?token=${token}&edit=1`));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [slug, token]);

  useEffect(() => {
    load();
  }, [load]);

  const patchHeader = (patch: Partial<Pick<CalendarDTO, "recipientName" | "senderName" | "timezone" | "defaultDesign">>) => {
    setCal((c) => (c ? { ...c, ...patch } : c));
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      api(`/api/calendars/${slug}`, { method: "PATCH", token, body: JSON.stringify(patch) }).catch(() =>
        toast.show("Sauvegarde impossible")
      );
    }, 500);
  };

  const patchBonus = (patch: { bonusEnabled?: boolean; bonusAt?: string | null; bonusTitle?: string; bonusMessage?: string }) => {
    setCal((c) =>
      c && c.bonus
        ? {
            ...c,
            bonus: {
              ...c.bonus,
              ...(patch.bonusEnabled !== undefined ? { enabled: patch.bonusEnabled } : {}),
              ...(patch.bonusAt ? { opensAt: patch.bonusAt } : {}),
              ...(patch.bonusTitle !== undefined ? { title: patch.bonusTitle } : {}),
              ...(patch.bonusMessage !== undefined ? { message: patch.bonusMessage } : {}),
            },
          }
        : c
    );
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      api(`/api/calendars/${slug}`, { method: "PATCH", token, body: JSON.stringify(patch) }).catch(() => toast.show("Sauvegarde impossible"));
    }, 500);
  };

  if (!ready) return null;
  if (!token || error)
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-display text-3xl">🔒 Accès à l&apos;édition</p>
        <p className="text-ink/70">
          {error ?? "Ce navigateur n'a pas le lien secret d'édition de ce calendrier. Ouvre le lien d'édition complet (avec ?token=…) que tu as conservé."}
        </p>
        <Link href="/" className="btn btn-primary">Créer un nouveau calendrier</Link>
      </main>
    );
  if (!cal)
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gold border-t-terracotta" />
      </main>
    );

  const filled = cal.days.filter(isFilled).length;
  const editingBox = cal.days.find((d) => d.dayNumber === editing) ?? null;

  const editUrl = `${location.origin}/creer/${slug}?token=${token}`;
  const downloadEditLink = () => {
    const blob = new Blob([`Lien d'édition de ton calendrier (garde-le secret) :\n${editUrl}\n`], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `calendrier-${slug}-lien-edition.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const copyEditLink = async () => {
    await navigator.clipboard?.writeText(`${location.origin}/creer/${slug}?token=${token}`).catch(() => undefined);
    toast.show("Lien d'édition copié — garde-le précieusement !");
  };

  return (
    <main className="paper-texture mx-auto min-h-screen max-w-2xl px-4 pb-40 pt-6">
      <Toast message={toast.message} />
      <div className="mb-5 flex items-center justify-between">
        <Link href="/" className="font-display text-xl font-semibold text-terracotta">Petites Cases</Link>
        <button onClick={copyEditLink} className="flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink/70">
          <Link2 size={14} /> Lien d&apos;édition
        </button>
      </div>

      <div className="mb-4 rounded-2xl border border-gold bg-gold-soft/60 p-3 text-sm">
        <p className="font-semibold">🔑 Garde ton lien d&apos;édition</p>
        <p className="mt-0.5 text-ink/70">Sans compte, c&apos;est la seule clé pour modifier ce calendrier. Si tu changes d&apos;appareil ou vides ton navigateur, tu le perds.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button onClick={copyEditLink} className="btn btn-ghost !px-3 !py-1.5 !text-xs">Copier</button>
          <button onClick={downloadEditLink} className="btn btn-ghost !px-3 !py-1.5 !text-xs">Télécharger</button>
          <a className="btn btn-ghost !px-3 !py-1.5 !text-xs" href={`mailto:?subject=${encodeURIComponent("Mon lien d'édition - calendrier de l'Avent")}&body=${encodeURIComponent(editUrl)}`}>M&apos;envoyer par e-mail</a>
        </div>
      </div>

      <h1 className="font-display text-3xl font-semibold text-fir sm:text-4xl">Compose ton calendrier</h1>
      <p className="mt-1 text-ink/70">Touche une case pour la remplir. Rien n&apos;est perdu : tout est sauvegardé automatiquement.</p>

      {cal.status === "PUBLISHED" && (
        <Link href={`/creer/${slug}/partage`} className="mt-4 flex items-center justify-between rounded-2xl bg-fir px-4 py-3 text-sm text-white">
          <span className="flex items-center gap-2"><Check size={16} /> Calendrier publié</span>
          <span className="font-semibold text-gold">Partager →</span>
        </Link>
      )}

      <section className="card mt-5 space-y-3 p-4">
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-xs font-semibold text-ink/60">
            Pour (prénom)
            <input className="input mt-1 text-base font-normal text-ink" value={cal.recipientName} maxLength={40} placeholder="Marie" onChange={(e) => patchHeader({ recipientName: e.target.value })} />
          </label>
          <label className="block text-xs font-semibold text-ink/60">
            De la part de
            <input className="input mt-1 text-base font-normal text-ink" value={cal.senderName} maxLength={40} placeholder="Thomas" onChange={(e) => patchHeader({ senderName: e.target.value })} />
          </label>
        </div>
        <label className="block text-xs font-semibold text-ink/60">
          Fuseau horaire du destinataire
          <select className="input mt-1 text-base font-normal text-ink" value={cal.timezone} onChange={(e) => patchHeader({ timezone: e.target.value })}>
            {(TIMEZONES.includes(cal.timezone) ? TIMEZONES : [cal.timezone, ...TIMEZONES]).map((tz) => (
              <option key={tz} value={tz}>{tz.replace("_", " ")}</option>
            ))}
          </select>
        </label>
      </section>

      <section className="card mt-3 space-y-3 p-4">
        <label className="block text-xs font-semibold text-ink/60">
          Design proposé à l&apos;ouverture
          <select className="input mt-1 text-base font-normal text-ink" value={cal.defaultDesign} onChange={(e) => patchHeader({ defaultDesign: e.target.value as Design })}>
            <option value="classic">Classique (cases de carton)</option>
            <option value="noel">Noël (fond vert, flocons qui tombent)</option>
            <option value="scrap">Carnet scrapbook</option>
          </select>
          <span className="mt-1 block font-normal text-ink/50">Elle pourra en changer avec les boutons en haut du calendrier.</span>
        </label>
      </section>

      {cal.bonus && (
        <section className="card mt-3 space-y-3 p-4">
          <label className="flex items-center justify-between text-sm font-semibold">
            <span>💝 Case bonus (grand cœur)</span>
            <input type="checkbox" className="h-5 w-5 accent-[#C84B31]" checked={cal.bonus.enabled} onChange={(e) => patchBonus({ bonusEnabled: e.target.checked })} />
          </label>
          {cal.bonus.enabled && (
            <>
              <label className="block text-xs font-semibold text-ink/60">
                S&apos;ouvre le (heure du fuseau du destinataire)
                <input
                  type="datetime-local"
                  className="input mt-1 text-base font-normal text-ink"
                  value={localInput(cal.bonus.opensAt, cal.timezone)}
                  onChange={(e) => {
                    const m = e.target.value.match(/^(\d+)-(\d+)-(\d+)T(\d+):(\d+)/);
                    if (m) patchBonus({ bonusAt: zonedTime(+m[1], +m[2], +m[3], +m[4], +m[5], cal.timezone).toISOString() });
                  }}
                />
              </label>
              <label className="block text-xs font-semibold text-ink/60">
                Titre
                <input className="input mt-1 text-base font-normal text-ink" value={cal.bonus.title ?? ""} maxLength={120} onChange={(e) => patchBonus({ bonusTitle: e.target.value })} />
              </label>
              <label className="block text-xs font-semibold text-ink/60">
                Contenu (affiché et copiable à l&apos;ouverture)
                <textarea className="input mt-1 min-h-[90px] text-base font-normal text-ink" value={cal.bonus.message ?? ""} maxLength={1500} onChange={(e) => patchBonus({ bonusMessage: e.target.value })} />
              </label>
            </>
          )}
        </section>
      )}

      <TreasureEditor slug={slug} token={token} onToast={toast.show} />
      <VaultEditor
        slug={slug}
        token={token}
        box24={cal.days.find((d) => d.dayNumber === 24)}
        onBox24={(b) => setCal((c) => (c ? { ...c, days: c.days.map((d) => (d.dayNumber === b.dayNumber ? b : d)) } : c))}
        onToast={toast.show}
      />

      <div className="mt-6 flex items-center justify-between text-sm">
        <span className="font-semibold">{filled} / 24 cases prêtes</span>
        <div className="h-2 w-40 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-terracotta transition-all" style={{ width: `${(filled / 24) * 100}%` }} />
        </div>
      </div>

      {(() => {
        const all = IDEAS_BY_TYPE("SCRATCH");
        const keys = new Set<string>();
        let manual = 0;
        for (const d of cal.days) for (const it of [d, d.second]) if (it && it.type === "SCRATCH" && it.title) {
          const k = ideaKey(it.title);
          if (all.some((i) => ideaKey(i.title) === k)) keys.add(k);
          else manual++;
        }
        const dup = cal.days.flatMap((d) => [d, d.second]).filter((it) => it && it.type === "SCRATCH" && it.title).length - keys.size - manual;
        return (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-white px-3 py-2 text-xs">
            <span className="font-semibold">🎟️ Bons à gratter</span>
            <span><strong>{keys.size}</strong> utilisés · <strong className="text-fir">{all.length - keys.size}</strong> restants sur {all.length}{manual > 0 && ` · ${manual} perso`}</span>
            {dup > 0 && <span className="w-full font-bold text-red-700">🚨 {dup} doublon(s) : un même bon est utilisé dans plusieurs cases</span>}
          </div>
        );
      })()}

      <section className="mt-3 grid grid-cols-4 gap-2.5 sm:grid-cols-6" aria-label="Les 24 cases">
        {cal.days.map((d) => {
          const ok = isFilled(d);
          return (
            <motion.button
              whileTap={{ scale: 0.94 }}
              key={d.dayNumber}
              onClick={() => setEditing(d.dayNumber)}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl border p-1 text-center transition ${
                ok ? "border-fir/30 bg-white" : "border-dashed border-terracotta/60 bg-terracotta-soft/60"
              }`}
            >
              <span className="font-display text-xl font-semibold leading-none text-ink">{d.dayNumber}</span>
              <TypeIcon type={d.type} size={16} className={ok ? "mt-1.5 text-fir" : "mt-1.5 text-terracotta"} />
              {d.reply && <span className="absolute bottom-1 right-1.5 text-xs" title="Elle a répondu">💬</span>}
              {d.hint && <span className="absolute bottom-1 left-1.5 text-xs" title={d.hint}>💡</span>}
              {d.second && <span className="absolute left-1.5 top-1.5 rounded-full bg-gold px-1 text-[9px] font-bold text-ink">×2</span>}
              {d.isOpened && <span className="absolute bottom-1 text-[9px] font-semibold text-ink/40">ouverte</span>}
              {ok && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-fir" />}
            </motion.button>
          );
        })}
      </section>

      <p className="mt-4 text-center text-xs text-ink/50">Les cases en pointillé attendent encore ton contenu.</p>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-2xl gap-3">
          <a href={`/c/${slug}?preview=1&token=${token}`} target="_blank" rel="noreferrer" className="btn btn-ghost flex-1">
            <Eye size={18} /> Prévisualiser
          </a>
          <button onClick={() => setPublishing(true)} className="btn btn-primary flex-[1.4]">
            <Gift size={18} /> {cal.status === "PUBLISHED" ? "Partager" : "Publier et offrir"}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {editingBox && (
          <DayEditor
            key={editingBox.dayNumber}
            slug={slug}
            token={token}
            box={editingBox}
            allBoxes={cal.days}
            onClose={() => setEditing(null)}
            onSaved={(b) => {
              setCal((c) => (c ? { ...c, days: c.days.map((d) => (d.dayNumber === b.dayNumber ? b : d)) } : c));
              toast.show(`Case ${b.dayNumber} enregistrée ✓`);
            }}
            onNavigate={(n) => setEditing(n)}
          />
        )}
        {publishing && (
          <PublishSheet
            slug={slug}
            token={token}
            cal={cal}
            filled={filled}
            onClose={() => setPublishing(false)}
            onDone={() => router.push(`/creer/${slug}/partage`)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
