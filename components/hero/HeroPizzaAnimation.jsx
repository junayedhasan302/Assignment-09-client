"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

const CYCLE_DURATION = 7.6;
const CYCLE_TIMES = [0, 0.36, 0.50, 0.60, 0.84, 0.94, 1];

export function HeroPizzaAnimation() {
  const reduce = useReducedMotion();

  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[500px] items-center justify-center select-none">
      {/* Rotating 7-slice realistic pizza base (cropped edge-to-edge, zero plate/shadow) */}
      <motion.div
        className="relative h-[90%] w-[90%] overflow-hidden rounded-full"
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
        <div
          className="relative h-full w-full overflow-hidden rounded-full"
          style={{
            clipPath:
              "polygon(50% 50%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 50% 0%)",
          }}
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

      {/* 8th Slice (synchronized rotation, then lifted cleanly without any plate) */}
      <motion.div
        className="pointer-events-none absolute h-[90%] w-[90%] overflow-hidden rounded-full"
        animate={
          reduce
            ? undefined
            : {
                rotate: [0, 360, 360, 358, 370, 374, 360],
                x: [0, 0, 0, 0, 125, 175, 0],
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
        <div
          className="relative h-full w-full overflow-hidden rounded-full"
          style={{
            clipPath: "polygon(50% 50%, 50% 0%, 100% 0%)",
          }}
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

      {/* Clean anatomical reaching hand entering from top-right */}
      <motion.svg
        viewBox="0 0 200 200"
        className="pointer-events-none absolute -right-2 -top-2 h-44 w-44"
        aria-hidden="true"
        animate={
          reduce
            ? { opacity: 0 }
            : {
                x: [140, 140, -18, -22, 102, 150, 150],
                y: [-120, -120, 16, 18, -78, -118, -118],
                rotate: [-8, -8, 0, -2, 8, 12, -8],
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
          <linearGradient id="handMain" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F3C7AA" />
            <stop offset="55%" stopColor="#E3A884" />
            <stop offset="100%" stopColor="#C98863" />
          </linearGradient>
          <linearGradient id="handShade" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#D99873" />
            <stop offset="100%" stopColor="#B87650" />
          </linearGradient>
        </defs>
        <path d="M 114 54 L 186 -10 L 210 18 L 136 82 Z" fill="url(#handMain)" />
        <path
          d="M 76 80 Q 100 54 128 60 Q 144 68 134 92 Q 118 112 88 102 Z"
          fill="url(#handMain)"
        />
        <path
          d="M 86 76 Q 64 68 52 78 Q 48 86 60 90 L 90 92 Z"
          fill="url(#handMain)"
        />
        <ellipse
          cx="58"
          cy="81"
          rx="4.2"
          ry="2.6"
          transform="rotate(-14 58 81)"
          fill="#FCE5D7"
          opacity="0.75"
        />
        <path
          d="M 96 86 Q 74 84 64 96 Q 62 104 74 106 L 100 100 Z"
          fill="url(#handShade)"
        />
        <path
          d="M 104 96 Q 86 112 72 112 Q 66 108 76 98 L 100 88 Z"
          fill="url(#handMain)"
        />
      </motion.svg>
    </div>
  );
}
