"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowDown, ArrowRight, GraduationCap, Menu, X } from "lucide-react";
import { PixelRevealImage, PixelTransition } from "@/components/landing-visuals";
import { setLenisStopped } from "@/lib/lenis";
import instructorImage from "../../image/gvcn.jpg";
import ngoHaiAnhImage from "../../image/NgoHaiAnh.jpg";
import ngoQuangThanhImage from "../../image/NgoQuangThanh.jpg";
import nguyenTuanKietImage from "../../image/NguyenTuanKiet.png";
import phamVanHaiImage from "../../image/PhamVanHai.jpg";
import phanAnhNgocImage from "../../image/PhanAnhNgoc.jpg";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const pageSections = [
  { id: "gioi-thieu", number: "01", label: "MỤC TIÊU" },
  { id: "noi-dung", number: "02", label: "GIẢNG VIÊN" },
  { id: "chuyen-de", number: "03", label: "ĐỀ TÀI" },
  { id: "it", number: "04", label: "CHỨC NĂNG" },
  { id: "nguoi-sang-tao", number: "05", label: "THÀNH VIÊN" },
  { id: "lien-he", number: "06", label: "TRẢI NGHIỆM" },
];

const itProjects = [
  {
    number: "01",
    name: "Tổng quan học tập",
    stack: "BẢNG ĐIỀU KHIỂN",
    description: "Theo dõi tiến độ ôn tập, chuyên đề và kết quả học tập.",
    src: "/images/landing/dashboard-screenshot.png",
    alt: "Ảnh chụp bảng điều khiển tổng quan học tập của StudyHub",
    aspectRatio: 1375 / 768,
    sizes: "(max-width: 1199px) 76vw, 58vw",
  },
  {
    number: "02",
    name: "Thiết lập buổi luyện tập",
    stack: "ÔN TẬP / LUYỆN TẬP",
    description: "Chọn chế độ và số lượng câu hỏi phù hợp với mục tiêu ôn tập.",
    src: "/images/landing/practice-screenshot.png",
    alt: "Ảnh chụp màn hình thiết lập số lượng câu hỏi và chế độ luyện tập",
    aspectRatio: 1404 / 768,
    sizes: "(max-width: 1199px) 70vw, 42vw",
  },
  {
    number: "03",
    name: "Làm bài trắc nghiệm",
    stack: "CÂU HỎI / TIẾN ĐỘ",
    description: "Làm bài, đánh dấu câu hỏi và theo dõi tiến độ trong buổi ôn.",
    src: "/images/landing/practice-session-screenshot.png",
    alt: "Ảnh chụp màn hình đang làm bài trắc nghiệm trên StudyHub",
    aspectRatio: 1204 / 768,
    sizes: "(max-width: 1199px) 70vw, 42vw",
  },
  {
    number: "04",
    name: "Bảng xếp hạng thi thử",
    stack: "KHẢO THÍ / THÀNH TÍCH",
    description: "Tổng hợp kết quả từ các bài thi thử có tính giờ.",
    src: "/images/landing/leaderboard-screenshot.png",
    alt: "Ảnh chụp giao diện bảng xếp hạng thi thử",
    aspectRatio: 1282 / 768,
    sizes: "(max-width: 1199px) 66vw, 50vw",
  },
  {
    number: "05",
    name: "Ngân hàng câu hỏi",
    stack: "TRA CỨU / CHUYÊN ĐỀ",
    description: "Tìm kiếm, lọc và xem câu hỏi theo các chuyên đề Tin học.",
    src: "/images/landing/question-bank-screenshot.png",
    alt: "Ảnh chụp giao diện tra cứu và lọc câu hỏi theo chuyên đề",
    aspectRatio: 1018 / 768,
    sizes: "(max-width: 1199px) 78vw, 50vw",
  },
  {
    number: "06",
    name: "Không gian học tập",
    stack: "HỌC BÀI / BÀI TẬP",
    description: "Lựa chọn học bài hoặc tiếp tục làm bài tập được giao.",
    src: "/images/landing/learning-screenshot.png",
    alt: "Ảnh chụp các lựa chọn Học Bài và Bài tập trong không gian học tập",
    aspectRatio: 1273 / 530,
    sizes: "(max-width: 1199px) 80vw, 50vw",
  },
];

const teamMembers = [
  {
    number: "01",
    name: "Phạm Văn Hải",
    image: phamVanHaiImage,
    studentId: "65490",
    role: "TRƯỞNG NHÓM · PHỤ TRÁCH KỸ THUẬT CHÍNH",
    responsibility: "Kiến trúc hệ thống, chức năng cốt lõi, tích hợp và hoàn thiện sản phẩm.",
  },
  {
    number: "02",
    name: "Ngô Hải Anh",
    image: ngoHaiAnhImage,
    studentId: "65082",
    role: "PHÂN TÍCH YÊU CẦU & TÀI LIỆU",
    responsibility: "Tổng hợp yêu cầu và rà soát nội dung hướng dẫn sử dụng.",
  },
  {
    number: "03",
    name: "Ngô Quang Thành",
    image: ngoQuangThanhImage,
    studentId: "65093",
    role: "NỘI DUNG HỌC TẬP & NGÂN HÀNG CÂU HỎI",
    responsibility: "Sắp xếp nội dung theo chuyên đề và rà soát câu hỏi.",
  },
  {
    number: "04",
    name: "Phan Anh Ngọc",
    image: phanAnhNgocImage,
    studentId: "65090",
    role: "GIAO DIỆN & TRẢI NGHIỆM NGƯỜI DÙNG",
    responsibility: "Hỗ trợ thiết kế giao diện và kiểm tra hiển thị trên thiết bị.",
  },
  {
    number: "05",
    name: "Nguyễn Tuấn Kiệt",
    image: nguyenTuanKietImage,
    imagePosition: "center 58%",
    studentId: "65087",
    role: "KIỂM THỬ & HƯỚNG DẪN SỬ DỤNG",
    responsibility: "Kiểm tra các luồng sử dụng và hỗ trợ chuẩn bị tài liệu demo.",
  },
];

export function LandingPage() {
  const container = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const menuPanel = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredTeamMember, setHoveredTeamMember] = useState<string | null>(null);
  const [focusedTeamMember, setFocusedTeamMember] = useState<string | null>(null);
  const [pinnedTeamMember, setPinnedTeamMember] = useState<string | null>(null);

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

        const aboutTitle = document.querySelector<HTMLElement>(".landing-about-title");
        const aboutTitleFill = aboutTitle?.querySelector<HTMLElement>(".landing-about-title-fill");
        if (aboutTitle && aboutTitleFill) {
          gsap.fromTo(
            aboutTitleFill,
            { clipPath: "polygon(0 0, 0 0, 0 100%, 0 100%)" },
            {
              clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
              ease: "none",
              scrollTrigger: {
                trigger: aboutTitle,
                start: "top 80%",
                end: "top 20%",
                scrub: 1.5,
              },
            }
          );
        }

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
        <Link href="/" aria-label="StudyHub - Trang chủ" className="landing-brand">
          <span className="landing-brand-mark"><GraduationCap aria-hidden="true" /></span>
          <span>STUDYHUB<span className="landing-brand-period">.</span></span>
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
          <span>STUDYHUB / MENU</span>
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
            [ ĐỒ ÁN TỐT NGHIỆP · KHOA CNTT · KHÓA 65CĐ ]
          </p>
          <h1 id="landing-title" className="landing-wordmark">
            STUDYHUB<span>.</span>
          </h1>
          <div className="landing-hero-bottom">
            <div data-landing-intro className="landing-hero-copy">
              <p className="landing-eyebrow">[ HỆ THỐNG HỌC TẬP & KHẢO THÍ TRỰC TUYẾN ]</p>
              <p className="landing-intro">
                Hệ thống học tập và khảo thí trắc nghiệm trực tuyến dành cho sinh viên.
              </p>
              <div className="landing-actions">
                <a href="#it" className="landing-primary-action">
                  KHÁM PHÁ CHỨC NĂNG <ArrowRight aria-hidden="true" />
                </a>
                <a href="#chuyen-de" className="landing-secondary-action">
                  THÔNG TIN ĐỀ TÀI <ArrowDown aria-hidden="true" />
                </a>
              </div>
            </div>
            <div data-landing-intro className="landing-index-card" aria-label="Mục lục landing page">
              <div className="landing-index-top"><span>MỤC LỤC</span><span>[ 01 — 06 ]</span></div>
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
            <span>[ MỤC TIÊU & Ý NGHĨA CỦA ĐỀ TÀI ]</span>
            <span>HỌC TẬP CÓ HỆ THỐNG · KHẢO THÍ TRỰC TUYẾN</span>
          </div>
          <div className="landing-about-grid">
            <h3 className="landing-about-title" data-scroll-reveal>
              <span>MỤC TIÊU<br />VÀ Ý NGHĨA.</span>
              <span className="landing-about-title-fill" aria-hidden="true">
                MỤC TIÊU<br />VÀ Ý NGHĨA.
              </span>
            </h3>
            <div data-scroll-reveal className="landing-about-copy">
              <p>
                Đề tài hướng đến xây dựng một hệ thống học tập và khảo thí trắc
                nghiệm trực tuyến, nơi sinh viên có thể học bài, ôn tập theo
                chuyên đề và thực hiện các bài thi thử có tính giờ.
              </p>
              <p>
                Việc tập trung học liệu, luyện tập và kết quả trên cùng một nền
                tảng giúp người học chủ động củng cố kiến thức và theo dõi quá
                trình ôn tập của mình.
              </p>
              <a href="#it" className="landing-text-link">
                KHÁM PHÁ CHỨC NĂNG <ArrowRight aria-hidden="true" />
              </a>
              <a href="#chuyen-de" className="landing-text-link landing-project-link">
                THÔNG TIN ĐỀ TÀI <ArrowRight aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="landing-about-stamp" aria-hidden="true">
            <span>HỌC TẬP</span><span>LUYỆN TẬP</span><span>KHẢO THÍ</span>
          </div>
        </section>

        <div className="landing-marquee" aria-label="Học tập, luyện tập, tiến bộ và khảo thí">
          <div className="landing-marquee-track" aria-hidden="true">
            <span>HỌC TẬP <i>✳</i> LUYỆN TẬP <i>✳</i> TIẾN BỘ <i>✳</i> KHẢO THÍ <i>✳</i>&nbsp;</span>
            <span>HỌC TẬP <i>✳</i> LUYỆN TẬP <i>✳</i> TIẾN BỘ <i>✳</i> KHẢO THÍ <i>✳</i>&nbsp;</span>
          </div>
        </div>

        <section id="noi-dung" className="landing-section landing-learning">
          <div className="landing-section-heading" data-scroll-reveal>
            <div>
              <p className="landing-eyebrow">[ GIẢNG VIÊN HƯỚNG DẪN ]</p>
              <h2>NGƯỜI ĐỒNG HÀNH<br />CÙNG ĐỀ TÀI.</h2>
            </div>
            <p className="landing-section-description">
              Định hướng chuyên môn và đồng hành cùng sinh viên lớp CNT65CĐ trong quá trình thực hiện đồ án.
            </p>
          </div>
          <div className="landing-advisor-card" data-scroll-reveal>
            <div className="landing-advisor-photo">
              <Image
                src={instructorImage}
                alt="Phó Trưởng Khoa CNTT"
                fill
                sizes="(max-width: 760px) 100vw, 34vw"
                className="landing-advisor-image"
              />
            </div>
            <div className="landing-advisor-copy">
              <p className="landing-advisor-kicker">[ GIẢNG VIÊN HƯỚNG DẪN ]</p>
              <h3>PHÓ TRƯỞNG KHOA<br />CNTT</h3>
              <span className="landing-advisor-rule" aria-hidden="true" />
              <p className="landing-advisor-note">
                Đồng hành và định hướng nhóm trong quá trình thực hiện đồ án tốt nghiệp.
              </p>
            </div>
          </div>
        </section>

        <section id="chuyen-de" className="landing-section landing-topics">
          <div className="landing-project-card" data-scroll-reveal>
            <div className="landing-project-logo">
              <Image
                src="/images/landing/vmu-logo-transparent.png"
                alt="Logo Trường Cao đẳng VMU"
                width={350}
                height={350}
                unoptimized
                sizes="(max-width: 760px) 7rem, 11rem"
              />
            </div>
            <div className="landing-project-copy">
              <p className="landing-project-kicker">[ THÔNG TIN ĐỀ TÀI TỐT NGHIỆP ]</p>
              <p className="landing-project-school">TRƯỜNG CAO ĐẲNG VMU</p>
              <h2 className="landing-project-title">
                StudyHub — Học tập & khảo thí
              </h2>
              <p className="landing-project-description">
                Hệ thống trực tuyến hỗ trợ sinh viên học bài, luyện tập theo chuyên đề, tra cứu ngân hàng
                câu hỏi và làm bài thi thử có tính giờ. StudyHub tập trung học liệu và kết quả trên cùng
                một không gian để người học chủ động ôn tập, theo dõi tiến độ và củng cố kiến thức.
              </p>
              <div className="landing-project-meta">
                <span>KHOA CNTT</span>
                <span>KHÓA 65CĐ · HỆ CAO ĐẲNG</span>
              </div>
            </div>
          </div>
        </section>

        <section id="it" className="landing-section landing-it-section">
          <div className="landing-it-stage">
            <div className="landing-it-heading">
              <div>
                <p className="landing-dark-eyebrow">[ STUDYHUB / SẢN PHẨM ]</p>
                <h2>STUDYHUB<span>.</span></h2>
              </div>
              <p>
                Khám phá các giao diện và chức năng chính của hệ thống: học tập,
                luyện tập trắc nghiệm, tra cứu câu hỏi và thi thử trực tuyến.
              </p>
            </div>
            <div className="landing-it-card-stack">
              {itProjects.map((project, index) => (
                <article className="landing-it-card" key={project.number} style={{ zIndex: index + 1 }}>
                  <span className="landing-it-card-index">({project.number}) / 06</span>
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
              <span>GIAO DIỆN SẢN PHẨM</span><span>01 — 06</span>
            </div>
          </div>
        </section>

        <PixelTransition variant="team" />

        <section id="nguoi-sang-tao" className="landing-team-section">
          <div className="landing-team-stage">
            <div className="landing-team-intro">
              <p>[ NHÓM THỰC HIỆN ]</p>
              <p>
                <strong>WEB DEVELOPER</strong> là nhóm sinh viên thực hiện đồ án StudyHub,
                nền tảng học tập và khảo thí trực tuyến dành cho sinh viên.
              </p>
            </div>
            <h2 className="landing-team-title">THÀNH VIÊN</h2>
            <div className="landing-team-footer">
              <span>[ PHÂN CÔNG TRONG NHÓM ]</span>
              <span>05 — 01</span>
            </div>
          </div>
          <div className="landing-team-card-stack">
            {teamMembers.map((member) => {
              const isExpanded =
                hoveredTeamMember === member.number ||
                focusedTeamMember === member.number ||
                pinnedTeamMember === member.number;

              return (
                <details
                  className="landing-team-card"
                  key={member.number}
                  open={isExpanded}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== "touch") setHoveredTeamMember(member.number);
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType !== "touch") {
                      setHoveredTeamMember((active) => active === member.number ? null : active);
                    }
                  }}
                  onFocusCapture={(event) => {
                    if (
                      event.target instanceof HTMLElement &&
                      event.target.matches(":focus-visible")
                    ) {
                      setFocusedTeamMember(member.number);
                    }
                  }}
                  onBlurCapture={() => setFocusedTeamMember(null)}
                >
                  <summary
                    className="landing-team-card-summary"
                    aria-controls={`team-member-details-${member.number}`}
                    aria-expanded={isExpanded}
                    onClick={(event) => {
                      event.preventDefault();
                      setPinnedTeamMember((active) =>
                        active === member.number ? null : member.number
                      );
                      setFocusedTeamMember(null);
                    }}
                  >
                    <span className="landing-team-card-top">
                      <span className="landing-team-card-role">{member.role}</span>
                      <span className="landing-team-card-index">/{member.number}</span>
                    </span>
                    <Image
                      src={member.image}
                      alt={`Ảnh chân dung ${member.name}`}
                      sizes="(max-width: 760px) 45vw, 176px"
                      className="landing-team-card-image"
                      style={{ objectPosition: member.imagePosition }}
                    />
                    <h3>{member.name}</h3>
                  </summary>
                  <div
                    className="landing-team-card-extra"
                    id={`team-member-details-${member.number}`}
                  >
                    <div className="landing-team-card-info">
                      <div className="landing-team-card-details">
                        <p><span>NGÀNH</span><strong>CÔNG NGHỆ THÔNG TIN</strong></p>
                        <p><span>KHÓA / HỆ</span><strong>65CĐ · CAO ĐẲNG</strong></p>
                        <p><span>MÃ SINH VIÊN</span><strong>{member.studentId}</strong></p>
                      </div>
                      <p className="landing-team-card-responsibility">{member.responsibility}</p>
                    </div>
                  </div>
                </details>
              );
            })}
          </div>
        </section>

        <PixelTransition variant="cta" />

        <section id="lien-he" className="landing-cta">
          <p className="landing-eyebrow">[ TRẢI NGHIỆM STUDYHUB ]</p>
          <h2>SẴN SÀNG<br />BẮT ĐẦU CHƯA?</h2>
          <Link href="/dang-nhap" className="landing-primary-action">
            TRẢI NGHIỆM STUDYHUB <ArrowRight aria-hidden="true" />
          </Link>
        </section>
      </main>

      <footer className="landing-footer">
        <Link href="/" className="landing-brand">
          <span className="landing-brand-mark"><GraduationCap aria-hidden="true" /></span>
          <span>STUDYHUB<span className="landing-brand-period">.</span></span>
        </Link>
        <div className="landing-footer-details">
          <p>ĐỒ ÁN TỐT NGHIỆP - KHOA CNTT - TRƯỜNG CAO ĐẲNG VMU</p>
          <p>Nhóm sinh viên thực hiện: WEB DEVELOPER | Khóa học 2025 - 2027</p>
          <p>Liên hệ hỗ trợ / Bản quyền © 2026.</p>
        </div>
      </footer>
    </div>
  );
}
