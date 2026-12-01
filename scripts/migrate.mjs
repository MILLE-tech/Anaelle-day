// Copie un calendrier local (photos et vocaux compris) vers le site en ligne.
// Usage : node scripts/migrate.mjs <slug> <editToken> <urlEnLigne> [urlLocale]
const [slug, token, remote, local = "http://localhost:3000"] = process.argv.slice(2);
if (!slug || !token || !remote) {
  console.error("Usage : node scripts/migrate.mjs <slug> <editToken> https://ton-site.up.railway.app [http://localhost:3000]");
  process.exit(1);
}
const base = remote.replace(/\/$/, "");
const exp = await fetch(`${local}/api/calendars/${slug}/export`, { headers: { "x-edit-token": token } });
if (!exp.ok) { console.error("Export impossible :", exp.status, await exp.text()); process.exit(1); }
const data = await exp.json();
const res = await fetch(`${base}/api/calendars/import`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
const out = await res.json();
if (!res.ok) { console.error("Import impossible :", res.status, out); process.exit(1); }
console.log("\n✅ Calendrier copié en ligne !\n");
console.log("Lien d'édition (à garder secret) :\n" + `${base}/creer/${out.slug}?token=${out.editToken}\n`);
console.log("Lien à envoyer au destinataire :\n" + `${base}/c/${out.slug}\n`);
