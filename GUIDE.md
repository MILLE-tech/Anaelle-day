# Petites Cases — Guide complet (installation, utilisation, mise en ligne)

Calendrier de l'Avent digital : 24 cases numérotées (1 à 24 décembre) qui s'ouvrent jour après jour pour révéler une surprise (mot doux, photo, vocal, bon à gratter, musique). Sans compte, 100 % gratuit.

**Deux designs** : le **classique** (grille de volets, par défaut) et le **carnet scrapbook** (polaroïds, tickets, enveloppes…). Le destinataire change de design avec le bouton en haut à droite (le choix est mémorisé sur son téléphone).

## 1. Ce qu'il faut sur l'ordinateur
- **Node.js 20 ou plus récent** : https://nodejs.org (version LTS)
- Un navigateur récent (Chrome, Edge, Safari, Firefox)
- (Optionnel pour la mise en ligne) un compte **GitHub** et un compte **Railway**

Vérifier : ouvrir un terminal et taper `node -v` → doit afficher v20 ou plus.

## 2. Lancer en local
```bash
cd petites-cases          # le dossier du projet décompressé
npm install               # installe les dépendances (1 à 2 minutes)
npm run dev               # lance le site
```
Ouvrir **http://localhost:3000**. La base de données (`prisma/dev.db`) se crée toute seule.

## 3. Créer et remplir un calendrier
1. Page d'accueil → **Créer son calendrier** : 24 idées sont pré-remplies.
2. Renseigner le prénom du destinataire, le vôtre, le fuseau horaire.
3. Toucher une case pour la modifier (jusqu'à **2 contenus par case** : bouton « + 2ᵉ contenu », par exemple un mot doux puis un bon à gratter) : mot doux, photo, **vocal** (enregistrement dans le navigateur, max 60 s), **bon à gratter**, **musique** (lien Spotify/YouTube). Le bouton **Idée aléatoire** pioche dans ~95 idées.
4. **Prévisualiser** pour voir le calendrier comme le destinataire.
5. **Publier et offrir** → page de partage : lien à copier, bouton WhatsApp, carte cadeau avec QR code à imprimer.
6. 🔑 **Garder le lien d'édition** (bandeau en haut de l'éditeur) : sans compte, c'est la seule clé pour modifier le calendrier.

Le destinataire ne peut ouvrir que la case du jour (ou les précédentes) : le contenu des jours futurs n'est **jamais envoyé** à son téléphone.

La barre « Test » en bas (simulation de date) n'apparaît **que pour le créateur**.

## 4. Mettre en ligne sur Railway
Le lien `localhost` ne fonctionne que sur votre ordinateur : pour l'envoyer par WhatsApp, il faut héberger le site.

1. Mettre le projet sur **GitHub** (nouveau dépôt, y envoyer le code).
2. https://railway.com → connexion avec GitHub → **New Project → Deploy from GitHub repo** → choisir le dépôt (si absent : *Configure GitHub App* et autoriser le dépôt).
3. Sur le service : **Attach volume** → chemin de montage `/data`.
4. Onglet **Variables** :
   - `DATABASE_URL` = `file:/data/dev.db`
   - `UPLOAD_DIR` = `/data/uploads`
   - `ALLOW_DATE_SIMULATION` = `true`
5. **Settings → Networking → Generate Domain** → on obtient `https://xxxx.up.railway.app`.
6. Attendre que le déploiement soit vert, puis ouvrir l'adresse.
7. Créer le calendrier directement sur le site en ligne (ou copier un calendrier local, voir 5).

⚠️ Railway offre un crédit d'essai (≈ 5 $ / 30 jours), ensuite environ 5 $/mois. Sans volume `/data`, les données sont perdues à chaque redéploiement.

## 5. Copier un calendrier local vers le site en ligne
Local lancé (`npm run dev`), dans un autre terminal :
```bash
node scripts/migrate.mjs <slug> <editToken> https://xxxx.up.railway.app
```
`<slug>` et `<editToken>` se lisent dans le lien d'édition : `.../creer/<slug>?token=<editToken>`.
Le script affiche le nouveau lien d'édition et le lien à envoyer au destinataire.

## 6. Dépannage
| Problème | Solution |
|---|---|
| `DATABASE_URL not found` | Le fichier `.env` manque : copier `.env.example` en `.env` |
| `ECONNREFUSED :3000` | Lancer `npm run dev` avant la commande |
| Le micro ne marche pas | Autoriser le micro dans le navigateur (en ligne : site en https) |
| Calendrier perdu après redéploiement | Le volume `/data` n'est pas attaché |
| `git pull` bloqué par `package-lock.json` | `git checkout -- package-lock.json` puis `git pull` |

## 7. Technique
Next.js 14 (App Router) · TypeScript · Prisma + SQLite · Tailwind · framer-motion · canvas-confetti · qrcode.
Tests API : serveur lancé, puis `npm run test:api`.

## Nouveautés
- **3 designs** : Classique, Noël (fond vert, flocons/pains d'épices/cerfs qui tombent), Carnet. Le créateur choisit celui proposé par défaut (éditeur) ; le visiteur change avec les boutons du haut.
- **Case bonus** (grand cœur) : à activer et remplir dans l'éditeur, avec sa date/heure d'ouverture. Le contenu n'est jamais envoyé avant l'heure.
- **Indices** 💡 par case, **réponses** 💬 du destinataire (visibles dans l'éditeur), case du jour mise en avant, guirlande de progression, « J-N avant Noël », carillon + vibration (bouton son), rappel quotidien `.ics`, page « Revoir mes cases » imprimable en PDF.
- Les cases voisines ne sont jamais deux numéros consécutifs.
