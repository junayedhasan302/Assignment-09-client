"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

const CYCLE_DURATION = 7.6;
const CYCLE_TIMES = [0, 0.36, 0.50, 0.60, 0.84, 0.94, 1];

export function HeroPizzaAnimation() {
  const reduce = useReducedMotion();

  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[430px] items-center justify-center select-none">
      {/* Subtle soft ambient shadow directly under the pizza (no border/box) */}
      <div className="pointer-events-none absolute inset-10 rounded-full bg-[#181310]/15 blur-2xl dark:bg-black/45" />

      {/* Rotating 7-slice realistic pizza base */}
      <motion.div
        className="relative h-[88%] w-[88%] rounded-full"
        animate={
          reduce
            ? undefined
            : { rotate: [0, 360, 360, 360, 360, 360, 360] }
        }
        transition={{
          repeat: Infinity,
          duration: CYCLE_DURATION,
          times: CYCLE_TIMES,
          ease: "easeInOut",
        }}
      >
        {/* Subtle wooden board slot visible when slice is lifted */}
        <div
          className="absolute inset-[13%] rounded-full bg-[#3A2416]/20 dark:bg-black/40"
          style={{ clipPath: "polygon(50% 50%, 50% 0%, 100% 0%)" }}
        />

        {/* 7 base slices */}
        <Image
          src="/images/hero-pizza.jpg"
          alt="Wood-fired artisan pizza"
          fill
          priority
          unoptimized
          className="rounded-full object-cover shadow-2xl"
          style={{
            clipPath:
              "polygon(50% 50%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 50% 0%)",
          }}
        />
      </motion.div>

      {/* 8th Slice (synchronized rotation, then lifted away by the hand) */}
      <motion.div
        className="pointer-events-none absolute h-[88%] w-[88%] rounded-full"
        animate={
          reduce
            ? undefined
            : {
                rotate: [0, 360, 360, 358, 370, 374, 360],
                x: [0, 0, 0, 0, 120, 165, 0],
                y: [0, 0, 0, 0, -95, -135, 0],
                scale: [1, 1, 1, 1.03, 1.05, 0.96, 1],
                opacity: [1, 1, 1, 1, 1, 0, 1],
              }
        }
        transition={{
          repeat: Infinity,
          duration: CYCLE_DURATION,
          times: CYCLE_TIMES,
          ease: "easeInOut",
        }}
      >
        <Image
          src="/images/hero-pizza.jpg"
          alt=""
          aria-hidden="true"
          fill
          priority
          unoptimized
          className="rounded-full object-cover drop-shadow-xl"
          style={{
            clipPath: "polygon(50% 50%, 50% 0%, 100% 0%)",
          }}
        />
      </motion.div>

      {/* Natural Realistic Hand entering from top-right */}
      <motion.svg
        viewBox="0 0 180 180"
        className="pointer-events-none absolute -right-4 -top-4 h-44 w-44 drop-shadow-xl"
        aria-hidden="true"
        animate={
          reduce
            ? { opacity: 0 }
            : {
                x: [140, 140, -18, -22, 98, 145, 145],
                y: [-120, -120, 18, 20, -75, -115, -115],
                rotate: [-10, -10, 0, -3, 8, 12, -10],
                opacity: [0, 0, 1, 1, 1, 0, 0],
              }
        }
        transition={{
          repeat: Infinity,
          duration: CYCLE_DURATION,
          times: CYCLE_TIMES,
          ease: "easeInOut",
        }}
      >
        <defs>
          <linearGradient id="skinMain" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5CCB0" />
            <stop offset="60%" stopColor="#E6AE8A" />
            <stop offset="100%" stopColor="#CE8E68" />
          </linearGradient>
          <linearGradient id="skinShadow" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#DF9F78" />
            <stop offset="100%" stopColor="#BA7953" />
          </linearGradient>
        </defs>
        {/* Wrist / Forearm */}
        <path
          d="M 102 48 L 166 -12 L 194 18 L 126 76 Z"
          fill="url(#skinMain)"
        />
        {/* Back of hand */}
        <path
          d="M 68 74 Q 90 50 116 56 Q 134 62 126 84 Q 112 104 82 96 Z"
          fill="url(#skinMain)"
        />
        {/* Index finger pinching crust */}
        <path
          d="M 78 72 Q 58 64 46 74 Q 42 82 54 86 L 82 88 Z"
          fill="url(#skinMain)"
        />
        <ellipse cx="52" cy="77" rx="4.5" ry="3" transform="rotate(-15 52 77)" fill="#FCE2D2" opacity="0.7" />
        {/* Middle finger */}
        <path
          d="M 88 82 Q 66 78 56 90 Q 54 98 66 100 L 92 96 Z"
          fill="url(#skinShadow)"
        />
        {/* Thumb */}
        <path
          d="M 96 90 Q 80 106 66 106 Q 60 102 68 94 L 92 84 Z"
          fill="url(#skinMain)"
        />
      </motion.svg>
    </div>
  );
}
