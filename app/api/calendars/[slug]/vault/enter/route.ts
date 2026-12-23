import { NextResponse } from "next/server";
import { openVault } from "@/lib/vaultAuth";
import { vaultView } from "@/lib/vault";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: { slug: string } }) {
  const body = await req.json().catch(() => ({}));
  const r = await openVault(req, params.slug, body.password);
  if ("error" in r) return NextResponse.json({ error: r.error }, { status: r.status });
  return NextResponse.json(vaultView(r.cal));
}
