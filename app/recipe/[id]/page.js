"use client";

import Image from "next/image";
import { useParams, notFound } from "next/navigation";
import { useEffect, useState } from "react";
import { RECIPES, starsHtml } from "@/lib/data";
import { getRecipe } from "@/lib/api";
import { getMyRecipes } from "@/lib/store";
import Footer from "@/components/Footer";

export default function RecipeDetailPage() {
  const { id } = useParams();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadRecipe() {
      try {
        const backendRecipe = await getRecipe(id);
        if (backendRecipe) {
          setRecipe(backendRecipe);
          return;
        }
      } catch (err) {
        console.warn("Backend recipe fetch failed, checking fallback data...");
      }

      // Fallback
      const all = [...RECIPES, ...getMyRecipes()];
      const found = all.find((r) => (r._id || String(r.id)) === String(id) || r.id === Number(id));
      setRecipe(found ?? null);
    }

    if (id) {
      loadRecipe().finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) {
    return <div className="p-10 text-muted">Loading…</div>;
  }
  if (!recipe) {
    notFound();
    return null;
  }

  return (
    <>
      {/* Hero */}
      <div className="relative h-[420px] overflow-hidden">
        <Image
          src={recipe.img}
          alt={recipe.title}
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-10">
          <h1 className="font-playfair text-white text-5xl max-w-2xl drop-shadow-lg leading-tight line-clamp-2 break-all">
            {recipe.title}
          </h1>
        </div>
      </div>

      {/* Meta Bar */}
      <div className="max-w-4xl mx-auto px-10">
        <div className="flex flex-wrap gap-10 py-6 border-b border-parchment mb-8">
          {[
            { label: "Category",   value: recipe.category },
            { label: "Cook Time",  value: `${recipe.time} min` },
            { label: "Difficulty", value: recipe.difficulty },
          ].map((m) => (
            <div key={m.label} className="flex flex-col gap-1">
              <span className="text-[0.7rem] font-medium uppercase tracking-widest text-muted">
                {m.label}
              </span>
              <span className="text-sm font-medium text-ink">{m.value}</span>
            </div>
          ))}
          <div className="flex flex-col gap-1">
            <span className="text-[0.7rem] font-medium uppercase tracking-widest text-muted">
              Rating
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[#e89b2f] text-lg">{starsHtml(recipe.rating)}</span>
              <span className="text-sm font-medium">{recipe.rating.toFixed(1)}</span>
              <span className="text-xs text-muted">({recipe.reviews} reviews)</span>
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-12 pb-16">
          {/* Ingredients */}
          <div className="bg-parchment rounded-xl p-7 self-start md:sticky md:top-24">
            <h2 className="font-playfair text-xl mb-5 text-ink">Ingredients</h2>
            <div className="space-y-0">
              {recipe.ingredients.map((ing, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 py-2.5 border-b border-black/5 text-sm last:border-0 break-all"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-terracotta flex-shrink-0 mt-2" />
                  <span>{ing}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Steps */}
          <div>
            <h2 className="font-playfair text-xl mb-6 text-ink">Instructions</h2>
            <div className="space-y-7">
              {recipe.steps.map((step, i) => (
                <div key={i} className="flex gap-5">
                  <div className="w-9 h-9 rounded-full bg-terracotta text-white flex items-center justify-center text-sm font-semibold flex-shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <p className="text-[0.93rem] leading-relaxed text-[#3a3530] pt-1.5 break-all">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}
