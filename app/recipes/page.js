"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { getRecipes, getCategories } from "@/lib/api";
import { getMyRecipes } from "@/lib/store";
import RecipeCard from "@/components/RecipeCard";
import Footer from "@/components/Footer";

const TIMES      = ["All", "<30", "30-60", ">60"];
const TIME_LABELS = {
  "All":   "All",
  "<30":   "Under 30 min",
  "30-60": "30–60 min",
  ">60":   "60+ min",
};

function RecipeListContent() {
  const searchParams = useSearchParams();
  const initialCat   = searchParams.get("cat") || "All";
  const initialQ     = searchParams.get("q")   || "";

  const [activeCat,  setActiveCat]  = useState(initialCat);
  const [activeTime, setActiveTime] = useState("All");
  const [search,     setSearch]     = useState(initialQ);
  const [allRecipes, setAllRecipes] = useState([]);
  const [categories, setCategories] = useState(["All", "Breakfast", "Vegan", "Desserts", "Pasta", "Soups", "Salads"]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [recs, cats] = await Promise.all([getRecipes(), getCategories()]);
        setAllRecipes([...recs, ...getMyRecipes()]);
        if (cats && cats.length > 0) {
          setCategories(["All", ...cats.map((c) => c.name)]);
        }
      } catch (err) {
        console.error("Error loading recipes page data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filtered = allRecipes.filter((r) => {
    const matchCat  = activeCat === "All" || r.category === activeCat;
    const matchTime =
      activeTime === "All"   ? true :
      activeTime === "<30"   ? r.time < 30 :
      activeTime === "30-60" ? r.time >= 30 && r.time <= 60 : r.time > 60;
    const q = search.toLowerCase();
    const matchQ = !q ||
      r.title.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      r.ingredients.some((i) => i.toLowerCase().includes(q));
    return matchCat && matchTime && matchQ;
  });

  return (
    <div className="flex flex-col min-h-[calc(100vh-68px)]">
      {/* Page Header */}
      <div className="bg-parchment px-10 py-12 pb-8 border-b border-black/7">
        <h1 className="font-playfair text-4xl mb-1">Browse Recipes</h1>
        <p className="text-muted text-sm">
          Showing {filtered.length} recipe{filtered.length !== 1 ? "s" : ""}
          {search ? ` for "${search}"` : ""}
        </p>
      </div>

      {/* Filters Bar */}
      <div className="bg-white px-10 py-4 border-b border-black/7 flex flex-wrap gap-4 items-center">
        {/* Search inline */}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by name or ingredient…"
          className="border border-parchment rounded-full px-4 py-1.5 text-sm outline-none
                     focus:border-terracotta transition-colors bg-cream text-ink placeholder-muted"
        />

        <div className="w-px h-6 bg-black/10" />

        <span className="text-xs font-medium text-muted uppercase tracking-wider">Category:</span>
        <div className="flex gap-2 flex-wrap">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setActiveCat(c)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium border-[1.5px] transition-all duration-200
                ${activeCat === c
                  ? "bg-terracotta border-terracotta text-white"
                  : "bg-parchment border-parchment text-ink hover:bg-terracotta hover:border-terracotta hover:text-white"
                }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="w-px h-6 bg-black/10" />

        <span className="text-xs font-medium text-muted uppercase tracking-wider">Time:</span>
        <div className="flex gap-2 flex-wrap">
          {TIMES.map((t) => (
            <button
              key={t}
              onClick={() => setActiveTime(t)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium border-[1.5px] transition-all duration-200
                ${activeTime === t
                  ? "bg-terracotta border-terracotta text-white"
                  : "bg-parchment border-parchment text-ink hover:bg-terracotta hover:border-terracotta hover:text-white"
                }`}
            >
              {TIME_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-10 content-start">
        {loading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl overflow-hidden shadow-md">
              <div className="skeltoin h-48 w-full" />
              <div className="p-5 space-y-3">
                <div className="skeltoin h-5 w-3/4 rounded-lg" />
                <div className="skeltoin h-3 w-full rounded-lg" />
                <div className="skeltoin h-3 w-2/3 rounded-lg" />
                <div className="flex justify-between mt-4">
                  <div className="skeltoin h-3 w-20 rounded-lg" />
                  <div className="skeltoin h-3 w-12 rounded-lg" />
                </div>
              </div>
            </div>
          ))
        ) : filtered.length > 0 ? (
          filtered.map((r) => <RecipeCard key={r._id || r.id} recipe={r} />)
        ) : (
          <p className="col-span-full text-muted py-8">
            No recipes match your filters.
          </p>
        )}
      </div>

      <Footer />
    </div>
  );
}

export default function RecipesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col min-h-[calc(100vh-68px)]">
          {/* Header skeleton */}
          <div className="bg-parchment px-10 py-12 pb-8 border-b border-black/7 space-y-3">
            <div className="skeltoin h-10 w-52 rounded-xl" />
            <div className="skeltoin h-4 w-32 rounded-lg" />
          </div>
          {/* Grid skeleton */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-10 content-start">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden shadow-md">
                <div className="skeltoin h-48 w-full" />
                <div className="p-5 space-y-3">
                  <div className="skeltoin h-5 w-3/4 rounded-lg" />
                  <div className="skeltoin h-3 w-full rounded-lg" />
                  <div className="skeltoin h-3 w-2/3 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </div>
      }
    >
      <RecipeListContent />
    </Suspense>
  );
}