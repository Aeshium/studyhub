"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowDown, ArrowRight, BookOpen, GraduationCap, Menu, Timer, X } from "lucide-react";
import { PixelRevealImage, PixelTransition } from "@/components/landing-visuals";
import { setLenisStopped } from "@/lib/lenis";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const pageSections = [
  { id: "gioi-thieu", number: "01", label: "ABOUT" },
  { id: "noi-dung", number: "02", label: "LEARNING" },
  { id: "chuyen-de", number: "03", label: "TOPICS" },
  { id: "it", number: "04", label: "IT SPACE" },
  { id: "nguoi-sang-tao", number: "05", label: "MEMBERS" },
  { id: "lien-he", number: "06", label: "GET STARTED" },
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

const itProjects = [
  {
    number: "01",
    name: "Digital Network",
    stack: "DATA / CONNECTIVITY",
    description: "Dữ liệu di chuyển qua mạng lưới, kết nối các hệ thống và con người.",
    src: "/images/landing/digital-network.jpg",
    alt: "Những dải dữ liệu phát sáng trong không gian số",
    aspectRatio: 736 / 1313,
    sizes: "(max-width: 1199px) 76vw, 58vw",
  },
  {
    number: "02",
    name: "Circuit Board",
    stack: "CIRCUITS / COMPUTING",
    description: "Những đường dẫn và linh kiện tạo nên nền tảng của máy tính hiện đại.",
    src: "/images/landing/circuit-board.jpg",
    alt: "Cận cảnh bảng mạch máy tính với các đường mạch điện tử",
    aspectRatio: 736 / 1313,
    sizes: "(max-width: 1199px) 66vw, 32vw",
  },
  {
    number: "03",
    name: "Developer Desk",
    stack: "SOFTWARE / WORKSPACE",
    description: "Không gian làm việc nơi ý tưởng, công cụ và những dòng mã gặp nhau.",
    src: "/images/landing/developer-desk.jpg",
    alt: "Bàn làm việc lập trình với màn hình hiển thị mã và biểu đồ",
    aspectRatio: 736 / 1104,
    sizes: "(max-width: 1199px) 70vw, 42vw",
  },
  {
    number: "04",
    name: "Hardware Layers",
    stack: "HARDWARE / DEVICES",
    description: "Khám phá các lớp phần cứng và cấu trúc bên trong thiết bị số.",
    src: "/images/landing/hardware.jpg",
    alt: "Các lớp linh kiện phần cứng của một thiết bị di động được tách rời",
    aspectRatio: 736 / 1104,
    sizes: "(max-width: 1199px) 78vw, 42vw",
  },
  {
    number: "05",
    name: "Server Room",
    stack: "INFRASTRUCTURE / NETWORK",
    description: "Hạ tầng số, trung tâm dữ liệu và những hệ thống vận hành phía sau.",
    src: "/images/landing/server-room.jpg",
    alt: "Hành lang trung tâm dữ liệu với phối cảnh đối xứng và ánh sáng xanh",
    aspectRatio: 736 / 1313,
    sizes: "(max-width: 1199px) 66vw, 64vw",
  },
];

const teamMembers = [
  { number: "01", name: "AIH", role: "SÁNG LẬP & PHÁT TRIỂN ÔNTIN" },
  { number: "02", name: "THÀNH VIÊN 02", role: "THÔNG TIN SẼ ĐƯỢC CẬP NHẬT" },
  { number: "03", name: "THÀNH VIÊN 03", role: "THÔNG TIN SẼ ĐƯỢC CẬP NHẬT" },
  { number: "04", name: "THÀNH VIÊN 04", role: "THÔNG TIN SẼ ĐƯỢC CẬP NHẬT" },
  { number: "05", name: "THÀNH VIÊN 05", role: "THÔNG TIN SẼ ĐƯỢC CẬP NHẬT" },
];

export function LandingPage() {
  const container = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const menuPanel = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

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
        gsap.to(".landing-fill-title", {
          "--landing-fill": "100%",
          ease: "none",
          scrollTrigger: {
            trigger: ".landing-fill-title",
            start: "top 84%",
            end: "top 32%",
            scrub: true,
          },
        });

        media.add("(min-width: 1200px)", () => {
          const sideLinks = gsap.utils.toArray<HTMLElement>(".landing-side-nav a");
          gsap.fromTo(
            sideLinks,
            { y: 16, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              stagger: 0.08,
              ease: "none",
              scrollTrigger: {
                trigger: ".landing-hero",
                start: "bottom 100%",
                end: "bottom 45%",
                scrub: 0.7,
              },
            }
          );

          const memberCards = gsap.utils.toArray<HTMLElement>(".landing-team-card");
          const teamTimeline = gsap.timeline({
            scrollTrigger: {
              trigger: ".landing-team-section",
              start: "top top+=84px",
              end: () => `+=${window.innerHeight * memberCards.length * 1.15}`,
              pin: ".landing-team-stage",
              scrub: 0.8,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });
          gsap.set(memberCards, { yPercent: 140, zIndex: 0 });
          memberCards.forEach((card, index) => {
            const position = index * 1.15;
            teamTimeline.set(card, { zIndex: index + 1 }, position);
            teamTimeline.fromTo(
              card,
              { yPercent: 140 },
              { yPercent: 0, duration: 0.55, ease: "none" },
              position
            );
            teamTimeline.to(
              card,
              { yPercent: -140, duration: 0.6, ease: "none" },
              position + 0.55
            );
          });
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
      media.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".landing-fill-title", { "--landing-fill": "100%" });
      });
      return () => media.revert();
    },
    { scope: container }
  );

  useEffect(() => {
    const panel = menuPanel.current;
    if (!panel) return;

    const labels = gsap.utils.toArray<HTMLElement>(".landing-mobile-link-label", panel);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLenisStopped(menuOpen);
      gsap.set(panel, {
        autoAlpha: menuOpen ? 1 : 0,
        clipPath: menuOpen ? "circle(150% at 100% 0%)" : "circle(0% at 100% 0%)",
      });
      gsap.set(labels, { yPercent: 0 });
      return () => {
        if (menuOpen) setLenisStopped(false);
      };
    }

    const timeline = gsap.timeline();
    if (menuOpen) {
      setLenisStopped(true);
      timeline
        .set(panel, { autoAlpha: 1, clipPath: "circle(0% at 100% 0%)" })
        .to(panel, { clipPath: "circle(150% at 100% 0%)", duration: 0.78, ease: "power4.inOut" })
        .fromTo(
          labels,
          { yPercent: 115 },
          { yPercent: 0, duration: 0.68, stagger: 0.075, ease: "power4.out" },
          "-=0.24"
        );
    } else {
      setLenisStopped(false);
      timeline
        .to(labels, { yPercent: -115, duration: 0.26, stagger: { each: 0.035, from: "end" }, ease: "power2.in" })
        .to(panel, { clipPath: "circle(0% at 100% 0%)", autoAlpha: 0, duration: 0.6, ease: "power3.inOut" }, "-=0.06");
    }

    return () => {
      timeline.kill();
      if (menuOpen) setLenisStopped(false);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <div ref={container} className="landing-page min-h-screen bg-[#fff3d8] text-[#123f91]">
      <div ref={progress} className="landing-scroll-progress" aria-hidden="true" />
      <header
        className="landing-header"
        data-tone={["nguoi-sang-tao", "lien-he"].includes(activeSection) ? "dark" : "light"}
      >
        <Link href="/" aria-label="ÔnTin - Trang chủ" className="landing-brand">
          <span className="landing-brand-mark"><GraduationCap aria-hidden="true" /></span>
          <span>ÔNTIN<span className="landing-brand-period">.</span></span>
        </Link>
        <button
          type="button"
          className="landing-menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="landing-mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? "ĐÓNG" : "MENU"}
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <Link href="/dang-nhap" className="landing-login">
          ĐĂNG NHẬP <ArrowRight aria-hidden="true" />
        </Link>
      </header>
      <div
        ref={menuPanel}
        id="landing-mobile-menu"
        className="landing-mobile-menu"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className="landing-mobile-menu-top">
          <span>ÔNTIN / MENU</span>
          <button type="button" onClick={() => setMenuOpen(false)} aria-label="Đóng menu">
            ĐÓNG <X aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Điều hướng landing page trên điện thoại">
          {pageSections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              onClick={() => setMenuOpen(false)}
              aria-current={activeSection === section.id ? "location" : undefined}
            >
              <span className="landing-mobile-link-mask">
                <span className="landing-mobile-link-label">{section.label}</span>
              </span>
              <span className="landing-mobile-link-number">{section.number}</span>
              <ArrowRight aria-hidden="true" />
            </a>
          ))}
        </nav>
        <p>[ MỘT KHÔNG GIAN CHO MỌI NGƯỜI HỌC TẬP ]</p>
      </div>
      <nav
        className="landing-side-nav"
        data-tone={["nguoi-sang-tao", "lien-he"].includes(activeSection) ? "dark" : "light"}
        aria-label="Điều hướng landing page"
      >
        {pageSections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            aria-current={activeSection === section.id ? "location" : undefined}
          >
            <span>{section.number}</span>
            <span>{section.label}</span>
          </a>
        ))}
      </nav>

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
              <div className="landing-index-top"><span>INDEX</span><span>[ 01 — 06 ]</span></div>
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
            <span>[ WHAT IS ÔNTIN ]</span>
            <span>MỘT CÁCH HỌC CHỦ ĐỘNG HƠN</span>
          </div>
          <h2 className="landing-fill-title" data-fill-title>ĐÂY LÀ GÌ</h2>
          <div className="landing-about-grid">
            <h3 data-scroll-reveal>HỌC TIN HỌC<br />THEO CÁCH CỦA BẠN.</h3>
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

        <section id="it" className="landing-section landing-it-section">
          <div className="landing-it-stage">
            <div className="landing-it-heading">
              <div>
                <p className="landing-dark-eyebrow">[ SELECTED WORKS / IT ]</p>
                <h2>IT<span>.</span></h2>
              </div>
              <p>
                Một góc nhìn vào thế giới công nghệ — từ phần cứng và hạ tầng
                đến những không gian số đang kết nối chúng ta.
              </p>
            </div>
            <div className="landing-it-card-stack">
              {itProjects.map((project, index) => (
                <article className="landing-it-card" key={project.number} style={{ zIndex: index + 1 }}>
                  <span className="landing-it-card-index">({project.number}) / 05</span>
                  <PixelRevealImage
                    src={project.src}
                    alt={project.alt}
                    sizes={project.sizes}
                    priority={index === 0}
                    cardIndex={index}
                    aspectRatio={project.aspectRatio}
                  />
                  <div className="landing-it-card-meta">
                    <div>
                      <h3>{project.name}</h3>
                      <p>{project.description}</p>
                    </div>
                    <span className="landing-it-card-stack-label">{project.stack}</span>
                  </div>
                </article>
              ))}
            </div>
            <div className="landing-it-progress" aria-hidden="true">
              <span>SCROLL TO EXPLORE</span><span>01 — 05</span>
            </div>
          </div>
        </section>

        <PixelTransition variant="team" />

        <section id="nguoi-sang-tao" className="landing-team-section">
          <div className="landing-team-stage">
            <div className="landing-team-intro">
              <p>[ MEMBERS ]</p>
              <p>
                Gặp gỡ những người đứng sau ÔnTin. Một đội ngũ cùng xây dựng
                không gian học tập rõ ràng và hữu ích cho mọi người.
              </p>
            </div>
            <h2 className="landing-team-title">OUR TEAM</h2>
            <div className="landing-team-card-stack">
              {teamMembers.map((member) => (
                <article className="landing-team-card" key={member.number}>
                  <div className="landing-team-card-top">
                    <span>[ MEMBER / {member.number} ]</span>
                    <span>ÔNTIN TEAM</span>
                  </div>
                  <div className="landing-team-card-body">
                    <span className="landing-team-card-index">{member.number}</span>
                    <div>
                      <h3>{member.name}</h3>
                      <p>{member.role}</p>
                    </div>
                  </div>
                  <div className="landing-team-card-bottom">
                    <span>BUILDING A SPACE TO LEARN</span>
                    <span>AIH / ÔNTIN</span>
                  </div>
                </article>
              ))}
            </div>
            <div className="landing-team-footer">
              <span>[ MEMBERS ]</span>
              <span>05 — 01</span>
            </div>
          </div>
        </section>

        <PixelTransition variant="cta" />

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
