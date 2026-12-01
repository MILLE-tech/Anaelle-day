import path from "path";

/** Dossier des fichiers envoyés. Sur Railway : UPLOAD_DIR=/data/uploads (volume persistant). */
export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), "public", "uploads");
