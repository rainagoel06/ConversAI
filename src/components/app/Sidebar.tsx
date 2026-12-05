"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import clsx from "clsx";
import {
  History,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  Star,
  X,
} from "lucide-react";
import Logo from "@/components/ui/Logo";
import { AuthUser } from "@/lib/types";
import { signOut } from "@/lib/auth";
import { createConversation, upsertConversation } from "@/lib/chat";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/history", label: "Chat History", icon: History },
  { href: "/favorites", label: "Favorites", icon: Star },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar({
  user,
  onNavigate,
}: {
  user: AuthUser | null;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();

  function handleNewChat() {
    const conversation = createConversation();
    upsertConversation(conversation);
    router.push(`/chat?id=${conversation.id}`);
    onNavigate?.();
  }

  function handleLogout() {
    signOut();
    router.push("/login");
  }

  const initials = (user?.name ?? "U")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex h-full w-64 flex-col bg-[#3B2232] text-white shadow-xl">
      {/* Top Logo */}
      <div className="flex items-center justify-between px-6 py-6">
        <Link href="/dashboard" onClick={onNavigate}>
          <Logo variant="light" />
        </Link>
        <button
          onClick={onNavigate}
          className="text-[#D8C2C9] hover:text-white lg:hidden"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      {/* New Chat Button */}
      <div className="px-5">
        <button
          onClick={handleNewChat}
          className="flex w-full items-center gap-2.5 rounded-2xl bg-[#5A374C] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#684158] hover:shadow-md active:scale-[0.98]"
        >
          <Plus size={18} strokeWidth={2.2} />
          New Chat
        </button>
      </div>

      {/* Navigation */}
      <nav className="mt-6 flex-1 space-y-1 px-3.5">
        {navItems.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname?.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={clsx(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all",
                active
                  ? "bg-[#523145] font-medium text-white shadow-xs"
                  : "text-[#D8C2C9] hover:bg-[#4A2B3E] hover:text-white"
              )}
            >
              <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Profile & Logout */}
      <div className="border-t border-[#4A2B3E] px-4 py-4">
        <div className="mb-2 flex items-center gap-3 rounded-xl px-2 py-1.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#85445E] text-xs font-semibold text-white shadow-xs">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">
              {user?.name ?? "Guest"}
            </p>
            <p className="truncate text-xs text-[#D8C2C9]">{user?.email ?? ""}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#D8C2C9] transition-colors hover:bg-[#4A2B3E] hover:text-white"
        >
          <LogOut size={16} />
          Log out
        </button>
      </div>
    </div>
  );
}
