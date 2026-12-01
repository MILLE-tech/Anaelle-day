import { Check, Gift, Mic, PenLine, Send, X } from "lucide-react";
import CreateButton from "@/components/CreateButton";
import DemoGrid from "@/components/DemoGrid";
import Faq from "@/components/Faq";

const STEPS = [
  { icon: PenLine, title: "Remplis tes 24 cases", text: "On te propose des idées toutes prêtes : mots doux, photos, vocaux, bons à gratter, musiques." },
  { icon: Gift, title: "Publie et offre", text: "Choisis ta formule, publie en un clic et partage le lien (ou une carte QR code imprimée)." },
  { icon: Send, title: "Il/elle ouvre chaque jour", text: "Une case par jour, du 1er au 24 décembre. Pas de triche possible, pas de compte à créer." },
];

const COMPARE = [
  ["Fait-maison", "Digital Petites Cases"],
  ["Des heures de bricolage et de découpage", "Prêt en 15 minutes, idées incluses"],
  ["Pas de voix ni de musique", "Vocaux, musiques et bons à gratter"],
  ["Il faut être présent pour l'offrir", "À distance, par un simple lien"],
  ["Cases ouvertes en avance (tentation !)", "Verrouillage jour par jour, vraiment"],
  ["Rien ne se garde", "Souvenirs à conserver, modifiables"],
];

export default function Home() {
  return (
    <main className="paper-texture">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
        <span className="font-display text-2xl font-semibold text-terracotta">Petites Cases</span>
        <a href="#tarifs" className="text-sm font-semibold text-fir">Tarifs</a>
      </header>

      <section className="mx-auto max-w-3xl px-5 pb-14 pt-8 text-center">
        <p className="mx-auto mb-4 inline-block rounded-full bg-gold-soft px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-gold-dark">Calendrier de l&apos;Avent digital</p>
        <h1 className="font-display text-4xl font-semibold leading-[1.1] text-ink sm:text-6xl">
          Offre-lui <span className="text-terracotta">24 petites surprises</span> jusqu&apos;à Noël
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-ink/70">
          Mots doux, photos souvenirs, vocaux, bons à gratter… Crée un calendrier de l&apos;Avent personnalisé en quelques minutes, sans compte, et partage-le d&apos;un simple lien.
        </p>
        <div className="mt-8"><CreateButton /></div>
        <p className="mt-3 text-sm text-ink/50">Sans inscription · Idées pré-remplies · Dès 4,99 €</p>
      </section>

      <section className="mx-auto max-w-3xl px-5 pb-16">
        <h2 className="mb-1 text-center font-display text-3xl font-semibold text-fir">Essaie une case</h2>
        <p className="mb-6 text-center text-ink/70">Voilà ce que ton destinataire découvrira.</p>
        <DemoGrid />
      </section>

      <section className="bg-fir py-16 text-white">
        <div className="mx-auto max-w-4xl px-5">
          <h2 className="text-center font-display text-3xl font-semibold">Comment ça marche</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.title} className="rounded-3xl bg-white/10 p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gold text-fir"><s.icon size={22} /></div>
                <p className="text-xs font-semibold uppercase tracking-widest text-gold">Étape {i + 1}</p>
                <h3 className="mt-1 text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-white/75">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-16">
        <h2 className="mb-8 text-center font-display text-3xl font-semibold text-fir">Fait-maison vs digital</h2>
        <div className="overflow-hidden rounded-3xl border border-line bg-white">
          <div className="grid grid-cols-2 bg-line/50 text-sm font-semibold">
            <div className="flex items-center gap-2 p-4 text-ink/60"><X size={16} /> {COMPARE[0][0]}</div>
            <div className="flex items-center gap-2 bg-terracotta p-4 text-white"><Check size={16} /> {COMPARE[0][1]}</div>
          </div>
          {COMPARE.slice(1).map(([a, b]) => (
            <div key={a} className="grid grid-cols-2 border-t border-line text-sm">
              <div className="p-4 text-ink/60">{a}</div>
              <div className="bg-terracotta-soft/40 p-4 font-medium">{b}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="tarifs" className="mx-auto max-w-3xl px-5 pb-16">
        <h2 className="mb-2 text-center font-display text-3xl font-semibold text-fir">Une tarification claire</h2>
        <p className="mb-8 text-center text-ink/70">Un seul paiement, pas d&apos;abonnement. Crée gratuitement, paie à la publication.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="card p-6">
            <h3 className="font-display text-2xl font-semibold">Essentiel</h3>
            <p className="mt-1 font-display text-4xl font-semibold text-terracotta">4,99 €</p>
            <ul className="mt-4 space-y-2 text-sm">
              {["24 cases personnalisées", "Mots doux, photos, vocaux", "Bons à gratter interactifs", "Lien de partage + WhatsApp"].map((f) => (
                <li key={f} className="flex gap-2"><Check size={16} className="mt-0.5 text-fir" /> {f}</li>
              ))}
            </ul>
          </div>
          <div className="relative rounded-3xl border-2 border-terracotta bg-white p-6 shadow-soft">
            <span className="absolute -top-3 right-5 rounded-full bg-gold px-3 py-1 text-xs font-bold">Recommandé</span>
            <h3 className="font-display text-2xl font-semibold">Premium</h3>
            <p className="mt-1 font-display text-4xl font-semibold text-terracotta">7,99 €</p>
            <ul className="mt-4 space-y-2 text-sm">
              {["Tout l'Essentiel", "Chansons dédicacées Spotify / YouTube", "Carte cadeau avec QR code imprimable", "Idéale à glisser sous le sapin"].map((f) => (
                <li key={f} className="flex gap-2"><Check size={16} className="mt-0.5 text-fir" /> {f}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-8 text-center"><CreateButton label="Commencer gratuitement" /></div>
      </section>

      <section className="mx-auto max-w-2xl px-5 pb-20">
        <h2 className="mb-6 text-center font-display text-3xl font-semibold text-fir">Questions fréquentes</h2>
        <Faq />
      </section>

      <footer className="border-t border-line py-8 text-center text-sm text-ink/50">
        <span className="inline-flex items-center gap-1"><Mic size={14} /> Fait avec amour pour Noël · Projet de démonstration (paiement simulé)</span>
      </footer>
    </main>
  );
}
