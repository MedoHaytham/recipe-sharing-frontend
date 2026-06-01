"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import { resetPassword } from "@/lib/api";
import { setUser } from "@/lib/store";
import { showToast } from "@/components/Toast";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [form, setForm] = useState({ newPassword: "", confirmNewPassword: "" });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  function set(k, v) { setForm((p) => ({ ...p, [k]: v })); }

  async function handleReset() {
    if (!token) {
      showToast("❌ Invalid or missing reset token.");
      return;
    }
    if (!form.newPassword || !form.confirmNewPassword) {
      showToast("⚠️ Please fill in both fields.");
      return;
    }
    if (form.newPassword.length < 8) {
      showToast("⚠️ Password must be at least 8 characters.");
      return;
    }
    if (form.newPassword !== form.confirmNewPassword) {
      showToast("⚠️ Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const { user, token: newToken } = await resetPassword(token, form.newPassword, form.confirmNewPassword);
      setUser(user, newToken);
      window.dispatchEvent(new Event("cucinare:auth"));
      showToast("✅ Password reset! You are now signed in.");
      setTimeout(() => router.push("/"), 900);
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

  if (!token) {
    return (
      <div className="text-center py-8">
        <div className="text-4xl mb-4">⚠️</div>
        <h2 className="font-playfair text-xl text-ink mb-3">Invalid Reset Link</h2>
        <p className="text-muted text-sm mb-6">
          This password reset link is invalid or has already been used.
        </p>
        <Link href="/forgot-password" className="text-terracotta font-medium hover:underline text-sm">
          Request a new reset link
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="text-center text-muted text-sm mb-8 mt-1">
        Choose a strong new password for your account.
      </p>

      <div className="mb-5">
        <label className={labelClass}>New Password</label>
        <div className="relative">
          <input
            id="reset-new-password"
            type={showPass ? "text" : "password"}
            className={inputClass + " pr-12"}
            placeholder="Min. 8 characters"
            value={form.newPassword}
            onChange={(e) => set("newPassword", e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowPass((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink text-xs font-medium transition-colors"
          >
            {showPass ? "Hide" : "Show"}
          </button>
        </div>
        {/* Password strength bar */}
        {form.newPassword && (
          <div className="mt-2 flex gap-1">
            {[1, 2, 3, 4].map((n) => {
              const len = form.newPassword.length;
              const strength = len < 8 ? 1 : len < 12 ? 2 : len < 16 ? 3 : 4;
              const colors = ["bg-red-400", "bg-orange-400", "bg-yellow-400", "bg-green-400"];
              return (
                <div
                  key={n}
                  className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                    n <= strength ? colors[strength - 1] : "bg-parchment"
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>

      <div className="mb-7">
        <label className={labelClass}>Confirm New Password</label>
        <input
          id="reset-confirm-password"
          type={showPass ? "text" : "password"}
          className={
            inputClass +
            (form.confirmNewPassword && form.confirmNewPassword !== form.newPassword
              ? " border-red-400"
              : form.confirmNewPassword && form.confirmNewPassword === form.newPassword
              ? " border-green-400"
              : "")
          }
          placeholder="Repeat your new password"
          value={form.confirmNewPassword}
          onChange={(e) => set("confirmNewPassword", e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleReset()}
        />
        {form.confirmNewPassword && form.confirmNewPassword !== form.newPassword && (
          <p className="mt-1 text-xs text-red-500">Passwords do not match</p>
        )}
      </div>

      <button
        id="reset-submit-btn"
        onClick={handleReset}
        disabled={loading}
        className="w-full py-3.5 bg-terracotta text-white rounded-lg font-medium
                   hover:bg-burnt transition-all duration-300 disabled:opacity-50"
      >
        {loading ? "Resetting Password…" : "Reset Password"}
      </button>

      <p className="text-center mt-6 text-sm text-muted">
        <Link href="/login" className="text-terracotta font-medium hover:underline">
          ← Back to Sign In
        </Link>
      </p>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-[calc(100vh-68px)] flex items-center justify-center p-8 bg-parchment">
      <div className="bg-white rounded-2xl px-10 py-12 w-full max-w-md shadow-2xl shadow-black/10 animate-fade-up">
        <div className="font-playfair text-3xl text-terracotta text-center mb-1">🍳 Cucinare</div>
        <Suspense fallback={<div className="text-center text-muted text-sm py-8">Loading…</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
