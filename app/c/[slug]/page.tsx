import type { Metadata } from "next";
import CalendarView from "@/components/CalendarView";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const cal = await prisma.calendar.findUnique({ where: { slug: params.slug }, select: { recipientName: true, senderName: true, status: true } });
  if (!cal || cal.status !== "PUBLISHED") return { title: "Calendrier de l'Avent — Petites Cases" };
  const title = cal.recipientName ? `${cal.recipientName}, un calendrier de l'Avent t'attend 🎄` : "Un calendrier de l'Avent t'attend 🎄";
  const description = `24 petites surprises à ouvrir jusqu'à Noël${cal.senderName ? `, offertes par ${cal.senderName}` : ""}.`;
  return { title, description, openGraph: { title, description, type: "website" }, robots: { index: false, follow: false } };
}

export default function Page({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { preview?: string; token?: string };
}) {
  return <CalendarView slug={params.slug} preview={searchParams.preview === "1"} tokenParam={searchParams.token ?? null} />;
}
