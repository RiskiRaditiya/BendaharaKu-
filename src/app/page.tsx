"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Moon,
  ShieldCheck,
  Sun,
  UserCheck,
  Wallet,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase";

export default function HomePage() {
  const router = useRouter();
  const { loginDemo, theme, toggleTheme } = useAppStore();
  const [email, setEmail] = useState("bendahara@organisasi.id");
  const [password, setPassword] = useState("••••••••");

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginDemo("owner", email);
    router.push("/app");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-orange-200/80 dark:border-slate-800 bg-white/85 dark:bg-[#080C14]/85 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bk-btn-primary flex items-center justify-center shadow-sm shadow-orange-500/25">
              <Wallet className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <span className="font-display text-base font-extrabold block leading-none">
                BendaharaKu
              </span>
              <span className="text-[10.5px] text-slate-500 dark:text-slate-400">
                Keuangan Organisasi Universal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-8 h-8 rounded-full bk-pill flex items-center justify-center text-orange-600 dark:text-orange-400 cursor-pointer"
              title="Ganti Tema"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              href="/onboarding"
              className="bk-btn-primary px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5"
            >
              <span>Buat Organisasi</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto px-4 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center flex-1">
        {/* Hero Value Prop */}
        <section className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bk-pill text-xs font-bold text-orange-700 dark:text-orange-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>
              {isSupabaseConfigured
                ? "Terhubung ke Supabase Cloud"
                : "Mode Preview Lokal Aktif (Siap Konek Supabase)"}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
            Satu Aplikasi Kas untuk{" "}
            <span className="text-orange-600 dark:text-orange-400">
              UKM, RT/RW, Masjid, hingga Komunitas
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
            Bebas tambah dompet tanpa batas (Tunai, Bank apa pun, E-Wallet, QRIS),
            transfer antar dompet tanpa merusak laporan, iuran fleksibel, dan kwitansi
            resmi custom per organisasi.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {[
              "Dompet Dinamis Unlimited (1, 4, 5+ akun)",
              "Transfer Antar Dompet otomatis tercatat",
              "1 Akun bisa kelola banyak organisasi",
              "Panel Super Admin untuk kontrol mitra",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Login & Quick Demo Card */}
        <section className="lg:col-span-5">
          <div className="bk-card p-5 sm:p-6 shadow-sm space-y-4">
            <div>
              <h2 className="font-display text-lg font-extrabold">Masuk ke BendaharaKu</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Satu akun untuk semua organisasi yang kamu kelola.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Email Akun
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm bk-pill focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm bk-pill focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                />
              </div>
              <button
                type="submit"
                className="bk-btn-primary w-full py-2.5 rounded-xl text-sm cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Masuk sebagai Bendahara</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-3 border-t border-orange-200/70 dark:border-slate-800 space-y-2">
              <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Uji Coba Cepat Peran (Mode Demo)
              </div>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    loginDemo("super_admin", "superadmin@bendaharaku.id");
                    router.push("/super-admin");
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-slate-900 dark:bg-slate-800 hover:opacity-90 text-white text-xs font-bold flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-orange-400" />
                    <span>Masuk sebagai Super Admin</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    loginDemo("owner", "bendahara@ldkimip.id");
                    router.push("/app");
                  }}
                  className="w-full py-2 px-3 rounded-xl bk-pill hover:border-orange-400 text-xs font-bold flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                    <span>Masuk Demo Mitra (5 Dompet)</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    loginDemo("internal", "kaderisasi@ldkimip.id");
                    router.push("/app/kegiatan");
                  }}
                  className="w-full py-2 px-3 rounded-xl bk-pill hover:border-orange-400 text-xs font-bold flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    <span>Masuk Demo Kaderisasi (Non-Keuangan)</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                </button>
                <Link
                  href="/onboarding"
                  className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    <span>Onboarding Organisasi Baru</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
