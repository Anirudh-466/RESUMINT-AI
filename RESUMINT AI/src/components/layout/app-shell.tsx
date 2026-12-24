"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Upload,
  User,
  X,
  ChevronDown,
} from "lucide-react";
import { ResumintLogo } from "@/components/brand/logo";
import { cn, isSupabaseConfigured } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

interface AppShellProps {
  pageTitle: string;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard#documents", label: "My Resumes", icon: FileText },
  { href: "/upload", label: "Refine New Resume", icon: Upload },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ pageTitle, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [userName, setUserName] = useState("Workspace User");
  const [userEmail, setUserEmail] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        const metaName =
          typeof data.user.user_metadata?.name === "string"
            ? data.user.user_metadata.name
            : "";
        setUserName(metaName || data.user.email?.split("@")[0] || "Professional");
        setUserEmail(data.user.email || "");
      }
    });
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        await supabase.auth.signOut();
      }
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  const initials = userName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#14243A] text-white border-r border-[#203A5C] z-30">
        <div className="h-16 px-5 flex items-center border-b border-white/10">
          <ResumintLogo variant="light" href="/dashboard" showTagline />
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : item.href === "/dashboard#documents"
                ? pathname.startsWith("/resumes")
                : pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#203A5C] text-white border-l-2 border-[#356AE6]"
                    : "text-white/75 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-white/75 hover:bg-white/5 hover:text-white transition-colors cursor-pointer disabled:opacity-60"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>{loggingOut ? "Signing Out..." : "Logout"}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-[#14243A]/50 z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="fixed inset-y-0 left-0 w-64 bg-[#14243A] text-white z-50 flex flex-col lg:hidden"
            >
              <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
                <ResumintLogo variant="light" href="/dashboard" />
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-1 text-white/70 hover:text-white"
                  aria-label="Close navigation"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 px-3 py-5 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white"
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
              <div className="p-3 border-t border-white/10">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-white/80 hover:bg-white/10"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span>Logout</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-[#E4E7EC] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-md border border-[#E4E7EC] text-[#182230] hover:bg-[#F5F7FA]"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <ResumintLogo href="/dashboard" />
            </div>
            <div className="hidden lg:flex items-center gap-3 min-w-0">
              <h1 className="font-display text-lg font-semibold text-[#182230] truncate">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="relative">
            <button
              onClick={() => setProfileMenuOpen((v) => !v)}
              className="flex items-center gap-2.5 rounded-md border border-[#E4E7EC] bg-white px-2.5 py-1.5 hover:bg-[#F5F7FA] transition-colors cursor-pointer"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#14243A] text-xs font-semibold text-white">
                {initials || "U"}
              </span>
              <span className="hidden sm:inline text-sm font-medium text-[#182230] max-w-[140px] truncate">
                {userName}
              </span>
              <ChevronDown className="h-4 w-4 text-[#667085]" />
            </button>

            <AnimatePresence>
              {profileMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setProfileMenuOpen(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-56 rounded-md border border-[#E4E7EC] bg-white shadow-lg py-1 z-20"
                  >
                    <div className="px-3.5 py-2.5 border-b border-[#E4E7EC]">
                      <p className="text-sm font-semibold text-[#182230] truncate">
                        {userName}
                      </p>
                      {userEmail && (
                        <p className="text-xs text-[#667085] truncate">{userEmail}</p>
                      )}
                    </div>
                    <Link
                      href="/profile"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#182230] hover:bg-[#F5F7FA]"
                    >
                      <User className="h-4 w-4 text-[#667085]" />
                      Profile &amp; History
                    </Link>
                    <Link
                      href="/settings"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#182230] hover:bg-[#F5F7FA]"
                    >
                      <Settings className="h-4 w-4 text-[#667085]" />
                      Settings &amp; Privacy
                    </Link>
                    <div className="border-t border-[#E4E7EC] mt-1 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#D64545] hover:bg-[#FEF3F2] cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
