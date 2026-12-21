"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeftRight,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  FileCheck2,
  MessageCircle,
  Moon,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Users,
  Wallet,
} from "lucide-react";
import { buildWaOrderLink, CONTACT_WA_DISPLAY, ORG_PRESETS } from "@/lib/presets";
import { useAppStore } from "@/lib/store";

const CORE_FEATURES = [
  {
    icon: Wallet,
    title: "Dompet Dinamis Unlimited",
    desc: "Tidak terbatas GoPay & Tunai. Bebas tambah 2, 4, 5, hingga 10+ dompet (Tunai, BCA, BRI, BSI, Mandiri, DANA, OVO, QRIS).",
  },
  {
    icon: ArrowLeftRight,
    title: "Transfer Antar Dompet",
    desc: "Pindahkan saldo (misal tarik tunai dari Bank ke Brankas) tanpa merusak total pemasukan atau pengeluaran laporan.",
  },
  {
    icon: ShieldCheck,
    title: "Portal Transparansi Anggota",
    desc: "Anggota atau warga bisa cek saldo real-time, status iuran, & rekening tujuan transfer langsung dari HP. Data sensitif tetap aman.",
  },
  {
    icon: FileCheck2,
    title: "Kwitansi Resmi Custom",
    desc: "Cetak & unduh PNG kwitansi resmi lengkap dengan kop organisasi, terbilang otomatis, stempel, dan tanda tangan Bendahara sendiri.",
  },
  {
    icon: Users,
    title: "Iuran Fleksibel & Cicilan",
    desc: "Mendukung iuran mingguan, bulanan, semester, atau sukarela (tanpa iuran wajib), lengkap dengan fitur cicilan & arsip anggota.",
  },
  {
    icon: CalendarCheck2,
    title: "Proker & Absensi Opsional",
    desc: "Khusus organisasi/UKM bisa nyalakan modul Proker/RAB & Absensi Kaderisasi (hak akses dipisah agar pengurus internal tidak bisa ubah uang).",
  },
];

export default function LandingPage() {
  const { theme, toggleTheme } = useAppStore();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/90 bg-white/92 dark:bg-[#090D16]/92 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-4 min-h-14 py-2 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bk-btn-primary flex items-center justify-center shrink-0">
              <Wallet className="w-4.5 h-4.5 text-white" />
            </div>
            <div className="min-w-0">
              <span className="font-display text-sm sm:text-base font-extrabold block leading-tight truncate">
                BendaharaKu
              </span>
              <span className="text-[10px] sm:text-[10.5px] text-slate-500 dark:text-slate-400 block leading-tight truncate">
                Kas & Transparansi Organisasi
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-8 h-8 rounded-full bk-pill flex items-center justify-center text-emerald-700 dark:text-emerald-400 cursor-pointer shrink-0"
              title="Ganti Tema"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              href="/demo"
              className="bk-btn-primary px-3 sm:px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Mode Demo</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto px-4 py-8 sm:py-12 space-y-12 flex-1">
        {/* HERO PROMOSI */}
        <section className="bk-greeting-card p-6 sm:p-8 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/80 dark:bg-emerald-500/15 text-xs font-bold text-emerald-800 dark:text-emerald-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Diadopsi dari Sistem Keuangan Nyata & Siap Pakai di HP</span>
          </div>

          <div className="space-y-3 max-w-2xl">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
              Kelola Uang Kas Organisasi Lebih Rapi, Transparan, &{" "}
              <span className="text-emerald-700 dark:text-emerald-400">Bebas Ribet</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>BendaharaKu</strong> membantu Bendahara UKM/Ormawa, RT/RW, Masjid/DKM,
              hingga Komunitas mencatat pemasukan, pengeluaran, iuran anggota, dan saldo di banyak
              rekening sekaligus dengan tampilan modern yang nyaman di HP.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <Link
              href="/demo"
              className="bk-btn-primary px-5 py-3 rounded-xl text-sm inline-flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Coba Mode Demo (Pilih Template)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={buildWaOrderLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-all active:scale-98"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Order / Tanya Penyesuaian</span>
            </a>
          </div>
        </section>

        {/* FITUR UNGGULAN (NILAI JUAL) */}
        <section className="space-y-4">
          <div className="space-y-1">
            <div className="text-[11px] font-mono-num uppercase font-bold text-emerald-700 dark:text-emerald-400">
              NILAI JUAL UTAMA
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold">
              Kenapa Organisasi Pindah ke BendaharaKu?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {CORE_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="bk-card p-4 sm:p-5 space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-base font-extrabold">{feat.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* PERBEDAAN 4 TEMPLATE + 1 CUSTOM */}
        <section className="space-y-4">
          <div className="space-y-1">
            <div className="text-[11px] font-mono-num uppercase font-bold text-emerald-700 dark:text-emerald-400">
              5 PILIHAN TEMPLATE SIAP PAKAI
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold">
              Apa Bedanya Tiap Template Organisasi?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              Bukan cuma beda nama. Setiap template otomatis menyesuaikan istilah grup, siklus
              iuran, modul yang aktif, dan susunan dompet default agar langsung pas dipakai.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {ORG_PRESETS.map((preset) => (
              <div
                key={preset.id}
                className="bk-menu-card p-4 sm:p-5 flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        {preset.id === "custom" ? (
                          <SlidersHorizontal className="w-4.5 h-4.5" />
                        ) : (
                          <Building2 className="w-4.5 h-4.5" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-display text-sm sm:text-base font-extrabold">
                          {preset.label}
                        </h3>
                        <span className="text-[11px] font-mono-num text-emerald-700 dark:text-emerald-400 font-bold">
                          {preset.duesLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {preset.subtitle}
                  </p>

                  <div className="space-y-1.5 pt-1">
                    {preset.highlights.map((h) => (
                      <div
                        key={h}
                        className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2.5 border-t border-orange-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-mono-num text-slate-500 dark:text-slate-400">
                    Grup: <strong>{preset.groupLabel}</strong>
                  </span>
                  <Link
                    href={`/demo?template=${preset.id}`}
                    className="px-3 py-1.5 rounded-xl bk-btn-primary text-xs inline-flex items-center gap-1"
                  >
                    <span>Coba Demo</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ORDER & CATATAN PENYESUAIAN */}
        <section className="bk-hero-saldo p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <div className="text-[11px] font-mono-num uppercase font-extrabold bk-hero-saldo-title">
              ORDER & PENYESUAIAN KHUSUS
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold bk-hero-saldo-amount">
              Butuh Penyesuaian Nama, Fitur, atau Domain Sendiri?
            </h2>
            <p className="text-xs sm:text-sm text-emerald-50/90 leading-relaxed">
              Setiap organisasi punya kebiasaan pencatatan yang berbeda. Jika butuh penyesuaian
              khusus (penamaan kolom, dompet, kop kwitansi, domain custom, atau opsi beli putus
              vs per periode), silakan hubungi langsung via WhatsApp di{" "}
              <strong className="font-mono-num text-white">{CONTACT_WA_DISPLAY}</strong>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 w-full md:w-auto shrink-0">
            <a
              href={buildWaOrderLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-xl bg-white hover:bg-emerald-50 text-emerald-900 font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Hubungi via WhatsApp</span>
            </a>
            <Link
              href="/demo"
              className="px-5 py-3 rounded-xl bg-white/15 hover:bg-white/20 border border-white/25 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4" />
              <span>Coba Mode Demo Dulu</span>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-orange-200/70 dark:border-slate-800 py-5 text-center text-xs text-slate-500 dark:text-slate-400">
        BendaharaKu - Platform Manajemen Kas & Transparansi Organisasi
      </footer>
    </div>
  );
}
