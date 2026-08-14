"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";

const PlanetProjectsSection = dynamic(
  () => import("@/components/portfolio/PlanetProjectsSection"),
  { ssr: false, loading: () => <div style={{ height: "100vh", background: "#050708" }} /> }
);

export default function Home() {
  const heroContainerRef = useRef(null);
  const langSelectorRef = useRef(null);
  const navbarPillRef = useRef(null);
  const currentLangRef = useRef(null);

  useEffect(() => {
    const heroContainer = heroContainerRef.current;
    const langSelector = langSelectorRef.current;
    const navbarPill = navbarPillRef.current;
    const currentLangLabel = currentLangRef.current;

    // Trigger Hero animation
    const timer = setTimeout(() => {
      if (heroContainer) {
        heroContainer.classList.add("loaded");
      }
    }, 100);

    // Animate hero subtitle words with stagger
    const subtitleWords = document.querySelectorAll(".reveal-word span");
    subtitleWords.forEach((span, index) => {
      span.style.transitionDelay = `${0.2 + index * 0.04}s`;
    });

    // Language Dropdown Toggle
    const langBtn = langSelector?.querySelector(".lang-btn");
    const langOptions = langSelector?.querySelectorAll(".lang-option");

    const handleLangBtnClick = (e) => {
      e.stopPropagation();
      langSelector.classList.toggle("open");
    };

    if (langBtn && langSelector) {
      langBtn.addEventListener("click", handleLangBtnClick);

      langOptions.forEach((opt) => {
        opt.addEventListener("click", (e) => {
          e.stopPropagation();
          langOptions.forEach((o) => o.classList.remove("active"));
          opt.classList.add("active");
          const lang = opt.getAttribute("data-lang");
          currentLangLabel.textContent = lang.toUpperCase();
          langSelector.classList.remove("open");
        });
      });
    }

    const handleDocClick = () => {
      langSelector?.classList.remove("open");
    };
    document.addEventListener("click", handleDocClick);

    // Floating Menu Pill Toggle
    const menuBtn = navbarPill?.querySelector(".menu-btn");
    const closeMenuBtn = navbarPill?.querySelector(".close-menu-btn");

    const handleMenuClick = () => {
      navbarPill.classList.add("expanded");
    };

    const handleCloseClick = (e) => {
      e.stopPropagation();
      navbarPill.classList.remove("expanded");
    };

    if (menuBtn && navbarPill) {
      menuBtn.addEventListener("click", handleMenuClick);
    }

    if (closeMenuBtn && navbarPill) {
      closeMenuBtn.addEventListener("click", handleCloseClick);
    }

    // Custom cursor follower
    const cursor = document.createElement("div");
    cursor.classList.add("custom-cursor");
    document.body.appendChild(cursor);

    const style = document.createElement("style");
    style.innerHTML = `
      .custom-cursor {
        position: fixed;
        top: 0;
        left: 0;
        width: 24px;
        height: 24px;
        border: 1px solid rgba(255, 255, 255, 0.4);
        border-radius: 50%;
        pointer-events: none;
        transform: translate(-50%, -50%);
        transition: width 0.2s, height 0.2s, background-color 0.2s, transform 0.08s ease-out;
        z-index: 9999;
        display: none;
      }
      @media (min-width: 768px) {
        .custom-cursor {
          display: block;
        }
      }
      .custom-cursor.hover {
        width: 44px;
        height: 44px;
        background-color: rgba(255, 255, 255, 0.15);
        border-color: rgba(255, 255, 255, 0.8);
      }
    `;
    document.head.appendChild(style);

    let mouseX = -100;
    let mouseY = -100;
    let cursorX = -100;
    let cursorY = -100;
    let animFrameId;

    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener("mousemove", handleMouseMove);

    const renderCursor = () => {
      cursorX += (mouseX - cursorX) * 0.18;
      cursorY += (mouseY - cursorY) * 0.18;
      cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
      animFrameId = requestAnimationFrame(renderCursor);
    };
    animFrameId = requestAnimationFrame(renderCursor);

    // Hover effect for interactive elements
    const hoverElements = document.querySelectorAll(
      "button, a, .logo-container, .navbar-pill, .animated-btn"
    );
    const enterHandlers = [];
    const leaveHandlers = [];
    hoverElements.forEach((el) => {
      const enter = () => cursor.classList.add("hover");
      const leave = () => cursor.classList.remove("hover");
      el.addEventListener("mouseenter", enter);
      el.addEventListener("mouseleave", leave);
      enterHandlers.push({ el, enter });
      leaveHandlers.push({ el, leave });
    });

    // Cleanup
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", handleDocClick);
      if (langBtn) langBtn.removeEventListener("click", handleLangBtnClick);
      if (menuBtn) menuBtn.removeEventListener("click", handleMenuClick);
      if (closeMenuBtn) closeMenuBtn.removeEventListener("click", handleCloseClick);
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animFrameId);
      if (cursor.parentNode) cursor.parentNode.removeChild(cursor);
      if (style.parentNode) style.parentNode.removeChild(style);
      enterHandlers.forEach(({ el, enter }) =>
        el.removeEventListener("mouseenter", enter)
      );
      leaveHandlers.forEach(({ el, leave }) =>
        el.removeEventListener("mouseleave", leave)
      );
    };
  }, []);

  return (
    <main className="hero-wrapper">
      <div className="hero-container" ref={heroContainerRef}>
        {/* Top Header Navigation */}
        <header className="header-nav">
          {/* Right Header Actions */}
          <div className="header-actions">
            {/* Language Selector */}
            <div className="lang-selector" ref={langSelectorRef}>
              <button className="lang-btn" type="button" aria-label="Change Language">
                <span ref={currentLangRef}>EN</span>
                <svg
                  className="lang-icon"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M13.28 6L8.93334 10.3466C8.42 10.86 7.58 10.86 7.06667 10.3466L2.72 6"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeMiterlimit="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <div className="lang-dropdown">
                <button
                  className="lang-option active"
                  data-lang="en"
                  type="button"
                >
                  English
                </button>
                <button className="lang-option" data-lang="az" type="button">
                  Azərbaycan
                </button>
                <button className="lang-option" data-lang="tr" type="button">
                  Türkçe
                </button>
              </div>
            </div>

            {/* Animated "Let's talk" Button */}
            <a href="#contact" className="animated-btn">
              <span className="btn-inner">Danışaq!</span>
              <span className="bubble one"></span>
              <span className="bubble two"></span>
              <span className="bubble three"></span>
            </a>
          </div>
        </header>

        {/* Hero Main Content */}
        <section className="hero-content">
          <div className="hero-subtitle">
            <span className="hero-dash">—</span>
            <p className="hero-desc">
              <span className="reveal-word">
                <span>Müasir</span>
              </span>
              <span className="reveal-word">
                <span>veb</span>
              </span>
              <span className="reveal-word">
                <span>texnologiyaları,</span>
              </span>
              <span className="reveal-word">
                <span>fərdi</span>
              </span>
              <span className="reveal-word">
                <span>proqram</span>
              </span>
              <span className="reveal-word">
                <span>həlləri</span>
              </span>
              <span className="reveal-word">
                <span>və</span>
              </span>
              <span className="reveal-word">
                <span>strateji</span>
              </span>
              <span className="reveal-word">
                <span>rəqəmsal</span>
              </span>
              <span className="reveal-word">
                <span>marketinq</span>
              </span>
              <span className="reveal-word">
                <span>xidmətləri</span>
              </span>
              <span className="reveal-word">
                <span>ilə</span>
              </span>
              <span className="reveal-word">
                <span>biznesinizi</span>
              </span>
              <span className="reveal-word">
                <span>gələcəyə</span>
              </span>
              <span className="reveal-word">
                <span>daşıyırıq.</span>
              </span>
            </p>
          </div>

          <h1 className="hero-title">WEBORA</h1>
        </section>
      </div>

      {/* Floating Bottom Navigation Pill (Menu) */}
      <nav className="floating-navbar">
        <div className="navbar-pill" ref={navbarPillRef}>
          <button className="menu-btn" type="button">
            Menu
          </button>
          <ul className="nav-links">
            <li>
              <span className="nav-link-item active">Home</span>
            </li>
            <li>
              <span className="nav-link-item">Works</span>
            </li>
            <li>
              <span className="nav-link-item">About</span>
            </li>
            <li>
              <span className="nav-link-item">Services</span>
            </li>
            <li>
              <span className="nav-link-item">Contact</span>
            </li>
            <li>
              <button className="close-menu-btn" type="button" title="Close">
                ✕
              </button>
            </li>
          </ul>
        </div>
      </nav>

      <PlanetProjectsSection />

      {/* Contact placeholder — koyu süreklilik (Q8) */}
      <section
        id="contact"
        style={{
          background: "#050708",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          padding: "80px 24px",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontFamily: "HelveticaNeue Light, sans-serif",
            fontSize: 13,
            letterSpacing: "0.12em",
            color: "rgba(255,255,255,0.45)",
            marginBottom: 16,
          }}
        >
          — Əlaqə
        </p>
        <h2
          style={{
            fontFamily: "HelveticaNeue Thin, sans-serif",
            fontSize: "clamp(32px, 5vw, 56px)",
            color: "#fff",
            marginBottom: 16,
          }}
        >
          Birlikdə quraq
        </h2>
        <p style={{ color: "rgba(255,255,255,0.6)", maxWidth: 520, margin: "0 auto 28px", lineHeight: 1.6 }}>
          Ideyanızı planet miqyasında gerçəkləşdirmək üçün bizimlə əlaqə saxlayın.
        </p>
        <a
          href="mailto:hello@webora.az"
          style={{
            display: "inline-flex",
            padding: "14px 28px",
            background: "#fff",
            color: "#001011",
            borderRadius: 6,
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          Danışaq →
        </a>
      </section>

      <footer
        style={{
          background: "#050708",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          padding: "24px",
          textAlign: "center",
          color: "rgba(255,255,255,0.35)",
          fontSize: 12,
        }}
      >
        © {new Date().getFullYear()} WEBORA — Bütün hüquqlar qorunur.
      </footer>
    </main>
  );
}
