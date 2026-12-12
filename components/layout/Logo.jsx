import Link from "next/link";

export function Logo({ className = "" }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2.5 tracking-tight ${className}`}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#F47B20] to-[#C94B16] font-display text-sm font-bold tracking-wider text-white shadow-sm">
        PFP
      </span>
      <span className="font-display text-xl font-bold text-foreground">
        P For <span className="text-primary">Pizza</span>
      </span>
    </Link>
  );
}
