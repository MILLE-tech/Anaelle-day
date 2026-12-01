import SharePage from "@/components/SharePage";

export const dynamic = "force-dynamic";

export default function Page({ params, searchParams }: { params: { slug: string }; searchParams: { token?: string } }) {
  return <SharePage slug={params.slug} tokenParam={searchParams.token ?? null} />;
}
