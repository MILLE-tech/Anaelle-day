import Editor from "@/components/Editor";

export const dynamic = "force-dynamic";

export default function Page({ params, searchParams }: { params: { slug: string }; searchParams: { token?: string } }) {
  return <Editor slug={params.slug} tokenParam={searchParams.token ?? null} />;
}
