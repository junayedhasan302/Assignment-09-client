"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";

// Slightly irregular hand-cut artisan slice angles (non-symmetrical)
const ORGANIC_SLICES = [
  { start: 0, end: 42 },
  { start: 42, end: 89 },
  { start: 89, end: 131 },
  { start: 131, end: 182 },
  { start: 182, end: 223 },
  { start: 223, end: 273 },
  { start: 273, end: 315 },
  { start: 315, end: 360 },
];

function wedgeClipPath(startDeg, endDeg) {
  const pts = ["50% 50%"];
  const steps = 4;
  for (let i = 0; i <= steps; i++) {
    const deg = startDeg + ((endDeg - startDeg) * i) / steps;
    const rad = ((deg - 90) * Math.PI) / 180;
    const x = 50 + 72 * Math.cos(rad);
    const y = 50 + 72 * Math.sin(rad);
    pts.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  }
  return `polygon(${pts.join(", ")})`;
}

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
const TIMES = [0, 0.25, 0.42, 0.54, 0.78, 0.90, 1];

function ArticulatedPinchingHand({ tone, reduce }) {
  return (
    <motion.svg
      viewBox="0 0 220 220"
      className="pointer-events-none absolute -right-4 -top-4 h-44 w-44 sm:h-48 sm:w-48"
      aria-hidden="true"
      animate={
        reduce
          ? { opacity: 0 }
          : {
              x: [145, 130, -14, -16, 48, 150, 150],
              y: [-125, -110, 14, 16, -42, -130, -130],
              rotate: [-6, -4, 0, -2, 4, 8, -6],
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
        <span className="absolute left-2 top-2 h-3 w-3 rotate-12 rounded-sm bg-white/55" />
        <span className="absolute bottom-2 right-2.5 h-2.5 w-2.5 -rotate-12 rounded-sm bg-white/45" />
        <span
          className="absolute -right-0.5 top-1.5 h-3.5 w-3.5 rounded-full border border-white/60"
          style={{ background: accentColor }}
        />
        <span className="h-7 w-1.5 -translate-y-2 translate-x-1 rotate-[28deg] rounded-full bg-white/90" />
      </div>
    </div>
  );
}

function RealSmokePlumes() {
  const plumes = [
    { left: "12%", top: "18%", d: "M24 90 Q8 65 26 42 T18 4", delay: 0, dur: 4.2 },
    { left: "44%", top: "4%", d: "M22 92 Q36 62 18 38 T28 2", delay: 1.1, dur: 4.8 },
    { left: "74%", top: "18%", d: "M18 90 Q34 64 16 40 T26 6", delay: 0.5, dur: 4.4 },
    { left: "20%", top: "58%", d: "M24 90 Q10 64 28 38 T16 6", delay: 1.8, dur: 4.6 },
    { left: "72%", top: "56%", d: "M20 90 Q34 66 18 40 T26 4", delay: 2.3, dur: 4.5 },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-visible">
      {plumes.map((p, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 48 96"
          className="absolute h-24 w-12 text-stone-800/45 blur-[6px] dark:text-white/45"
          style={{ left: p.left, top: p.top }}
          animate={{
            y: [12, -18, -42],
            x: [0, i % 2 === 0 ? 10 : -10, i % 2 === 0 ? -6 : 6],
            scale: [0.85, 1.15, 1.4],
            opacity: [0, 0.85, 0],
          }}
          transition={{
            repeat: Infinity,
            duration: p.dur,
            delay: p.delay,
            ease: "easeOut",
          }}
        >
          <path
            d={p.d}
            fill="none"
            stroke="currentColor"
            strokeWidth="12"
            strokeLinecap="round"
          />
        </motion.svg>
      ))}
    </div>
  );
}

function DraggableSlice({
  slice,
  isHandTarget,
  isUserDragging,
  reduce,
  onDragStateChange,
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [draggingThis, setDraggingThis] = useState(false);
  const timerRef = useRef(null);
  const startRef = useRef({ clientX: 0, clientY: 0, baseX: 0, baseY: 0, theta: 0 });
  const pizzaRotationRef = useRef(0);

  // Dynamic melted cheese strands stretching from slice origin as you or the hand pull it
  const cheeseOpacity = useTransform(() => {
    const d = Math.hypot(x.get(), y.get());
    return d < 6 ? 0 : Math.min(1, d / 24);
  });

  const midDeg = (slice.start + slice.end) / 2;
  const midRad = ((midDeg - 90) * Math.PI) / 180;
  const anchorX = 200 + 58 * Math.cos(midRad);
  const anchorY = 200 + 58 * Math.sin(midRad);

  // Ambient hand pickup: pull this slice radially outward in lockstep with the pinching hand
  useEffect(() => {
    if (reduce || isUserDragging || !isHandTarget) return undefined;

    const pullDist = 115;
    const pullX = pullDist * Math.cos(midRad);
    const pullY = pullDist * Math.sin(midRad);

    const ctrlX = animate(x, [0, 0, 0, 0, pullX * 0.45, pullX, 0], {
      duration: CYCLE_DUR,
      times: TIMES,
      ease: "easeInOut",
    });
    const ctrlY = animate(y, [0, 0, 0, 0, pullY * 0.45, pullY, 0], {
      duration: CYCLE_DUR,
      times: TIMES,
      ease: "easeInOut",
    });

    return () => {
      ctrlX.stop();
      ctrlY.stop();
    };
  }, [isHandTarget, isUserDragging, reduce, midRad, x, y]);

  const strand1 = useTransform(() => {
    const dx = x.get();
    const dy = y.get();
    return `M 200 200 Q ${(200 + anchorX + dx) / 2 + 8} ${(200 + anchorY + dy) / 2 + 6} ${anchorX + dx} ${anchorY + dy}`;
  });
  const strand2 = useTransform(() => {
    const dx = x.get();
    const dy = y.get();
    return `M ${200 + 18 * Math.cos(midRad - 0.35)} ${200 + 18 * Math.sin(midRad - 0.35)} Q ${(200 + anchorX + dx) / 2 - 6} ${(200 + anchorY + dy) / 2 + 10} ${anchorX + dx * 0.92} ${anchorY + dy * 0.92}`;
  });
  const strand3 = useTransform(() => {
    const dx = x.get();
    const dy = y.get();
    return `M ${200 + 22 * Math.cos(midRad + 0.35)} ${200 + 22 * Math.sin(midRad + 0.35)} Q ${(200 + anchorX + dx) / 2 + 10} ${(200 + anchorY + dy) / 2 - 4} ${anchorX + dx * 0.88} ${anchorY + dy * 0.88}`;
  });

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function handlePointerDown(e) {
    e.preventDefault();
    if (timerRef.current) clearTimeout(timerRef.current);

    setDraggingThis(true);
    onDragStateChange(true);

    // Read current visual rotation from parent pizza element
    const parentEl = e.currentTarget.parentElement;
    const matrix = parentEl ? getComputedStyle(parentEl).transform : "none";
    let angleRad = 0;
    if (matrix && matrix !== "none") {
      const vals = matrix.match(/matrix\(([^)]+)\)/)?.[1]?.split(",").map(Number);
      if (vals && vals.length >= 2) {
        angleRad = Math.atan2(vals[1], vals[0]);
      }
    }
    pizzaRotationRef.current = angleRad;

    startRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      baseX: x.get(),
      baseY: y.get(),
      theta: pizzaRotationRef.current,
    };

    function onMove(ev) {
      const dxScreen = ev.clientX - startRef.current.clientX;
      const dyScreen = ev.clientY - startRef.current.clientY;
      const cos = Math.cos(startRef.current.theta);
      const sin = Math.sin(startRef.current.theta);
      // Convert screen cursor delta into the pizza's exact rotated local coordinates
      const localDx = dxScreen * cos + dyScreen * sin;
      const localDy = -dxScreen * sin + dyScreen * cos;
      x.set(startRef.current.baseX + localDx);
      y.set(startRef.current.baseY + localDy);
    }

    function onUp() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      setDraggingThis(false);

      timerRef.current = setTimeout(() => {
        animate(x, 0, { type: "spring", stiffness: 170, damping: 22 });
        animate(y, 0, { type: "spring", stiffness: 170, damping: 22 });
        onDragStateChange(false);
      }, 1000);
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  const clip = wedgeClipPath(slice.start, slice.end);

  return (
    <>
      {/* Stretchy melted mozzarella cheese strings */}
      <motion.svg
        viewBox="0 0 400 400"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        style={{ opacity: cheeseOpacity }}
        aria-hidden="true"
      >
        <motion.path
          d={strand1}
          fill="none"
          stroke="#FFE699"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <motion.path
          d={strand2}
          fill="none"
          stroke="#FFF3C4"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <motion.path
          d={strand3}
          fill="none"
          stroke="#FCD34D"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </motion.svg>

      {/* Cursor-locked draggable slice */}
      <motion.div
        onPointerDown={handlePointerDown}
        style={{
          x,
          y,
          clipPath: clip,
          zIndex: draggingThis ? 40 : 10,
          scale: draggingThis ? 1.07 : 1,
        }}
        className="pointer-events-auto absolute inset-0 cursor-grab touch-none overflow-hidden rounded-full active:cursor-grabbing"
      >
        <Image
          src="/images/hero-pizza.jpg"
          alt="Wood-fired artisan pizza slice"
          fill
          priority
          unoptimized
          draggable={false}
          className="pointer-events-none scale-[1.35] object-cover"
        />
      </motion.div>
    </>
  );
}

export function HeroPizzaAnimation() {
  const reduce = useReducedMotion();
  const [cycleIndex, setCycleIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const pizzaRotation = useMotionValue(0);

  // Smooth, faster pizza rotation that pauses cleanly while dragging
  useEffect(() => {
    if (reduce || isDragging) return undefined;
    const current = pizzaRotation.get() % 360;
    pizzaRotation.set(current);
    const controls = animate(pizzaRotation, current + 360, {
      repeat: Infinity,
      duration: 14,
      ease: "linear",
    });
    return () => controls.stop();
  }, [reduce, isDragging, pizzaRotation]);

  useEffect(() => {
    if (reduce || isDragging) return undefined;
    const id = setInterval(() => {
      setCycleIndex((prev) => (prev + 1) % ENTRY_ANGLES.length);
    }, CYCLE_MS);
    return () => clearInterval(id);
  }, [reduce, isDragging]);

  const targetSliceIdx = cycleIndex % ORGANIC_SLICES.length;
  const targetSlice = ORGANIC_SLICES[targetSliceIdx];
  const targetMidDeg = (targetSlice.start + targetSlice.end) / 2;
  const tone = SKIN_TONES[cycleIndex % SKIN_TONES.length];

  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[520px] items-center justify-center select-none">
      {/* Round Wooden Bistro Table */}
      <div
        aria-hidden="true"
        className="absolute inset-2 rounded-full border-4 border-[#B97B47]/40 bg-gradient-to-br from-[#D8A16B] via-[#BA7B45] to-[#8C5327] dark:border-[#5C3A21]/60 dark:from-[#4A2E1B] dark:via-[#362012] dark:to-[#22130A]"
      />

      {/* Cold Drink / Juice Glasses */}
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

      {/* Real curling smoke plumes */}
      {!reduce && <RealSmokePlumes />}

      {/* Interactive rotating pizza with organic hand-cut slices & synced pinching hand */}
      <motion.div
        className="relative z-10 h-[78%] w-[78%] rounded-full"
        style={{ rotate: pizzaRotation }}
      >
        {ORGANIC_SLICES.map((slice, idx) => (
          <DraggableSlice
            key={idx}
            slice={slice}
            isHandTarget={idx === targetSliceIdx}
            isUserDragging={isDragging}
            reduce={reduce}
            onDragStateChange={setIsDragging}
          />
        ))}

        {/* Ambient reaching hand locked to the target slice's exact angle */}
        {!reduce && !isDragging && (
          <div
            key={cycleIndex}
            className="pointer-events-none absolute inset-0 z-30"
            style={{ transform: `rotate(${targetMidDeg - 22}deg)` }}
          >
            <ArticulatedPinchingHand tone={tone} reduce={reduce} />
          </div>
        )}
      </motion.div>

      {/* Playful interactive caption */}
      <motion.span
        whileHover={{ scale: 1.05 }}
        className="absolute -bottom-2 z-30 cursor-default rounded-full border border-border bg-card/95 px-4 py-1.5 text-xs font-semibold text-foreground shadow-sm"
      >
        Go ahead, grab a hot cheesy slice 🍕
      </motion.span>
    </div>
  );
}
