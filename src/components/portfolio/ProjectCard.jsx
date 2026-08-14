"use client";

import { motion, useTransform } from "framer-motion";
import Link from "next/link";
import { getCardWindow, getOrbitPosition } from "./projectsData";

export default function ProjectCard({
  project,
  index,
  total,
  progress,
  locale = "az",
}) {
  const win = getCardWindow(index, total);
  const pos = getOrbitPosition(index, total);

  const title = project.i18n?.[locale]?.title ?? project.i18n?.az?.title ?? project.title;
  const category = project.i18n?.[locale]?.category ?? project.i18n?.az?.category ?? project.category;
  const description = project.i18n?.[locale]?.description ?? project.i18n?.az?.description ?? project.description;

  // Scroll-driven transforms — yumşaq (Rev.1: həddindən artıq fade-up yox)
  const opacity = useTransform(progress, win, [0, 1, 1, 0]);
  const y = useTransform(progress, win, [24, 0, 0, -18]);
  const scale = useTransform(progress, win, [0.94, 1, 1, 0.96]);
  const translateZ = useTransform(progress, win, [-60, 0, 0, 30]);
  // Slight blur on enter/exit
  const blur = useTransform(progress, win, [6, 0, 0, 4]);
  const filter = useTransform(blur, (b) => `blur(${b}px)`);

  // Build absolute position style
  const positionStyle = {};
  if (pos.top) positionStyle.top = pos.top;
  if (pos.bottom) positionStyle.bottom = pos.bottom;
  if (pos.left) positionStyle.left = pos.left;
  if (pos.right) positionStyle.right = pos.right;
  positionStyle.zIndex = pos.z ?? 2;

  // Use reduced motion check via CSS media query — framer will honour, but we also
  // provide fallback: if reducedMotion, y and translateZ are 0
  const isReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  return (
    <motion.article
      className="planet-card"
      style={{
        ...positionStyle,
        opacity,
        y: isReducedMotion ? 0 : y,
        scale,
        rotate: isReducedMotion ? 0 : pos.rotate,
        z: isReducedMotion ? 0 : translateZ,
        filter: isReducedMotion ? undefined : filter,
        perspective: 900,
        willChange: "transform, opacity",
      }}
      // Desktop orbit: absolute; mobile: overridden via CSS to static
    >
      <div className="planet-card-inner">
        {/* Image */}
        <div className="planet-card-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.image}
            alt={title}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
              const fallback = e.currentTarget.nextElementSibling;
              if (fallback) fallback.style.display = "flex";
            }}
          />
          {/* Gradient fallback — visible when image missing or fails */}
          <div className="planet-card-fallback" style={{ display: "none" }}>
            <div className="planet-card-fallback-gradient" />
            <span className="planet-card-fallback-icon" aria-hidden>
              ◈
            </span>
            <span className="planet-card-fallback-text">{project.slug}</span>
          </div>
          <span className="planet-card-badge">{category}</span>
        </div>

        <div className="planet-card-body">
          <h3 className="planet-card-title">{title}</h3>
          <p className="planet-card-desc">{description}</p>

          {project.highlights && project.highlights.length > 0 && (
            <div className="planet-card-highlights">
              {project.highlights.map((h) => (
                <span key={`${project.slug}-${h.label}`} className="planet-card-highlight">
                  <span className="planet-card-highlight-label">{h.label}</span>
                  <span className="planet-card-highlight-value">{h.value}</span>
                </span>
              ))}
            </div>
          )}

          {project.tech && project.tech.length > 0 && (
            <div className="planet-card-tech">
              {project.tech.map((t) => (
                <span key={`${project.slug}-${t}`} className="planet-card-tech-badge">
                  {t}
                </span>
              ))}
            </div>
          )}

          <Link href={project.href} className="planet-card-cta">
            <span>Projeyi İncele</span>
            <span className="planet-card-cta-arrow" aria-hidden>
              →
            </span>
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
