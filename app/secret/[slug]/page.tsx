import VaultGame from "@/components/VaultGame";

export const dynamic = "force-dynamic";
export const metadata = { title: "Accès sécurisé 🔐", robots: { index: false, follow: false } };

export default function Page({ params }: { params: { slug: string } }) {
  return <VaultGame slug={params.slug} />;
}
