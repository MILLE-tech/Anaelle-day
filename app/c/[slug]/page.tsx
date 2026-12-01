import CalendarView from "@/components/CalendarView";

export const dynamic = "force-dynamic";

export default function Page({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { preview?: string; token?: string };
}) {
  return <CalendarView slug={params.slug} preview={searchParams.preview === "1"} tokenParam={searchParams.token ?? null} />;
}
