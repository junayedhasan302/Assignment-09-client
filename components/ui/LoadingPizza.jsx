"use client";

import { motion, useReducedMotion } from "framer-motion";

export function LoadingPizza({ label = "Baking your experience...", size = 84 }) {
  const shouldReduceMotion = useReducedMotion();
  const slices = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <div
      className="flex flex-col items-center justify-center gap-3 py-6"
      role="status"
      aria-live="polite"
    >
      <motion.div
        style={{ width: size, height: size }}
        animate={shouldReduceMotion ? undefined : { rotate: 360 }}
        transition={{
          repeat: Infinity,
          duration: 3.2,
          ease: "linear",
        }}
      >
        <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow-md">
          {/* Complete 8-slice pizza (no slice missing) */}
          <circle cx="60" cy="60" r="56" fill="#D9A441" />
          <circle cx="60" cy="60" r="49" fill="#C94B16" />
          <circle cx="60" cy="60" r="45" fill="#FFE6B8" />
          {slices.map((angle) => (
            <g key={angle} transform={`rotate(${angle} 60 60)`}>
              <line
                x1="60"
                y1="60"
                x2="60"
                y2="6"
                stroke="#8C4A1F"
                strokeWidth="1.2"
                opacity="0.35"
              />
              <circle cx="68" cy="27" r="4.8" fill="#C94B16" />
              <ellipse
                cx="72"
                cy="39"
                rx="3"
                ry="1.8"
                transform="rotate(-25 72 39)"
                fill="#3F7D33"
              />
            </g>
          ))}
        </svg>
      </motion.div>
      {label && (
        <p className="text-sm font-semibold text-muted-foreground">{label}</p>
      )}
    </div>
  );
}
