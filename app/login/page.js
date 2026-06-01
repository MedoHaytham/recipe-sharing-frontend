"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { setUser } from "@/lib/store";
import { login } from "@/lib/api";
import { showToast } from "@/components/Toast";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pass,  setPass]  = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !pass) { showToast("⚠️ Please enter email and password."); return; }
    try {
      setLoading(true);
      const { user, token } = await login(email, pass);
      setUser(user, token);
      window.dispatchEvent(new Event("cucinare:auth"));
      showToast("✅ Signed in successfully!");
      setTimeout(() => router.push("/"), 800);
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
    <div className="min-h-[calc(100vh-68px)] flex items-center justify-center p-8 bg-parchment">
      <div className="bg-white rounded-2xl px-10 py-12 w-full max-w-md shadow-2xl shadow-black/10">
        <div className="font-playfair text-3xl text-terracotta text-center mb-1">🍳 Cucinare</div>
        <p className="text-center text-muted text-sm mb-8">Welcome back — sign in to continue</p>

        <div className="mb-5">
          <label className={labelClass}>Email Address</label>
          <input type="email" className={inputClass} placeholder="you@example.com"
            value={email} onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()} />
        </div>
        <div className="mb-4">
          <label className={labelClass}>Password</label>
          <input type="password" className={inputClass} placeholder="••••••••"
            value={pass} onChange={(e) => setPass(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()} />
        </div>

        <div className="flex justify-end mb-6">
          <Link href="/forgot-password" className="text-xs text-terracotta hover:underline font-medium">
            Forgot password?
          </Link>
        </div>

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full py-3.5 bg-terracotta text-white rounded-lg font-medium
                     hover:bg-burnt transition-all duration-300 disabled:opacity-50"
        >
          {loading ? "Signing In..." : "Sign In"}
        </button>

        <p className="text-center mt-6 text-sm text-muted">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-terracotta font-medium hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
