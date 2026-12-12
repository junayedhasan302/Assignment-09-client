"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Flame,
  ShieldCheck,
  Sparkles,
  Truck,
  UtensilsCrossed,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { PIZZA_CATEGORIES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { LoadingPizza } from "@/components/ui/LoadingPizza";
import { MenuCard } from "@/components/menu/MenuCard";
import { HeroPizzaAnimation } from "@/components/hero/HeroPizzaAnimation";

const CATEGORY_ICONS = [
  "🍕",
  "🥗",
  "🥓",
  "🔥",
  "🧄",
  "🥤",
];

const WHY_CHOOSE = [
  {
    icon: Flame,
    title: "Wood-Fired Quality",
    desc: "Every pizzeria on P For Pizza is reviewed by our team before their menu goes live.",
  },
  {
    icon: Truck,
    title: "Scheduled Delivery",
    desc: "Choose your preferred delivery date and add special kitchen instructions.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Vendors",
    desc: "Transparent order tracking from pending confirmation to kitchen acceptance.",
  },
  {
    icon: Clock,
    title: "Real-Time Status",
    desc: "Follow every step of your order timeline right from your customer dashboard.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Browse Local Pizzerias",
    desc: "Search by pizza name, category, location, or price to find your craving.",
  },
  {
    step: "02",
    title: "Place Your Order",
    desc: "Pick your delivery date, enter your address, and send notes to the kitchen.",
  },
  {
    step: "03",
    title: "Track & Enjoy",
    desc: "Vendors confirm your order in real time while you track every status update.",
  },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadFeatured() {
      try {
        const res = await apiFetch("/menu/featured");
        if (active) setFeatured(res.items || []);
      } catch {
        if (active) setFeatured([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadFeatured();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-col">
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-border bg-background">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6"
          >
            <Badge variant="accent" className="px-3.5 py-1 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5" />
              Wood-Fired &amp; Fresh • PFP
            </Badge>
            <h1 className="font-display text-4xl tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              <span className="pfp-hover-wipe inline-block">
                Freshly Baked Slices,
              </span>{" "}
              <span className="text-primary">Delivered</span>{" "}
              <span className="pfp-hover-wipe inline-block">
                Straight to You
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Discover independent local pizzerias, schedule your delivery, and
              track every slice from oven to doorstep on P For Pizza.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/menu">
                <Button size="lg">
                  Explore Pizza Menu
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button size="lg" variant="outline">
                  Join as a Vendor
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative"
          >
            <HeroPizzaAnimation />
          </motion.div>
        </div>
      </section>

      {/* Featured Menu Items */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge className="mb-2">Chef&apos;s Selection</Badge>
            <h2 className="pfp-hover-wipe inline-block font-display text-3xl tracking-tight">
              Featured Menu Items
            </h2>
            <p className="mt-1 text-muted-foreground">
              Approved, active pizzas from our verified local kitchens.
            </p>
          </div>
          <Link href="/menu">
            <Button variant="outline">
              View All Menu
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="space-y-6">
            <LoadingPizza label="Loading featured pizzas..." size={76} />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <Card key={idx} className="overflow-hidden">
                  <Skeleton className="aspect-[16/10] w-full rounded-none" />
                  <div className="space-y-3 p-5">
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ) : featured.length === 0 ? (
          <Card className="p-10 text-center">
            <UtensilsCrossed className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
            <h3 className="text-lg font-bold">No approved menu items yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Vendors can submit pizzas from their dashboard and admins can approve
              them to appear here.
            </p>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item) => (
              <MenuCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* Pizza Categories */}
      <section className="border-y border-border bg-muted/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="pfp-hover-wipe inline-block font-display text-3xl tracking-tight">
              Explore Pizza Categories
            </h2>
            <p className="mt-2 text-muted-foreground">
              Jump straight to your favorite style, sides, or drinks.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PIZZA_CATEGORIES.map((category, idx) => (
              <Link
                key={category}
                href={`/menu?category=${encodeURIComponent(category)}`}
              >
                <Card className="group transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
                  <CardContent className="flex items-center gap-4 p-5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-2xl">
                      {CATEGORY_ICONS[idx]}
                    </span>
                    <div className="flex-1">
                      <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">
                        {category}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Browse approved items
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose P For Pizza */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="pfp-hover-wipe inline-block font-display text-3xl tracking-tight">
            Why Choose P For Pizza?
          </h2>
          <p className="mt-2 text-muted-foreground">
            Built for pizza lovers and independent pizzerias alike.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title}>
                <CardContent className="space-y-3 p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.desc}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* How P For Pizza Works */}
      <section className="border-t border-border bg-card py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="pfp-hover-wipe inline-block font-display text-3xl tracking-tight">
              How P For Pizza Works
            </h2>
            <p className="mt-2 text-muted-foreground">
              Three simple steps from craving to delivery.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <Card key={item.step} className="bg-background">
                <CardContent className="space-y-3 p-6">
                  <span className="text-3xl font-black text-primary/30">
                    {item.step}
                  </span>
                  <h3 className="text-lg font-bold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
