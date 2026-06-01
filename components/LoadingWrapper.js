"use client";

import { useEffect, useState } from "react";

export default function LoadingWrapper({ children }) {
  const [loading, setLoading] = useState(true);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    // Set rendering to true immediately on mount
    setShouldRender(true);
    
    // Smoothly remove loading screen after mount is complete & auth is verified
    const timer = setTimeout(() => {
      setLoading(false);
    }, 450);

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {/* Loading Overlay */}
      <div
        className={`fixed inset-0 z-[9999] bg-cream flex flex-col items-center justify-center transition-all duration-500 ease-in-out ${
          loading ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex flex-col items-center gap-5">
          {/* Custom animated loader spinner */}
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-parchment/60"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-terracotta border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
          </div>
          
          {/* Branding & text */}
          <div className="flex flex-col items-center text-center">
            <span className="text-3xl animate-pulse">🍳</span>
            <span className="font-playfair text-2xl font-bold text-terracotta mt-2 tracking-tight">
              Cucinare
            </span>
            <p className="text-[10px] text-muted font-medium tracking-widest uppercase mt-1">
              Preparing your kitchen...
            </p>
          </div>
        </div>
      </div>

      {/* Render children only when mounted on the client to avoid server-client HTML mismatches */}
      {shouldRender && children}
    </>
  );
}
