import TreasureGame from "@/components/TreasureGame";

export const dynamic = "force-dynamic";
export const metadata = { title: "Chasse au trésor 🗺️", robots: { index: false, follow: false } };

export default function Page({ params }: { params: { slug: string } }) {
  return <TreasureGame slug={params.slug} />;
}
