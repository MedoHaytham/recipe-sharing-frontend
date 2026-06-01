"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { getCategories, getRecipes } from "@/lib/api";
import RecipeCard from "@/components/RecipeCard";
import Footer from "@/components/Footer";

export default function HomePage() {
  const router  = useRouter();
  const [query, setQuery] = useState("");
  const [categories, setCategories] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [cats, recs] = await Promise.all([getCategories(), getRecipes()]);
        setCategories(cats || []);
        setRecipes(recs || []);
      } catch (err) {
        console.error("Error loading home page data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  function doSearch() {
    if (!query.trim()) return;
    router.push(`/recipes?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <>
      {/* Search Bar */}
      <div className="bg-parchment px-10 py-5 border-b border-black/5 flex justify-center">
        <div className="flex items-center bg-white rounded-full border-[1.5px] border-terracotta/30 w-full max-w-xl overflow-hidden shadow-sm focus-within:border-terracotta focus-within:shadow-terracotta/20 focus-within:shadow-md transition-all duration-300">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && doSearch()}
            placeholder="Search by recipe name or ingredient…"
            className="flex-1 px-6 py-3 text-sm bg-transparent text-ink placeholder-muted outline-none"
          />
          <button
            onClick={doSearch}
            className="bg-terracotta text-white px-3 py-3 sm:px-6 sm:py-3 text-sm font-medium hover:bg-burnt transition-colors duration-300 whitespace-nowrap"
          >
            🔍 <span className="hidden sm:inline-block">Search</span>
          </button>
        </div>
      </div>

      {/* Hero Banner */}
      <section className="relative h-[82vh] min-h-[520px] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `linear-gradient(135deg, rgba(30,20,10,0.55) 0%, rgba(59,92,63,0.35) 100%),
                              url('https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=1600&q=80')`,
          }}
        />
        <div className="absolute inset-0 bg-radial-gradient" />

        <div className="relative z-10 text-center text-white px-6 animate-fade-up">
          <span className="inline-block text-xs font-medium tracking-[0.22em] uppercase bg-white/15 border border-white/30 backdrop-blur-sm px-4 py-1.5 rounded-full mb-6">
            Community Recipes
          </span>
          <h1 className="font-playfair text-5xl md:text-7xl leading-tight mb-5 drop-shadow-xl">
            Cook with <em className="text-[#f5c894] not-italic">passion</em>,<br />share with love
          </h1>
          <p className="text-lg font-light opacity-90 max-w-md mx-auto mb-9 leading-relaxed">
            Discover thousands of home-cooked recipes shared by food lovers around the world.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link
              href="/recipes"
              className="px-9 py-3.5 rounded-full bg-terracotta text-white font-medium shadow-terracotta/40 shadow-lg
                        hover:bg-burnt hover:-translate-y-0.5 transition-all duration-300"
            >
              Browse Recipes
            </Link>
            <Link
              href="/submit"
              className="px-9 py-3.5 rounded-full bg-white/15 border border-white/50 text-white font-medium
                        backdrop-blur-sm hover:bg-white/25 hover:-translate-y-0.5 transition-all duration-300"
            >
              Submit a Recipe
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="px-10 py-18 pt-16">
        <div className="flex items-baseline gap-4 mb-10">
          <h2 className="font-playfair text-3xl text-ink">Featured Categories</h2>
          <div className="flex-1 h-px bg-gradient-to-r from-terracotta/30 to-transparent" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeltoin rounded-xl aspect-[1/1.1]" />
            ))
          ) : categories.length > 0 ? (
            categories.map((cat) => (
              <Link
                key={cat.name}
                href={`/recipes?cat=${cat.name}`}
                className="group relative rounded-xl overflow-hidden cursor-pointer aspect-[1/1.1] hover:-translate-y-1.5 hover:shadow-2xl transition-all duration-300"
              >
                <Image
                  src={cat.img}
                  alt={cat.name}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                  sizes="200px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent flex items-end p-4">
                  <span className="text-white font-medium text-sm drop-shadow">{cat.name}</span>
                </div>
                <span className="absolute top-3 right-3 bg-white/20 backdrop-blur-sm rounded-full px-2 py-1 text-lg">
                  {cat.emoji}
                </span>
              </Link>
            ))
          ) : (
            <div className="col-span-full text-center text-muted py-6">No categories found.</div>
          )}
        </div>
      </section>

      {/* Trending Recipes */}
      <section className="bg-parchment px-10 py-16">
        <div className="flex items-baseline gap-4 mb-10">
          <h2 className="font-playfair text-3xl text-ink">Trending Recipes</h2>
          <div className="flex-1 h-px bg-gradient-to-r from-terracotta/30 to-transparent" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden shadow-md">
                {/* Image skeleton */}
                <div className="skeltoin h-48 w-full" />
                {/* Body skeleton */}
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
          ) : recipes.length > 0 ? (
            recipes.slice(0, 3).map((r) => (
              <RecipeCard key={r._id || r.id} recipe={r} />
            ))
          ) : (
            <div className="col-span-full text-center text-muted py-6">No recipes found.</div>
          )}
        </div>
      </section>

      <Footer />
    </>
  );
}
