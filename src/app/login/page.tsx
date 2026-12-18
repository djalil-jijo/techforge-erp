"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GlassCard } from "@/components/ui/GlassCard";
import {
  Mail,
  Lock,
  LogIn,
  ArrowLeft,
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  KeyRound,
} from "lucide-react";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Forgot password state
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    const normalizedEmail = email.trim().toLowerCase();
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail, password }),
      });

      const data = (await response.json()) as {
        error?: string;
        redirectTo?: string;
      };

      if (!response.ok || !data.redirectTo) {
        setError(data.error || "البريد الإلكتروني أو كلمة المرور غير صحيحة.");
        setIsSubmitting(false);
        return;
      }

      if (rememberMe) {
        localStorage.setItem("techforge_remembered_email", normalizedEmail);
      } else {
        localStorage.removeItem("techforge_remembered_email");
      }

      router.push(data.redirectTo);
      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخادم، يرجى المحاولة مجدداً.");
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetSent(true);
  };

  return (
    <div className="min-h-screen bg-obsidian-950 text-foreground flex flex-col justify-center py-12 px-6 lg:px-8 relative overflow-hidden" dir="rtl">
      {/* Decorative Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyber-cyan/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-purple/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10 text-center space-y-4 mb-6">
        <Link href="/" className="inline-flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/30 flex items-center justify-center pulse-cyan">
            <span className="text-cyber-cyan font-bold text-lg font-mono">T</span>
          </div>
          <span className="font-extrabold text-white font-sans tracking-wide">TECHFORGE</span>
        </Link>
        <h2 className="text-2xl font-extrabold text-white tracking-tight">
          {showForgotPassword ? "استعادة كلمة المرور" : "نظام المصادقة والدخول الآمن"}
        </h2>
        <p className="text-gray-400 text-xs font-mono">
          {showForgotPassword
            ? "أدخل بريدك الإلكتروني لإرسال رابط إعادة التعيين"
            : "بوابة الوصول الموحدة لنظام التسيير"}
        </p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10">
        <GlassCard glowColor="cyan" className="p-8">
          {showForgotPassword ? (
            <div className="space-y-5 text-xs text-right">
              {resetSent ? (
                <div className="space-y-4 text-center py-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-glow/10 border border-emerald-glow/30 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6 text-emerald-glow" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-bold text-white">تم إرسال رابط الاستعادة</h3>
                    <p className="text-gray-400 leading-relaxed">
                      إذا كان البريد الإلكتروني{" "}
                      <span className="font-mono text-cyber-cyan" dir="ltr">{resetEmail}</span>{" "}
                      مسجلاً لدينا، فستصلك رسالة تحتوي على تعليمات إعادة تعيين كلمة المرور.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleForgotPassword} className="space-y-5">
                  <div>
                    <label htmlFor="reset-email" className="block text-gray-400 font-semibold mb-1.5 text-right">
                      البريد الإلكتروني المسجل
                    </label>
                    <div className="flex items-center gap-2.5 bg-obsidian-950 border border-obsidian-800 rounded-xl px-3.5 focus-within:border-cyber-cyan transition-colors" dir="ltr">
                      <Mail className="w-4 h-4 text-gray-500 shrink-0" />
                      <input
                        id="reset-email"
                        type="email"
                        dir="ltr"
                        autoComplete="email"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="name@techforge.dz"
                        className="w-full bg-transparent border-0 py-2.5 px-0 text-gray-300 focus:outline-none focus:ring-0 text-left"
                        required
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-cyber-cyan text-obsidian-950 font-bold p-3 rounded-xl hover:bg-cyber-cyan/90 transition-colors shadow-lg flex items-center justify-center gap-2 cursor-pointer text-xs"
                  >
                    <KeyRound className="w-4 h-4" />
                    إرسال رابط الاستعادة
                  </button>
                </form>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowForgotPassword(false);
                  setResetSent(false);
                  setResetEmail("");
                }}
                className="w-full text-center text-gray-400 hover:text-cyber-cyan transition-colors text-xs cursor-pointer pt-1"
              >
                العودة إلى تسجيل الدخول
              </button>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-5 text-xs text-right">
              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-neon-red/40 bg-neon-red/10 px-3.5 py-2.5 text-neon-red">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Email */}
              <div>
                <label htmlFor="login-email" className="block text-gray-400 font-semibold mb-1.5 text-right">
                  البريد الإلكتروني المهني
                </label>
                <div className="flex items-center gap-2.5 bg-obsidian-950 border border-obsidian-800 rounded-xl px-3.5 focus-within:border-cyber-cyan transition-colors" dir="ltr">
                  <Mail className="w-4 h-4 text-gray-500 shrink-0" />
                  <input
                    id="login-email"
                    type="email"
                    dir="ltr"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="name@techforge.dz"
                    className="w-full bg-transparent border-0 py-2.5 px-0 text-gray-300 focus:outline-none focus:ring-0 text-left"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label htmlFor="login-password" className="block text-gray-400 font-semibold mb-1.5 text-right">
                  كلمة المرور السرية
                </label>
                <div className="flex items-center gap-2.5 bg-obsidian-950 border border-obsidian-800 rounded-xl px-3.5 focus-within:border-cyber-cyan transition-colors" dir="ltr">
                  <Lock className="w-4 h-4 text-gray-500 shrink-0" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    dir="ltr"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="••••••••"
                    className="w-full bg-transparent border-0 py-2.5 px-0 text-gray-300 focus:outline-none focus:ring-0 text-left"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                    className="text-gray-500 hover:text-gray-300 transition-colors cursor-pointer shrink-0"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember me & Forgot password */}
              <div className="flex items-center justify-between text-[11px]">
                <label className="inline-flex items-center gap-2 text-gray-400 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-obsidian-700 bg-obsidian-950 accent-cyber-cyan cursor-pointer"
                  />
                  <span>تذكرني</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPassword(true);
                    setResetEmail(email);
                    setError("");
                  }}
                  className="text-cyber-cyan/90 hover:text-cyber-cyan transition-colors cursor-pointer"
                >
                  نسيت كلمة المرور؟
                </button>
              </div>

              {/* Sign in button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-cyber-cyan text-obsidian-950 font-bold p-3 rounded-xl hover:bg-cyber-cyan/90 disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-lg flex items-center justify-center gap-2 cursor-pointer text-xs"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    جاري التحقق...
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    تأكيد الدخول
                  </>
                )}
              </button>
            </form>
          )}

          {/* Footer Links */}
          <div className="mt-6 pt-4 border-t border-obsidian-800/70 flex items-center justify-between text-xs">
            <Link
              href="/register"
              className="text-cyber-cyan hover:text-cyber-cyan/80 font-semibold transition-colors"
            >
              إنشاء حساب جديد
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-gray-500 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              الرجوع للرئيسية
            </Link>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
