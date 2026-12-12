import Link from "next/link";

export function Logo({ className = "" }) {
  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2.5 ${className}`}
    >
      <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#DF461C] to-[#9F290C] p-1 shadow-md ring-2 ring-[#F59E0B]/40 transition-transform duration-300 group-hover:rotate-6">
        <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="crustGrad" cx="50%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#F5C062" />
              <stop offset="100%" stopColor="#B87324" />
            </radialGradient>
            <radialGradient id="cheeseGrad" cx="45%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#FFF7DC" />
              <stop offset="100%" stopColor="#F7D58B" />
            </radialGradient>
          </defs>
          <path d="M20 4 L34 31 Q20 36 6 31 Z" fill="url(#crustGrad)" />
          <path d="M20 7 L31 28 Q20 32 9 28 Z" fill="#C93B17" />
          <path d="M20 9 L29 27 Q20 30 11 27 Z" fill="url(#cheeseGrad)" />
          <circle cx="20" cy="18" r="2.6" fill="#A92B12" />
          <circle cx="15.5" cy="24.5" r="2.2" fill="#A92B12" />
          <circle cx="24.5" cy="24" r="2.2" fill="#A92B12" />
          <ellipse
            cx="20"
            cy="24.5"
            rx="2"
            ry="1"
            transform="rotate(-22 20 24.5)"
            fill="#2E6F40"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="pfp-hover-wipe font-display text-2xl tracking-wide">
          P For Pizza
        </span>
        <span className="text-[10px] font-bold tracking-[0.22em] text-muted-foreground uppercase">
          PFP • Wood-Fired
        </span>
      </span>
    </Link>
  );
}
