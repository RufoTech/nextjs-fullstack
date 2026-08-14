"use client";

import { motion, useTransform } from "framer-motion";

export default function OrbitNavigation({ progress, total }) {
  // progress 0→1 → active index
  // We derive activeIndex from progress via transform for display
  // But parent also computes; here we just show 01 / N and bar

  const barScale = useTransform(progress, [0, 1], [0, 1]);
  const counterOpacity = useTransform(progress, [0, 0.02], [1, 0.6]);

  return (
    <div className="orbit-nav" aria-hidden="true">
      <div className="orbit-nav-left">
        <div className="orbit-nav-counter">
          <span className="orbit-nav-counter-current">
            <motion.span style={{ opacity: counterOpacity }}>01</motion.span>
          </span>
          <span className="orbit-nav-counter-sep">/</span>
          <span className="orbit-nav-counter-total">
            {String(total).padStart(2, "0")}
          </span>
        </div>
        <div className="orbit-nav-bar">
          <motion.div
            className="orbit-nav-bar-fill"
            style={{ scaleY: barScale, transformOrigin: "top" }}
          />
        </div>
      </div>

      <div className="orbit-nav-right">
        <span className="orbit-nav-hint">Sürüşdür və kəşf et</span>
        <span className="orbit-nav-hint-icon">↻</span>
      </div>
    </div>
  );
}
