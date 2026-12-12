"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, UtensilsCrossed } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { PIZZA_CATEGORIES } from "@/lib/constants";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { LoadingPizza } from "@/components/ui/LoadingPizza";
import { MenuCard } from "@/components/menu/MenuCard";

function BrowseMenuContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [location, setLocation] = useState(searchParams.get("location") || "all");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  const [items, setItems] = useState([]);
  const [locations, setLocations] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchMenu = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (category && category !== "all") params.set("category", category);
      if (location && location !== "all") params.set("location", location);
      if (sort) params.set("sort", sort);
      params.set("page", String(page));
      params.set("limit", "9");

      const res = await apiFetch(`/menu?${params.toString()}`);
      setItems(res.items || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
      setLocations(res.locations || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, location, sort, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMenu();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchMenu]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(1);
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category !== "all") params.set("category", category);
    if (location !== "all") params.set("location", location);
    if (sort !== "newest") params.set("sort", sort);
    router.replace(`/menu${params.toString() ? `?${params.toString()}` : ""}`);
  }

  function resetFilters() {
    setSearch("");
    setCategory("all");
    setLocation("all");
    setSort("newest");
    setPage(1);
    router.replace("/menu");
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Browse P For Pizza Menu
        </h1>
        <p className="mt-1 text-muted-foreground">
          Explore {total} approved &amp; active items from verified vendors.
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-8 p-4 sm:p-5">
        <form
          onSubmit={handleSearchSubmit}
          className="grid gap-3 md:grid-cols-12"
        >
          <div className="relative md:col-span-4">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search pizzas, toppings, or locations..."
              className="pl-10"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="all">All Categories</option>
              {PIZZA_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setPage(1);
              }}
              className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="all">All Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="newest">Featured &amp; Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          <div className="flex gap-2 md:col-span-1">
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
              className="w-full"
              title="Reset filters"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </Card>

      {/* Results */}
      {loading ? (
        <div className="space-y-6">
          <LoadingPizza label="Slicing up the menu..." size={76} />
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
      ) : items.length === 0 ? (
        <Card className="p-12 text-center">
          <UtensilsCrossed className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <h3 className="text-lg font-bold">No matching menu items found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Try clearing your search or selecting another category or location.
          </p>
          <Button variant="outline" className="mt-5" onClick={resetFilters}>
            Reset Filters
          </Button>
        </Card>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <MenuCard key={item._id} item={item} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="px-3 text-sm font-medium text-muted-foreground">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function BrowseMenuPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading menu...</div>}>
      <BrowseMenuContent />
    </Suspense>
  );
}
