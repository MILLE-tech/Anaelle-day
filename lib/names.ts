/** « de Marie » / « d'Arsène » : élision devant voyelle ou h. */
export function deName(name: string): string {
  const n = name.trim();
  if (!n) return "";
  return /^[aeiouyhàâäéèêëîïôöùûüœ]/i.test(n) ? `d'${n}` : `de ${n}`;
}
