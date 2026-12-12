"use client";

import { motion, useReducedMotion } from "framer-motion";

function PizzaSliceDetails({ angle }) {
  return (
    <g transform={`rotate(${angle} 200 200)`}>
      {/* Golden baked crust arc for this 45-degree wedge (from -90 to -45 deg) */}
      <path
        d="M 200 200 L 200 32 A 168 168 0 0 1 318.8 81.2 Z"
        fill="#D9A441"
      />
      {/* Subtle oven-charred crust edge */}
      <path
        d="M 200 32 A 168 168 0 0 1 318.8 81.2 L 306.8 93.2 A 151 151 0 0 0 200 49 Z"
        fill="#C48829"
      />
      <circle cx="222" cy="43" r="3.2" fill="#6B3A1E" opacity="0.55" />
      <circle cx="268" cy="59" r="4" fill="#6B3A1E" opacity="0.45" />
      <circle cx="297" cy="79" r="2.8" fill="#6B3A1E" opacity="0.5" />

      {/* Rich tomato sauce base */}
      <path
        d="M 200 200 L 200 50 A 150 150 0 0 1 306.1 93.9 Z"
        fill="#C94B16"
      />

      {/* Melted mozzarella cheese */}
      <path
        d="M 200 200 L 200 57 A 143 143 0 0 1 301.1 98.9 Z"
        fill="#FFE6B8"
      />
      <path
        d="M 203 190 L 205 70 Q 230 68 250 82 Q 268 95 287 107 Z"
        fill="#FFF4E5"
        opacity="0.85"
      />

      {/* Roasted Pepperoni */}
      <circle cx="226" cy="96" r="13" fill="#B63314" />
      <circle cx="226" cy="96" r="10.5" fill="#D2431E" />
      <circle cx="223" cy="93" r="1.8" fill="#FFD6B0" opacity="0.7" />
      <circle cx="230" cy="99" r="1.4" fill="#FFD6B0" opacity="0.6" />

      <circle cx="256" cy="126" r="11.5" fill="#B63314" />
      <circle cx="256" cy="126" r="9" fill="#D2431E" />
      <circle cx="253" cy="123" r="1.6" fill="#FFD6B0" opacity="0.65" />

      <circle cx="218" cy="148" r="9.5" fill="#B63314" />
      <circle cx="218" cy="148" r="7.5" fill="#D2431E" />

      {/* Fresh Basil Leaf */}
      <ellipse
        cx="236"
        cy="126"
        rx="7.5"
        ry="4.2"
        transform="rotate(-32 236 126)"
        fill="#3F7D33"
      />
      {/* Roasted Olive Ring */}
      <circle cx="268" cy="98" r="5" fill="#2D180E" />
      <circle cx="268" cy="98" r="2" fill="#FFE6B8" />

      {/* Slice cut line */}
      <line
        x1="200"
        y1="200"
        x2="200"
        y2="34"
        stroke="#8C4A1F"
        strokeWidth="1.5"
        opacity="0.35"
      />
    </g>
  );
}

export function HeroPizzaAnimation() {
  const shouldReduceMotion = useReducedMotion();

  const baseAngles = [45, 90, 135, 180, 225, 270, 315];

  // Synchronized 7.6s cycle:
  // 0.00 -> 0.36: Whole 8-slice pizza rotates 0 -> 360 deg
  // 0.36 -> 0.86: Pizza pauses while hand enters, grabs slice 0, and lifts it away
  // 0.86 -> 1.00: Slice resets smoothly and pizza resumes rotating
  const cycleDuration = 7.6;
  const cycleTimes = [0, 0.36, 0.50, 0.60, 0.84, 0.94, 1];

  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[440px] items-center justify-center overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-[#FFE8CC] via-[#FFF4E5] to-[#FBD5AF] p-4 shadow-xl dark:from-[#26170F] dark:via-[#1F140E] dark:to-[#2D1A10]">
      {/* Warm Oven Glow */}
      <div className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-[#F47B20]/25 via-[#D9A441]/15 to-transparent blur-2xl" />

      {/* Wooden Pizza Board */}
      <div className="relative flex h-full w-full items-center justify-center">
        <svg
          viewBox="0 0 400 400"
          className="h-full w-full drop-shadow-xl"
          role="img"
          aria-label="Rotating artisan pizza with a hand picking a fresh slice"
        >
          {/* Wooden Peel Board */}
          <circle cx="200" cy="204" r="184" fill="#8C4E27" opacity="0.22" />
          <circle cx="200" cy="200" r="178" fill="#A66233" opacity="0.16" />

          {/* Pizza Base (rotates smoothly, pauses for slice pickup, then resumes) */}
          <motion.g
            style={{ originX: "200px", originY: "200px" }}
            animate={
              shouldReduceMotion
                ? undefined
                : { rotate: [0, 360, 360, 360, 360, 360, 360] }
            }
            transition={{
              repeat: Infinity,
              duration: cycleDuration,
              times: cycleTimes,
              ease: "easeInOut",
            }}
          >
            {/* Pan spot underneath the removable slice */}
            <path
              d="M 200 200 L 200 36 A 164 164 0 0 1 316 84 Z"
              fill="#6B3A1E"
              opacity="0.18"
            />
            {baseAngles.map((angle) => (
              <PizzaSliceDetails key={angle} angle={angle} />
            ))}
          </motion.g>

          {/* Top-Right Slice (rotates with pizza, then gets lifted out by the hand) */}
          <motion.g
            style={{ originX: "200px", originY: "200px" }}
            animate={
              shouldReduceMotion
                ? undefined
                : {
                    rotate: [0, 360, 360, 357, 370, 374, 360],
                    x: [0, 0, 0, 0, 145, 195, 0],
                    y: [0, 0, 0, 0, -110, -155, 0],
                    scale: [1, 1, 1, 1.04, 1.05, 0.96, 1],
                    opacity: [1, 1, 1, 1, 1, 0, 1],
                  }
            }
            transition={{
              repeat: Infinity,
              duration: cycleDuration,
              times: cycleTimes,
              ease: "easeInOut",
            }}
          >
            <PizzaSliceDetails angle={0} />
          </motion.g>

          {/* Reaching Hand entering naturally from outside top-right */}
          <motion.g
            animate={
              shouldReduceMotion
                ? { opacity: 0 }
                : {
                    x: [215, 215, 18, 12, 157, 215, 215],
                    y: [-170, -170, -12, -10, -120, -170, -170],
                    rotate: [-8, -8, 0, -2, 8, 12, -8],
                    opacity: [0, 0, 1, 1, 1, 0, 0],
                  }
            }
            transition={{
              repeat: Infinity,
              duration: cycleDuration,
              times: cycleTimes,
              ease: "easeInOut",
            }}
          >
            {/* Forearm & Cuff */}
            <path
              d="M 285 26 L 372 -42 L 398 -8 L 308 58 Z"
              fill="#F1C29B"
            />
            <path
              d="M 326 -7 L 378 -48 L 404 -12 L 352 28 Z"
              fill="#C94B16"
            />
            {/* Palm & Fingers reaching naturally around the crust */}
            <ellipse
              cx="278"
              cy="56"
              rx="26"
              ry="19"
              transform="rotate(-32 278 56)"
              fill="#F1C29B"
            />
            {/* Thumb */}
            <rect
              x="240"
              y="56"
              width="28"
              height="12"
              rx="6"
              transform="rotate(-15 240 56)"
              fill="#E5B186"
            />
            {/* Index & Middle Fingers gripping crust */}
            <rect
              x="252"
              y="32"
              width="32"
              height="11"
              rx="5.5"
              transform="rotate(-48 252 32)"
              fill="#F1C29B"
            />
            <rect
              x="265"
              y="40"
              width="30"
              height="11"
              rx="5.5"
              transform="rotate(-42 265 40)"
              fill="#E5B186"
            />
          </motion.g>
        </svg>
      </div>
    </div>
  );
}
