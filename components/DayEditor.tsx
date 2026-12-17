"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ImagePlus, Plus, Shuffle, Trash2, X } from "lucide-react";
import { api } from "@/lib/client";
import { IDEAS_BY_TYPE, ideaKey, randomIdea } from "@/lib/ideas";
import { BOX_TYPES, TYPE_LABELS, type BoxItem, type BoxType, type DayBoxDTO } from "@/lib/types";
import { TypeIcon } from "./TypeIcon";
import VoiceRecorder from "./VoiceRecorder";
import ScratchCard from "./ScratchCard";

async function upload(slug: string, token: string, file: Blob, name: string): Promise<string> {
  const fd = new FormData();
  fd.append("slug", slug);
  fd.append("file", file, name);
  const res = await fetch("/api/upload", { method: "POST", body: fd, headers: { "x-edit-token": token } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Envoi impossible");
  return data.url as string;
}

/** Redimensionne (max 1600 px) et compresse en JPEG avant envoi (hors GIF). */
async function compressImage(file: File): Promise<File> {
  if (file.type === "image/gif" || !file.type.startsWith("image/")) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

const placeholders: Record<BoxType, { title: string; message: string }> = {
  NOTE: { title: "Titre court ou question", message: "Écris ton mot doux…" },
  PHOTO: { title: "Titre de la photo", message: "Légende (facultatif)" },
  VOICE: { title: "Titre du vocal", message: "Petit texte d'accompagnement (facultatif)" },
  SCRATCH: { title: "Ex : Bon pour un massage", message: "Le cadeau caché sous la pellicule dorée…" },
  MUSIC: { title: "Titre — Artiste", message: "Pourquoi cette chanson ? (facultatif)" },
};

interface Slot {
  type: BoxType;
  title: string;
  message: string;
  photoUrl: string | null;
  voiceUrl: string | null;
  musicLink: string;
}

const toSlot = (i: BoxItem): Slot => ({
  type: i.type,
  title: i.title ?? "",
  message: i.message ?? "",
  photoUrl: i.type === "PHOTO" ? i.mediaUrl : null,
  voiceUrl: i.type === "VOICE" ? i.mediaUrl : null,
  musicLink: i.musicLink ?? "",
});

const emptySlot = (): Slot => ({ type: "NOTE", title: "", message: "", photoUrl: null, voiceUrl: null, musicLink: "" });

function slotPayload(s: Slot) {
  const media = s.type === "PHOTO" ? s.photoUrl : s.type === "VOICE" ? s.voiceUrl : null;
  return {
    type: s.type,
    title: s.title,
    message: s.message,
    mediaUrl: media && media.startsWith("blob:") ? null : media,
    musicLink: s.type === "MUSIC" ? s.musicLink : null,
  };
}

interface Props {
  slug: string;
  token: string;
  box: DayBoxDTO;
  /** toutes les cases (pour repérer les bons à gratter déjà utilisés ailleurs) */
  allBoxes: DayBoxDTO[];
  onClose: () => void;
  onSaved: (b: DayBoxDTO) => void;
  onNavigate: (day: number) => void;
}

export default function DayEditor({ slug, token, box, allBoxes, onClose, onSaved, onNavigate }: Props) {
  const [slots, setSlots] = useState<[Slot, Slot | null]>([toSlot(box), box.second ? toSlot(box.second) : null]);
  const [active, setActive] = useState<0 | 1>(0);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastIdea, setLastIdea] = useState<string>();
  const [scratchKey, setScratchKey] = useState(0);
  const [hint, setHint] = useState(box.hint ?? "");

  const slot = (active === 1 && slots[1]) || slots[0];
  const update = (patch: Partial<Slot>) =>
    setSlots((prev) => (active === 1 && prev[1] ? [prev[0], { ...prev[1], ...patch }] : [{ ...prev[0], ...patch }, prev[1]]));

  const { type, title, message, photoUrl, voiceUrl, musicLink } = slot;

  // titre de bon → numéro de la première autre case qui l'utilise
  const usedElsewhere = new Map<string, number>();
  for (const b of allBoxes) {
    if (b.dayNumber === box.dayNumber) continue;
    for (const it of [b, b.second]) if (it && it.type === "SCRATCH" && it.title) usedElsewhere.set(ideaKey(it.title), b.dayNumber);
  }
  const scratchIdeas = IDEAS_BY_TYPE("SCRATCH");
  // Temps réel : bons des autres cases (enregistrés) + ceux de cette case en cours de saisie
  const hereKeys = new Set(slots.filter((sl): sl is Slot => !!sl && sl.type === "SCRATCH" && !!sl.title).map((sl) => ideaKey(sl.title)));
  const usedKeys = new Set([...usedElsewhere.keys(), ...hereKeys]);
  const usedCount = scratchIdeas.filter((i) => usedKeys.has(ideaKey(i.title))).length;
  const remaining = scratchIdeas.length - usedCount;
  const currentUsedIn = type === "SCRATCH" ? usedElsewhere.get(ideaKey(title)) : undefined;

  const pickIdea = () => {
    let idea = randomIdea(type, lastIdea);
    if (type === "SCRATCH") {
      const free = scratchIdeas.filter((i) => !usedElsewhere.has(ideaKey(i.title)) && `${i.title}|${i.message}` !== lastIdea);
      if (free.length) idea = free[Math.floor(Math.random() * free.length)];
    }
    setLastIdea(`${idea.title}|${idea.message}`);
    update({ title: idea.title, message: idea.message });
    setScratchKey((k) => k + 1);
  };

  const onPhoto = async (file?: File) => {
    if (!file) return;
    setError(null);
    update({ photoUrl: URL.createObjectURL(file) }); // aperçu immédiat
    setBusy(true);
    try {
      const small = await compressImage(file);
      update({ photoUrl: await upload(slug, token, small, small.name) });
    } catch (e) {
      update({ photoUrl: null });
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const save = async (next?: number) => {
    setSaving(true);
    setError(null);
    try {
      const saved = await api<DayBoxDTO>(`/api/calendars/${slug}/days/${box.dayNumber}`, {
        method: "PUT",
        token,
        body: JSON.stringify({ ...slotPayload(slots[0]), second: slots[1] ? slotPayload(slots[1]) : null, hint }),
      });
      onSaved(saved);
      if (next) onNavigate(next);
      else onClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const ph = placeholders[type];

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 260 }}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-lg flex-col rounded-t-3xl bg-paper shadow-2xl sm:rounded-3xl"
      >
        <header className="flex items-center justify-between border-b border-line px-5 py-3">
          <div className="flex items-center gap-1">
            <button disabled={box.dayNumber <= 1} onClick={() => save(box.dayNumber - 1)} className="rounded-full p-1.5 disabled:opacity-30" aria-label="Case précédente">
              <ChevronLeft size={20} />
            </button>
            <h2 className="font-display text-xl font-semibold">Case {box.dayNumber}</h2>
            <button disabled={box.dayNumber >= 24} onClick={() => save(box.dayNumber + 1)} className="rounded-full p-1.5 disabled:opacity-30" aria-label="Case suivante">
              <ChevronRight size={20} />
            </button>
          </div>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-line" aria-label="Fermer"><X size={20} /></button>
        </header>

        <div className="space-y-4 overflow-y-auto px-5 py-4">
          {box.isOpened && (
            <p className="rounded-xl bg-gold-soft p-3 text-sm">✨ Cette case a déjà été ouverte. Si tu la modifies, elle se « rallumera » et le destinataire pourra la rouvrir pour voir le nouveau contenu.</p>
          )}
          {box.reply && (
            <p className="rounded-xl bg-fir-soft p-3 text-sm">💌 <strong>Sa réponse :</strong> {box.reply}</p>
          )}
          <label className="block text-xs font-semibold text-ink/60">
            💡 Indice visible avant l&apos;ouverture (facultatif)
            <input className="input mt-1 text-base font-normal text-ink" value={hint} maxLength={60} placeholder="Ex : ça se mange… 😋" onChange={(e) => setHint(e.target.value)} />
          </label>
          <fieldset className="space-y-4 border-0 p-0">
            {/* Contenu 1 / Contenu 2 */}
            <div className="flex items-center gap-2">
              <div className="flex flex-1 gap-1.5 rounded-2xl bg-line/60 p-1">
                {[0, 1].map((i) => {
                  const exists = i === 0 || slots[1] !== null;
                  if (!exists) return null;
                  return (
                    <button
                      key={i}
                      onClick={() => setActive(i as 0 | 1)}
                      className={`flex-1 rounded-xl px-2 py-2 text-xs font-semibold transition ${active === i ? "bg-white text-terracotta shadow-soft" : "text-ink/60"}`}
                    >
                      Contenu {i + 1}
                    </button>
                  );
                })}
              </div>
              {slots[1] === null ? (
                <button
                  onClick={() => {
                    setSlots([slots[0], emptySlot()]);
                    setActive(1);
                  }}
                  className="btn btn-ghost !px-3 !py-2 !text-xs"
                >
                  <Plus size={14} /> 2ᵉ contenu
                </button>
              ) : (
                active === 1 && (
                  <button
                    onClick={() => {
                      setSlots([slots[0], null]);
                      setActive(0);
                    }}
                    className="btn btn-ghost !px-3 !py-2 !text-xs text-terracotta"
                  >
                    <Trash2 size={14} /> Retirer
                  </button>
                )
              )}
            </div>

            <div className="grid grid-cols-5 gap-1.5 rounded-2xl bg-line/60 p-1">
              {BOX_TYPES.map((t) => (
                <button
                  key={t}
                  onClick={() => update({ type: t })}
                  className={`relative flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-[11px] font-semibold transition ${
                    type === t ? "bg-white text-terracotta shadow-soft" : "text-ink/60"
                  }`}
                >
                  <TypeIcon type={t} size={18} />
                  {TYPE_LABELS[t]}
                </button>
              ))}
            </div>

            {type !== "SCRATCH" && (
              <button onClick={pickIdea} className="btn btn-ghost w-full border-dashed text-fir">
                <Shuffle size={16} /> Idée aléatoire
              </button>
            )}

            {type === "SCRATCH" && (
              <div className="rounded-2xl border border-line bg-white p-3">
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span>🎟️ Propositions à gratter</span>
                  <span className="rounded-full bg-fir px-2.5 py-0.5 text-xs text-white tabular-nums">{usedCount} / {scratchIdeas.length} utilisés</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
                  <div className="h-full rounded-full bg-terracotta transition-all" style={{ width: `${(usedCount / scratchIdeas.length) * 100}%` }} />
                </div>
                <p className="mt-1 text-xs text-ink/60">
                  <strong className="text-fir">{remaining} restants</strong> · en rouge : déjà choisis dans une autre case
                </p>
                <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto pr-1">
                  {scratchIdeas.map((i) => {
                    const k = ideaKey(i.title);
                    const used = usedElsewhere.get(k);
                    const here = hereKeys.has(k);
                    return (
                      <li key={i.title}>
                        <button
                          onClick={() => {
                            update({ title: i.title, message: i.message });
                            setScratchKey((n) => n + 1);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-left text-xs ${
                            used
                              ? "border-red-400 bg-red-50 text-red-700"
                              : here
                                ? "border-fir bg-fir-soft font-semibold text-fir"
                                : "border-line bg-paper text-ink hover:bg-gold-soft"
                          }`}
                        >
                          <span>{i.title}</span>
                          {used ? <span className="shrink-0 font-bold">🚨 déjà en case {used}</span> : here ? <span className="shrink-0">✓ choisi ici</span> : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            {currentUsedIn && (
              <p className="rounded-xl border border-red-300 bg-red-50 p-2 text-xs font-semibold text-red-700">
                ⚠️ Ce bon est déjà utilisé dans la case {currentUsedIn}.
              </p>
            )}

            <label className="block text-xs font-semibold text-ink/60">
              {type === "SCRATCH" ? "Nom du bon" : "Titre / question"}
              <input className="input mt-1 text-base font-normal text-ink" value={title} maxLength={120} placeholder={ph.title} onChange={(e) => update({ title: e.target.value })} />
            </label>

            {type === "PHOTO" && (
              <div>
                {photoUrl ? (
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photoUrl} alt="Aperçu" className="max-h-64 w-full rounded-2xl border border-line object-cover" />
                    <button onClick={() => update({ photoUrl: null })} className="absolute right-2 top-2 rounded-full bg-white p-2 shadow-soft" aria-label="Retirer la photo">
                      <Trash2 size={16} />
                    </button>
                    {busy && <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white/60 text-sm font-medium">Envoi…</div>}
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-gold bg-gold-soft/50 px-4 py-8 text-center text-sm text-ink/70">
                    <ImagePlus className="text-gold-dark" />
                    Choisir une photo (JPG, PNG, WebP — 8 Mo max)
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
                  </label>
                )}
              </div>
            )}

            {type === "VOICE" && (
              <VoiceRecorder
                key={active}
                currentUrl={voiceUrl}
                onRemove={() => update({ voiceUrl: null })}
                onUpload={async (blob) => {
                  const ext = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm";
                  update({ voiceUrl: await upload(slug, token, blob, `vocal.${ext}`) });
                }}
              />
            )}

            {type === "MUSIC" && (
              <label className="block text-xs font-semibold text-ink/60">
                Lien Spotify / YouTube (ou titre de la chanson)
                <input className="input mt-1 text-base font-normal text-ink" value={musicLink} maxLength={300} placeholder="https://open.spotify.com/track/…" onChange={(e) => update({ musicLink: e.target.value })} />
              </label>
            )}

            <label className="block text-xs font-semibold text-ink/60">
              {type === "SCRATCH" ? "Texte caché sous la pellicule dorée" : type === "NOTE" ? "Ton mot doux" : "Message"}
              <textarea
                className="input mt-1 min-h-[110px] text-base font-normal text-ink"
                value={message}
                maxLength={1500}
                placeholder={ph.message}
                onChange={(e) => update({ message: e.target.value })}
              />
            </label>

            {type === "SCRATCH" && (
              <div>
                <p className="mb-1 text-xs font-semibold text-ink/60">Aperçu (gratte pour tester)</p>
                <ScratchCard key={scratchKey + message} height={130} title={title} text={message || "Ton cadeau caché…"} />
              </div>
            )}
          </fieldset>
          {error && <p className="text-sm text-terracotta">{error}</p>}
        </div>

        <footer className="border-t border-line px-5 py-3">
          <button onClick={() => save()} disabled={saving || busy} className="btn btn-primary w-full">
            {saving ? "Enregistrement…" : "Enregistrer la case"}
          </button>
        </footer>
      </motion.div>
    </motion.div>
  );
}
