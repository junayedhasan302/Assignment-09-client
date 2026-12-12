import Link from "next/link";
import Image from "next/image";
import { MapPin, Store, Sparkles } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function MenuCard({ item }) {
  const imageUrl =
    item.images?.[0] ||
    "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80";
  const vendorName =
    item.vendor?.businessName || item.vendor?.name || "Verified Pizzeria";
  const isPremium = item.vendor?.subscriptionPlan === "premium";

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        <Image
          src={imageUrl}
          alt={item.itemName}
          fill
          unoptimized
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge className="bg-background/90 text-foreground backdrop-blur-sm">
            {item.category}
          </Badge>
          {isPremium && (
            <Badge className="border-[#D9A441] bg-[#D9A441] text-[#2D180E]">
              <Sparkles className="h-3 w-3" />
              Featured
            </Badge>
          )}
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-lg font-bold text-foreground">
            {item.itemName}
          </h3>
          <span className="shrink-0 text-lg font-extrabold text-primary">
            ${Number(item.price).toFixed(2)}
          </span>
        </div>

        <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted-foreground">
          {item.description}
        </p>

        <div className="mt-4 space-y-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Store className="h-3.5 w-3.5 text-accent" />
            <span className="truncate font-medium text-foreground/80">
              {vendorName}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-primary" />
            <span className="truncate">{item.location}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-5 pt-0">
        <Link href={`/menu/${item._id}`} className="w-full">
          <Button className="w-full">View Details</Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
