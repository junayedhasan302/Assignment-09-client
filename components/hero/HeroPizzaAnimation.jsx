"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

const CYCLES = [
  { angle: 45, double: false },
  { angle: 220, double: false },
  { angle: 75, double: true },
  { angle: 310, double: false },
  { angle: 135, double: false },
];

const STEAM_DOTS = [
  { left: "18%", top: "24%", delay: 0, dur: 3.4, dx: -8 },
  { left: "34%", top: "10%", delay: 0.7, dur: 3.8, dx: 6 },
  { left: "66%", top: "12%", delay: 1.2, dur: 3.2, dx: 10 },
  { left: "84%", top: "30%", delay: 0.4, dur: 3.6, dx: 8 },
  { left: "82%", top: "72%", delay: 1.5, dur: 3.5, dx: 6 },
  { left: "20%", top: "74%", delay: 0.9, dur: 3.7, dx: -10 },
  { left: "50%", top: "6%", delay: 1.9, dur: 3.3, dx: -4 },
];

const CYCLE_MS = 9600;
const CYCLE_DURATION = 9.6;
const CYCLE_TIMES = [0, 0.46, 0.58, 0.66, 0.86, 0.94, 1];

function RealisticHand({ reduce }) {
  return (
    <motion.svg
      viewBox="0 0 220 220"
      className="pointer-events-none absolute -right-4 -top-4 h-48 w-48"
      aria-hidden="true"
      animate={
        reduce
          ? { opacity: 0 }
          : {
              x: [155, 155, -14, -18, 108, 165, 165],
              y: [-135, -135, 14, 16, -84, -130, -130],
              rotate: [-6, -6, 0, -2, 7, 11, -6],
              opacity: [0, 0, 1, 1, 1, 0, 0],
            }
        }
      transition={{
        duration: CYCLE_DURATION,
        times: CYCLE_TIMES,
        ease: "easeInOut",
      }}
    >
      <defs>
        <linearGradient id="skinBase" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#F5CCB1" />
          <stop offset="48%" stopColor="#E2A47E" />
          <stop offset="100%" stopColor="#BF7C56" />
        </linearGradient>
        <linearGradient id="skinDeep" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D3926B" />
          <stop offset="100%" stopColor="#A96845" />
        </linearGradient>
      </defs>
      {/* Wrist & forearm */}
      <path d="M 128 52 L 208 -20 L 236 12 L 152 84 Z" fill="url(#skinBase)" />
      {/* Back of hand & knuckles */}
      <path
        d="M 86 80 Q 112 52 142 60 Q 160 68 148 96 Q 130 118 96 106 Z"
        fill="url(#skinBase)"
      />
      {/* Subtle knuckle & tendon shading */}
      <path
        d="M 104 78 Q 122 72 138 78"
        stroke="#B8744E"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
        opacity="0.45"
      />
      {/* Index finger pinching crust */}
      <path
        d="M 94 76 Q 70 66 54 78 Q 48 87 62 92 L 98 94 Z"
        fill="url(#skinBase)"
      />
      <ellipse
        cx="60"
        cy="82"
        rx="4.8"
        ry="2.8"
        transform="rotate(-14 60 82)"
        fill="#FDE7DA"
        opacity="0.8"
      />
      {/* Middle finger */}
      <path
        d="M 104 88 Q 78 86 66 99 Q 64 108 78 110 L 108 104 Z"
        fill="url(#skinDeep)"
      />
      <ellipse
        cx="72"
        cy="101"
        rx="4.2"
        ry="2.4"
        transform="rotate(-8 72 101)"
        fill="#F8DAC8"
        opacity="0.65"
      />
      {/* Ring finger curled naturally */}
      <path
        d="M 114 98 Q 92 102 84 114 Q 84 121 96 121 L 118 112 Z"
        fill="url(#skinDeep)"
      />
      {/* Thumb gripping opposite side of crust */}
      <path
        d="M 112 96 Q 94 118 76 118 Q 68 114 80 102 L 108 88 Z"
        fill="url(#skinBase)"
      />
      <ellipse
        cx="80"
        cy="112"
        rx="4.4"
        ry="2.5"
        transform="rotate(-24 80 112)"
        fill="#FDE7DA"
        opacity="0.7"
      />
    </motion.svg>
  );
}

function SliceAndHand({ reduce, rotated = false }) {
  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={rotated ? { transform: "rotate(180deg)" } : undefined}
    >
      <motion.div
        className="pointer-events-none absolute inset-[5%] overflow-hidden rounded-full"
        animate={
          reduce
            ? undefined
            : {
                rotate: [0, 360, 360, 358, 370, 374, 360],
                x: [0, 0, 0, 0, 128, 178, 0],
                y: [0, 0, 0, 0, -96, -138, 0],
                scale: [1, 1, 1, 1.03, 1.05, 0.96, 1],
                opacity: [1, 1, 1, 1, 1, 0, 1],
              }
        }
        transition={{
          duration: CYCLE_DURATION,
          times: CYCLE_TIMES,
          ease: "easeInOut",
        }}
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

      <RealisticHand reduce={reduce} />
    </div>
  );
}

export function HeroPizzaAnimation() {
  const reduce = useReducedMotion();
  const [cycleIndex, setCycleIndex] = useState(0);

  useEffect(() => {
    if (reduce) return undefined;
    const id = setInterval(() => {
      setCycleIndex((prev) => (prev + 1) % CYCLES.length);
    }, CYCLE_MS);
    return () => clearInterval(id);
  }, [reduce]);

  const current = CYCLES[cycleIndex];
  const baseClipPath = current.double
    ? "polygon(50% 50%, 100% 0%, 100% 100%, 50% 100%, 50% 50%, 0% 100%, 0% 0%, 50% 0%)"
    : "polygon(50% 50%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 50% 0%)";

  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[500px] items-center justify-center select-none">
      {/* Subtle rising hot steam dots around the pizza */}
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

      {/* Cycle-oriented pizza & hand assembly */}
      <div
        key={cycleIndex}
        className="relative h-full w-full"
        style={{ transform: `rotate(${current.angle}deg)` }}
      >
        <motion.div
          className="relative h-[90%] w-[90%] translate-x-[5.5%] translate-y-[5.5%] overflow-hidden rounded-full"
          animate={
            reduce
              ? undefined
              : { rotate: [0, 360, 360, 360, 360, 360, 360] }
          }
          transition={{
            duration: CYCLE_DURATION,
            times: CYCLE_TIMES,
            ease: "easeInOut",
          }}
        >
          <div
            className="relative h-full w-full overflow-hidden rounded-full"
            style={{ clipPath: baseClipPath }}
          >
            <Image
              src="/images/hero-pizza.jpg"
              alt="Wood-fired artisan pizza"
              fill
              priority
              unoptimized
              className="scale-[1.35] object-cover"
            />
          </div>
        </motion.div>

        <SliceAndHand reduce={reduce} />
        {current.double && <SliceAndHand reduce={reduce} rotated />}
      </div>
    </div>
  );
}
