import Link from "next/link";
import Logo from "@/components/ui/Logo";

export default function Footer() {
  return (
    <footer className="bg-[#2D1926] border-t border-[#4E2D43] text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Link href="/" aria-label="ConversAI home">
          <Logo variant="light" />
        </Link>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#D8C2C9]">
          <Link href="/about" className="hover:text-white transition-colors">
            About
          </Link>
          <Link href="/login" className="hover:text-white transition-colors">
            Log in
          </Link>
          <Link href="/signup" className="hover:text-white transition-colors">
            Sign up
          </Link>
        </nav>
        <p className="text-xs text-[#D8C2C9]/60">
          Portfolio project — no real data is transmitted.
        </p>
      </div>
    </footer>
  );
}
