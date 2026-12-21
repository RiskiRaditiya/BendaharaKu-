"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  CalendarCheck2,
  Coins,
  Globe,
  LayoutDashboard,
  LogOut,
  Moon,
  PlusCircle,
  Settings,
  ShieldCheck,
  Sun,
  Users,
  Wallet,
} from "lucide-react";
import { useAppStore } from "@/lib/store";

export function AppShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, activeOrg, organizations, switchOrg, theme, toggleTheme, logout } =
    useAppStore();

  const isSuperAdmin = user?.role === "super_admin";
  const isInternal = user?.role === "internal";

  const navItems = isInternal
    ? [
        { href: "/app/kegiatan", label: "Kegiatan", icon: CalendarCheck2 },
        { href: "/app/anggota", label: "Anggota", icon: Users },
      ]
    : [
        { href: "/app", label: "Beranda", icon: LayoutDashboard },
        { href: "/app/dompet", label: "Dompet", icon: Wallet },
        { href: "/app/kas", label: "Kas", icon: Coins },
        { href: "/app/anggota", label: "Anggota", icon: Users },
        { href: "/app/pengaturan", label: "Setting", icon: Settings },
      ];

  const desktopExtraItems = [
    ...(activeOrg?.settings.modules.proker || activeOrg?.settings.modules.absensi
      ? !isInternal
        ? [{ href: "/app/kegiatan", label: "Kegiatan", icon: CalendarCheck2 }]
        : []
      : []),
    ...(isSuperAdmin
      ? [{ href: "/super-admin", label: "Super Admin", icon: ShieldCheck }]
      : []),
  ];

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="min-h-screen flex flex-col pb-22 md:pb-8">
      {/* Single Clean Sticky Header (Zero Stacked Strip Clutter) */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/90 bg-white/92 dark:bg-[#090D16]/92 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-5 min-h-14 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <Link
              href="/app"
              className="w-9 h-9 rounded-xl bk-btn-primary flex items-center justify-center shrink-0"
              aria-label="BendaharaKu"
            >
              <Wallet className="w-4.5 h-4.5 text-white" />
            </Link>
            <div className="min-w-0 flex-1">
              {user && organizations.length > 1 ? (
                <select
                  aria-label="Pilih Organisasi"
                  value={activeOrg?.id || ""}
                  onChange={(e) => switchOrg(e.target.value)}
                  className="font-display text-sm sm:text-base font-extrabold bg-transparent focus:outline-none cursor-pointer max-w-full truncate block"
                >
                  {organizations.map((o) => (
                    <option key={o.id} value={o.id} className="text-slate-900">
                      {o.name}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="font-display text-sm sm:text-base font-extrabold truncate leading-tight">
                  {title}
                </div>
              )}
              {subtitle && (
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate leading-tight">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Desktop Nav Links */}
            <nav className="hidden md:flex items-center gap-1 mr-1">
              {[...navItems, ...desktopExtraItems].map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                      active
                        ? "bk-btn-primary"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              {activeOrg?.settings.modules.public_portal && (
                <Link
                  href={`/o/${activeOrg.slug}`}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 flex items-center gap-1"
                  title="Lihat Portal Transparansi Anggota"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Portal</span>
                </Link>
              )}
              {!isInternal && (
                <Link
                  href="/onboarding"
                  className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1"
                  title="Buat Organisasi Baru"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Org</span>
                </Link>
              )}
            </nav>

            {isSuperAdmin && (
              <Link
                href="/super-admin"
                className="md:hidden w-8 h-8 rounded-full bg-slate-900 dark:bg-slate-800 text-emerald-400 flex items-center justify-center shrink-0"
                title="Super Admin"
              >
                <ShieldCheck className="w-4 h-4" />
              </Link>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="w-8 h-8 rounded-full bk-pill flex items-center justify-center text-emerald-700 dark:text-emerald-400 cursor-pointer shrink-0"
              title="Ganti Tema"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 cursor-pointer shrink-0"
              title="Keluar"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto px-3.5 sm:px-5 py-4 sm:py-6 flex-1 space-y-4">
        {children}
      </main>

      {/* Clean Emerald Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi Bawah"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[66px] bg-white/98 dark:bg-[#090D16]/98 border-t border-slate-200 dark:border-slate-800 px-2 flex items-center justify-around shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-1 max-w-[84px] flex flex-col items-center justify-center gap-0.5 transition-transform active:scale-95 ${
                active
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <span
                className={`w-9 h-7 rounded-xl flex items-center justify-center transition-all ${
                  active
                    ? "bg-gradient-to-br from-[#059669] to-[#047857] text-white shadow-sm shadow-emerald-600/30"
                    : ""
                }`}
              >
                <Icon className="w-4 h-4" />
              </span>
              <span className={`text-[10px] leading-tight ${active ? "font-extrabold" : "font-semibold"}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
