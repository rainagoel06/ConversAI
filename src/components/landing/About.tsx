"use client";

import { useState } from "react";
import {
  Brain,
  CheckCircle2,
  Compass,
  GraduationCap,
  LineChart,
  Target,
  Zap,
} from "lucide-react";

const PILLARS = [
  {
    id: "purpose",
    title: "Our Purpose",
    subtitle: "Understanding the Why",
    icon: Target,
    tag: "Core Philosophy",
    description:
      "Solvea exists to help students move beyond simply getting an answer. The goal is to help you understand how and why a solution works, making the next question easier.",
    metric: "100% Concept Focus",
  },
  {
    id: "curriculum",
    title: "Curriculum Matching",
    subtitle: "CBSE Class 9 Standard",
    icon: GraduationCap,
    tag: "NCERT Aligned",
    description:
      "By matching every explanation directly to your board and grade, Solvea meets you where your syllabus already is — instead of giving generic, one-size-fits-all answers.",
    metric: "6 Core Subjects",
  },
  {
    id: "understanding",
    title: "Learning Through Understanding",
    subtitle: "Step-by-Step Breakdowns",
    icon: Brain,
    tag: "Pedagogy",
    description:
      "Every solution is broken into an approach and clear steps, with the option to ask why a step is correct, see it simplified, or explore alternative methods.",
    metric: "Step-by-Step Clarity",
  },
  {
    id: "practice",
    title: "Smart Practice",
    subtitle: "Fluency Through Practice",
    icon: Zap,
    tag: "Adaptive Learning",
    description:
      "After solving a question, Solvea generates similar practice questions at easy, medium, and hard difficulty, turning initial understanding into long-term fluency.",
    metric: "3 Difficulty Levels",
  },
  {
    id: "progress",
    title: "Progress Tracking",
    subtitle: "Visible Mastery",
    icon: LineChart,
    tag: "Analytics",
    description:
      "Questions solved, topics practiced, quiz accuracy, and streaks are tracked automatically per account, so progress is visible — not just assumed.",
    metric: "Real-Time Tracking",
  },
];

export default function About() {
  const [activePillar, setActivePillar] = useState(0);
  const current = PILLARS[activePillar];
  const CurrentIcon = current.icon;

  return (
    <section id="about" className="relative overflow-hidden border-t border-[#E8D8DB] bg-[#FAF2F2] py-24 text-[#33202C]">
      {/* Background ambient lighting glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-[#834760]/5 blur-3xl pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        {/* Header Badge & Title */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E8D8DB] bg-[#F0D7DC] px-4 py-1.5 text-xs font-semibold text-[#834760] shadow-xs">
            <Compass size={14} className="text-[#834760]" />
            About Solvea & Our Philosophy
          </div>

          <h2 className="mt-4 font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#33202C] leading-tight">
            Moving Beyond Answers to True <span className="italic text-[#834760]">Understanding</span>.
          </h2>

          <p className="mt-3 text-sm sm:text-base text-[#887581] leading-relaxed max-w-2xl">
            Solvea is designed to help students understand how and why a solution works, making every step of the CBSE Class 9 syllabus clear, intuitive, and engaging.
          </p>
        </div>

        {/* Unique Floating Interactive Orbital Stage */}
        <div className="mt-16 grid gap-8 lg:grid-cols-12 lg:items-center">
          {/* Left Orbital Selector Nodes (5 Columns) */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            <span className="text-[11px] font-bold tracking-wider text-[#834760] uppercase mb-1">
              EXPLORE OUR 5 PILLARS
            </span>
            {PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              const isSelected = activePillar === idx;
              return (
                <button
                  key={pillar.id}
                  onClick={() => setActivePillar(idx)}
                  className={`group flex items-center justify-between rounded-2xl p-4 text-left transition-all duration-300 border ${
                    isSelected
                      ? "bg-[#834760] border-[#834760] text-white shadow-md scale-[1.02]"
                      : "bg-white border-[#E8D8DB] hover:bg-[#FAF2F2] hover:border-[#834760]/30 shadow-2xs"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all ${
                        isSelected
                          ? "bg-white text-[#834760] shadow-sm"
                          : "bg-[#F0D7DC] text-[#834760] group-hover:bg-[#834760] group-hover:text-white"
                      }`}
                    >
                      <Icon size={18} />
                    </div>
                    <div>
                      <h3
                        className={`font-display text-sm font-bold ${
                          isSelected ? "text-white" : "text-[#33202C]"
                        }`}
                      >
                        {pillar.title}
                      </h3>
                      <p
                        className={`text-[11px] font-medium ${
                          isSelected ? "text-[#F0D7DC]" : "text-[#887581]"
                        }`}
                      >
                        {pillar.subtitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                      isSelected
                        ? "bg-white/20 text-white border-white/30"
                        : "bg-[#FAF2F2] text-[#834760] border-[#E8D8DB]"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Fluid Interactive Stage (7 Columns) */}
          <div className="lg:col-span-7 rounded-3xl border border-[#E8D8DB] bg-white p-8 shadow-sm relative overflow-hidden flex flex-col justify-between min-h-[420px]">
            {/* Ambient Corner Accent */}
            <div className="absolute top-0 right-0 h-40 w-40 bg-[#F0D7DC]/60 rounded-full blur-2xl pointer-events-none" />

            <div>
              {/* Header Status Bar */}
              <div className="flex items-center justify-between border-b border-[#E8D8DB] pb-4 mb-6">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#F0D7DC] px-3.5 py-1 text-xs font-semibold text-[#834760]">
                  <CurrentIcon size={14} />
                  {current.tag}
                </span>
                <span className="text-xs font-bold text-[#834760] bg-[#FAF2F2] px-3 py-1 rounded-full border border-[#E8D8DB]">
                  {current.metric}
                </span>
              </div>

              {/* Main Pillar Title */}
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#33202C] tracking-tight">
                {current.title}
              </h3>
              <p className="mt-1 text-xs text-[#834760] font-semibold">
                {current.subtitle}
              </p>

              {/* Paragraph Content */}
              <p className="mt-5 text-sm sm:text-base text-[#887581] leading-relaxed">
                {current.description}
              </p>
            </div>

            {/* Bottom Interactive Feature Chips */}
            <div className="mt-8 pt-6 border-t border-[#E8D8DB] grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#33202C]">
                <CheckCircle2 size={15} className="text-[#834760] shrink-0" />
                <span>NCERT Aligned</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#33202C]">
                <CheckCircle2 size={15} className="text-[#834760] shrink-0" />
                <span>Step-by-Step Solutions</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#33202C]">
                <CheckCircle2 size={15} className="text-[#834760] shrink-0" />
                <span>Class 9 Practice</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
