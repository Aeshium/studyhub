// Thẻ chuyên đề — Server Component (không "use client") vì không cần tương tác JS,
// hover được xử lý hoàn toàn bằng CSS.
import Link from "next/link";
import {
  Cpu,
  AppWindow,
  Globe,
  FileText,
  Sheet,
  Database,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import type { TopicWithCount } from "@/lib/queries";

// Map tên icon (lưu trong DB) → component icon thật.
const ICONS: Record<string, LucideIcon> = {
  Cpu,
  AppWindow,
  Globe,
  FileText,
  Sheet,
  Database,
};

export function TopicCard({ topic }: { topic: TopicWithCount }) {
  const Icon = ICONS[topic.icon] ?? Database;

  return (
    <Link
      href={`/luyen-thi/${topic.id}`}
      className="atelier-dashboard-topic-card group relative flex flex-col rounded-3xl p-6"
      style={{ ["--c1" as string]: topic.colorFrom }}
    >
      <div className="flex items-start justify-between">
        <span
          className="grid h-13 w-13 shrink-0 place-items-center rounded-2xl text-ink-950 shadow-lg"
          style={{
            background: `linear-gradient(135deg, ${topic.colorFrom}, ${topic.colorTo})`,
            boxShadow: `0 12px 32px -10px ${topic.colorFrom}66`,
          }}
        >
          <Icon className="h-6 w-6" strokeWidth={2.4} />
        </span>
        <span className="atelier-dashboard-topic-count">
          {topic.questionCount} câu
        </span>
      </div>

      <h3 className="atelier-dashboard-topic-name">{topic.name}</h3>
      <p className="atelier-dashboard-topic-description">
        {topic.tagline}
      </p>

      <span className="atelier-dashboard-topic-action">
        Vào ôn luyện
        <ArrowRight
          className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
          style={{ color: topic.colorFrom }}
          strokeWidth={2.5}
        />
      </span>
    </Link>
  );
}
