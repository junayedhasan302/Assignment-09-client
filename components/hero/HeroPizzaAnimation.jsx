"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

const SKIN_TONES = [
  { base: "#F7D3BE", shade: "#DFAC8F", nail: "#FCEAE0" },
  { base: "#EEC0A2", shade: "#D39A78", nail: "#F8E1D3" },
  { base: "#DFA782", shade: "#C0815B", nail: "#F2D4C0" },
  { base: "#CFA078", shade: "#AD7C54", nail: "#E9CBB4" },
  { base: "#BF845B", shade: "#9B623C", nail: "#DFB89E" },
  { base: "#9F6642", shade: "#7D4829", nail: "#CCA085" },
  { base: "#7B492C", shade: "#5B311A", nail: "#B08268" },
  { base: "#57321E", shade: "#3B1E10", nail: "#8C624C" },
];

const ENTRY_ANGLES = [25, 210, 75, 310, 140, 260];
const CYCLE_MS = 7600;
const CYCLE_DUR = 7.6;
// 0.00-0.28: Full pizza rotates | 0.28-0.44: Approach | 0.44-0.56: Pinch | 0.56-0.82: Lift & take away | 0.82-1.00: Pop back up from below
const TIMES = [0, 0.28, 0.44, 0.54, 0.80, 0.90, 1];

const SMOKE_WISPS = [
  { left: "14%", top: "24%", size: "h-5 w-5", delay: 0, dur: 3.6, dx: -10 },
  { left: "30%", top: "10%", size: "h-6 w-6", delay: 0.6, dur: 4.0, dx: 8 },
  { left: "68%", top: "11%", size: "h-5 w-5", delay: 1.1, dur: 3.5, dx: 12 },
  { left: "86%", top: "30%", size: "h-6 w-6", delay: 0.4, dur: 3.8, dx: 10 },
  { left: "84%", top: "72%", size: "h-5 w-5", delay: 1.5, dur: 3.7, dx: 8 },
  { left: "18%", top: "76%", size: "h-6 w-6", delay: 0.9, dur: 3.9, dx: -12 },
];

function ArticulatedPinchingHand({ tone, reduce }) {
  return (
    <motion.svg
      viewBox="0 0 220 220"
      className="pointer-events-none absolute -right-4 -top-4 h-48 w-48 sm:h-52 sm:w-52"
      aria-hidden="true"
      animate={
        reduce
          ? { opacity: 0 }
          : {
              x: [155, 140, -16, -18, 44, 165, 165],
              y: [-135, -120, 14, 16, -34, -135, -135],
              rotate: [-6, -4, 0, -2, 6, 12, 12],
              opacity: [0, 0, 1, 1, 1, 0, 0],
            }
      }
      transition={{ duration: CYCLE_DUR, times: TIMES, ease: "easeInOut" }}
    >
      <path d="M 136 44 L 214 -26 L 236 -2 L 156 68 Z" fill={tone.base} />
      <path
        d="M 88 78 Q 112 50 144 56 Q 160 62 150 88 Q 134 112 96 104 Z"
        fill={tone.base}
      />
      <path
        d="M 106 72 Q 124 68 136 74"
        stroke={tone.shade}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.55"
      />
      <path
        d="M 102 88 Q 82 94 74 108 Q 74 116 86 114 L 108 102 Z"
        fill={tone.shade}
      />
      <path
        d="M 114 96 Q 96 104 92 117 Q 93 123 103 120 L 120 108 Z"
        fill={tone.shade}
      />
      <path
        d="M 124 102 Q 110 110 108 121 Q 110 126 118 122 L 130 112 Z"
        fill={tone.shade}
      />

      {/* Index Finger: open while approaching -> pinches down onto crust */}
      <motion.g
        style={{ originX: "96px", originY: "74px" }}
        animate={
          reduce ? undefined : { rotate: [-16, -16, -14, 5, 5, 5, -16] }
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

      {/* Thumb: open while approaching -> pinches up onto crust */}
      <motion.g
        style={{ originX: "110px", originY: "92px" }}
        animate={
          reduce ? undefined : { rotate: [18, 18, 16, -6, -6, -6, 18] }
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

function DrinkGlass({ drinkColor, accentColor, className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/70 bg-white/25 backdrop-blur-[1px] sm:h-16 sm:w-16 ${className}`}
    >
      <div
        className="relative flex h-11 w-11 items-center justify-center rounded-full sm:h-12 sm:w-12"
        style={{ background: drinkColor }}
      >
        {/* Ice cubes */}
        <span className="absolute left-2 top-2 h-3 w-3 rotate-12 rounded-sm bg-white/55" />
        <span className="absolute bottom-2 right-2.5 h-2.5 w-2.5 -rotate-12 rounded-sm bg-white/45" />
        {/* Citrus/berry garnish */}
        <span
          className="absolute -right-0.5 top-1.5 h-3.5 w-3.5 rounded-full border border-white/60"
          style={{ background: accentColor }}
        />
        {/* Straw */}
        <span className="h-7 w-1.5 -translate-y-2 translate-x-1 rotate-[28deg] rounded-full bg-white/90" />
      </div>
    </div>
  );
}

export function HeroPizzaAnimation() {
  const reduce = useReducedMotion();
  const [cycleIndex, setCycleIndex] = useState(0);

  useEffect(() => {
    if (reduce) return undefined;
    const id = setInterval(() => {
      setCycleIndex((prev) => (prev + 1) % ENTRY_ANGLES.length);
    }, CYCLE_MS);
    return () => clearInterval(id);
  }, [reduce]);

  const entryAngle = ENTRY_ANGLES[cycleIndex];
  const tone = SKIN_TONES[cycleIndex % SKIN_TONES.length];

  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[520px] items-center justify-center select-none">
      {/* Round Wooden Bistro Table underneath the pizza */}
      <div
        aria-hidden="true"
        className="absolute inset-2 rounded-full border-4 border-[#B97B47]/40 bg-gradient-to-br from-[#D8A16B] via-[#BA7B45] to-[#8C5327] dark:border-[#5C3A21]/60 dark:from-[#4A2E1B] dark:via-[#362012] dark:to-[#22130A]"
      />

      {/* Cold Drink / Juice Glasses on the table */}
      <DrinkGlass
        drinkColor="radial-gradient(circle at 35% 35%, #FBBF24, #EA580C)"
        accentColor="#84CC16"
        className="left-4 top-6 sm:left-6 sm:top-8"
      />
      <DrinkGlass
        drinkColor="radial-gradient(circle at 35% 35%, #F87171, #B91C1C)"
        accentColor="#FDE047"
        className="bottom-6 right-4 sm:bottom-8 sm:right-6"
      />

      {/* Theme-aware Smoky Effect (Dark smoke in Light mode, White smoke in Dark mode) */}
      {!reduce &&
        SMOKE_WISPS.map((wisp, idx) => (
          <motion.span
            key={idx}
            aria-hidden="true"
            className={`pointer-events-none absolute ${wisp.size} rounded-full bg-stone-800/20 blur-[4px] dark:bg-white/25`}
            style={{ left: wisp.left, top: wisp.top }}
            animate={{
              y: [0, -24, -46],
              x: [0, wisp.dx, wisp.dx * 1.5],
              scale: [0.7, 1.35, 1.8],
              opacity: [0, 0.65, 0],
            }}
            transition={{
              repeat: Infinity,
              duration: wisp.dur,
              delay: wisp.delay,
              ease: "easeOut",
            }}
          />
        ))}

      {/* Full Rotating Pizza on the Table (stays full maximum time) */}
      <div
        key={cycleIndex}
        className="relative h-[78%] w-[78%]"
        style={{ transform: `rotate(${entryAngle}deg)` }}
      >
        {/* 7 base slices synchronized with the 8th slice */}
        <motion.div
          className="relative h-full w-full overflow-hidden rounded-full"
          animate={
            reduce
              ? undefined
              : { rotate: [0, 100, 100, 100, 100, 260, 360] }
          }
          transition={{ duration: CYCLE_DUR, times: TIMES, ease: "easeInOut" }}
        >
          <div
            className="relative h-full w-full overflow-hidden rounded-full"
            style={{
              clipPath: reduce
                ? undefined
                : "polygon(50% 50%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 50% 0%)",
            }}
          >
            <Image
              src="/images/hero-pizza.jpg"
              alt="Wood-fired artisan pizza on a round table"
              fill
              priority
              unoptimized
              className="scale-[1.35] object-cover"
            />
          </div>
        </motion.div>

        {/* 8th Slice: stays full -> gets pinched & lifted -> pops back up from below */}
        {!reduce && (
          <motion.div
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
            animate={{
              rotate: [0, 100, 100, 98, 110, 260, 360],
              x: [0, 0, 0, 0, 115, 0, 0],
              y: [0, 0, 0, 0, -90, 18, 0],
              scale: [1, 1, 1, 1.03, 1.05, 0.35, 1],
              opacity: [1, 1, 1, 1, 0, 0.4, 1],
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
        )}

        {/* Pinching hand timed to the 8th slice at its pause angle (100deg) */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ transform: "rotate(100deg)" }}
        >
          <ArticulatedPinchingHand tone={tone} reduce={reduce} />
        </div>
      </div>
    </div>
  );
}
