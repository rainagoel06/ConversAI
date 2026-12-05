"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Menu } from "lucide-react";
import Sidebar from "@/components/app/Sidebar";
import Logo from "@/components/ui/Logo";
import { AuthUser } from "@/lib/types";
import { getSession } from "@/lib/auth";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checked, setChecked] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    function syncUser() {
      const session = getSession();
      if (!session) {
        router.replace("/login");
        return;
      }
      setUser(session);
      setChecked(true);
    }

    syncUser();

    window.addEventListener("conversai_auth_change", syncUser);
    window.addEventListener("storage", syncUser);
    return () => {
      window.removeEventListener("conversai_auth_change", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, [router]);

  if (!checked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-off-white">
        <div className="flex items-center gap-2 text-sm text-slate">
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-charcoal/20 border-t-charcoal" />
          Loading workspace…
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-off-white">
      <div className="hidden lg:block">
        <Sidebar user={user} />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="absolute inset-0 bg-charcoal/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 animate-fade-in">
            <Sidebar user={user} onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-charcoal/8 px-4 py-3 lg:hidden">
          <button
            onClick={() => setMobileOpen(true)}
            className="text-charcoal"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
          <Logo />
          <span className="w-[22px]" />
        </div>

        <div className="min-w-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
