import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { ProfileSettings } from "@/components/profile-settings";
import { getUserAchievements } from "@/lib/queries";
import { AtelierPageFrame } from "@/components/atelier-page-frame";

export const metadata: Metadata = { title: "Tài khoản" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <AtelierPageFrame>
        <main className="mx-auto max-w-xl px-4 pt-32 pb-20 text-center">
          <h1 className="atelier-page-heading">Đăng nhập để xem tài khoản</h1>
          <Link href="/dang-nhap" className="atelier-page-primary mt-5">Đăng nhập</Link>
        </main>
      </AtelierPageFrame>
    );
  }
  const achievements = await getUserAchievements(user.id);
  return (
    <AtelierPageFrame>
      <ProfileSettings user={user} achievements={achievements} />
    </AtelierPageFrame>
  );
}
