import { History, ShieldCheck, Star, Zap } from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Answers with context",
    description:
      "Every reply accounts for the full thread, not just the last message — so follow-up questions actually get shorter, not longer.",
  },
  {
    icon: History,
    title: "Full conversation history",
    description:
      "Every session is saved automatically and stays searchable, so nothing important gets lost in a chat window you already closed.",
  },
  {
    icon: Star,
    title: "Favorites, not folders",
    description:
      "Pin the threads you return to often. No manual filing system, no nested folders to maintain.",
  },
  {
    icon: ShieldCheck,
    title: "Built for real deployment",
    description:
      "A clean API boundary means swapping in a production model or your own data source is a configuration change, not a rewrite.",
  },
];

export default function Features() {
  return (
    <section id="features" className="border-t border-[#E8D8DB] bg-[#FAF2F2]">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <div className="max-w-xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[#33202C] sm:text-4xl">
            Everything a conversation needs, nothing it doesn&apos;t.
          </h2>
          <p className="mt-4 text-[#887581]">
            ConversAI is deliberately narrow: one focused workspace for asking,
            answering, and finding things again later.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, description }) => (
            <div key={title} className="rounded-2xl border border-[#E8D8DB] bg-white p-7 sm:p-8 shadow-2xs transition-all hover:shadow-xs hover:border-[#834760]/30">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0D7DC] text-[#834760]">
                <Icon size={20} strokeWidth={2} />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-[#33202C]">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#887581]">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
