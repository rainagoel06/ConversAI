import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import Button from "@/components/ui/Button";

export default function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-14 sm:px-8 sm:pt-20 lg:pt-24">
      <div className="grid gap-10 md:grid-cols-2 md:items-center lg:gap-12">
        <div className="animate-rise">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#E8D8DB] bg-[#F0D7DC] px-4 py-1.5 text-xs font-semibold text-[#834760]">
            <Sparkles size={13} className="text-[#834760]" />
            Built for product, support and research teams
          </div>

          <h1 className="font-display text-[2.6rem] font-semibold leading-[1.08] tracking-tight text-[#33202C] sm:text-6xl">
            Conversations with your product, not around it.
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-relaxed text-[#887581]">
            ConversAI keeps every question, answer, and decision in one thread
            your team can search, revisit, and trust — powered by a rich, warm, intuitive design.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link href="/signup">
              <Button size="lg">Start for free</Button>
            </Link>
            <Link
              href="/#how-it-works"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#834760] hover:text-[#6F3A50]"
            >
              See how it works
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="mt-12 flex items-center gap-8 border-t border-[#E8D8DB] pt-6 text-sm text-[#887581]">
            <div>
              <div className="font-display text-2xl font-semibold text-[#33202C]">120ms</div>
              <div>median first response</div>
            </div>
            <div className="h-8 w-px bg-[#E8D8DB]" />
            <div>
              <div className="font-display text-2xl font-semibold text-[#33202C]">4.9/5</div>
              <div>average session rating</div>
            </div>
            <div className="h-8 w-px bg-[#E8D8DB]" />
            <div>
              <div className="font-display text-2xl font-semibold text-[#33202C]">100%</div>
              <div>context retained</div>
            </div>
          </div>
        </div>

        <div
          className="animate-rise [animation-delay:120ms]"
          style={{ animationFillMode: "backwards" }}
        >
          <div className="rounded-3xl border border-[#E8D8DB] bg-[#FAF2F2] p-3 shadow-md">
            <div className="rounded-2xl bg-white border border-[#ECDCDD] overflow-hidden">
              <div className="flex items-center gap-2 border-b border-[#E8D8DB] bg-[#FAF2F2] px-4 py-3">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#834760]/30" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#834760]/30" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#834760]/30" />
                </div>
                <span className="ml-2 text-xs font-semibold text-[#887581]">
                  Renewal risk — Q3 accounts
                </span>
              </div>

              <div className="space-y-4 px-5 py-6 bg-[#FAF2F2]">
                <div className="ml-auto max-w-[80%] rounded-2xl rounded-tr-sm bg-[#834760] px-4 py-2.5 text-sm text-white shadow-xs">
                  Which accounts are showing renewal risk this quarter?
                </div>

                <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-[#ECDCDD] bg-[#F6EAEB] px-4 py-3 text-sm leading-relaxed text-[#33202C] shadow-xs">
                  Three accounts dropped in usage over the last 30 days —
                  Lindqvist Labs, Marner &amp; Co, and Autumn Retail. Usage fell
                  most sharply after their last support ticket went unresolved
                  for 6 days.
                </div>

                <div className="ml-auto max-w-[80%] rounded-2xl rounded-tr-sm bg-[#834760] px-4 py-2.5 text-sm text-white shadow-xs">
                  Draft an outreach note for Lindqvist Labs.
                </div>

                <div className="flex max-w-[85%] items-center gap-1.5 rounded-2xl rounded-tl-sm border border-[#ECDCDD] bg-[#F6EAEB] px-4 py-3">
                  <span
                    className="typing-dot h-1.5 w-1.5 rounded-full bg-[#834760]"
                    style={{ animationDelay: "0ms" }}
                  />
                  <span
                    className="typing-dot h-1.5 w-1.5 rounded-full bg-[#834760]"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="typing-dot h-1.5 w-1.5 rounded-full bg-[#834760]"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
