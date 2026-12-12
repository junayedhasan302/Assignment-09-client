"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

export function LoadingPizza({ label = "Firing up your slice...", size = 80 }) {
  const reduce = useReducedMotion();

  return (
    <div
      className="flex flex-col items-center justify-center gap-3 py-6"
      role="status"
      aria-live="polite"
    >
      <motion.div
        style={{ width: size, height: size }}
        className="relative overflow-hidden rounded-full shadow-lg"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{
          repeat: Infinity,
          duration: 2.8,
          ease: "linear",
        }}
      >
        <Image
          src="/images/hero-pizza.jpg"
          alt="Loading pizza"
          fill
          unoptimized
          className="scale-110 rounded-full object-cover"
        />
      </motion.div>
      {label && (
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
      )}
    </div>
  );
}
