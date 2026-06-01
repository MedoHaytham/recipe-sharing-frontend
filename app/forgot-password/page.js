"use client";

import Link from "next/link";
import { useState } from "react";
import { forgotPassword } from "@/lib/api";
import { showToast } from "@/components/Toast";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit() {
    if (!email) { showToast("⚠️ Please enter your email address."); return; }
    try {
      setLoading(true);
      await forgotPassword(email);
      setSent(true);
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
      <div className="bg-white rounded-2xl px-10 py-12 w-full max-w-md shadow-2xl shadow-black/10 animate-fade-up">
        <div className="font-playfair text-3xl text-terracotta text-center mb-1">🍳 Cucinare</div>

        {!sent ? (
          <>
            <p className="text-center text-muted text-sm mb-2 mt-1">Forgot your password?</p>
            <p className="text-center text-muted text-xs mb-8 leading-relaxed">
              Enter the email address linked to your account and we&apos;ll send you a reset link.
            </p>

            <div className="mb-6">
              <label className={labelClass}>Email Address</label>
              <input
                id="forgot-email"
                type="email"
                className={inputClass}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              />
            </div>

            <button
              id="forgot-submit-btn"
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-3.5 bg-terracotta text-white rounded-lg font-medium
                         hover:bg-burnt transition-all duration-300 disabled:opacity-50"
            >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>
                Sending… (may take a moment)
              </span>
            ) : "Send Reset Link"}
            </button>

            <p className="text-center mt-6 text-sm text-muted">
              Remember your password?{" "}
              <Link href="/login" className="text-terracotta font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </>
        ) : (
          <div className="text-center mt-4">
            {/* Success state */}
            <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-5 text-3xl">
              ✉️
            </div>
            <h2 className="font-playfair text-xl text-ink mb-3">Check your inbox</h2>
            <p className="text-muted text-sm leading-relaxed mb-2">
              We sent a password reset link to{" "}
              <span className="font-medium text-ink">{email}</span>.
            </p>
            <p className="text-muted text-xs leading-relaxed mb-8">
              The link is valid for <span className="font-medium">10 minutes</span>. Check your spam folder if you don&apos;t see it.
            </p>
            <button
              onClick={() => { setEmail(""); setSent(false); }}
              className="text-sm text-terracotta font-medium hover:underline"
            >
              Try a different email
            </button>

            <p className="mt-6 text-sm text-muted">
              <Link href="/login" className="text-terracotta font-medium hover:underline">
                ← Back to Sign In
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
