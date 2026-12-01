import type { BoxType } from "./types";

export interface Idea {
  type: BoxType;
  title: string;
  message: string;
}

export const IDEAS: Idea[] = [
  // --- Mots doux ---
  { type: "NOTE", title: "Un petit mot du matin", message: "Rien que pour te dire que tu rends mes journées plus lumineuses. Belle journée à toi !" },
  { type: "NOTE", title: "Ce que j'aime chez toi", message: "J'adore ta façon de rire aux éclats, même quand la blague est nulle. Ne change jamais." },
  { type: "NOTE", title: "Merci", message: "Merci d'être toujours là, dans les bons moments comme dans les moins bons. Ça compte énormément." },
  { type: "NOTE", title: "Un souvenir à nous", message: "Je repense souvent à notre première vraie conversation. Je ne savais pas encore à quel point tu allais compter." },
  { type: "NOTE", title: "Tu m'inspires", message: "Ta force tranquille m'inspire tous les jours. Je suis fier(e) de toi, vraiment." },
  { type: "NOTE", title: "Une promesse", message: "Je te promets plus de balades, plus de fous rires et encore plus de chocolat chaud l'an prochain." },
  { type: "NOTE", title: "Pense à toi", message: "Aujourd'hui, prends un moment pour toi : un thé, une chanson, un grand souffle. Tu le mérites." },
  { type: "NOTE", title: "Mon plus beau cadeau", message: "Le plus beau cadeau de cette année, c'est de t'avoir à mes côtés." },
  { type: "NOTE", title: "Un compliment", message: "Tu as un talent fou pour faire sentir les gens importants. C'est une vraie magie." },
  { type: "NOTE", title: "Petit défi du jour", message: "Aujourd'hui, envoie un message à quelqu'un que tu n'as pas vu depuis longtemps. Ça lui fera plaisir !" },
  { type: "NOTE", title: "Ton sourire", message: "Ton sourire est ma décoration de Noël préférée. Pas besoin de guirlandes." },
  { type: "NOTE", title: "Je t'aime parce que…", message: "…tu me comprends sans que j'aie besoin de tout expliquer. C'est rare et précieux." },
  { type: "NOTE", title: "Un vœu pour toi", message: "Je te souhaite une année pleine de belles surprises, de douceur et de projets qui te ressemblent." },
  { type: "NOTE", title: "Notre blague", message: "Rien qu'en pensant à « notre » blague, je ris encore. Tu sais de laquelle je parle 😉" },
  { type: "NOTE", title: "Fier(e) de toi", message: "Regarde tout le chemin parcouru cette année. Tu peux être incroyablement fier(e) de toi." },
  { type: "NOTE", title: "Rendez-vous cocooning", message: "Ce soir : plaid, film de Noël et chocolat chaud. Je m'occupe de tout, tu n'as qu'à venir." },
  { type: "NOTE", title: "Ma chanson pour toi", message: "Quand j'entends cette chanson, je pense à toi. Écoute-la en repensant à nos meilleurs moments." },
  { type: "NOTE", title: "Une qualité cachée", message: "Tu ne t'en rends pas compte, mais ta bienveillance change l'ambiance de chaque pièce où tu entres." },
  { type: "NOTE", title: "À bientôt", message: "Plus que quelques jours avant Noël. J'ai hâte de te retrouver et de te serrer fort." },
  { type: "NOTE", title: "Une pensée douce", message: "Si cette journée est dure, souviens-toi que quelqu'un pense très fort à toi. Moi." },

  // --- Questions couple / amis ---
  { type: "NOTE", title: "Question du jour", message: "Quel est ton plus beau souvenir de nous deux, et pourquoi ? Réponds-moi ce soir !" },
  { type: "NOTE", title: "Question du jour", message: "Si on pouvait partir demain n'importe où, tu choisirais quelle destination ?" },
  { type: "NOTE", title: "Question du jour", message: "Quel est le petit détail que je fais sans m'en rendre compte et que tu adores ?" },
  { type: "NOTE", title: "Question du jour", message: "Quel film de Noël pourrait-on revoir toute notre vie sans jamais se lasser ?" },
  { type: "NOTE", title: "Question du jour", message: "Quel est ton rêve le plus fou pour l'année prochaine ?" },
  { type: "NOTE", title: "Question du jour", message: "Quelle est la chose que tu aimerais qu'on fasse ensemble avant la fin de l'hiver ?" },
  { type: "NOTE", title: "Question du jour", message: "Quel est ton plat de fête préféré de tous les temps ?" },
  { type: "NOTE", title: "Question du jour", message: "Si tu devais décrire notre amitié en trois mots, ce seraient lesquels ?" },
  { type: "NOTE", title: "Question du jour", message: "Quel est le meilleur cadeau que tu aies jamais reçu ?" },
  { type: "NOTE", title: "Question du jour", message: "Quelle tradition de Noël voudrais-tu qu'on invente tous les deux ?" },
  { type: "NOTE", title: "Question du jour", message: "Quel moment de cette année t'a le plus fait sourire ?" },
  { type: "NOTE", title: "Question du jour", message: "Quelle est ta plus belle surprise de l'année ?" },

  // --- Bons à gratter ---
  { type: "SCRATCH", title: "Bon pour un massage", message: "Un massage de 20 minutes, huile chaude et playlist douce incluses 💆" },
  { type: "SCRATCH", title: "Bon pour un petit-déjeuner au lit", message: "Croissants, café et jus d'orange : servi au lit un week-end de ton choix 🥐" },
  { type: "SCRATCH", title: "Bon pour une soirée au choix", message: "Tu choisis le film, le resto ou le jeu. Je ne discute pas !" },
  { type: "SCRATCH", title: "Bon pour un câlin illimité", message: "Valable à tout moment, sans date d'expiration. Merci de présenter ce bon avec un sourire 🤗" },
  { type: "SCRATCH", title: "Bon pour un dîner maison", message: "Je cuisine ton plat préféré, tu n'as rien à faire 🍝" },
  { type: "SCRATCH", title: "Bon pour une journée sans corvées", message: "Aujourd'hui (ou un jour de ton choix), je m'occupe de tout : vaisselle, courses, ménage." },
  { type: "SCRATCH", title: "Bon pour un week-end surprise", message: "Prépare ta valise, je m'occupe de l'organisation ✈️" },
  { type: "SCRATCH", title: "Bon pour un chocolat chaud", message: "Le meilleur chocolat chaud de la ville, offert avec chantilly et guimauves ☕" },
  { type: "SCRATCH", title: "Bon pour un fou rire garanti", message: "Soirée jeux de société, perdant désigné pour la vaisselle 😄" },
  { type: "SCRATCH", title: "Bon pour une balade", message: "Une balade en pleine nature, thermos de thé et gâteaux dans le sac 🌲" },
  { type: "SCRATCH", title: "Bon pour une séance cinéma", message: "Une place de cinéma + popcorn géant, c'est cadeau 🍿" },
  { type: "SCRATCH", title: "Bon pour une grasse matinée", message: "Je gère tout le matin, tu dors aussi longtemps que tu veux 😴" },
  { type: "SCRATCH", title: "Bon pour un cadeau mystère", message: "Un petit cadeau surprise t'attend… demande-le-moi pour le découvrir 🎁" },
  { type: "SCRATCH", title: "Bon pour une soirée karaoké", message: "On chante tous nos tubes préférés, sans jugement (ou presque) 🎤" },
  { type: "SCRATCH", title: "Bon pour un dessert", message: "Je prépare le dessert de ton choix : tarte, fondant ou crêpes 🍰" },

  // --- Photo / Vocal / Musique (prompts) ---
  { type: "PHOTO", title: "Notre plus beau souvenir", message: "Ajoute une photo d'un moment qui te rend heureux(se) quand tu y repenses." },
  { type: "PHOTO", title: "Ça me fait sourire", message: "Une photo qui nous ressemble, pour te rappeler à quel point on rigole bien ensemble." },
  { type: "PHOTO", title: "Souvenir d'été", message: "Un petit retour au soleil, histoire de se réchauffer en plein hiver ☀️" },
  { type: "PHOTO", title: "Toi, tout simplement", message: "Ma photo préférée de toi. Je ne m'en lasse pas." },
  { type: "VOICE", title: "Un message rien que pour toi", message: "Écoute ce petit mot enregistré à ton intention." },
  { type: "VOICE", title: "Ma voix pour te réchauffer", message: "Un petit vocal pour te souhaiter une très belle journée." },
  { type: "VOICE", title: "Joyeux Noël en avance", message: "Ferme les yeux, mets tes écouteurs et écoute-moi." },
  { type: "MUSIC", title: "Notre chanson", message: "Celle qui me fait penser à toi à chaque fois qu'elle passe." },
  { type: "MUSIC", title: "La chanson qui réchauffe", message: "À écouter sous un plaid avec un thé brûlant 🎶" },
  { type: "MUSIC", title: "Pour danser dans le salon", message: "Monte le son : cette chanson est faite pour qu'on danse ensemble 💃" },
];

export const IDEAS_BY_TYPE = (t: BoxType) => IDEAS.filter((i) => i.type === t);

/** Idée aléatoire (optionnellement d'un type donné). */
export function randomIdea(type?: BoxType, avoidTitle?: string): Idea {
  const pool = type ? IDEAS_BY_TYPE(type) : IDEAS;
  const filtered = pool.filter((i) => `${i.title}|${i.message}` !== avoidTitle);
  const list = filtered.length ? filtered : pool;
  return list[Math.floor(Math.random() * list.length)];
}

/** 24 idées variées pour pré-remplir un brouillon. */
export function defaultDraftIdeas(): Idea[] {
  const note = IDEAS.filter((i) => i.type === "NOTE");
  const scratch = IDEAS_BY_TYPE("SCRATCH");
  const photo = IDEAS_BY_TYPE("PHOTO");
  const voice = IDEAS_BY_TYPE("VOICE");
  const music = IDEAS_BY_TYPE("MUSIC");
  const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
  const n = shuffle(note);
  const s = shuffle(scratch);
  const p = shuffle(photo);
  const v = shuffle(voice);
  const m = shuffle(music);
  // 24 cases : 11 notes, 6 bons à gratter, 3 photos, 2 vocaux, 2 musiques
  const plan: ("N" | "S" | "P" | "V" | "M")[] = [
    "N", "N", "S", "P", "N", "N", "V", "S", "N", "N", "M", "S",
    "N", "P", "S", "N", "V", "N", "S", "M", "N", "P", "S", "N",
  ];
  const idx = { N: 0, S: 0, P: 0, V: 0, M: 0 };
  const pools = { N: n, S: s, P: p, V: v, M: m };
  return plan.map((k) => {
    const pool = pools[k];
    return pool[idx[k]++ % pool.length];
  });
}
