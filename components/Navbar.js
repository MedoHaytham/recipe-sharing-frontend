"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getUser, removeUser } from "@/lib/store";

export default function Navbar() {
  const pathname = usePathname();
  const router   = useRouter();
  const [user, setUser]       = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted]   = useState(false);

  useEffect(() => {
    setUser(getUser());
    setMounted(true);
    const handler = () => setUser(getUser());
    window.addEventListener("storage", handler);
    window.addEventListener("cucinare:auth", handler);
    return () => {
      window.removeEventListener("storage", handler);
      window.removeEventListener("cucinare:auth", handler);
    };
  }, []);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  function logout() {
    removeUser();
    setUser(null);
    window.dispatchEvent(new Event("cucinare:auth"));
    setMenuOpen(false);
    router.push("/");
  }

  const links = [
    { href: "/",        label: "Home",           emoji: "🏠" },
    { href: "/recipes", label: "Browse Recipes", emoji: "📖" },
    ...(mounted && user
      ? [{ href: "/submit", label: "Submit Recipe", emoji: "✍️" }]
      : []),
    { href: "/profile", label: "User Profile",   emoji: "👤" },
  ];

  return (
    <>
      <nav className="sticky top-0 z-50 bg-cream/90 backdrop-blur-md border-b border-terracotta/15 flex items-center justify-between px-6 md:px-10 h-[68px]">
        {/* Logo */}
        <Link
          href="/"
          className="font-playfair text-2xl font-bold text-terracotta tracking-tight flex items-center gap-2"
        >
          🍳 <span className="italic font-normal">Cucinare</span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`px-4 py-2 text-sm font-medium rounded-full transition-all duration-300
                ${pathname === l.href
                  ? "bg-terracotta text-white"
                  : "text-ink hover:bg-terracotta hover:text-white"
                }`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* Desktop Auth Area */}
        <div className="hidden md:flex items-center gap-3">
          {mounted && (user ? (
            <>
              <span className="text-sm text-muted">
                Hi, <strong className="text-ink">{user.name}</strong>
              </span>
              <button
                onClick={logout}
                className="px-4 py-1.5 rounded-full border-[1.5px] border-terracotta text-terracotta text-sm font-medium
                          hover:bg-terracotta hover:text-white transition-all duration-300"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-1.5 rounded-full border-[1.5px] border-terracotta text-terracotta text-sm font-medium
                          hover:bg-terracotta hover:text-white transition-all duration-300"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-4 py-1.5 rounded-full bg-terracotta text-white text-sm font-medium
                          hover:bg-burnt transition-all duration-300"
              >
                Sign Up
              </Link>
            </>
          ))}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="md:hidden flex flex-col justify-center items-center w-10 h-10 rounded-full
                    hover:bg-terracotta/10 transition-colors duration-200 gap-[5px]"
          aria-label="Toggle menu"
        >
          <span
            className={`block w-5 h-[2px] bg-ink rounded-full transition-all duration-300
              ${menuOpen ? "rotate-45 translate-y-[7px]" : ""}`}
          />
          <span
            className={`block w-5 h-[2px] bg-ink rounded-full transition-all duration-300
              ${menuOpen ? "opacity-0 scale-x-0" : ""}`}
          />
          <span
            className={`block w-5 h-[2px] bg-ink rounded-full transition-all duration-300
              ${menuOpen ? "-rotate-45 -translate-y-[7px]" : ""}`}
          />
        </button>
      </nav>

      {/* Mobile Overlay */}
      <div
        onClick={() => setMenuOpen(false)}
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300 md:hidden
          ${menuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
      />

      {/* Mobile Side Menu */}
      <div
        className={`fixed top-0 right-0 z-50 h-full w-[280px] bg-cream shadow-2xl
                    flex flex-col transition-transform duration-300 ease-in-out md:hidden
                    ${menuOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Side Menu Header */}
        <div className="flex items-center justify-between px-6 h-[68px] border-b border-terracotta/15">
          <span className="font-playfair text-xl text-terracotta italic">Cucinare</span>
          <button
            onClick={() => setMenuOpen(false)}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-terracotta/10 transition-colors"
            aria-label="Close menu"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M2 2l14 14M16 2L2 16" stroke="#2d2a26" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* User Greeting */}
        {mounted && user && (
          <div className="px-6 py-4 bg-parchment border-b border-terracotta/10">
            <p className="text-xs text-muted uppercase tracking-widest mb-0.5">Signed in as</p>
            <p className="font-medium text-ink">{user.name}</p>
            <p className="text-xs text-muted">{user.email}</p>
          </div>
        )}

        {/* Nav Links */}
        <div className="flex-1 px-4 py-4 flex flex-col gap-1 overflow-y-auto">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                ${pathname === l.href
                  ? "bg-terracotta text-white"
                  : "text-ink hover:bg-terracotta/10"
                }`}
            >
              <span className="text-lg">{l.emoji}</span>
              {l.label}
            </Link>
          ))}
        </div>

        {/* Auth Buttons */}
        <div className="px-4 pb-8 flex flex-col gap-3 border-t border-terracotta/10 pt-4">
          {mounted && (user ? (
            <button
              onClick={logout}
              className="w-full py-3 rounded-xl border-[1.5px] border-terracotta text-terracotta text-sm font-medium
                        hover:bg-terracotta hover:text-white transition-all duration-300"
            >
              Logout
            </button>
          ) : (
            <>
              <Link
                href="/login"
                className="w-full py-3 rounded-xl border-[1.5px] border-terracotta text-terracotta text-sm font-medium text-center
                          hover:bg-terracotta hover:text-white transition-all duration-300"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="w-full py-3 rounded-xl bg-terracotta text-white text-sm font-medium text-center
                          hover:bg-burnt transition-all duration-300"
              >
                Sign Up
              </Link>
            </>
          ))}
        </div>
      </div>
    </>
  );
}
