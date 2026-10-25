"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  ChartNoAxesColumnIncreasing,
  GraduationCap,
  Timer,
} from "lucide-react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const pageSections = [
  { id: "gioi-thieu", number: "01", label: "VỀ ÔNTIN" },
  { id: "noi-dung", number: "02", label: "KHÔNG GIAN HỌC" },
  { id: "chuyen-de", number: "03", label: "CHUYÊN ĐỀ" },
  { id: "nguoi-sang-tao", number: "04", label: "NGƯỜI SÁNG TẠO" },
];

const learningAreas = [
  {
    number: "01",
    title: "Luyện theo chuyên đề",
    description:
      "Chia kiến thức Tin học thành từng phần rõ ràng để bạn chọn đúng nội dung cần ôn.",
    href: "/#chuyen-de",
    label: "KHÁM PHÁ CHUYÊN ĐỀ",
    icon: BookOpen,
    color: "blue",
  },
  {
    number: "02",
    title: "Học bài theo lộ trình",
    description:
      "Đọc lý thuyết, xem ví dụ và làm câu hỏi nhanh ngay trong nội dung bài học.",
    href: "/hoc-tap",
    label: "MỞ KHÔNG GIAN HỌC",
    icon: GraduationCap,
    color: "orange",
  },
  {
    number: "03",
    title: "Thi thử có thời gian",
    description:
      "Làm bài với đồng hồ đếm ngược, lưu kết quả và xem lại tiến trình ôn tập.",
    href: "/thi-thu",
    label: "TÌM HIỂU THI THỬ",
    icon: Timer,
    color: "green",
  },
];

const topicLinks = [
  { title: "Phần cứng máy tính", href: "/luyen-thi/phan-cung", number: "01" },
  { title: "Hệ điều hành", href: "/luyen-thi/he-dieu-hanh", number: "02" },
  { title: "Mạng & Internet", href: "/luyen-thi/mang-internet", number: "03" },
  { title: "Word & Soạn thảo", href: "/luyen-thi/word-soan-thao", number: "04" },
  { title: "Excel & Bảng tính", href: "/luyen-thi/excel-bang-tinh", number: "05" },
  { title: "Cơ sở dữ liệu & SQL", href: "/luyen-thi/co-so-du-lieu", number: "06" },
];

export function LandingPage() {
  const container = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState("");

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-landing-intro]", {
          y: 34,
          autoAlpha: 0,
          duration: 1,
          stagger: 0.12,
          ease: "power3.out",
        });
        gsap.from(".landing-wordmark", {
          yPercent: 22,
          autoAlpha: 0,
          scale: 0.96,
          duration: 1.25,
          delay: 0.15,
          ease: "power4.out",
        });

        gsap.utils.toArray<HTMLElement>("[data-scroll-reveal]").forEach((element) => {
          const sectionId = element.closest<HTMLElement>(".landing-section")?.id;
          const sectionIndex = pageSections.findIndex((section) => section.id === sectionId);
          const slideDirection = sectionIndex % 2 === 0 ? 1 : -1;
          gsap.fromTo(
            element,
            { x: slideDirection * 54, y: 16, autoAlpha: 0 },
            {
              x: 0,
              y: 0,
              autoAlpha: 1,
              duration: 1,
              ease: "power4.out",
              scrollTrigger: {
                trigger: element,
                start: "top 86%",
                once: true,
              },
            }
          );
        });

        gsap.to(".landing-hero-orbit", {
          yPercent: 35,
          rotation: 45,
          ease: "none",
          scrollTrigger: {
            trigger: ".landing-hero",
            start: "top top",
            end: "bottom top",
            scrub: 0.8,
          },
        });
        gsap.to(".landing-creator-orbit", {
          rotation: 180,
          ease: "none",
          scrollTrigger: {
            trigger: ".landing-creator",
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });

        pageSections.forEach(({ id }) => {
          const section = document.getElementById(id);
          if (!section) return;
          ScrollTrigger.create({
            trigger: section,
            start: "top 48%",
            end: "bottom 48%",
            onEnter: () => setActiveSection(id),
            onEnterBack: () => setActiveSection(id),
            onLeave: () => setActiveSection((active) => active === id ? "" : active),
            onLeaveBack: () => setActiveSection((active) => active === id ? "" : active),
          });
        });

        if (progress.current) {
          ScrollTrigger.create({
            start: 0,
            end: "max",
            onUpdate: (self) => {
              if (progress.current) gsap.set(progress.current, { scaleX: self.progress });
            },
          });
        }
      });
      return () => media.revert();
    },
    { scope: container }
  );

  return (
    <div ref={container} className="landing-page min-h-screen bg-[#fff3d8] text-[#123f91]">
      <div ref={progress} className="landing-scroll-progress" aria-hidden="true" />
      <header className="landing-header">
        <Link href="/" aria-label="ÔnTin - Trang chủ" className="landing-brand">
          <span className="landing-brand-mark"><GraduationCap aria-hidden="true" /></span>
          <span>ÔNTIN<span className="landing-brand-period">.</span></span>
        </Link>
        <nav aria-label="Điều hướng landing page" className="landing-nav">
          {pageSections.slice(0, 3).map((section) => (
            <a key={section.id} href={`#${section.id}`} aria-current={activeSection === section.id ? "location" : undefined}>
              {section.label}
            </a>
          ))}
        </nav>
        <Link href="/dang-nhap" className="landing-login">
          ĐĂNG NHẬP <ArrowRight aria-hidden="true" />
        </Link>
      </header>

      <main>
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="landing-shape-field" aria-hidden="true">
            <div className="landing-floating-sphere" />
            <div className="landing-floating-cube">
              <span className="landing-cube-face landing-cube-front" />
              <span className="landing-cube-face landing-cube-side" />
              <span className="landing-cube-face landing-cube-top" />
            </div>
            <div className="landing-floating-pyramid" />
            <div className="landing-floating-ring" />
          </div>
          <div className="landing-hero-orbit" aria-hidden="true" />
          <p data-landing-intro className="landing-eyebrow">
            [ KHÔNG GIAN ÔN LUYỆN TIN HỌC ]
          </p>
          <h1 id="landing-title" className="landing-wordmark">
            ÔN TIN<span>.</span>
          </h1>
          <div className="landing-hero-bottom">
            <div data-landing-intro className="landing-hero-copy">
              <p className="landing-eyebrow">[ HỌC CÓ HỆ THỐNG · TIẾN BỘ TỪNG NGÀY ]</p>
              <p className="landing-intro">
                Một không gian để khám phá kiến thức Tin học, luyện tập theo
                chuyên đề và theo dõi hành trình học tập của bạn.
              </p>
              <div className="landing-actions">
                <Link href="/dang-nhap" className="landing-primary-action">
                  BẮT ĐẦU HỌC <ArrowRight aria-hidden="true" />
                </Link>
                <a href="#gioi-thieu" className="landing-secondary-action">
                  TÌM HIỂU ÔNTIN <ArrowDown aria-hidden="true" />
                </a>
              </div>
            </div>
            <div data-landing-intro className="landing-index-card" aria-label="Mục lục landing page">
              <div className="landing-index-top"><span>INDEX</span><span>[ 01 — 04 ]</span></div>
              {pageSections.map((section) => (
                <a key={section.id} href={`#${section.id}`} aria-current={activeSection === section.id ? "location" : undefined}>
                  <span>{section.number}</span> {section.label} <ArrowRight aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
          <a href="#gioi-thieu" className="landing-scroll-note"><span>CUỘN ĐỂ KHÁM PHÁ</span><ArrowDown aria-hidden="true" /></a>
        </section>

        <section id="gioi-thieu" className="landing-section landing-about">
          <div className="landing-section-kicker">
            <span>[ ABOUT ]</span>
            <span>MỘT CÁCH HỌC CHỦ ĐỘNG HƠN</span>
          </div>
          <div className="landing-about-grid">
            <h2 data-scroll-reveal>HỌC TIN HỌC<br />THEO CÁCH CỦA BẠN.</h2>
            <div data-scroll-reveal className="landing-about-copy">
              <p>
                ÔnTin tập hợp tài liệu học, câu hỏi luyện tập và bài thi thử
                trong cùng một nơi. Bạn có thể bắt đầu từ chuyên đề mình quan
                tâm, học theo bài hoặc tự kiểm tra kiến thức.
              </p>
              <p>
                Nội dung được sắp xếp để việc ôn tập trở nên rõ ràng hơn — từ
                tìm hiểu kiến thức đến xem lại kết quả sau mỗi lần luyện.
              </p>
              <Link href="/tra-cuu" className="landing-text-link">
                KHÁM PHÁ NGÂN HÀNG CÂU HỎI <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="landing-about-stamp" aria-hidden="true">
            <span>LEARN</span><span>PRACTICE</span><span>REPEAT</span>
          </div>
        </section>

        <div className="landing-marquee" aria-label="Learn, practice, discover">
          <div className="landing-marquee-track" aria-hidden="true">
            <span>LEARN <i>✳</i> PRACTICE <i>✳</i> DISCOVER <i>✳</i> REPEAT <i>✳</i>&nbsp;</span>
            <span>LEARN <i>✳</i> PRACTICE <i>✳</i> DISCOVER <i>✳</i> REPEAT <i>✳</i>&nbsp;</span>
          </div>
        </div>

        <section id="noi-dung" className="landing-section landing-learning">
          <div className="landing-section-heading">
            <div>
              <p className="landing-eyebrow">[ LEARNING SPACE ]</p>
              <h2>BA CÁCH ĐỂ<br />BẮT ĐẦU.</h2>
            </div>
            <p className="landing-section-description">
              Chọn cách học phù hợp với mục tiêu và thời gian của bạn.
            </p>
          </div>
          <div className="landing-learning-grid">
            {learningAreas.map((area) => {
              const Icon = area.icon;
              return (
                <Link
                  key={area.number}
                  href={area.href}
                  data-scroll-reveal
                  className={`landing-feature-card landing-feature-${area.color}`}
                >
                  <div className="landing-feature-top"><span>({area.number})</span><Icon aria-hidden="true" /></div>
                  <h3>{area.title}</h3>
                  <p>{area.description}</p>
                  <span className="landing-feature-link">{area.label}<ArrowRight aria-hidden="true" /></span>
                </Link>
              );
            })}
          </div>
        </section>

        <section id="chuyen-de" className="landing-section landing-topics">
          <div className="landing-section-heading" data-scroll-reveal>
            <div>
              <p className="landing-eyebrow">[ TOPICS ]</p>
              <h2>CHỌN MỘT<br />CHUYÊN ĐỀ.</h2>
            </div>
            <p className="landing-section-description">
              Từ kiến thức máy tính nền tảng đến các công cụ học tập và làm việc.
            </p>
          </div>
          <div className="landing-topic-list">
            {topicLinks.map((topic) => (
              <Link key={topic.number} href={topic.href} className="landing-topic-row" data-scroll-reveal>
                <span>{topic.number}</span><span>{topic.title}</span><ArrowRight aria-hidden="true" />
              </Link>
            ))}
          </div>
          <Link href="/on-luyen" className="landing-text-link landing-all-topics">
            XEM KHÔNG GIAN ÔN LUYỆN <ArrowRight aria-hidden="true" />
          </Link>
        </section>

        <section id="nguoi-sang-tao" className="landing-section landing-creator">
          <div className="landing-creator-mark" aria-hidden="true">
            <div className="landing-creator-orbit" />
            <div className="landing-creator-cube">
              <span />
              <span />
              <span />
            </div>
            <ChartNoAxesColumnIncreasing />
            <span>AIH</span>
          </div>
          <div className="landing-creator-copy" data-scroll-reveal>
            <p className="landing-eyebrow">[ NGƯỜI SÁNG TẠO ]</p>
            <h2>MỘT KHÔNG GIAN<br />CHO MỌI NGƯỜI<br />HỌC TẬP.</h2>
            <p>
              ÔnTin được xây dựng với mong muốn tạo nên một không gian ôn tập
              Tin học gọn gàng, dễ tiếp cận và hữu ích cho người học.
            </p>
            <div className="landing-creator-credit">
              <span>NGƯỜI SÁNG TẠO</span>
              <span>AIH</span>
            </div>
          </div>
        </section>

        <section id="lien-he" className="landing-cta">
          <p className="landing-eyebrow">[ YOUR NEXT STEP ]</p>
          <h2>SẴN SÀNG<br />BẮT ĐẦU CHƯA?</h2>
          <Link href="/dang-nhap" className="landing-primary-action">
            ĐẾN VỚI ÔNTIN <ArrowRight aria-hidden="true" />
          </Link>
        </section>
      </main>

      <footer className="landing-footer">
        <Link href="/" className="landing-brand">
          <span className="landing-brand-mark"><GraduationCap aria-hidden="true" /></span>
          <span>ÔNTIN<span className="landing-brand-period">.</span></span>
        </Link>
        <p>KHÔNG GIAN ÔN LUYỆN TIN HỌC</p>
        <Link href="/dang-nhap" className="landing-footer-login">ĐĂNG NHẬP <ArrowRight aria-hidden="true" /></Link>
      </footer>
    </div>
  );
}
