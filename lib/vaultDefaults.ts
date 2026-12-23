/** Exercices proposés par défaut (mot final « minuit » : 6 lettres = 6 exercices). */
export interface VaultExoInput { kind: string; prompt: string; answers: string; hint: string; data: string }
export const DEFAULT_VAULT_WORD = "minuit";
export const DEFAULT_VAULT_EXOS: VaultExoInput[] = [
 {
  "kind": "TEXT",
  "prompt": "🎄 Maths de Noël\nLe sapin a 3 rangées de 8 boules. Un quart des boules se casse en tombant, et on en rachète 2 pour compenser. Combien y a-t-il de boules à la fin ?",
  "answers": "20|vingt",
  "hint": "3 × 8 = 24, puis un quart de 24 se casse. Enlève-les, puis ajoute 2.",
  "data": ""
 },
 {
  "kind": "CROSSWORD",
  "prompt": "✏️ Mots croisés\nComplète la grille avec les définitions. Les cases dorées, lues dans l'ordre ①②③④⑤, forment le mot à écrire dans la case.",
  "answers": "porte",
  "hint": "Les 4 premières cases dorées sont dans le mot 1 horizontal (SPORT), sans le S.",
  "data": "{\"rows\": 5, \"cols\": 5, \"cells\": [[{\"t\": \"L\", \"n\": 1}, {\"t\": \"L\", \"k\": 1}, {\"t\": \"L\", \"n\": 2, \"k\": 2}, {\"t\": \"L\", \"k\": 3}, {\"t\": \"L\", \"n\": 3, \"k\": 4}], [{\"t\": \"L\"}, {\"t\": \"#\"}, {\"t\": \"L\"}, {\"t\": \"#\"}, {\"t\": \"L\"}], [{\"t\": \"L\", \"n\": 4}, {\"t\": \"L\"}, {\"t\": \"L\"}, {\"t\": \"L\", \"k\": 5}, {\"t\": \"L\"}], [{\"t\": \"L\"}, {\"t\": \"#\"}, {\"t\": \"L\"}, {\"t\": \"#\"}, {\"t\": \"L\"}], [{\"t\": \"L\", \"n\": 5}, {\"t\": \"L\"}, {\"t\": \"L\"}, {\"t\": \"L\"}, {\"t\": \"L\"}]], \"across\": [{\"n\": 1, \"text\": \"Ski, patinage, football… on en fait pour rester en forme\"}, {\"n\": 4, \"text\": \"Ce que l'on fait la nuit, les yeux fermés\"}, {\"n\": 5, \"text\": \"Texte écrit en vers\"}], \"down\": [{\"n\": 1, \"text\": \"Il adoucit la toux, ou la grenadine\"}, {\"n\": 2, \"text\": \"Il ___ la porte à ses invités (verbe)\"}, {\"n\": 3, \"text\": \"Dessert aux pommes ou au citron\"}]}"
 },
 {
  "kind": "ARROWS",
  "prompt": "➡️ Mots fléchés\nLes flèches indiquent où commence chaque mot. Les cases dorées, lues dans l'ordre, forment le mot à écrire.",
  "answers": "lune",
  "hint": "C'est ce qu'on voit briller dans le ciel la nuit de Noël.",
  "data": "{\"rows\": 5, \"cols\": 5, \"cells\": [[{\"t\": \"C\"}, {\"t\": \"C\", \"d\": \"___ toi, avec amour\"}, {\"t\": \"C\"}, {\"t\": \"C\", \"d\": \"Ils sont là dans les bons moments\"}, {\"t\": \"C\", \"d\": \"Le renne la ___ : le traîneau (verbe)\"}], [{\"t\": \"C\", \"r\": \"Le ___ de résistance du repas de Noël\"}, {\"t\": \"L\"}, {\"t\": \"L\", \"k\": 1}, {\"t\": \"L\"}, {\"t\": \"L\"}], [{\"t\": \"C\"}, {\"t\": \"L\"}, {\"t\": \"C\", \"r\": \"Note de musique\", \"d\": \"Sans vêtement\"}, {\"t\": \"L\"}, {\"t\": \"L\"}], [{\"t\": \"C\", \"r\": \"Joindre, rassembler\"}, {\"t\": \"L\", \"k\": 2}, {\"t\": \"L\", \"k\": 3}, {\"t\": \"L\"}, {\"t\": \"L\"}], [{\"t\": \"C\", \"r\": \"Astuce du renard\"}, {\"t\": \"L\"}, {\"t\": \"L\"}, {\"t\": \"L\"}, {\"t\": \"L\", \"k\": 4}]]}"
 },
 {
  "kind": "TEXT",
  "prompt": "🧩 Charade\nMon premier est un animal qui miaule.\nMon second coule du robinet.\nMon tout est une grande demeure de roi. Qui suis-je ?",
  "answers": "château|chateau|le château",
  "hint": "Mon premier : chat. Mon second : eau.",
  "data": ""
 },
 {
  "kind": "TEXT",
  "prompt": "🔤 Rébus (lis à voix haute)\n🛤️ + 👶\n1ᵉʳ : ce qu'on suit pour aller quelque part. 2ᵉ : « venue au monde » (au féminin). Mon tout : le Père Noël y passe pour livrer les cadeaux.",
  "answers": "cheminée|cheminee|la cheminée|une cheminée",
  "hint": "chemin + née.",
  "data": ""
 },
 {
  "kind": "WORDSEARCH",
  "prompt": "🔎 Mots mêlés\nTrouve les 8 mots cachés (dans tous les sens). Les lettres qui restent, lues de gauche à droite et de haut en bas, forment un mot de 10 lettres : écris-le.",
  "answers": "réveillons|reveillons",
  "hint": "C'est la fête du 24 au soir (au pluriel).",
  "data": "{\"grid\": [\"REVIUGU\", \"LUTINEA\", \"SEHCUBE\", \"AEGIEND\", \"PRENNEA\", \"IILLONC\", \"NBOULES\"], \"words\": [\"SAPIN\", \"CADEAU\", \"NEIGE\", \"RENNE\", \"BOULE\", \"LUTIN\", \"BUCHE\", \"GUI\"]}"
 }
];
