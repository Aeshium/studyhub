// Trang tra cứu ngân hàng câu hỏi.
import type { Metadata } from "next";
import { getTopicsWithCounts } from "@/lib/queries";
import { BankClient } from "@/components/bank-client";
import { AtelierPageFrame } from "@/components/atelier-page-frame";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tra cứu ngân hàng câu hỏi",
};

type BankPageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export default async function BankPage({ searchParams }: BankPageProps) {
  const params = await searchParams;
  const initialQuery = Array.isArray(params.q) ? params.q[0] ?? "" : params.q ?? "";
  const topics = await getTopicsWithCounts();
  return (
    <AtelierPageFrame>
      <BankClient
        initialQuery={initialQuery}
        topics={topics.map((t) => ({
          id: t.id,
          name: t.name,
          subjectId: t.subjectId,
          colorFrom: t.colorFrom,
          colorTo: t.colorTo,
        }))}
      />
    </AtelierPageFrame>
  );
}
