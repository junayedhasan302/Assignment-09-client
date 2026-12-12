import Link from "next/link";
import { Pizza } from "lucide-react";

export function Logo({ className = "" }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2.5 font-extrabold tracking-tight ${className}`}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white shadow-sm">
        <Pizza className="h-5 w-5" />
      </span>
      <span className="text-xl text-foreground">
        Pizza<span className="text-primary">Hub</span>
      </span>
    </Link>
  );
}
