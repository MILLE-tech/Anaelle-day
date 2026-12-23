import { NextResponse, type NextRequest } from "next/server";

/** CORS ouvert uniquement sur les routes publiques du portail (site séparé). Le mot de passe reste vérifié côté serveur. */
export function middleware(req: NextRequest) {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
  };
  if (req.method === "OPTIONS") return new NextResponse(null, { status: 204, headers });
  const res = NextResponse.next();
  for (const [k, v] of Object.entries(headers)) res.headers.set(k, v);
  return res;
}

export const config = { matcher: ["/api/calendars/:slug/vault/enter", "/api/calendars/:slug/vault/answer", "/api/calendars/:slug/vault/final"] };
