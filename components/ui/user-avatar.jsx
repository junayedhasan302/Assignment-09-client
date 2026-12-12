"use client";

import { useState } from "react";
import { User } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Renders a user avatar with no-referrer policy (required for Google OAuth photos)
 * and a clean icon fallback if the URL fails to load.
 */
export function UserAvatar({ src, name = "User", className = "h-8 w-8", iconClassName = "h-4 w-4" }) {
  const [failedSrc, setFailedSrc] = useState("");
  const validSrc = src && src !== failedSrc;

  if (validSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(src)}
        className={cn("rounded-full object-cover", className)}
      />
    );
  }

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary",
        className
      )}
    >
      <User className={iconClassName} />
    </span>
  );
}
