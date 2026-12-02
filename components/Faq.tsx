"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

const ITEMS = [
  ["Faut-il créer un compte ?", "Non. Tu reçois un lien d'édition secret, conservé dans ton navigateur. Garde-le pour modifier ton calendrier plus tard, depuis n'importe quel appareil."],
  ["Mon destinataire peut-il tout ouvrir d'un coup ?", "Non. Le contenu des cases futures n'est jamais envoyé à son téléphone : même en inspectant le réseau, impossible de tricher. Chaque case s'ouvre le bon jour de décembre, dans son fuseau horaire."],
  ["Quels types de cases puis-je créer ?", "Des mots doux, des photos, des notes vocales (60 secondes), des bons à gratter à gratter au doigt, et des chansons dédicacées Spotify ou YouTube."],
  ["Puis-je modifier le calendrier après publication ?", "Oui, à tout moment avec ton lien d'édition. Si tu modifies une case déjà ouverte, elle se rallume pour que le destinataire la rouvre."],
  ["Comment l'offrir ?", "Envoie le lien par WhatsApp, SMS ou mail. Imprime une jolie carte cadeau avec un QR code à glisser sous le sapin."],
  ["Est-ce vraiment gratuit ?", "Oui : création, publication, musiques et carte QR code imprimable sont gratuits, sans compte."],
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
      {ITEMS.map(([q, a], i) => (
        <div key={q}>
          <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold" aria-expanded={open === i}>
            {q}
            <ChevronDown size={20} className={`shrink-0 transition-transform ${open === i ? "rotate-180" : ""}`} />
          </button>
          <div className={`grid transition-all duration-300 ${open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
            <div className="overflow-hidden">
              <p className="px-5 pb-4 text-ink/70">{a}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
