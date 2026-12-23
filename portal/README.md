# Portail secret (site séparé)

Site statique (un seul `index.html`) qui appelle ton calendrier en ligne. Les réponses et le mot final restent sur le serveur du calendrier : ce site ne contient aucun secret.

1. Édite `config.js` : `API_BASE` = adresse Railway de ton calendrier, `SLUG` = identifiant du calendrier.
2. Mets le dossier `portal/` en ligne sur un hébergeur statique gratuit :
   - **Netlify Drop** : va sur app.netlify.com/drop, glisse-dépose le dossier `portal`. Tu obtiens une adresse en `.netlify.app` (renommable).
   - ou **GitHub Pages** / **Cloudflare Pages** : publie le dossier `portal`.
3. Donne cette adresse à Anaëlle (par ex. dans le contenu 2 de la case 24).
