"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

const HAND_ASSETS = [
  "/images/hands/hand-1.png", // Very fair / light
  "/images/hands/hand-2.png", // Fair warm
  "/images/hands/hand-3.png", // Medium beige
  "/images/hands/hand-4.png", // Olive
  "/images/hands/hand-5.png", // Tan
  "/images/hands/hand-6.png", // Medium brown
  "/images/hands/hand-7.png", // Deep brown
  "/images/hands/hand-8.png", // Dark skin
];

// Each cycle pairs a natural skin tone with an entry angle (and occasional dual hands)
const CYCLES = [
  { angle: 25, handIndex: 0, double: false },
  { angle: 215, handIndex: 5, double: false },
  { angle: 75, handIndex: 2, secondHandIndex: 6, double: true },
  { angle: 310, handIndex: 3, double: false },
  { angle: 140, handIndex: 7, double: false },
  { angle: 0, handIndex: 4, double: false },
  { angle: 260, handIndex: 1, double: false },
  { angle: 105, handIndex: 6, double: false },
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

// 9.6s 4-stage timeline:
// 0.00 -> 0.40: Stage A (Pizza rotates slowly, hand enters from outside)
// 0.40 -> 0.56: Stage B (Pinch: hand settles onto crust, thumb & index pinch)
// 0.56 -> 0.76: Stage C (Lift: slice separates cleanly & lifts with hand)
// 0.76 -> 0.92: Stage D (Take Away: hand + slice accelerate out smoothly)
// 0.92 -> 1.00: Smooth reset for next skin tone & angle
const CYCLE_MS = 9600;
const CYCLE_DURATION = 9.6;
const CYCLE_TIMES = [0, 0.40, 0.52, 0.60, 0.80, 0.92, 1];

function SliceAndPhotorealisticHand({ reduce, handSrc, rotated = false }) {
  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={rotated ? { transform: "rotate(180deg)" } : undefined}
    >
      {/* Selected Pizza Slice (moves together with the hand during Lift & Take Away) */}
      <motion.div
        className="pointer-events-none absolute inset-[5%] overflow-hidden rounded-full"
        animate={
          reduce
            ? undefined
            : {
                rotate: [0, 360, 360, 358, 368, 374, 360],
                x: [0, 0, 0, 0, 72, 175, 0],
                y: [0, 0, 0, 0, -56, -140, 0],
                scale: [1, 1, 1, 1.02, 1.05, 0.97, 1],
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

      {/* Photorealistic Human Hand (Approach -> Pinch -> Lift -> Take Away) */}
      <motion.div
        className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 sm:h-72 sm:w-72"
        animate={
          reduce
            ? { opacity: 0 }
            : {
                x: [170, 145, -24, -26, 46, 150, 170],
                y: [-145, -120, 18, 22, -34, -120, -145],
                rotate: [-8, -6, 0, -2, 6, 12, -8],
                scale: [1.02, 1, 0.97, 0.95, 1.02, 0.97, 1.02],
                opacity: [0, 0, 1, 1, 1, 0, 0],
              }
        }
        transition={{
          duration: CYCLE_DURATION,
          times: CYCLE_TIMES,
          ease: "easeInOut",
        }}
      >
        <Image
          src={handSrc}
          alt="Human hand reaching for a pizza slice"
          fill
          priority
          unoptimized
          className="object-contain drop-shadow-[0_12px_18px_rgba(24,19,16,0.28)]"
        />
      </motion.div>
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

      {/* Cycle-oriented pizza & photorealistic hand assembly */}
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

        <SliceAndPhotorealisticHand
          reduce={reduce}
          handSrc={HAND_ASSETS[current.handIndex]}
        />
        {current.double && (
          <SliceAndPhotorealisticHand
            reduce={reduce}
            handSrc={HAND_ASSETS[current.secondHandIndex]}
            rotated
          />
        )}
      </div>
    </div>
  );
}
