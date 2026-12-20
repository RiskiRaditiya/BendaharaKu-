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
        { href: "/app", label: "Dashboard", icon: LayoutDashboard },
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
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-orange-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-[#080C14]/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-5 h-14 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/app"
              className="w-9 h-9 rounded-xl bk-btn-primary flex items-center justify-center shrink-0 shadow-sm shadow-orange-500/25"
              aria-label="BendaharaKu"
            >
              <Wallet className="w-4.5 h-4.5 text-white" />
            </Link>
            <div className="min-w-0">
              <div className="font-display text-sm sm:text-base font-extrabold truncate">
                {title}
              </div>
              {subtitle && (
                <p className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Workspace Switcher (Desktop) */}
            {user && organizations.length > 0 && (
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bk-pill text-xs">
                <Building2 className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400 shrink-0" />
                <select
                  aria-label="Pilih Organisasi"
                  value={activeOrg?.id || ""}
                  onChange={(e) => switchOrg(e.target.value)}
                  className="bg-transparent font-semibold text-xs focus:outline-none cursor-pointer max-w-[170px] truncate"
                >
                  {organizations.map((o) => (
                    <option key={o.id} value={o.id} className="text-slate-900">
                      {o.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Desktop Nav Links */}
            <nav className="hidden md:flex items-center gap-1">
              {[...navItems, ...desktopExtraItems].map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                      active
                        ? "bk-btn-primary shadow-sm shadow-orange-500/20"
                        : "text-slate-600 dark:text-slate-300 hover:bg-orange-50 dark:hover:bg-slate-800/80"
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
                  className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 flex items-center gap-1"
                  title="Lihat Portal Transparansi Anggota"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Portal</span>
                </Link>
              )}
              {!isInternal && (
                <Link
                  href="/onboarding"
                  className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-500/10 flex items-center gap-1"
                  title="Buat Organisasi Baru"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Org</span>
                </Link>
              )}
            </nav>

            <button
              type="button"
              onClick={toggleTheme}
              className="w-8 h-8 rounded-full bk-pill flex items-center justify-center text-orange-600 dark:text-orange-400 cursor-pointer shrink-0"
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

      {/* Mobile Workspace Switcher & Quick Links Strip */}
      {user && (
        <div className="md:hidden border-b border-orange-200/70 dark:border-slate-800/80 bg-orange-50/60 dark:bg-[#0B111D] px-3.5 py-2">
          <div className="flex items-center justify-between gap-2 overflow-x-auto">
            {organizations.length > 0 && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-orange-200 dark:border-slate-700 text-[11px] shrink-0">
                <Building2 className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400 shrink-0" />
                <select
                  aria-label="Pilih Organisasi Mobile"
                  value={activeOrg?.id || ""}
                  onChange={(e) => switchOrg(e.target.value)}
                  className="bg-transparent font-bold text-[11px] focus:outline-none max-w-[140px] truncate"
                >
                  {organizations.map((o) => (
                    <option key={o.id} value={o.id} className="text-slate-900">
                      {o.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="flex items-center gap-1.5 shrink-0">
              {!isInternal &&
                (activeOrg?.settings.modules.proker || activeOrg?.settings.modules.absensi) && (
                  <Link
                    href="/app/kegiatan"
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${
                      pathname === "/app/kegiatan"
                        ? "bk-btn-primary"
                        : "bg-white dark:bg-slate-900 border border-orange-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    <CalendarCheck2 className="w-3 h-3" />
                    <span>Kegiatan</span>
                  </Link>
                )}
              {isSuperAdmin && (
                <Link
                  href="/super-admin"
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${
                    pathname === "/super-admin"
                      ? "bk-btn-primary"
                      : "bg-slate-900 dark:bg-slate-800 text-white"
                  }`}
                >
                  <ShieldCheck className="w-3 h-3 text-orange-400" />
                  <span>Super Admin</span>
                </Link>
              )}
              {activeOrg?.settings.modules.public_portal && (
                <Link
                  href={`/o/${activeOrg.slug}`}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold flex items-center gap-1"
                >
                  <Globe className="w-3 h-3" />
                  <span>Portal</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      <main className="max-w-5xl w-full mx-auto px-3.5 sm:px-5 py-4 sm:py-6 flex-1 space-y-4">
        {children}
      </main>

      {/* Mobile Bottom Navigation Bar (1:1 Parity with Bendahara UI Standards) */}
      <nav
        aria-label="Navigasi Bawah"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 h-[68px] bg-white/98 dark:bg-[#080C14]/98 border-t border-orange-200 dark:border-slate-800 px-3 flex items-center justify-around shadow-[0_-4px_20px_rgba(234,88,12,0.08)]"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-1 max-w-[96px] flex flex-col items-center justify-center gap-0.5 transition-transform active:scale-95 ${
                active
                  ? "text-orange-600 dark:text-orange-400"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <span
                className={`w-9 h-7 rounded-xl flex items-center justify-center transition-all ${
                  active
                    ? "bg-gradient-to-br from-[#FF7300] to-[#EA580C] text-white shadow-sm shadow-orange-500/35"
                    : ""
                }`}
              >
                <Icon className="w-4 h-4" />
              </span>
              <span className={`text-[10.5px] leading-tight ${active ? "font-extrabold" : "font-semibold"}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
