import Image from "next/image";
import Link from "next/link";
import { starsHtml } from "@/lib/data";

export default function RecipeCard({ recipe, onDelete }) {
  const recipeId = recipe._id || recipe.id;
  return (
    <Link href={`/recipe/${recipeId}`} className="group block">
      <div className="bg-white rounded-xl overflow-hidden shadow-md hover:-translate-y-1.5 hover:shadow-2xl transition-all duration-300 cursor-pointer h-full">
        {/* Image */}
        <div className="relative h-48 overflow-hidden">
          <Image
            src={recipe.img}
            alt={recipe.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
          <span className="absolute top-3 left-3 bg-terracotta text-white text-xs font-medium px-3 py-1 rounded-full">
            {recipe.category}
          </span>
          <span className="absolute top-3 right-3 bg-black/55 text-white text-xs px-2.5 py-1 rounded-full backdrop-blur-sm">
            {recipe.difficulty}
          </span>

          {onDelete && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onDelete();
              }}
              className="absolute bottom-3 right-3 bg-red-600 hover:bg-red-700 text-white p-2.5 rounded-full shadow-lg transition-all duration-300 z-10 flex items-center justify-center hover:scale-110"
              title="Delete Recipe"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-5">
          <h3 className="font-playfair text-[1.05rem] leading-snug mb-2 text-ink line-clamp-1 break-all">
            {recipe.title}
          </h3>
          <p className="text-xs text-muted leading-relaxed mb-4 line-clamp-2 break-all">
            {recipe.desc}
          </p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <span className="text-[#e89b2f] text-sm">{starsHtml(recipe.rating)}</span>
              <span className="text-xs text-muted ml-1">({recipe.reviews})</span>
            </div>
            <span className="text-xs text-muted flex items-center gap-1">
              ⏱ {recipe.time} min
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
