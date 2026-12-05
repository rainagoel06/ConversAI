import Link from "next/link";
import Button from "@/components/ui/Button";
import MountainBanner from "@/components/ui/MountainBanner";

export default function CtaBand() {
  return (
    <section className="relative overflow-hidden border-t border-[#4E2D43] bg-[#3B2232] text-white">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-16 sm:flex-row sm:items-center sm:px-8 relative z-10">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Try the workspace, not just the pitch.
          </h2>
          <p className="mt-2 max-w-md text-sm text-[#D8C2C9]">
            Create an account and start a thread in under a minute — no card,
            no setup call.
          </p>
        </div>
        <Link href="/signup">
          <Button size="lg" className="bg-[#834760] text-white hover:bg-[#6F3A50]">
            Create your account
          </Button>
        </Link>
      </div>
      <div className="absolute right-0 top-0 hidden h-full w-1/3 opacity-20 sm:block pointer-events-none">
        <MountainBanner className="h-full w-full" />
      </div>
    </section>
  );
}
