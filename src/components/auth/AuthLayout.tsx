"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, MessageSquare, Shield, Zap } from "lucide-react";
import Logo from "@/components/ui/Logo";

export default function AuthLayout({
  children,
  mode = "login",
}: {
  children: React.ReactNode;
  mode?: "login" | "signup";
}) {
  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#FAF4F4] text-[#33202C] font-sans antialiased">
      {/* Left Column: Dark Plum Hero Banner */}
      <div className="relative w-full lg:w-[46%] xl:w-[44%] bg-gradient-to-br from-[#281321] via-[#381B2D] to-[#200D1A] text-white p-8 sm:p-12 lg:p-14 flex flex-col justify-between overflow-hidden min-h-[440px] lg:min-h-screen shrink-0">
        {/* Decorative translucent flowing background lines */}
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <svg className="w-full h-full" viewBox="0 0 600 800" fill="none">
            <path
              d="M -100 600 Q 150 400 200 850"
              stroke="white"
              strokeWidth="1.5"
            />
            <path
              d="M -50 720 Q 250 550 400 850"
              stroke="#D8C2C9"
              strokeWidth="1.5"
            />
            <path
              d="M -150 450 Q 300 300 150 850"
              stroke="white"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          </svg>
        </div>

        {/* Top Header Logo */}
        <div className="relative z-10">
          <Link href="/" aria-label="ConversAI home" className="inline-flex items-center gap-2.5">
            <Logo variant="light" />
          </Link>
        </div>

        {/* Middle Main Marketing Copy */}
        <div className="relative z-10 my-auto py-10">
          <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight leading-[1.15] text-white">
            Real conversations. <br />
            <span className="italic text-[#E8C6D2]">Smarter</span> support.
          </h1>

          <div className="w-12 h-0.5 bg-[#834760]/60 my-6" />

          <p className="text-[#D8C2C9] text-sm sm:text-base leading-relaxed max-w-sm">
            Your personal AI companion, always ready to listen, help and guide.
          </p>

          {/* Feature Badges List */}
          <div className="mt-10 flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#522942] border border-[#6B3857] text-[#E8C6D2] shadow-sm">
                <Zap size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Instant answers</p>
                <p className="text-xs text-[#C8B0B8]">Get the help you need, anytime.</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#522942] border border-[#6B3857] text-[#E8C6D2] shadow-sm">
                <MessageSquare size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Personalized support</p>
                <p className="text-xs text-[#C8B0B8]">Tailored to your unique needs.</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#522942] border border-[#6B3857] text-[#E8C6D2] shadow-sm">
                <Shield size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Safe & private</p>
                <p className="text-xs text-[#C8B0B8]">Your data, your control.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info line */}
        <div className="relative z-10 text-xs text-[#C8B0B8]/60">
          © {new Date().getFullYear()} ConversAI Inc. All rights reserved.
        </div>
      </div>

      {/* Right Column: Form Container */}
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-10 lg:p-12 relative overflow-y-auto">
        {/* Top Right Header Action */}
        <div className="flex justify-end items-center gap-3">
          <span className="text-xs sm:text-sm text-[#887581]">
            {mode === "login" ? "Don't have an account?" : "Already have an account?"}
          </span>
          <Link
            href={mode === "login" ? "/signup" : "/login"}
            className="rounded-full border border-[#D8C2C9] bg-white hover:bg-[#F0D7DC] px-4 py-1.5 text-xs font-medium text-[#33202C] shadow-2xs transition-all inline-flex items-center gap-1.5"
          >
            {mode === "login" ? "Sign up" : "Log in"}
            <ArrowRight size={13} />
          </Link>
        </div>

        {/* Center Elevated Card */}
        <div className="my-auto py-8 flex items-center justify-center">
          <div className="w-full max-w-md rounded-3xl border border-[#E8D8DB] bg-white p-7 sm:p-10 shadow-xl shadow-[#3B2232]/8 transition-all">
            {children}
          </div>
        </div>

        <div className="h-4" />
      </div>
    </div>
  );
}

