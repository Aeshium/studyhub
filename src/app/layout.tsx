// Layout gốc — giống file "khung HTML" dùng chung cho MỌI trang.
// Navbar/Footer đặt ở đây nên trang nào cũng có sẵn.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Barlow_Condensed, Be_Vietnam_Pro, IBM_Plex_Mono } from "next/font/google";
import Script from "next/script";
import "lenis/dist/lenis.css";
import "./globals.css";
import { SiteChrome } from "@/components/site-chrome";
import { LenisProvider } from "@/components/lenis-provider";

// Font Be Vietnam Pro hỗ trợ tiếng Việt cực chuẩn (dấu không bị vỡ).
const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-bvp",
  display: "swap",
});
const barlowCondensed = Barlow_Condensed({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-barlow-condensed",
  display: "swap",
});
const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "StudyHub — Học tập và khảo thí trực tuyến",
    template: "%s · StudyHub",
  },
  description:
    "Ôn thi Tin học với đề trắc nghiệm theo chuyên đề: phần cứng, hệ điều hành, mạng, Word, Excel, cơ sở dữ liệu. Chấm điểm tức thì, giải thích chi tiết.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${beVietnam.variable} ${barlowCondensed.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <Script id="ontin-theme-init" strategy="beforeInteractive">
          {`try{document.documentElement.dataset.ontinTheme=localStorage.getItem("ontin-dashboard-theme")==="dark"?"dark":"light"}catch{document.documentElement.dataset.ontinTheme="light"}`}
        </Script>
      </head>
      <body className="bg-ink-950 font-sans text-slate-200 antialiased">
        <LenisProvider>
          <SiteChrome>
            <main>{children}</main>
          </SiteChrome>
        </LenisProvider>
      </body>
    </html>
  );
}
