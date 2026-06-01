"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { createRecipe, getCategories } from "@/lib/api";
import { getUser } from "@/lib/store";
import { showToast } from "@/components/Toast";
import Footer from "@/components/Footer";

export default function SubmitPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "", category: "", time: "", difficulty: "", desc: "",
    ingredients: "", instructions: "", img: "",
  });
  const [categories, setCategories] = useState(["Breakfast", "Vegan", "Desserts", "Pasta", "Soups", "Salads"]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.push("/login");
      return;
    }

    async function loadCats() {
      try {
        const cats = await getCategories();
        if (cats && cats.length > 0) {
          setCategories(cats.map((c) => c.name));
        }
      } catch (err) {
        console.warn("Failed to load categories for recipe submission:", err);
      }
    }
    loadCats();
  }, [router]);

  function set(key, val) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  async function handleSubmit() {
    const { title, category, time, difficulty, desc, ingredients, instructions, img } = form;
    if (!title || !category || !time || !difficulty || !desc || !ingredients || !instructions) {
      showToast("⚠️ Please fill in all fields.");
      return;
    }
    
    try {
      setLoading(true);
      await createRecipe({
        title,
        category,
        difficulty,
        time: parseInt(time),
        desc,
        img: img.trim() || "https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=600&q=70",
        ingredients: ingredients.split("\n").map((i) => i.trim()).filter(Boolean),
        steps: instructions.split("\n").map((s) => s.trim()).filter(Boolean),
      });
      showToast("🎉 Recipe published successfully!");
      setTimeout(() => router.push("/recipes"), 800);
    } catch (err) {
      showToast(`❌ ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full px-4 py-3 rounded-lg border-[1.5px] border-parchment bg-cream text-ink text-sm " +
    "focus:border-terracotta focus:shadow-[0_0_0_3px_rgba(196,98,45,0.12)] focus:bg-white " +
    "outline-none transition-all duration-300";

  const labelClass = "block text-[0.75rem] font-medium uppercase tracking-widest text-muted mb-2";

  return (
    <>
      <div className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="font-playfair text-4xl mb-1 text-ink">Share Your Recipe</h1>
        <p className="text-muted text-sm mb-8">
          Fill in the details below and share your delicious creation with the community.
        </p>

        <div className="bg-white rounded-2xl p-10 shadow-md">
          {/* Title */}
          <div className="mb-6">
            <label className={labelClass}>Recipe Title</label>
            <input
              type="text"
              className={inputClass}
              placeholder="e.g. Grandma's Chocolate Cake"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
            />
          </div>

          {/* Category + Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
            <div>
              <label className={labelClass}>Category</label>
              <select
                className={inputClass}
                value={form.category}
                onChange={(e) => set("category", e.target.value)}
              >
                <option value="">Select category…</option>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Cooking Time (minutes)</label>
              <input
                type="number"
                className={inputClass}
                placeholder="e.g. 45"
                min="1"
                value={form.time}
                onChange={(e) => set("time", e.target.value)}
              />
            </div>
          </div>

          {/* Difficulty + Desc */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
            <div>
              <label className={labelClass}>Difficulty</label>
              <select
                className={inputClass}
                value={form.difficulty}
                onChange={(e) => set("difficulty", e.target.value)}
              >
                <option value="">Select difficulty…</option>
                {["Easy", "Medium", "Hard"].map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Short Description</label>
              <input
                type="text"
                className={inputClass}
                placeholder="A brief tagline…"
                value={form.desc}
                onChange={(e) => set("desc", e.target.value)}
              />
            </div>
          </div>

          {/* Image URL */}
          <div className="mb-6">
            <label className={labelClass}>Recipe Image URL (Optional)</label>
            <input
              type="url"
              className={inputClass}
              placeholder="e.g. https://images.unsplash.com/photo-..."
              value={form.img}
              onChange={(e) => set("img", e.target.value)}
            />
          </div>

          <hr className="border-parchment my-7" />
          <p className="font-playfair text-lg text-ink mb-4">Ingredients</p>
          <div className="mb-6">
            <label className={labelClass}>One ingredient per line</label>
            <textarea
              className={`${inputClass} min-h-[120px] resize-y leading-relaxed`}
              placeholder={"2 cups flour\n1 tsp salt\n3 eggs…"}
              value={form.ingredients}
              onChange={(e) => set("ingredients", e.target.value)}
            />
          </div>

          <hr className="border-parchment my-7" />
          <p className="font-playfair text-lg text-ink mb-4">Instructions</p>
          <div className="mb-8">
            <label className={labelClass}>One step per line</label>
            <textarea
              className={`${inputClass} min-h-[160px] resize-y leading-relaxed`}
              placeholder={"Preheat oven to 180°C\nMix flour and salt\nAdd eggs and stir…"}
              value={form.instructions}
              onChange={(e) => set("instructions", e.target.value)}
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-4 bg-terracotta text-white rounded-lg font-medium text-base
                       hover:bg-burnt hover:-translate-y-px transition-all duration-300 disabled:opacity-50"
          >
            {loading ? "Publishing..." : "🍳 Publish Recipe"}
          </button>
        </div>
      </div>
      <Footer />
    </>
  );
}
