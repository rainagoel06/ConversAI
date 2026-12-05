"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles } from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import { ensureDemoUser, getSession, signIn } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastUserName, setLastUserName] = useState<string | null>(null);

  useEffect(() => {
    ensureDemoUser();
    if (getSession()) {
      router.replace("/dashboard");
      return;
    }
    if (typeof window !== "undefined") {
      const storedName = window.localStorage.getItem("conversai_last_user_name");
      if (storedName) {
        setLastUserName(storedName);
      }
    }
  }, [router]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Enter your email address and password to continue.");
      return;
    }

    setLoading(true);
    window.setTimeout(() => {
      const result = signIn(email, password);
      setLoading(false);
      if (result.ok) {
        router.push("/dashboard");
      } else {
        setError(result.error);
      }
    }, 450);
  }

  function fillDemo() {
    setEmail("demo@conversai.app");
    setPassword("demo1234");
    setError("");
  }

  function handleGoogleLogin() {
    fillDemo();
    setLoading(true);
    window.setTimeout(() => {
      signIn("demo@conversai.app", "demo1234");
      setLoading(false);
      router.push("/dashboard");
    }, 450);
  }

  return (
    <AuthLayout mode="login">
      {/* Top Card Logo */}
      <div className="flex items-center gap-2 text-[#3B1F30]">
        <Sparkles size={20} className="fill-[#3B1F30] text-[#3B1F30]" />
        <span className="font-display text-lg font-semibold tracking-tight text-[#33202C]">
          ConversAI
        </span>
      </div>

      {/* Heading */}
      <div className="mt-4 mb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#33202C]">
          Welcome back{lastUserName ? `, ${lastUserName}` : ""}
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-[#887581]">
          Log in to continue your conversations.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {/* Email Address Field */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-[#33202C]">
            Email address
          </label>
          <div className="relative flex items-center">
            <Mail size={16} className="absolute left-3.5 text-[#887581] pointer-events-none" />
            <input
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E8D8DB] bg-[#FAF2F2]/60 pl-10 pr-4 py-2.5 sm:py-3 text-sm text-[#33202C] placeholder:text-[#887581]/60 focus:outline-none focus:border-[#834760] focus:ring-2 focus:ring-[#834760]/20 transition-all shadow-2xs"
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-[#33202C]">
            Password
          </label>
          <div className="relative flex items-center">
            <Lock size={16} className="absolute left-3.5 text-[#887581] pointer-events-none" />
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E8D8DB] bg-[#FAF2F2]/60 pl-10 pr-11 py-2.5 sm:py-3 text-sm text-[#33202C] placeholder:text-[#887581]/60 focus:outline-none focus:border-[#834760] focus:ring-2 focus:ring-[#834760]/20 transition-all shadow-2xs"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3.5 text-[#887581] hover:text-[#33202C] transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {/* Checkbox & Forgot password row */}
        <div className="flex items-center justify-between mt-0.5">
          <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-[#33202C]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-[#E8D8DB] text-[#3B1F30] focus:ring-[#834760] accent-[#3B1F30]"
            />
            Remember me
          </label>
          <button
            type="button"
            onClick={fillDemo}
            className="text-xs font-medium text-[#834760] hover:underline"
          >
            Forgot password?
          </button>
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-[#85445E] text-center">
            {error}
          </p>
        )}

        {/* Primary Log in Button */}
        <button
          type="submit"
          disabled={loading}
          className="mt-1 w-full rounded-xl bg-[#3B1F30] hover:bg-[#281321] text-white font-medium text-sm py-3 px-4 flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99] disabled:opacity-70"
        >
          {loading ? (
            "Logging in…"
          ) : (
            <>
              Log in <ArrowRight size={16} />
            </>
          )}
        </button>

        {/* Demo credentials helper link */}
        <div className="text-center">
          <button
            type="button"
            onClick={fillDemo}
            className="text-xs font-semibold text-[#834760] underline underline-offset-2 hover:text-[#3B1F30] transition-colors"
          >
            Use demo credentials
          </button>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3 my-1 text-[11px] font-medium text-[#887581]">
          <span className="h-px flex-1 bg-[#E8D8DB]" />
          or
          <span className="h-px flex-1 bg-[#E8D8DB]" />
        </div>

        {/* Google Sign In Button */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full rounded-xl border border-[#E8D8DB] bg-white hover:bg-[#FAF2F2] text-[#33202C] font-medium text-xs sm:text-sm py-2.5 px-4 flex items-center justify-center gap-2.5 shadow-2xs transition-all active:scale-[0.99]"
        >
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          Continue with Google
        </button>

        {/* Footer Link */}
        <div className="text-center mt-2 text-xs text-[#887581]">
          New here?{" "}
          <Link
            href="/signup"
            className="font-semibold text-[#834760] underline underline-offset-2 hover:text-[#3B1F30] transition-colors"
          >
            Create an account
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}

