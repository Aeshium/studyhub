import type { Metadata } from "next";
import { NotificationsClient } from "@/components/notifications-client";
import { getCurrentUser } from "@/lib/auth";
import Link from "next/link";
import { AtelierPageFrame } from "@/components/atelier-page-frame";

export const metadata: Metadata = { title: "Thông báo" };

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <AtelierPageFrame>
        <main className="mx-auto max-w-xl px-4 pt-32 pb-20 text-center">
          <h1 className="atelier-page-heading">Đăng nhập để xem thông báo</h1>
          <Link href="/dang-nhap" className="atelier-page-primary mt-5">Đăng nhập</Link>
        </main>
      </AtelierPageFrame>
    );
  }
  return (
    <AtelierPageFrame>
      <NotificationsClient />
    </AtelierPageFrame>
  );
}
