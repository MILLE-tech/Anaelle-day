# Déployer sur Railway

## 1. Variables à définir
| Variable | Valeur |
|---|---|
| `DATABASE_URL` | `file:/data/dev.db` |
| `UPLOAD_DIR` | `/data/uploads` |
| `ALLOW_DATE_SIMULATION` | `true` (outil de test réservé au créateur) |

## 2. Volume persistant
Monter un volume sur `/data` : base SQLite et fichiers envoyés y sont stockés.
Sans volume, tout est perdu à chaque redéploiement.

## 3. Migrer un calendrier local
Application locale lancée (`npm run dev`) :
```bash
node scripts/migrate.mjs <slug> <editToken> https://TON-SITE.up.railway.app
```
Le script affiche le nouveau lien d'édition et le lien destinataire.
