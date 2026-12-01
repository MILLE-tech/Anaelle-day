"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ImagePlus, Shuffle, Trash2, X } from "lucide-react";
import { api } from "@/lib/client";
import { randomIdea } from "@/lib/ideas";
import { BOX_TYPES, TYPE_LABELS, type BoxType, type DayBoxDTO } from "@/lib/types";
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

interface Props {
  slug: string;
  token: string;
  box: DayBoxDTO;
  onClose: () => void;
  onSaved: (b: DayBoxDTO) => void;
  onNavigate: (day: number) => void;
}

export default function DayEditor({ slug, token, box, onClose, onSaved, onNavigate }: Props) {
  const [type, setType] = useState<BoxType>(box.type);
  const [title, setTitle] = useState(box.title ?? "");
  const [message, setMessage] = useState(box.message ?? "");
  const [photoUrl, setPhotoUrl] = useState<string | null>(box.type === "PHOTO" ? box.mediaUrl : null);
  const [voiceUrl, setVoiceUrl] = useState<string | null>(box.type === "VOICE" ? box.mediaUrl : null);
  const [musicLink, setMusicLink] = useState(box.musicLink ?? "");
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastIdea, setLastIdea] = useState<string>();
  const [scratchKey, setScratchKey] = useState(0);

  const pickIdea = () => {
    // On pioche dans le type de l'onglet courant (toutes catégories pour le mot doux/question)
    const idea = randomIdea(type, lastIdea);
    setLastIdea(`${idea.title}|${idea.message}`);
    setTitle(idea.title);
    setMessage(idea.message);
    setScratchKey((k) => k + 1);
  };

  const onPhoto = async (file?: File) => {
    if (!file) return;
    setError(null);
    setPhotoUrl(URL.createObjectURL(file)); // aperçu immédiat
    setBusy(true);
    try {
      const small = await compressImage(file);
      setPhotoUrl(await upload(slug, token, small, small.name));
    } catch (e) {
      setPhotoUrl(null);
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const save = async (next?: number) => {
    if (box.isOpened) return next ? onNavigate(next) : onClose();
    setSaving(true);
    setError(null);
    const mediaUrl = type === "PHOTO" ? photoUrl : type === "VOICE" ? voiceUrl : null;
    try {
      const saved = await api<DayBoxDTO>(`/api/calendars/${slug}/days/${box.dayNumber}`, {
        method: "PUT",
        token,
        body: JSON.stringify({
          type,
          title,
          message,
          mediaUrl: mediaUrl && mediaUrl.startsWith("blob:") ? null : mediaUrl,
          musicLink: type === "MUSIC" ? musicLink : null,
        }),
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
            <p className="rounded-xl bg-gold-soft p-3 text-sm">🔒 Cette case a déjà été ouverte par le destinataire : elle ne peut plus être modifiée.</p>
          )}
          <fieldset disabled={box.isOpened} className="space-y-4 border-0 p-0">
          <div className="grid grid-cols-5 gap-1.5 rounded-2xl bg-line/60 p-1">
            {BOX_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`relative flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-[11px] font-semibold transition ${
                  type === t ? "bg-white text-terracotta shadow-soft" : "text-ink/60"
                }`}
              >
                <TypeIcon type={t} size={18} />
                {TYPE_LABELS[t]}
              </button>
            ))}
          </div>

          <button onClick={pickIdea} className="btn btn-ghost w-full border-dashed text-fir">
            <Shuffle size={16} /> Idée aléatoire
          </button>

          <label className="block text-xs font-semibold text-ink/60">
            {type === "SCRATCH" ? "Nom du bon" : "Titre / question"}
            <input className="input mt-1 text-base font-normal text-ink" value={title} maxLength={120} placeholder={ph.title} onChange={(e) => setTitle(e.target.value)} />
          </label>

          {type === "PHOTO" && (
            <div>
              {photoUrl ? (
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photoUrl} alt="Aperçu" className="max-h-64 w-full rounded-2xl border border-line object-cover" />
                  <button onClick={() => setPhotoUrl(null)} className="absolute right-2 top-2 rounded-full bg-white p-2 shadow-soft" aria-label="Retirer la photo">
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
              currentUrl={voiceUrl}
              onRemove={() => setVoiceUrl(null)}
              onUpload={async (blob) => {
                const ext = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm";
                setVoiceUrl(await upload(slug, token, blob, `vocal.${ext}`));
              }}
            />
          )}

          {type === "MUSIC" && (
            <label className="block text-xs font-semibold text-ink/60">
              Lien Spotify / YouTube (ou titre de la chanson)
              <input className="input mt-1 text-base font-normal text-ink" value={musicLink} maxLength={300} placeholder="https://open.spotify.com/track/…" onChange={(e) => setMusicLink(e.target.value)} />
            </label>
          )}

          <label className="block text-xs font-semibold text-ink/60">
            {type === "SCRATCH" ? "Texte caché sous la pellicule dorée" : type === "NOTE" ? "Ton mot doux" : "Message"}
            <textarea
              className="input mt-1 min-h-[110px] text-base font-normal text-ink"
              value={message}
              maxLength={1500}
              placeholder={ph.message}
              onChange={(e) => setMessage(e.target.value)}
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
            {box.isOpened ? "Fermer" : saving ? "Enregistrement…" : "Enregistrer la case"}
          </button>
        </footer>
      </motion.div>
    </motion.div>
  );
}
