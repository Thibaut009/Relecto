import { DocumentDetailClient } from "@/components/history/DocumentDetailClient";

export const metadata = {
  title: "Détail document — Relecto",
};

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DocumentDetailClient documentId={id} />;
}
