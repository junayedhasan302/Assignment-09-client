"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

const SKIN_TONES = [
  { base: "#F7D3BE", shade: "#DFAC8F", nail: "#FCEAE0" }, // Very fair
  { base: "#EEC0A2", shade: "#D39A78", nail: "#F8E1D3" }, // Fair warm
  { base: "#DFA782", shade: "#C0815B", nail: "#F2D4C0" }, // Medium beige
  { base: "#CFA078", shade: "#AD7C54", nail: "#E9CBB4" }, // Olive
  { base: "#BF845B", shade: "#9B623C", nail: "#DFB89E" }, // Tan
  { base: "#9F6642", shade: "#7D4829", nail: "#CCA085" }, // Medium brown
  { base: "#7B492C", shade: "#5B311A", nail: "#B08268" }, // Deep brown
  { base: "#57321E", shade: "#3B1E10", nail: "#8C624C" }, // Dark skin
];

// Each cycle picks the next slice (0..7) from a distinct entry angle
const ENTRY_ANGLES = [25, 205, 70, 305, 135, 355, 250, 100];
const CYCLE_MS = 4800;
const CYCLE_DUR = 4.8;
// 0.00-0.25: Approach (fingers open) | 0.25-0.42: Pinch shut on crust | 0.42-0.78: Lift & take away | 0.78-1.00: Exit
const TIMES = [0, 0.25, 0.40, 0.50, 0.84, 1];

function ArticulatedPinchingHand({ tone, reduce }) {
  return (
    <motion.svg
      viewBox="0 0 220 220"
      className="pointer-events-none absolute -right-6 -top-6 h-52 w-52 sm:h-56 sm:w-56"
      aria-hidden="true"
      animate={
        reduce
          ? { opacity: 0 }
          : {
              x: [145, -16, -18, 42, 165, 165],
              y: [-125, 14, 16, -34, -135, -135],
              rotate: [-6, 0, -2, 6, 12, 12],
              opacity: [0, 1, 1, 1, 0, 0],
            }
      }
      transition={{ duration: CYCLE_DUR, times: TIMES, ease: "easeInOut" }}
    >
      {/* Slim human wrist, back of hand, and 3 naturally curled fingers */}
      <path
        d="M 136 44 L 214 -26 L 236 -2 L 156 68 Z"
        fill={tone.base}
      />
      {/* Palm & knuckle bridge */}
      <path
        d="M 88 78 Q 112 50 144 56 Q 160 62 150 88 Q 134 112 96 104 Z"
        fill={tone.base}
      />
      {/* Subtle knuckle crease */}
      <path
        d="M 106 72 Q 124 68 136 74"
        stroke={tone.shade}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.55"
      />
      {/* Middle finger (naturally curled) */}
      <path
        d="M 102 88 Q 82 94 74 108 Q 74 116 86 114 L 108 102 Z"
        fill={tone.shade}
      />
      {/* Ring finger (curled) */}
      <path
        d="M 114 96 Q 96 104 92 117 Q 93 123 103 120 L 120 108 Z"
        fill={tone.shade}
      />
      {/* Pinky finger (curled) */}
      <path
        d="M 124 102 Q 110 110 108 121 Q 110 126 118 122 L 130 112 Z"
        fill={tone.shade}
      />

      {/* Animated Index Finger: starts open (-16 deg), pinches down (+5 deg) onto crust */}
      <motion.g
        style={{ originX: "96px", originY: "74px" }}
        animate={
          reduce
            ? undefined
            : { rotate: [-16, -14, 5, 5, 5, 5] }
        }
        transition={{ duration: CYCLE_DUR, times: TIMES, ease: "easeInOut" }}
      >
        <path
          d="M 96 72 Q 72 64 52 76 Q 46 84 58 88 L 96 86 Z"
          fill={tone.base}
        />
        <ellipse
          cx="56"
          cy="80"
          rx="4.5"
          ry="2.6"
          transform="rotate(-14 56 80)"
          fill={tone.nail}
        />
      </motion.g>

      {/* Animated Thumb: starts open (+18 deg), pinches up (-6 deg) onto crust */}
      <motion.g
        style={{ originX: "110px", originY: "92px" }}
        animate={
          reduce
            ? undefined
            : { rotate: [18, 16, -6, -6, -6, -6] }
        }
        transition={{ duration: CYCLE_DUR, times: TIMES, ease: "easeInOut" }}
      >
        <path
          d="M 110 90 Q 92 108 70 108 Q 62 104 72 95 L 104 82 Z"
          fill={tone.base}
        />
        <ellipse
          cx="73"
          cy="102"
          rx="4.2"
          ry="2.5"
          transform="rotate(-22 73 102)"
          fill={tone.nail}
        />
      </motion.g>
    </motion.svg>
  );
}

const STEAM_DOTS = [
  { left: "18%", top: "24%", delay: 0, dur: 3.4, dx: -8 },
  { left: "34%", top: "10%", delay: 0.7, dur: 3.8, dx: 6 },
  { left: "66%", top: "12%", delay: 1.2, dur: 3.2, dx: 10 },
  { left: "84%", top: "30%", delay: 0.4, dur: 3.6, dx: 8 },
  { left: "82%", top: "72%", delay: 1.5, dur: 3.5, dx: 6 },
  { left: "20%", top: "74%", delay: 0.9, dur: 3.7, dx: -10 },
];

export function HeroPizzaAnimation() {
  const reduce = useReducedMotion();
  // takenCount goes 0 -> 7 (each cycle removes 1 slice; after 8th slice is taken, reforms to 0)
  const [takenCount, setTakenCount] = useState(0);

  useEffect(() => {
    if (reduce) return undefined;
    const id = setInterval(() => {
      setTakenCount((prev) => (prev + 1) % 8);
    }, CYCLE_MS);
    return () => clearInterval(id);
  }, [reduce]);

  const activeSliceIndex = takenCount;
  const entryAngle = ENTRY_ANGLES[takenCount];
  const tone = SKIN_TONES[takenCount % SKIN_TONES.length];

  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[500px] items-center justify-center select-none">
      {/* Subtle rising hot steam dots */}
      {!reduce &&
        STEAM_DOTS.map((dot, idx) => (
          <motion.span
            key={idx}
            aria-hidden="true"
            className="pointer-events-none absolute h-2 w-2 rounded-full bg-amber-500/35 blur-[1px] dark:bg-amber-300/30"
            style={{ left: dot.left, top: dot.top }}
            animate={{
              y: [0, -26, -44],
              x: [0, dot.dx, dot.dx * 1.4],
              scale: [0.6, 1.1, 0.3],
              opacity: [0, 0.7, 0],
            }}
            transition={{
              repeat: Infinity,
              duration: dot.dur,
              delay: dot.delay,
              ease: "easeOut",
            }}
          />
        ))}

      {/* Slowly rotating pizza (remaining slices stay gapped until full reform) */}
      <motion.div
        className="relative h-[90%] w-[90%] rounded-full"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ repeat: Infinity, duration: 24, ease: "linear" }}
      >
        {Array.from({ length: 8 }).map((_, idx) => {
          // Already eaten slices stay missing!
          if (!reduce && idx < takenCount) return null;
          // Currently being picked up by the hand (rendered outside rotation wrapper below)
          if (!reduce && idx === activeSliceIndex) return null;

          return (
            <motion.div
              key={`${takenCount === 0 ? "reform" : "keep"}-${idx}`}
              initial={takenCount === 0 ? { scale: 0.88, opacity: 0 } : false}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45, delay: idx * 0.03 }}
              className="absolute inset-0 overflow-hidden rounded-full"
              style={{ transform: `rotate(${idx * 45}deg)` }}
            >
              <div
                className="relative h-full w-full overflow-hidden rounded-full"
                style={{ clipPath: "polygon(50% 50%, 50% 0%, 100% 0%)" }}
              >
                <Image
                  src="/images/hero-pizza.jpg"
                  alt={idx === 7 ? "Wood-fired artisan pizza" : ""}
                  fill
                  priority
                  unoptimized
                  className="scale-[1.35] object-cover"
                />
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Active slice pickup + articulated pinching hand from varying angle */}
      {!reduce && (
        <div
          key={takenCount}
          className="pointer-events-none absolute inset-0"
          style={{ transform: `rotate(${entryAngle}deg)` }}
        >
          <motion.div
            className="pointer-events-none absolute inset-[5%] overflow-hidden rounded-full"
            animate={{
              x: [0, 0, 0, 56, 175, 175],
              y: [0, 0, 0, -44, -140, -140],
              rotate: [0, 0, -2, 6, 12, 12],
              scale: [1, 1, 1.03, 1.05, 0.96, 0.96],
              opacity: [1, 1, 1, 1, 0, 0],
            }}
            transition={{ duration: CYCLE_DUR, times: TIMES, ease: "easeInOut" }}
          >
            <div
              className="relative h-full w-full overflow-hidden rounded-full"
              style={{ clipPath: "polygon(50% 50%, 50% 0%, 100% 0%)" }}
            >
              <Image
                src="/images/hero-pizza.jpg"
                alt=""
                aria-hidden="true"
                fill
                priority
                unoptimized
                className="scale-[1.35] object-cover"
              />
            </div>
          </motion.div>

          <ArticulatedPinchingHand tone={tone} reduce={reduce} />
        </div>
      )}
    </div>
  );
}
