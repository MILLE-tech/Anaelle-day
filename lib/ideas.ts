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

  // --- Bons à gratter (extra) ---
  { type: "SCRATCH", title: "Bon pour un massage des pieds", message: "Dix minutes rien que pour tes pieds fatigués, crème douce incluse 🦶" },
  { type: "SCRATCH", title: "Bon pour une soirée pyjama", message: "Pyjamas, plaids, pop-corn et film de Noël : la soirée est organisée 🛋️" },
  { type: "SCRATCH", title: "Bon pour une glace", message: "La glace de ton choix, avec tous les toppings que tu veux 🍦" },
  { type: "SCRATCH", title: "Bon pour un pique-nique", message: "Panier garni, plaid et coin tranquille choisi par toi 🧺" },
  { type: "SCRATCH", title: "Bon pour un jeu de société", message: "Tu choisis le jeu et je te laisse même gagner (peut-être) 🎲" },
  { type: "SCRATCH", title: "Bon pour une séance photo", message: "On fait de belles photos de nous, tenue et lieu au choix 📸" },
  { type: "SCRATCH", title: "Bon pour un bain relaxant", message: "Bain moussant, bougies et musique douce, je prépare tout 🛁" },
  { type: "SCRATCH", title: "Bon pour une sortie resto", message: "Un restaurant de ton choix, c'est moi qui invite 🍽️" },
  { type: "SCRATCH", title: "Bon pour une soirée cinéma maison", message: "Projecteur, couverture et snacks : tu choisis le film 🎬" },
  { type: "SCRATCH", title: "Bon pour un câlin de 10 minutes", message: "Chronométré, sans interruption, sans téléphone 🤗" },
  { type: "SCRATCH", title: "Bon pour une chanson dédiée", message: "Une chanson choisie rien que pour toi, chantée (faux) en direct 🎶" },
  { type: "SCRATCH", title: "Bon pour une lettre d'amour", message: "Une vraie lettre manuscrite, à relire quand tu veux ✉️" },
  { type: "SCRATCH", title: "Bon pour un petit achat plaisir", message: "Je t'offre un petit objet de ton choix, jusqu'à un budget qu'on fixera 🛍️" },
  { type: "SCRATCH", title: "Bon pour un jour de pouvoir absolu", message: "Pendant 24 h, tes envies sont des ordres (dans la limite du raisonnable) 👑" },
  { type: "SCRATCH", title: "Bon pour un cours improvisé", message: "On teste ensemble une activité nouvelle : cuisine, danse, poterie… 🎨" },
  { type: "SCRATCH", title: "Bon pour une surprise au réveil", message: "Quelque chose t'attendra à ton réveil, ne pose pas de questions 🎁" },
  { type: "SCRATCH", title: "Bon pour une soirée sans écrans", message: "On se retrouve, on discute, on rit, rien d'autre 💬" },
  { type: "SCRATCH", title: "Bon pour un gâteau maison", message: "Un gâteau préparé avec amour (et un peu de farine partout) 🎂" },
  { type: "SCRATCH", title: "Bon pour une escapade d'une journée", message: "Je t'emmène quelque part, destination surprise 🚗" },
  { type: "SCRATCH", title: "Bon pour un coucher de soleil", message: "On regarde le coucher de soleil ensemble, thé chaud en main 🌅" },
  { type: "SCRATCH", title: "Bon pour un compliment par jour", message: "Pendant une semaine, un compliment sincère chaque jour 💛" },
  { type: "SCRATCH", title: "Bon pour une danse", message: "Un slow dans le salon, lumières éteintes, guirlandes allumées 💃" },
  { type: "SCRATCH", title: "Bon pour un massage du dos", message: "Un vrai massage du dos, avec la musique que tu aimes 💆" },
  { type: "SCRATCH", title: "Bon pour un brunch", message: "Brunch maison ou en ville, tu choisis 🥞" },
  { type: "SCRATCH", title: "Bon pour une nuit sous les étoiles", message: "On regarde les étoiles, couverture et chocolat chaud ✨" },
  { type: "SCRATCH", title: "Bon pour une marche au marché de Noël", message: "Vin chaud, churros et décorations : on flâne ensemble 🎄" },
  { type: "SCRATCH", title: "Bon pour un défi à deux", message: "Un petit défi rigolo : le perdant paie le prochain café 😎" },
  { type: "SCRATCH", title: "Bon pour un film de ton choix", message: "Aucun veto de ma part, même pour le 12ᵉ film de Noël 🎅" },
  { type: "SCRATCH", title: "Bon pour un album photo", message: "Je compose un petit album de nos plus beaux moments 📖" },
  { type: "SCRATCH", title: "Bon pour une soirée fondue", message: "Fromage fondu et bons moments en perspective 🧀" },
  { type: "SCRATCH", title: "Bon pour une promesse tenue", message: "Un truc que tu me demandes depuis longtemps : c'est le moment ✅" },
  { type: "SCRATCH", title: "Bon pour un tour de manège", message: "On retombe en enfance : fête foraine, barbe à papa incluse 🎠" },
  { type: "SCRATCH", title: "Bon pour une soirée café-livre", message: "Chacun son livre, chacun son café, ensemble sur le canapé 📚" },
  { type: "SCRATCH", title: "Bon pour une patinoire", message: "On teste la glisse ensemble (je tiens la rampe, promis) ⛸️" },
  { type: "SCRATCH", title: "Bon pour un massage des mains", message: "Crème, douceur et petites attentions pour tes mains 🤲" },
  { type: "SCRATCH", title: "Bon pour une nuit à l'hôtel", message: "Une nuit rien qu'à nous deux, réservation en cours 🏨" },
  { type: "SCRATCH", title: "Bon pour un apéro dînatoire", message: "Petits plats, boissons et musique, à ta convenance 🥂" },
  { type: "SCRATCH", title: "Bon pour un « oui » à tout", message: "Pendant une soirée, je dis oui à tout (ou presque) 😇" },
  { type: "SCRATCH", title: "Bon pour un vœu exaucé", message: "Un vœu raisonnable, exaucé dans l'année. Choisis bien ! 🌟" },

  // --- Bons à gratter (encore plus) ---
  { type: "SCRATCH", title: "Bon pour une soirée jeux vidéo", message: "Manettes en main, tu choisis le jeu et on joue jusqu'à pas d'heure 🎮" },
  { type: "SCRATCH", title: "Bon pour un petit-déjeuner anglais", message: "Œufs, bacon, haricots et thé : le grand jeu en pyjama 🍳" },
  { type: "SCRATCH", title: "Bon pour une randonnée", message: "Une belle rando avec vue, sandwichs et thermos de café ⛰️" },
  { type: "SCRATCH", title: "Bon pour un massage du cuir chevelu", message: "Dix minutes de pure détente, les yeux fermés 😌" },
  { type: "SCRATCH", title: "Bon pour un après-midi shopping", message: "On fait les boutiques ensemble, je porte les sacs 🛍️" },
  { type: "SCRATCH", title: "Bon pour un concert", message: "Deux places pour un concert de ton choix 🎸" },
  { type: "SCRATCH", title: "Bon pour une soirée jeu de cartes", message: "Belote, uno ou poker : le perdant fait le thé 🃏" },
  { type: "SCRATCH", title: "Bon pour un feu de cheminée", message: "Plaid, feu de bois (ou bougies) et chocolat chaud 🔥" },
  { type: "SCRATCH", title: "Bon pour un atelier créatif", message: "On crée quelque chose de nos mains, peinture, poterie ou bricolage 🎨" },
  { type: "SCRATCH", title: "Bon pour une grasse matinée à deux", message: "On reste au lit, on parle, on ne fait rien du tout 🛏️" },
  { type: "SCRATCH", title: "Bon pour un repas italien", message: "Pâtes fraîches, tiramisu et musique de la Dolce Vita 🍝" },
  { type: "SCRATCH", title: "Bon pour un repas japonais", message: "Sushis, thé vert et baguettes, on se régale 🍣" },
  { type: "SCRATCH", title: "Bon pour une crêpe party", message: "Je fais sauter les crêpes, tu choisis les garnitures 🥞" },
  { type: "SCRATCH", title: "Bon pour un jour de congé du vaisselier", message: "Une semaine sans vaisselle : c'est moi qui m'y colle 🍽️" },
  { type: "SCRATCH", title: "Bon pour un lever de soleil", message: "On se lève tôt pour un lever de soleil, croissants inclus 🌄" },
  { type: "SCRATCH", title: "Bon pour une soirée étoilée", message: "Plaid, thé chaud et carte du ciel : on cherche les constellations 🌌" },
  { type: "SCRATCH", title: "Bon pour un massage des épaules", message: "Un massage ciblé pour dénouer toutes les tensions 💪" },
  { type: "SCRATCH", title: "Bon pour une journée à la mer", message: "Balade sur la plage, embruns et glace au retour 🌊" },
  { type: "SCRATCH", title: "Bon pour une soirée vin chaud", message: "Vin chaud maison, épices et guirlandes allumées 🍷" },
  { type: "SCRATCH", title: "Bon pour une visite de musée", message: "On visite l'expo de ton choix, café offert à la sortie 🖼️" },
  { type: "SCRATCH", title: "Bon pour une cuisine à quatre mains", message: "On cuisine ensemble, tablier obligatoire 👩‍🍳" },
  { type: "SCRATCH", title: "Bon pour une soirée karaoké privé", message: "Micro, playlist et zéro jugement 🎤" },
  { type: "SCRATCH", title: "Bon pour un petit mot caché", message: "Un mot doux caché quelque part, à toi de le trouver 💌" },
  { type: "SCRATCH", title: "Bon pour un bouquet de fleurs", message: "Un bouquet de tes fleurs préférées, livré avec un sourire 💐" },
  { type: "SCRATCH", title: "Bon pour une journée pyjama", message: "On reste en pyjama toute la journée, c'est la règle 🧸" },
  { type: "SCRATCH", title: "Bon pour un pari gagné d'avance", message: "Tu as gagné le prochain pari qu'on fera. Je m'incline 🏆" },
  { type: "SCRATCH", title: "Bon pour une soirée raclette", message: "Fromage, charcuterie et patates à volonté 🧀" },
  { type: "SCRATCH", title: "Bon pour une balade en forêt", message: "On respire, on marche, on se retrouve 🌲" },
  { type: "SCRATCH", title: "Bon pour un petit voyage en train", message: "Un aller-retour vers une ville à explorer, billets offerts 🚆" },
  { type: "SCRATCH", title: "Bon pour un massage aux huiles essentielles", message: "Odeurs douces, mains chaudes, détente garantie 🌿" },
  { type: "SCRATCH", title: "Bon pour une soirée jeux de société", message: "Au programme : fous rires et mauvaise foi 🎲" },
  { type: "SCRATCH", title: "Bon pour un après-midi sans téléphone", message: "On range les écrans et on profite l'un de l'autre 📵" },
  { type: "SCRATCH", title: "Bon pour un gâteau d'anniversaire en avance", message: "Un gâteau rien que pour toi, sans occasion particulière 🎂" },
  { type: "SCRATCH", title: "Bon pour une séance de ciné en plein air", message: "Plaid, popcorn et étoiles : cinéma sous le ciel 🌙" },
  { type: "SCRATCH", title: "Bon pour un jour sans rien décider", message: "Je décide de tout aujourd'hui, tu te laisses porter 🌈" },
  { type: "SCRATCH", title: "Bon pour une nouvelle tenue", message: "On choisit ensemble une tenue qui te met en valeur 👗" },
  { type: "SCRATCH", title: "Bon pour une soirée bougies", message: "Lumières éteintes, bougies allumées, ambiance garantie 🕯️" },
  { type: "SCRATCH", title: "Bon pour un chocolat chaud à la chantilly", message: "Le chocolat chaud le plus gourmand de ta vie 🍫" },
  { type: "SCRATCH", title: "Bon pour un coup de fil de 1 heure", message: "Une heure d'appel rien que pour toi, sans interruption 📞" },
  { type: "SCRATCH", title: "Bon pour une dédicace", message: "Je te dédie un moment, un texte ou une chanson 🎵" },
  { type: "SCRATCH", title: "Bon pour un mini-golf", message: "On joue au mini-golf : le perdant offre une glace ⛳" },
  { type: "SCRATCH", title: "Bon pour un parc d'attractions", message: "Frissons, manèges et barbe à papa 🎢" },
  { type: "SCRATCH", title: "Bon pour une soirée cocktails", message: "Je prépare des cocktails (avec ou sans alcool) à ta santé 🍹" },
  { type: "SCRATCH", title: "Bon pour une soirée fous rires", message: "On regarde des vidéos drôles jusqu'à avoir mal aux joues 😂" },
  { type: "SCRATCH", title: "Bon pour un livre choisi pour toi", message: "Un livre que j'ai choisi en pensant à toi 📚" },
  { type: "SCRATCH", title: "Bon pour une nuit de câlins", message: "Câlins, couvertures et films, la nuit s'annonce douce 🧸" },
  { type: "SCRATCH", title: "Bon pour un petit déjeuner en terrasse", message: "Café, tartines et soleil, on prend notre temps ☕" },
  { type: "SCRATCH", title: "Bon pour un « je t'aime » à voix haute", message: "Dit sincèrement, en te regardant dans les yeux ❤️" },
  { type: "SCRATCH", title: "Bon pour une surprise dans ta poche", message: "Quelque chose de sympa t'attend dans ta poche (cherche !) 🎁" },
  { type: "SCRATCH", title: "Bon pour un coucher tardif", message: "On reste debout tard, on discute et on rit 🌙" },
  { type: "SCRATCH", title: "Bon pour un jour de bonne humeur", message: "Je suis de bonne humeur toute la journée, pas de dispute possible 😄" },
  { type: "SCRATCH", title: "Bon pour un dîner aux chandelles", message: "Chandelles, plat mijoté et dessert fait maison 🕯️" },
  { type: "SCRATCH", title: "Bon pour une promenade en bord de rivière", message: "On marche, on parle, on respire 🌿" },
  { type: "SCRATCH", title: "Bon pour un cadeau fait main", message: "Un petit objet créé rien que pour toi ✂️" },
  { type: "SCRATCH", title: "Bon pour un atelier cuisine", message: "On prend un cours de cuisine à deux, dégustation à la fin 🍴" },
  { type: "SCRATCH", title: "Bon pour un tour de vélo", message: "Une balade à vélo, pique-nique dans le panier 🚴" },

  // --- Mots doux (extra) ---
  { type: "NOTE", title: "Ce que je préfère", message: "Ce que je préfère dans une journée, c'est le moment où je te retrouve." },
  { type: "NOTE", title: "Merci pour tout", message: "Merci pour les petites attentions que tu crois invisibles. Moi, je les vois toutes." },
  { type: "NOTE", title: "Notre premier souvenir", message: "Tu te souviens de notre tout premier fou rire ? Je n'ai jamais oublié." },
  { type: "NOTE", title: "Tu me rends meilleur(e)", message: "Avec toi, j'ai envie de devenir une meilleure version de moi-même." },
  { type: "NOTE", title: "Ma plus grande chance", message: "Si je devais refaire tous mes choix, je referais celui qui m'a menée(é) à toi." },
  { type: "NOTE", title: "Un vœu pour l'année", message: "L'an prochain, je veux plus de voyages improvisés, de dîners tardifs et de câlins sans raison." },
  { type: "NOTE", title: "Rien que toi", message: "Pas besoin de grand cadeau : ta présence est déjà ce que je souhaite le plus à Noël." },
  { type: "NOTE", title: "Ta force", message: "Tu as traversé des moments difficiles avec une grâce que j'admire. Tu es plus fort(e) que tu ne le crois." },
  { type: "NOTE", title: "Un secret", message: "Je n'ai jamais osé te le dire, mais tu es la première personne que j'appelle quand j'ai une bonne nouvelle." },
  { type: "NOTE", title: "Ta façon d'être", message: "Tu as cette façon unique de rendre les choses simples magiques. Garde-la." },
  { type: "NOTE", title: "Mission du jour", message: "Aujourd'hui, ta mission : t'accorder 10 minutes de pause, sans écran, avec quelque chose de bon." },
  { type: "NOTE", title: "Dans 10 ans", message: "Dans 10 ans, j'espère qu'on rira encore de nos souvenirs d'aujourd'hui, ensemble." },
  { type: "NOTE", title: "Ma plus belle découverte", message: "Te connaître, c'est la plus belle découverte que j'ai faite ces dernières années." },
  { type: "NOTE", title: "Un clin d'œil", message: "Si je te dis « ça va être légendaire », tu sais exactement de quoi je parle 😉" },
  { type: "NOTE", title: "Petit rappel", message: "Tu as le droit de te reposer, de douter et de recommencer. Je suis là, quoi qu'il arrive." },
  { type: "NOTE", title: "Question du jour", message: "Quelle est la chanson qui te rappelle le plus notre histoire ?" },
  { type: "NOTE", title: "Question du jour", message: "Si on devait ouvrir un petit café ensemble, comment l'appellerait-on ?" },
  { type: "NOTE", title: "Question du jour", message: "Quel est le plus beau compliment qu'on t'ait jamais fait ?" },
  { type: "NOTE", title: "Question du jour", message: "Quel petit plaisir simple te rend instantanément heureux(se) ?" },
  { type: "NOTE", title: "Question du jour", message: "Quel endroit du monde rêves-tu de me montrer ?" },
  { type: "NOTE", title: "Question du jour", message: "Quelle a été ta première impression de moi ? Sois honnête !" },
  { type: "NOTE", title: "Question du jour", message: "Si tu pouvais revivre une seule journée avec moi, laquelle choisirais-tu ?" },

  // --- Bons à gratter (extra) ---
  { type: "SCRATCH", title: "Bon pour une soirée pizza & film", message: "Pizza maison, plaid et film choisi par toi, sans négociation 🍕" },
  { type: "SCRATCH", title: "Bon pour un jour « oui à tout »", message: "Pendant 24 h, je dis oui à toutes tes envies (raisonnables) 😄" },
  { type: "SCRATCH", title: "Bon pour une lettre manuscrite", message: "Une vraie lettre écrite à la main, rien que pour toi, à garder précieusement ✉️" },
  { type: "SCRATCH", title: "Bon pour un cours de cuisine à deux", message: "On cuisine ensemble une recette que tu choisis 👩‍🍳" },
  { type: "SCRATCH", title: "Bon pour une chasse au trésor", message: "Une petite chasse au trésor avec indices et récompense à la clé 🗺️" },
  { type: "SCRATCH", title: "Bon pour le choix de la musique", message: "Tu es le DJ de la voiture pendant tout un trajet, sans protester 🎶" },
  { type: "SCRATCH", title: "Bon pour un resto à ton choix", message: "Tu choisis le restaurant, j'invite 🍽️" },
  { type: "SCRATCH", title: "Bon pour une nuit d'étoiles", message: "Plaid, thé chaud et ciel étoilé : une soirée à regarder les étoiles ✨" },
  { type: "SCRATCH", title: "Bon pour un coup de main", message: "Un projet qui traîne ? Je viens t'aider jusqu'au bout, c'est promis 🛠️" },
  { type: "SCRATCH", title: "Bon pour un fou rire", message: "On regarde nos vieilles photos et on rit jusqu'aux larmes 😂" },
  { type: "SCRATCH", title: "Bon pour une activité surprise", message: "Une activité que tu n'as jamais faite : tu verras le jour J 🎢" },
  { type: "SCRATCH", title: "Bon pour une soirée sans téléphone", message: "Téléphones éteints, juste toi et moi, et une bonne conversation 📵" },
  { type: "SCRATCH", title: "Bon pour une gaufre ou une crêpe", message: "Crêpes ou gaufres, avec tous les toppings que tu veux 🥞" },
  { type: "SCRATCH", title: "Bon pour un week-end à la neige", message: "Chalet, chocolat chaud et balade en raquettes : valise prête ? ⛷️" },
  { type: "SCRATCH", title: "Bon pour une playlist", message: "Je te crée une playlist rien que pour toi, avec une explication pour chaque chanson 🎧" },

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

/** Clé de comparaison (titre sans accents/casse/ponctuation) pour repérer les bons déjà utilisés. */
export const ideaKey = (title: string | null | undefined) =>
  (title ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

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
