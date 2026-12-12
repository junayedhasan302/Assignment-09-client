import Link from "next/link";
import { Pizza, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
        <Pizza className="h-10 w-10" />
      </div>
      <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
        404 — Slice Not Found
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        Looks like this slice got eaten before it reached the table. Let&apos;s
        head back to the P For Pizza menu!
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
        </Link>
        <Link href="/menu">
          <Button>Explore Pizza Menu</Button>
        </Link>
      </div>
    </div>
  );
}
