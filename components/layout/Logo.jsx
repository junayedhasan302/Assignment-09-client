import Link from "next/link";

export function Logo({ className = "" }) {
  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2.5 ${className}`}
    >
      <span className="flex h-10 w-10 items-center justify-center transition-transform duration-500 ease-out group-hover:rotate-45 group-hover:scale-110">
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="logoBase" cx="40%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#F26A36" />
              <stop offset="100%" stopColor="#C93B14" />
            </radialGradient>
            <radialGradient id="logoCrust" cx="50%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#F3C167" />
              <stop offset="100%" stopColor="#BA7727" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="30" fill="url(#logoBase)" />
          <circle cx="32" cy="32" r="24" fill="url(#logoCrust)" />
          <circle cx="32" cy="32" r="20" fill="#D43F18" />
          <circle cx="32" cy="32" r="18" fill="#FFF3D6" />
          <circle cx="26" cy="26" r="3.6" fill="#B83014" />
          <circle cx="38" cy="27" r="3.4" fill="#B83014" />
          <circle cx="32" cy="38" r="3.8" fill="#B83014" />
          <ellipse cx="32" cy="24" rx="2.6" ry="1.4" transform="rotate(-25 32 24)" fill="#2E6F40" />
          <ellipse cx="25" cy="35" rx="2.4" ry="1.3" transform="rotate(30 25 35)" fill="#2E6F40" />
          <line x1="32" y1="12" x2="32" y2="52" stroke="#C97A2E" strokeWidth="1" opacity="0.35" />
          <line x1="12" y1="32" x2="52" y2="32" stroke="#C97A2E" strokeWidth="1" opacity="0.35" />
        </svg>
      </span>
      <span className="pfp-hover-wipe font-display text-2xl tracking-wide">
        P For Pizza
      </span>
    </Link>
  );
}
