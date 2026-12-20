"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Coins,
  Download,
  Home,
  Landmark,
  LogIn,
  Moon,
  QrCode,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sun,
  UserCheck,
  Wallet,
  X,
} from "lucide-react";
import { downloadKwitansiPng } from "@/lib/kwitansi";
import {
  DUES_CYCLE_LABELS,
  formatRupiah,
  WALLET_CARD_CLASS,
  WALLET_TYPE_LABELS,
} from "@/lib/presets";
import { useAppStore } from "@/lib/store";
import type { WalletType } from "@/lib/types";

type PortalTab = "dashboard" | "kas" | "kegiatan" | "laporan";

function WalletIcon({ type }: { type: WalletType }) {
  if (type === "bank") return <Landmark className="w-4 h-4" />;
  if (type === "ewallet") return <Smartphone className="w-4 h-4" />;
  if (type === "qris") return <QrCode className="w-4 h-4" />;
  return <Wallet className="w-4 h-4" />;
}

export default function PublicPortalPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const {
    organizations,
    wallets,
    transactions,
    members,
    duesPayments,
    activities,
    theme,
    toggleTheme,
    loginDemo,
  } = useAppStore();

  const [tab, setTab] = useState<PortalTab>("dashboard");
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [showPayInfoModal, setShowPayInfoModal] = useState(false);

  const org = organizations.find((o) => o.slug === params?.slug) || organizations[0];
  const orgWallets = wallets.filter((w) => w.organization_id === org?.id && w.is_active);
  const orgTransactions = transactions.filter((t) => t.organization_id === org?.id);
  const orgMembers = members.filter((m) => m.organization_id === org?.id && m.is_active);
  const orgDues = duesPayments.filter((d) => d.organization_id === org?.id);
  const orgActivities = activities.filter((a) => a.organization_id === org?.id);

  const totalBalance = orgWallets.reduce((sum, w) => sum + w.current_balance, 0);
  const totalIn = orgTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const totalOut = orgTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  if (!org) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <div className="bk-card p-6 max-w-sm space-y-3">
          <h1 className="font-display text-lg font-extrabold">Portal Tidak Ditemukan</h1>
          <Link href="/demo" className="bk-btn-primary inline-block px-4 py-2 rounded-xl text-xs">
            Pilih Template Demo
          </Link>
        </div>
      </div>
    );
  }

  const walletNameMap = new Map(orgWallets.map((w) => [w.id, w.name]));

  const quickLoginAs = (role: "owner" | "internal" | "super_admin") => {
    loginDemo(role, `${role}@${org.slug}.id`, org.id);
    setShowAdminModal(false);
    if (role === "super_admin") router.push("/super-admin");
    else if (role === "internal") router.push("/app/kegiatan");
    else router.push("/app");
  };

  const navItems: Array<{ id: PortalTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "kas", label: "Bayar Kas", icon: Coins },
    ...(org.settings.modules.proker
      ? [{ id: "kegiatan" as const, label: "Kegiatan", icon: Briefcase }]
      : []),
    { id: "laporan", label: "Laporan", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen flex flex-col pb-22 md:pb-10">
      {/* Top Header (Mirip Bendahara2026) */}
      <header className="sticky top-0 z-40 border-b border-orange-200/80 dark:border-slate-800 bg-white/92 dark:bg-[#080C14]/92 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-5 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bk-btn-primary flex items-center justify-center shrink-0">
              <Wallet className="w-4.5 h-4.5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-sm sm:text-base font-extrabold truncate leading-tight">
                {org.name}
              </div>
              <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                Portal Transparansi Keuangan
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Desktop Tabs */}
            <nav className="hidden md:flex items-center gap-1 mr-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                      active
                        ? "bk-btn-primary"
                        : "text-slate-600 dark:text-slate-300 hover:bg-orange-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <Link
              href="/demo"
              className="px-2.5 py-1.5 rounded-xl bk-pill text-[11px] font-bold text-orange-700 dark:text-orange-300 inline-flex items-center gap-1"
              title="Ganti Template Demo"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ganti Demo</span>
            </Link>

            <button
              type="button"
              onClick={() => setShowAdminModal(true)}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bk-btn-primary text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="w-8 h-8 rounded-full bk-pill flex items-center justify-center text-orange-600 dark:text-orange-400 cursor-pointer shrink-0"
              title="Ganti Tema"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto px-3.5 sm:px-5 py-4 sm:py-6 space-y-4 flex-1">
        {/* TAB 1: DASHBOARD USER (DNA VISUAL BENDAHARA2026) */}
        {tab === "dashboard" && (
          <>
            {/* Greeting Card */}
            <section className="bk-greeting-card p-4 sm:p-5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[10.5px] font-mono-num font-bold text-emerald-700 dark:text-emerald-400 uppercase">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Transparansi Real-Time Aktif</span>
                </div>
                <h1 className="font-display text-base sm:text-xl font-extrabold mt-0.5 truncate">
                  Selamat Datang di Kas {org.name}
                </h1>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Pantau total saldo di {orgWallets.length} dompet, cek status iuran, dan unduh
                  kwitansi resmi kapan saja.
                </p>
              </div>
            </section>

            {/* Hero Total Saldo Card (Signature Sunset Orange Bendahara2026) */}
            <section className="bk-hero-saldo p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-mono-num uppercase font-extrabold bk-hero-saldo-title">
                    TOTAL SALDO GABUNGAN ({orgWallets.length} DOMPET AKTIF)
                  </div>
                  <div className="font-mono-num text-3xl sm:text-4xl font-black mt-1 bk-hero-saldo-amount">
                    {formatRupiah(totalBalance)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPayInfoModal(true)}
                  className="bk-btn-primary px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Coins className="w-3.5 h-3.5" />
                  <span>Info Transfer Kas</span>
                </button>
              </div>

              {/* Flow In & Flow Out */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bk-flow-in p-3">
                  <div className="text-[10px] font-mono-num uppercase font-bold text-emerald-700 dark:text-emerald-400">
                    Total Pemasukan
                  </div>
                  <div className="font-mono-num text-sm sm:text-lg font-extrabold text-emerald-700 dark:text-emerald-300 mt-0.5">
                    {formatRupiah(totalIn)}
                  </div>
                </div>
                <div className="bk-flow-out p-3">
                  <div className="text-[10px] font-mono-num uppercase font-bold text-rose-700 dark:text-rose-400">
                    Total Pengeluaran
                  </div>
                  <div className="font-mono-num text-sm sm:text-lg font-extrabold text-rose-700 dark:text-rose-300 mt-0.5">
                    {formatRupiah(totalOut)}
                  </div>
                </div>
              </div>
            </section>

            {/* Dynamic Wallet Sub-Saldo Cards (Skala dari 2 sampai 5+ dompet) */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between px-0.5">
                <h2 className="font-display text-sm sm:text-base font-extrabold">
                  Rincian Saldo Per Dompet
                </h2>
                <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                  {orgWallets.length} penyimpanan
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {orgWallets.map((w) => (
                  <div
                    key={w.id}
                    className={`${WALLET_CARD_CLASS[w.type]} p-3.5 flex items-center justify-between gap-2.5`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-white/85 dark:bg-slate-900/75 flex items-center justify-center shrink-0">
                        <WalletIcon type={w.type} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-extrabold truncate">{w.name}</div>
                        <div className="text-[10.5px] font-mono-num text-slate-600 dark:text-slate-300 truncate">
                          {WALLET_TYPE_LABELS[w.type]}
                        </div>
                      </div>
                    </div>
                    <div className="font-mono-num text-xs sm:text-sm font-black shrink-0">
                      {formatRupiah(w.current_balance)}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Quick Menu Grid (Mirip Bendahara2026) */}
            <section className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setTab("kas")}
                className="bk-menu-card p-3.5 text-left space-y-1.5 cursor-pointer"
              >
                <div className="w-9 h-9 rounded-xl bk-pill text-orange-600 dark:text-orange-400 flex items-center justify-center">
                  <Coins className="w-4.5 h-4.5" />
                </div>
                <div className="font-display text-sm font-extrabold">Bayar & Cek Kas</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Cek lunas & unduh kwitansi resmi
                </div>
              </button>

              {org.settings.modules.proker && (
                <button
                  type="button"
                  onClick={() => setTab("kegiatan")}
                  className="bk-menu-card p-3.5 text-left space-y-1.5 cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bk-pill text-orange-600 dark:text-orange-400 flex items-center justify-center">
                    <Briefcase className="w-4.5 h-4.5" />
                  </div>
                  <div className="font-display text-sm font-extrabold">Program Kerja</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {orgActivities.length} kegiatan & estimasi RAB
                  </div>
                </button>
              )}

              <button
                type="button"
                onClick={() => setTab("laporan")}
                className="bk-menu-card p-3.5 text-left space-y-1.5 cursor-pointer"
              >
                <div className="w-9 h-9 rounded-xl bk-pill text-orange-600 dark:text-orange-400 flex items-center justify-center">
                  <BarChart3 className="w-4.5 h-4.5" />
                </div>
                <div className="font-display text-sm font-extrabold">Laporan Keuangan</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Ringkasan kas masuk & keluar
                </div>
              </button>
            </section>

            {/* Transaksi Terbaru */}
            <section className="bk-card p-4 sm:p-5 space-y-3">
              <h2 className="font-display text-sm sm:text-base font-extrabold">
                Riwayat Transaksi Terbaru
              </h2>
              <div className="space-y-2">
                {orgTransactions.slice(0, 6).map((tx) => {
                  const isInc = tx.type === "income";
                  const isTrf = tx.type === "transfer";
                  return (
                    <div
                      key={tx.id}
                      className="p-3 rounded-xl bk-pill flex items-center justify-between gap-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            isTrf
                              ? "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400"
                              : isInc
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                              : "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400"
                          }`}
                        >
                          {isTrf ? (
                            <ArrowLeftRight className="w-4 h-4" />
                          ) : isInc ? (
                            <ArrowDownLeft className="w-4 h-4" />
                          ) : (
                            <ArrowUpRight className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{tx.description}</div>
                          <div className="text-[10.5px] text-slate-500 dark:text-slate-400 font-mono-num truncate">
                            {tx.tx_date} • {walletNameMap.get(tx.account_id) || "Dompet"}
                          </div>
                        </div>
                      </div>
                      <div
                        className={`font-mono-num text-xs sm:text-sm font-extrabold shrink-0 ${
                          isTrf
                            ? "text-sky-600 dark:text-sky-400"
                            : isInc
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {isTrf ? "" : isInc ? "+" : "-"}
                        {formatRupiah(tx.amount)}
                      </div>
                    </div>
                  );
                })}
                {orgTransactions.length === 0 && (
                  <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    Belum ada transaksi tercatat.
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* TAB 2: BAYAR KAS & KWITANSI */}
        {tab === "kas" && (
          <section className="space-y-3.5">
            <div className="bk-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-base sm:text-lg font-extrabold">
                  Tracking Iuran & Kwitansi Resmi
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {DUES_CYCLE_LABELS[org.settings.dues_cycle]}{" "}
                  {org.settings.dues_amount > 0 ? `• ${formatRupiah(org.settings.dues_amount)}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPayInfoModal(true)}
                className="bk-btn-primary px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Landmark className="w-3.5 h-3.5" />
                <span>Rekening Tujuan Transfer</span>
              </button>
            </div>

            {org.settings.dues_cycle === "none" ? (
              <div className="bk-card p-6 text-center space-y-2">
                <h2 className="font-display text-base font-extrabold">
                  Mode Infaq / Donasi Sukarela
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Template ini tidak mewajibkan iuran bulanan. Klik tombol Rekening Tujuan Transfer
                  di atas untuk melihat daftar rekening/QRIS resmi.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {orgMembers.map((m) => {
                  const verified = orgDues.filter(
                    (d) => d.member_id === m.id && d.status === "verified"
                  );
                  const totalPaid = verified.reduce((s, d) => s + d.paid_amount, 0);
                  return (
                    <div
                      key={m.id}
                      className="bk-card p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold truncate">{m.full_name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {m.divisi || "Anggota"} • {verified.length} periode lunas terverifikasi
                        </div>
                      </div>
                      {verified.length > 0 ? (
                        <button
                          type="button"
                          onClick={() =>
                            downloadKwitansiPng(
                              {
                                noKwitansi: `KWT/2026/${org.slug.toUpperCase().slice(0, 6)}/${m.id.toUpperCase()}`,
                                memberName: m.full_name,
                                noInduk: m.no_induk || "-",
                                divisi: m.divisi || "-",
                                jabatan: m.jabatan || "Anggota",
                                year: 2026,
                                paidLabels: verified.map((v) => v.period_label),
                                totalAmount: totalPaid,
                                tanggalCetak: new Date().toLocaleDateString("id-ID", {
                                  day: "2-digit",
                                  month: "long",
                                  year: "numeric",
                                }),
                              },
                              org.settings.kwitansi
                            )
                          }
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Kwitansi</span>
                        </button>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg bk-pill text-[10.5px] font-mono-num font-bold text-slate-500 dark:text-slate-300 shrink-0">
                          Belum Lunas
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: KEGIATAN / PROKER */}
        {tab === "kegiatan" && (
          <section className="space-y-3">
            <h1 className="font-display text-base sm:text-lg font-extrabold px-0.5">
              Daftar Program Kerja & Agenda
            </h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {orgActivities.map((act) => (
                <div key={act.id} className="bk-card p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-sm">{act.name}</h3>
                    <span className="px-2 py-0.5 rounded-md bk-pill text-[10px] font-mono-num font-bold text-orange-700 dark:text-orange-300 shrink-0">
                      {act.jenis}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {act.divisi} • Estimasi: {act.estimated_date}
                  </div>
                  <div className="pt-2 border-t border-orange-200/70 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">Estimasi RAB</span>
                    <span className="font-mono-num font-extrabold text-orange-600 dark:text-orange-400">
                      {formatRupiah(act.rab_total)}
                    </span>
                  </div>
                </div>
              ))}
              {orgActivities.length === 0 && (
                <div className="bk-card p-6 col-span-full text-center text-xs text-slate-500">
                  Belum ada kegiatan terdaftar.
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 4: LAPORAN */}
        {tab === "laporan" && (
          <section className="space-y-3.5">
            <div className="bk-card p-4 sm:p-5 space-y-3">
              <h1 className="font-display text-base sm:text-lg font-extrabold">
                Ringkasan Laporan Keuangan
              </h1>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="bk-flow-in p-3.5">
                  <div className="text-[10.5px] font-mono-num uppercase font-bold text-emerald-700 dark:text-emerald-400">
                    Pemasukan Tercatat
                  </div>
                  <div className="font-mono-num text-xl font-black text-emerald-700 dark:text-emerald-300 mt-1">
                    {formatRupiah(totalIn)}
                  </div>
                </div>
                <div className="bk-flow-out p-3.5">
                  <div className="text-[10.5px] font-mono-num uppercase font-bold text-rose-700 dark:text-rose-400">
                    Pengeluaran Tercatat
                  </div>
                  <div className="font-mono-num text-xl font-black text-rose-700 dark:text-rose-300 mt-1">
                    {formatRupiah(totalOut)}
                  </div>
                </div>
                <div className="bk-hero-saldo p-3.5">
                  <div className="text-[10.5px] font-mono-num uppercase font-bold bk-hero-saldo-title">
                    Saldo Akhir Gabungan
                  </div>
                  <div className="font-mono-num text-xl font-black bk-hero-saldo-amount mt-1">
                    {formatRupiah(totalBalance)}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Mobile Bottom Navigation Dock (1:1 Gaya Bendahara2026) */}
      <nav
        aria-label="Navigasi Bawah User"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 h-[68px] bg-white/98 dark:bg-[#080C14]/98 border-t border-orange-200 dark:border-slate-800 px-3 flex items-center justify-around shadow-[0_-4px_20px_rgba(234,88,12,0.08)]"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex-1 max-w-[96px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-transform active:scale-95 ${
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
            </button>
          );
        })}
      </nav>

      {/* MODAL LOGIN CEPAT ADMIN (DEMO) */}
      {showAdminModal && (
        <div
          onClick={(e) => e.target === e.currentTarget && setShowAdminModal(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bk-card w-full max-w-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-extrabold">Login Cepat Admin (Demo)</h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Pilih peran untuk langsung mencoba panel admin {org.name}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminModal(false)}
                className="w-8 h-8 rounded-full bk-pill flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => quickLoginAs("owner")}
                className="bk-btn-primary w-full py-3 px-4 rounded-xl text-xs flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Wallet className="w-4 h-4" />
                  <span>Masuk Admin Bendahara (Full Akses)</span>
                </span>
              </button>

              {org.settings.modules.absensi && (
                <button
                  type="button"
                  onClick={() => quickLoginAs("internal")}
                  className="w-full py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4" />
                    <span>Masuk Admin Kaderisasi (Non-Keuangan)</span>
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => quickLoginAs("super_admin")}
                className="w-full py-3 px-4 rounded-xl bg-slate-900 dark:bg-slate-800 text-white font-bold text-xs flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-orange-400" />
                  <span>Masuk Super Admin (Kelola Semua Mitra)</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL INFO REKENING / DOMPET TRANSFER */}
      {showPayInfoModal && (
        <div
          onClick={(e) => e.target === e.currentTarget && setShowPayInfoModal(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bk-card w-full max-w-md p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold">
                Rekening & Dompet Resmi {org.name}
              </h2>
              <button
                type="button"
                onClick={() => setShowPayInfoModal(false)}
                className="w-8 h-8 rounded-full bk-pill flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {orgWallets.map((w) => (
                <div key={w.id} className={`${WALLET_CARD_CLASS[w.type]} p-3.5 space-y-0.5`}>
                  <div className="text-xs font-extrabold">{w.name}</div>
                  <div className="text-xs font-mono-num font-bold">{w.account_number}</div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300">
                    a.n. {w.account_holder} ({WALLET_TYPE_LABELS[w.type]})
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
