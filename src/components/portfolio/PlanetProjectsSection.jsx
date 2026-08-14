"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import dynamic from "next/dynamic";
import { projectsData } from "./projectsData";
import ProjectCard from "./ProjectCard";
import OrbitNavigation from "./OrbitNavigation";
import OrbitRingDecor from "./OrbitRingDecor";

const PlanetCanvas = dynamic(() => import("./PlanetCanvas"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "rgba(255,255,255,0.5)",
        fontSize: 12,
        letterSpacing: "0.06em",
      }}
    >
      Planet yüklənir…
    </div>
  ),
});

export default function PlanetProjectsSection({ locale = "az" }) {
  const containerRef = useRef(null);
  const projects = projectsData;
  const total = projects.length;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Rev.1 — 0.6s cinematic easing (stiffness low, mass high)
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 55,
    damping: 18,
    mass: 0.9,
  });

  // Dynamic track height: 105vh per project + 80vh buffer
  const trackHeight = `calc(100vh * ${1.05 * total} + 80vh)`;

  // Header kicker fade — separate scroll range
  const { scrollYProgress: headerProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.92", "start 0.62"],
  });
  const headerOpacity = useSpring(headerProgress, { stiffness: 80, damping: 20 });

  return (
    <section
      ref={containerRef}
      className="planet-portfolio-track"
      style={{ height: trackHeight }}
      aria-label="Portfolio universe"
    >
      <div className="planet-portfolio-sticky">
        {/* Header */}
        <div className="planet-portfolio-header">
          <motion.p className="planet-portfolio-kicker" style={{ opacity: headerOpacity }}>
            — Seçilmiş işlər
          </motion.p>
          <h2 className="planet-portfolio-title">
            Portfolyo <span className="planet-portfolio-title-accent">universe</span>
          </h2>
          <p className="planet-portfolio-subtitle">
            Planet ətrafında orbitdə — hər layihə öz trayektoriyasında, dərinlik və perspektivlə.
          </p>
        </div>

        {/* Center stage — planet + orbit + cards */}
        <div className="planet-stage">
          {/* Planet — hero, always centered */}
          <div className="planet-canvas-stage">
            <PlanetCanvas progress={smoothProgress} />
          </div>

          {/* Minimal orbit decor */}
          <OrbitRingDecor />

          {/* Cards — orbit positioned via ProjectCard absolute */}
          <div className="planet-cards-layer">
            {projects.map((project, i) => (
              <ProjectCard
                key={project.slug}
                project={project}
                index={i}
                total={total}
                progress={smoothProgress}
                locale={locale}
              />
            ))}
          </div>

          {/* Navigation */}
          <OrbitNavigation progress={smoothProgress} total={total} />
        </div>

        {/* Mobile hint — only visible on small screens via CSS */}
        <div className="planet-mobile-hint" aria-hidden>
          <span>Yuxarı-aşağı sürüşdür</span>
          <span>↕</span>
        </div>
      </div>
    </section>
  );
}
