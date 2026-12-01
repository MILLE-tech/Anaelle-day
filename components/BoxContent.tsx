"use client";
import { ExternalLink, Music } from "lucide-react";
import ScratchCard from "./ScratchCard";
import AudioPlayer from "./AudioPlayer";
import type { BoxType } from "@/lib/types";

export interface BoxLike {
  type: BoxType;
  title: string | null;
  message: string | null;
  mediaUrl: string | null;
  musicLink: string | null;
}

const isUrl = (s: string | null) => !!s && /^https?:\/\//i.test(s.trim());

function platform(link: string): string {
  if (/spotify/i.test(link)) return "Spotify";
  if (/youtu/i.test(link)) return "YouTube";
  if (/deezer/i.test(link)) return "Deezer";
  return "le lien";
}

export default function BoxContent({ box, onScratch }: { box: BoxLike; onScratch?: () => void }) {
  const title = box.title?.trim();
  const message = box.message?.trim();
  return (
    <div className="space-y-4 text-center">
      {title && box.type !== "SCRATCH" && <h3 className="font-display text-2xl font-semibold leading-tight text-fir">{title}</h3>}

      {box.type === "PHOTO" && box.mediaUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={box.mediaUrl} alt={title || "Photo souvenir"} className="mx-auto max-h-[46vh] w-full rounded-2xl border-4 border-white object-cover shadow-soft" />
      )}

      {box.type === "VOICE" && box.mediaUrl && <AudioPlayer src={box.mediaUrl} />}

      {box.type === "SCRATCH" && (
        <ScratchCard title={title || "Ton bon cadeau"} text={message || "Une surprise t'attend !"} onReveal={onScratch} />
      )}

      {box.type === "MUSIC" && (
        <div className="rounded-2xl bg-fir p-4 text-left text-white">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold text-fir">
              <Music size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs uppercase tracking-wide text-white/60">Chanson dédicacée</p>
              <p className="truncate font-semibold">{!isUrl(box.musicLink) && box.musicLink ? box.musicLink : title || "Pour toi"}</p>
            </div>
          </div>
          {isUrl(box.musicLink) && (
            <a href={box.musicLink!} target="_blank" rel="noopener noreferrer" className="btn mt-3 w-full bg-white text-fir">
              <ExternalLink size={16} /> Écouter sur {platform(box.musicLink!)}
            </a>
          )}
        </div>
      )}

      {box.type !== "SCRATCH" && message && (
        <p className="whitespace-pre-line font-display text-lg leading-relaxed text-ink/90">{message}</p>
      )}
    </div>
  );
}
