"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles, User } from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import { getSession, signUp } from "@/lib/auth";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getSession()) router.replace("/dashboard");
  }, [router]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!name || !email || !password) {
      setError("Fill in every field to create your account.");
      return;
    }
    if (password.length < 6) {
      setError("Choose a password with at least 6 characters.");
      return;
    }

    setLoading(true);
    window.setTimeout(() => {
      const result = signUp(name, email, password);
      setLoading(false);
      if (result.ok) {
        router.push("/dashboard");
      } else {
        setError(result.error);
      }
    }, 450);
  }

  return (
    <AuthLayout mode="signup">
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
          Create account
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-[#887581]">
          Set up ConversAI in under a minute — no credit card required.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {/* Full Name Field */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-[#33202C]">Full name</label>
          <div className="relative flex items-center">
            <User size={17} className="absolute left-3.5 text-[#887581] pointer-events-none" />
            <input
              type="text"
              autoComplete="name"
              placeholder="Jordan Lee"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#E8D8DB] bg-[#FAF2F2]/60 pl-10 pr-4 py-2.5 sm:py-3 text-sm text-[#33202C] placeholder:text-[#887581]/60 focus:outline-none focus:border-[#85445E] focus:ring-2 focus:ring-[#85445E]/20 transition-all shadow-2xs"
            />
          </div>
        </div>

        {/* Email Address Field */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-[#33202C]">Email</label>
          <div className="relative flex items-center">
            <Mail size={17} className="absolute left-3.5 text-[#887581] pointer-events-none" />
            <input
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E8D8DB] bg-[#FAF2F2]/60 pl-10 pr-4 py-2.5 sm:py-3 text-sm text-[#33202C] placeholder:text-[#887581]/60 focus:outline-none focus:border-[#85445E] focus:ring-2 focus:ring-[#85445E]/20 transition-all shadow-2xs"
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-[#33202C]">Password</label>
          <div className="relative flex items-center">
            <Lock size={17} className="absolute left-3.5 text-[#887581] pointer-events-none" />
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E8D8DB] bg-[#FAF2F2]/60 pl-10 pr-11 py-2.5 sm:py-3 text-sm text-[#33202C] placeholder:text-[#887581]/60 focus:outline-none focus:border-[#85445E] focus:ring-2 focus:ring-[#85445E]/20 transition-all shadow-2xs"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3.5 text-[#887581] hover:text-[#33202C] transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-[#85445E] text-center">
            {error}
          </p>
        )}

        {/* Primary Create Account Button */}
        <button
          type="submit"
          disabled={loading}
          className="mt-1 w-full rounded-xl bg-[#5C2B42] hover:bg-[#482234] text-white font-medium text-sm py-3 px-4 flex items-center justify-center gap-2 shadow-xs transition-all active:scale-[0.99] disabled:opacity-70"
        >
          {loading ? (
            "Creating account…"
          ) : (
            <>
              <ArrowRight size={16} /> Create account
            </>
          )}
        </button>

        {/* Footer Link */}
        <div className="text-center mt-2 text-xs text-[#887581]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#834760] underline underline-offset-2 hover:text-[#5C2B42] transition-colors"
          >
            Log in
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
