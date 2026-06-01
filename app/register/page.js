"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { setUser } from "@/lib/store";
import { signup } from "@/lib/api";
import { showToast } from "@/components/Toast";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", pass: "", pass2: "" });
  const [loading, setLoading] = useState(false);

  function set(k, v) { setForm((p) => ({ ...p, [k]: v })); }

  async function handleRegister() {
    if (!form.name || !form.email || !form.pass) { showToast("⚠️ Please fill all fields."); return; }
    if (form.pass !== form.pass2) { showToast("⚠️ Passwords do not match."); return; }
    if (form.pass.length < 8) { showToast("⚠️ Password must be at least 8 characters."); return; }
    
    try {
      setLoading(true);
      const { user, token } = await signup(form.name, form.email, form.pass);
      setUser(user, token);
      window.dispatchEvent(new Event("cucinare:auth"));
      showToast(`🎉 Welcome, ${form.name}!`);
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
        <p className="text-center text-muted text-sm mb-8">Join the community — it&apos;s free!</p>

        <div className="mb-5">
          <label className={labelClass}>Full Name</label>
          <input type="text" className={inputClass} placeholder="Your name"
            value={form.name} onChange={(e) => set("name", e.target.value)} />
        </div>
        <div className="mb-5">
          <label className={labelClass}>Email Address</label>
          <input type="email" className={inputClass} placeholder="you@example.com"
            value={form.email} onChange={(e) => set("email", e.target.value)} />
        </div>
        <div className="mb-5">
          <label className={labelClass}>Password</label>
          <input type="password" className={inputClass} placeholder="Min. 8 characters"
            value={form.pass} onChange={(e) => set("pass", e.target.value)} />
        </div>
        <div className="mb-7">
          <label className={labelClass}>Confirm Password</label>
          <input type="password" className={inputClass} placeholder="Repeat password"
            value={form.pass2} onChange={(e) => set("pass2", e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleRegister()} />
        </div>

        <button
          onClick={handleRegister}
          disabled={loading}
          className="w-full py-3.5 bg-terracotta text-white rounded-lg font-medium
                     hover:bg-burnt transition-all duration-300 disabled:opacity-50"
        >
          {loading ? "Creating Account..." : "Create Account"}
        </button>

        <p className="text-center mt-6 text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="text-terracotta font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
