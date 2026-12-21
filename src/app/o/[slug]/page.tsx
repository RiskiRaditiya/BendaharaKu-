"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Coins,
  Download,
  FileSpreadsheet,
  HelpCircle,
  Home,
  Landmark,
  LogIn,
  Moon,
  Printer,
  QrCode,
  Receipt,
  Search,
  ShieldCheck,
  Smartphone,
  Sun,
  Upload,
  UserCheck,
  Wallet,
  X,
} from "lucide-react";
import { CashflowChart } from "@/components/CashflowChart";
import { DemoGuidedTour, type TourStep } from "@/components/DemoGuidedTour";
import { TransitionOverlay } from "@/components/TransitionOverlay";
import { downloadKwitansiPng } from "@/lib/kwitansi";
import {
  DUES_CYCLE_LABELS,
  formatRupiah,
  WALLET_CARD_CLASS,
  WALLET_TYPE_LABELS,
} from "@/lib/presets";
import { useAppStore } from "@/lib/store";
import type { ActivityRecord, TransactionRecord, WalletType } from "@/lib/types";

type PortalTab = "dashboard" | "kas" | "riwayat" | "kegiatan" | "laporan";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

const PORTAL_TOUR_STEPS: TourStep[] = [
  {
    targetId: "tour-hero-saldo",
    title: "1. Total Saldo & Banyak Dompet Dinamis",
    description:
      "Saldo dari seluruh rekening Bank, E-Wallet, QRIS, dan Tunai otomatis digabung secara transparan dan real-time.",
  },
  {
    targetId: "tour-quick-menu",
    title: "2. Bayar Kas Mandiri & Kwitansi Resmi",
    description:
      "Anggota bisa mengajukan bayar kas + upload bukti transfer sendiri, lalu mengunduh Kwitansi Resmi setelah diverifikasi Bendahara.",
  },
  {
    targetId: "tour-login-admin",
    title: "3. Coba Sisi Admin Bendahara & Kaderisasi",
    description:
      "Klik tombol Login Admin di pojok kanan atas untuk langsung mencoba verifikasi kas pending, tambah dompet baru, transfer saldo, atau ganti template demo.",
  },
];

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
    submitPublicKasPayment,
  } = useAppStore();

  const [tab, setTab] = useState<PortalTab>("dashboard");
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [showPayWizard, setShowPayWizard] = useState(false);
  const [replayTour, setReplayTour] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");

  // Riwayat filters & Detail modals
  const [txFilterType, setTxFilterType] = useState<"all" | "income" | "expense" | "transfer">("all");
  const [txFilterWallet, setTxFilterWallet] = useState("");
  const [txSearch, setTxSearch] = useState("");
  const [detailTx, setDetailTx] = useState<TransactionRecord | null>(null);
  const [detailProker, setDetailProker] = useState<ActivityRecord | null>(null);

  // Wizard Bayar Kas Mandiri state
  const [wizMemberId, setWizMemberId] = useState("");
  const [wizPeriods, setWizPeriods] = useState<string[]>([]);
  const [wizWalletId, setWizWalletId] = useState("");
  const [wizProofUrl, setWizProofUrl] = useState("");
  const [wizSuccess, setWizSuccess] = useState(false);

  const org = organizations.find((o) => o.slug === params?.slug) || organizations[0];
  const orgWallets = useMemo(
    () => wallets.filter((w) => w.organization_id === org?.id && w.is_active),
    [wallets, org?.id]
  );
  const orgTransactions = useMemo(
    () => transactions.filter((t) => t.organization_id === org?.id && t.status !== "rejected"),
    [transactions, org?.id]
  );
  const orgMembers = useMemo(
    () => members.filter((m) => m.organization_id === org?.id && m.is_active),
    [members, org?.id]
  );
  const orgDues = useMemo(
    () => duesPayments.filter((d) => d.organization_id === org?.id),
    [duesPayments, org?.id]
  );
  const orgActivities = useMemo(
    () => activities.filter((a) => a.organization_id === org?.id),
    [activities, org?.id]
  );

  const verifiedTransactions = orgTransactions.filter((t) => t.status === "verified");
  const totalBalance = orgWallets.reduce((sum, w) => sum + w.current_balance, 0);
  const totalIn = verifiedTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const totalOut = verifiedTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const filteredTx = useMemo(() => {
    const q = txSearch.trim().toLowerCase();
    return orgTransactions.filter((t) => {
      if (txFilterType !== "all" && t.type !== txFilterType) return false;
      if (txFilterWallet && t.account_id !== txFilterWallet) return false;
      if (q && !`${t.description} ${t.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [orgTransactions, txFilterType, txFilterWallet, txSearch]);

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
  const periodLabels =
    org.settings.dues_cycle === "semester"
      ? ["Smt 1", "Smt 2"]
      : org.settings.dues_cycle === "weekly"
      ? ["M1", "M2", "M3", "M4"]
      : MONTHS;

  const quickLoginAs = (role: "owner" | "internal" | "super_admin") => {
    const labelMap = {
      owner: "Membuka Panel Admin Bendahara...",
      internal: "Membuka Panel Admin Kaderisasi...",
      super_admin: "Membuka Panel Super Admin...",
    };
    setShowAdminModal(false);
    setLoadingMsg(labelMap[role]);
    loginDemo(role, `${role}@${org.slug}.id`, org.id);
    setTimeout(() => {
      if (role === "super_admin") router.push("/super-admin");
      else if (role === "internal") router.push("/app/kegiatan");
      else router.push("/app");
    }, 420);
  };

  const openPayWizard = () => {
    setWizMemberId(orgMembers[0]?.id || "");
    setWizPeriods([]);
    setWizWalletId(orgWallets[0]?.id || "");
    setWizProofUrl("");
    setWizSuccess(false);
    setShowPayWizard(true);
  };

  const handleWizardProof = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setWizProofUrl(String(reader.result || ""));
    reader.readAsDataURL(f);
  };

  const handleSubmitWizard = (e: React.FormEvent) => {
    e.preventDefault();
    const member = orgMembers.find((m) => m.id === wizMemberId);
    if (!member || wizPeriods.length === 0 || !wizWalletId) return;
    const total = wizPeriods.length * (org.settings.dues_amount || 10000);
    submitPublicKasPayment({
      organization_id: org.id,
      member_id: member.id,
      member_name: member.full_name,
      wallet_id: wizWalletId,
      period_labels: wizPeriods,
      amount: total,
      proof_url: wizProofUrl,
    });
    setWizSuccess(true);
  };

  const txTypeLabel = (t: TransactionRecord["type"]) => {
    if (t === "income") return "Pemasukan";
    if (t === "expense") return "Pengeluaran";
    return "Transfer Antar Dompet";
  };

  const txStatusLabel = (s: TransactionRecord["status"]) => {
    if (s === "verified") return "Terverifikasi";
    if (s === "pending") return "Menunggu Verifikasi";
    if (s === "partial") return "Cicilan";
    return "Ditolak";
  };

  const exportCsvReport = () => {
    const rows = [
      ["Tanggal", "Jenis", "Kategori", "Dompet", "Status", "Nominal (Rp)", "Keterangan"],
      ...orgTransactions.map((t) => [
        t.tx_date,
        txTypeLabel(t.type),
        t.category,
        walletNameMap.get(t.account_id) || "-",
        txStatusLabel(t.status),
        String(t.amount),
        t.description.replace(/,/g, " "),
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Laporan_Keuangan_${org.slug}_2026.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const printFormalReport = () => {
    const win = window.open("", "_blank", "width=860,height=900");
    if (!win) {
      window.print();
      return;
    }
    const nowStr = new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    const surplus = totalIn - totalOut;
    const walletRows = orgWallets
      .map(
        (w) =>
          `<tr><td>${w.name}</td><td>${WALLET_TYPE_LABELS[w.type]}</td><td>${w.account_number}</td><td style="text-align:right;font-weight:700;">${formatRupiah(w.current_balance)}</td></tr>`
      )
      .join("");
    const actRows = orgActivities
      .map(
        (a) =>
          `<tr><td>${a.name}</td><td>${a.divisi}</td><td style="text-align:right;">${formatRupiah(a.rab_total)}</td><td style="text-align:right;font-weight:700;color:#be123c;">${formatRupiah(a.realisasi_total || 0)}</td><td style="text-align:right;">${formatRupiah(Math.max(0, a.rab_total - (a.realisasi_total || 0)))}</td></tr>`
      )
      .join("");
    const txRows = orgTransactions
      .map(
        (t) =>
          `<tr><td>${t.tx_date}</td><td>${txTypeLabel(t.type)}</td><td>${t.description}</td><td>${walletNameMap.get(t.account_id) || "-"}</td><td>${txStatusLabel(t.status)}</td><td style="text-align:right;font-weight:700;color:${t.type === "income" ? "#047857" : t.type === "expense" ? "#be123c" : "#0369a1"};">${t.type === "income" ? "+" : t.type === "expense" ? "-" : ""}${formatRupiah(t.amount)}</td></tr>`
      )
      .join("");

    win.document.open();
    win.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Laporan Keuangan ${org.name}</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; padding: 28px 34px; color: #0f172a; font-size: 12px; }
        .kop { border-bottom: 3px solid #047857; padding-bottom: 12px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-end; }
        .brand { color: #047857; font-size: 12px; font-weight: 800; letter-spacing: 0.6px; text-transform: uppercase; }
        h1 { margin: 2px 0 0; font-size: 20px; }
        h2 { margin: 18px 0 8px; font-size: 13px; text-transform: uppercase; color: #064e3b; letter-spacing: 0.4px; }
        .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 14px; }
        .kpi { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; background: #f8fafc; }
        .kpi-lbl { font-size: 10px; color: #64748b; text-transform: uppercase; font-weight: 700; }
        .kpi-val { font-size: 14px; font-weight: 800; margin-top: 4px; font-family: Consolas, monospace; }
        table { width: 100%; border-collapse: collapse; margin-top: 4px; }
        th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
        th { background: #ecfdf5; color: #064e3b; font-size: 10.5px; text-transform: uppercase; }
        .sig { margin-top: 32px; display: flex; justify-content: flex-end; }
        .sig-box { text-align: center; min-width: 200px; }
        .sig-line { margin-top: 52px; font-weight: 800; text-decoration: underline; }
        @media print { body { padding: 12px; } }
      </style></head><body>
      <div class="kop">
        <div>
          <div class="brand">${org.settings.kwitansi.org_name || org.name}</div>
          <h1>LAPORAN KEUANGAN ORGANISASI</h1>
          <div style="color:#64748b;margin-top:2px;">${org.settings.kwitansi.org_subtitle}</div>
        </div>
        <div style="text-align:right;font-size:11px;color:#475569;">Dicetak: <strong>${nowStr}</strong><br>Sumber: BendaharaKu</div>
      </div>

      <div class="grid">
        <div class="kpi"><div class="kpi-lbl">Total Pemasukan</div><div class="kpi-val" style="color:#047857;">${formatRupiah(totalIn)}</div></div>
        <div class="kpi"><div class="kpi-lbl">Total Pengeluaran</div><div class="kpi-val" style="color:#be123c;">${formatRupiah(totalOut)}</div></div>
        <div class="kpi"><div class="kpi-lbl">Surplus / Defisit</div><div class="kpi-val">${formatRupiah(surplus)}</div></div>
        <div class="kpi"><div class="kpi-lbl">Saldo Akhir</div><div class="kpi-val" style="color:#064e3b;">${formatRupiah(totalBalance)}</div></div>
      </div>

      <h2>1. Saldo per Dompet / Rekening</h2>
      <table><thead><tr><th>Nama Dompet</th><th>Tipe</th><th>No. Rekening / HP</th><th style="text-align:right;">Saldo</th></tr></thead><tbody>${walletRows}</tbody></table>

      ${orgActivities.length > 0 ? `<h2>2. Ringkasan Anggaran & Realisasi Kegiatan</h2><table><thead><tr><th>Nama Kegiatan</th><th>Divisi</th><th style="text-align:right;">Anggaran (RAB)</th><th style="text-align:right;">Realisasi</th><th style="text-align:right;">Sisa</th></tr></thead><tbody>${actRows}</tbody></table>` : ""}

      <h2>${orgActivities.length > 0 ? "3" : "2"}. Rincian Riwayat Transaksi</h2>
      <table><thead><tr><th>Tanggal</th><th>Jenis</th><th>Keterangan</th><th>Dompet</th><th>Status</th><th style="text-align:right;">Nominal</th></tr></thead><tbody>${txRows}</tbody></table>

      <div class="sig"><div class="sig-box">
        <div>${org.settings.kwitansi.kota}, ${nowStr}</div>
        <div style="font-weight:700;">${org.settings.kwitansi.jabatan_ttd}</div>
        <div class="sig-line">${org.settings.kwitansi.nama_ttd || "Bendahara Umum"}</div>
      </div></div>
      </body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => {
      try {
        win.print();
      } catch {
        // ignore
      }
    }, 350);
  };

  const navItems: Array<{
    id: PortalTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "dashboard", label: "Beranda", icon: Home },
    { id: "kas", label: "Bayar Kas", icon: Coins },
    { id: "riwayat", label: "Riwayat", icon: Receipt },
    ...(org.settings.modules.proker
      ? [{ id: "kegiatan" as const, label: "Kegiatan", icon: Briefcase }]
      : []),
    { id: "laporan", label: "Laporan", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen flex flex-col pb-22 md:pb-10">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/90 bg-white/92 dark:bg-[#090D16]/92 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-5 min-h-14 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bk-btn-primary flex items-center justify-center shrink-0">
              <Wallet className="w-4.5 h-4.5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-sm sm:text-base font-extrabold truncate leading-tight">
                {org.name}
              </div>
              <div className="text-[10px] sm:text-[10.5px] text-slate-500 dark:text-slate-400 truncate leading-tight">
                Portal Transparansi Keuangan
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <nav className="hidden md:flex items-center gap-1 mr-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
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

            <button
              type="button"
              onClick={() => {
                setTab("dashboard");
                setReplayTour(true);
              }}
              className="w-8 h-8 rounded-full bk-pill flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer shrink-0"
              title="Buka Panduan Mode Demo"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            <button
              id="tour-login-admin"
              type="button"
              onClick={() => setShowAdminModal(true)}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bk-btn-primary text-[11px] inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Login Admin</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="w-8 h-8 rounded-full bk-pill flex items-center justify-center text-emerald-700 dark:text-emerald-400 cursor-pointer shrink-0"
              title="Ganti Tema"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto px-3.5 sm:px-5 py-4 sm:py-6 space-y-4 flex-1">
        {/* TAB 1: DASHBOARD USER (CLEAN DIGITAL BANK LAYOUT) */}
        {tab === "dashboard" && (
          <>
            {/* 1. Signature Deep-Emerald Hero Debit Card */}
            <section id="tour-hero-saldo" className="bk-hero-saldo p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1.5 text-[10.5px] font-mono-num uppercase font-bold text-emerald-200">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Total Saldo ({orgWallets.length} Dompet Aktif)</span>
                  </div>
                  <div className="font-mono-num text-3xl sm:text-4xl font-black mt-1 text-white tracking-tight">
                    {formatRupiah(totalBalance)}
                  </div>
                </div>
                {org.settings.dues_cycle !== "none" && (
                  <button
                    type="button"
                    onClick={openPayWizard}
                    className="px-3.5 py-2 rounded-xl bg-white text-emerald-900 hover:bg-emerald-50 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm shrink-0"
                  >
                    <Coins className="w-3.5 h-3.5" />
                    <span>Bayar Kas</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="rounded-xl bg-white/10 backdrop-blur-xs border border-white/15 px-3 py-2.5">
                  <div className="text-[10px] font-mono-num uppercase font-bold text-emerald-200">
                    Total Pemasukan
                  </div>
                  <div className="font-mono-num text-sm sm:text-base font-extrabold text-white mt-0.5">
                    +{formatRupiah(totalIn)}
                  </div>
                </div>
                <div className="rounded-xl bg-white/10 backdrop-blur-xs border border-white/15 px-3 py-2.5">
                  <div className="text-[10px] font-mono-num uppercase font-bold text-rose-200">
                    Total Pengeluaran
                  </div>
                  <div className="font-mono-num text-sm sm:text-base font-extrabold text-white mt-0.5">
                    -{formatRupiah(totalOut)}
                  </div>
                </div>
              </div>
            </section>

            {/* 2. 4 Circular Quick Actions (Digital Bank Style) */}
            <section id="tour-quick-menu" className="grid grid-cols-4 gap-2 py-1">
              {[
                { id: "kas" as const, label: "Bayar Kas", icon: Coins },
                { id: "riwayat" as const, label: "Riwayat", icon: Receipt },
                ...(org.settings.modules.proker
                  ? [{ id: "kegiatan" as const, label: "Kegiatan", icon: Briefcase }]
                  : []),
                { id: "laporan" as const, label: "Laporan", icon: BarChart3 },
              ].map((act) => {
                const Icon = act.icon;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => setTab(act.id)}
                    className="flex flex-col items-center gap-1.5 py-2 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors cursor-pointer active:scale-95"
                  >
                    <span className="w-12 h-12 rounded-2xl bk-card flex items-center justify-center text-emerald-700 dark:text-emerald-400">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                      {act.label}
                    </span>
                  </button>
                );
              })}
            </section>

            {/* 3. Horizontal Snap-Scroll ATM Wallet Cards */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between px-0.5">
                <h2 className="font-display text-sm sm:text-base font-extrabold">
                  Dompet & Rekening ({orgWallets.length})
                </h2>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Geser untuk lihat semua
                </span>
              </div>
              <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1">
                {orgWallets.map((w) => (
                  <div
                    key={w.id}
                    className={`${WALLET_CARD_CLASS[w.type]} snap-start shrink-0 w-[235px] sm:w-auto p-3.5 flex flex-col justify-between gap-2.5 shadow-xs`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-8 h-8 rounded-xl bk-pill text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                        <WalletIcon type={w.type} />
                      </div>
                      <span className="text-[10px] font-mono-num font-bold text-slate-500 dark:text-slate-400 uppercase">
                        {WALLET_TYPE_LABELS[w.type]}
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-600 dark:text-slate-300 truncate">
                        {w.name}
                      </div>
                      <div className="font-mono-num text-base font-black mt-0.5">
                        {formatRupiah(w.current_balance)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 4. Grafik Arus Kas */}
            <CashflowChart transactions={orgTransactions} />

            {/* 5. Clean Divider-Style Recent Transactions (Zero Box-in-Box Clutter) */}
            <section className="bk-card overflow-hidden">
              <div className="px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h2 className="font-display text-sm sm:text-base font-extrabold">
                  Transaksi Terkini
                </h2>
                <button
                  type="button"
                  onClick={() => setTab("riwayat")}
                  className="text-xs font-bold text-emerald-700 dark:text-emerald-400 cursor-pointer"
                >
                  Lihat Semua
                </button>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {orgTransactions.slice(0, 5).map((tx) => {
                  const isInc = tx.type === "income";
                  const isTrf = tx.type === "transfer";
                  return (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => setDetailTx(tx)}
                      className="w-full px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                            isTrf
                              ? "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400"
                              : isInc
                              ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
                              : "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400"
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
                          <div className="text-xs sm:text-sm font-bold truncate flex items-center gap-1.5">
                            <span className="truncate">{tx.description}</span>
                            {tx.status === "pending" && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300 text-[9px] font-mono-num shrink-0">
                                PENDING
                              </span>
                            )}
                          </div>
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
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* TAB 2: BAYAR KAS MANDIRI & KWITANSI */}
        {tab === "kas" && (
          <section className="space-y-3.5">
            <div className="bk-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-base sm:text-lg font-extrabold">
                  Pembayaran & Tracking Kas
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {DUES_CYCLE_LABELS[org.settings.dues_cycle]}{" "}
                  {org.settings.dues_amount > 0 ? `• ${formatRupiah(org.settings.dues_amount)}` : ""}
                </p>
              </div>
              {org.settings.dues_cycle !== "none" && (
                <button
                  type="button"
                  onClick={openPayWizard}
                  className="bk-btn-primary px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Coins className="w-3.5 h-3.5" />
                  <span>Ajukan Bayar Kas</span>
                </button>
              )}
            </div>

            {org.settings.dues_cycle === "none" ? (
              <div className="bk-card p-6 text-center space-y-2">
                <h2 className="font-display text-base font-extrabold">Mode Infaq / Sukarela</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Template ini tidak menggunakan iuran wajib bulanan. Gunakan rekening di halaman
                  Beranda untuk menyalurkan infaq/donasi.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {orgMembers.map((m) => {
                  const verified = orgDues.filter(
                    (d) => d.member_id === m.id && d.status === "verified"
                  );
                  const pendingSet = new Set(
                    orgTransactions
                      .filter((t) => t.status === "pending" && t.member_id === m.id)
                      .flatMap((t) => t.period_labels || [])
                  );
                  const totalPaid = verified.reduce((s, d) => s + d.paid_amount, 0);
                  return (
                    <div key={m.id} className="bk-card p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold truncate">{m.full_name}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {m.divisi || "Anggota"} • {verified.length}/{periodLabels.length} Lunas
                            {pendingSet.size > 0 ? ` • ${pendingSet.size} Pending` : ""}
                          </div>
                        </div>
                        {verified.length > 0 && (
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
                        )}
                      </div>

                      <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                        {periodLabels.map((lbl) => {
                          const rec = orgDues.find(
                            (d) => d.member_id === m.id && d.period_label === lbl
                          );
                          const isLunas = rec?.status === "verified";
                          const isPartial = rec?.status === "partial";
                          const isPending = !isLunas && pendingSet.has(lbl);
                          return (
                            <span
                              key={lbl}
                              className={`px-2 py-1 rounded-md text-center text-[10px] font-mono-num font-bold ${
                                isLunas
                                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
                                  : isPending
                                  ? "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                                  : isPartial
                                  ? "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                                  : "bk-pill text-slate-500 dark:text-slate-400"
                              }`}
                            >
                              {lbl} {isLunas ? "✓" : isPending ? "Pending" : isPartial ? "Cicil" : ""}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: RIWAYAT TRANSAKSI + FILTER + BUKTI */}
        {tab === "riwayat" && (
          <section className="space-y-3.5">
            <div className="bk-card p-4 space-y-3">
              <h1 className="font-display text-base sm:text-lg font-extrabold">
                Riwayat Transaksi & Bukti
              </h1>
              <div className="flex items-center gap-2 bk-pill rounded-xl px-3 py-2">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={txSearch}
                  onChange={(e) => setTxSearch(e.target.value)}
                  placeholder="Cari keterangan atau kategori..."
                  className="bg-transparent text-xs w-full focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {[
                  { id: "all" as const, label: "Semua" },
                  { id: "income" as const, label: "Pemasukan" },
                  { id: "expense" as const, label: "Pengeluaran" },
                  { id: "transfer" as const, label: "Transfer" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTxFilterType(f.id)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                      txFilterType === f.id
                        ? "bk-btn-primary"
                        : "bk-pill text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
                <select
                  aria-label="Filter Dompet"
                  value={txFilterWallet}
                  onChange={(e) => setTxFilterWallet(e.target.value)}
                  className="px-3 py-1.5 rounded-full text-[11px] font-bold bk-pill focus:outline-none"
                >
                  <option value="" className="text-slate-900">Semua Dompet</option>
                  {orgWallets.map((w) => (
                    <option key={w.id} value={w.id} className="text-slate-900">
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              {filteredTx.map((tx) => {
                const isInc = tx.type === "income";
                const isTrf = tx.type === "transfer";
                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => setDetailTx(tx)}
                    className="bk-card w-full p-3.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:border-orange-400"
                  >
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold truncate">{tx.description}</div>
                      <div className="text-[10.5px] font-mono-num text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {tx.tx_date} • {tx.category} • {walletNameMap.get(tx.account_id) || "Dompet"}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div
                        className={`font-mono-num text-xs sm:text-sm font-extrabold ${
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
                      <span className="text-[9.5px] font-mono-num uppercase text-slate-400">
                        {tx.status}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 4: PROKER & DETAIL RAB */}
        {tab === "kegiatan" && (
          <section className="space-y-3">
            <h1 className="font-display text-base sm:text-lg font-extrabold px-0.5">
              Daftar Kegiatan & Rincian Belanja
            </h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {orgActivities.map((act) => {
                const realisasi = act.realisasi_total || 0;
                const pct = act.rab_total > 0 ? Math.min(100, Math.round((realisasi / act.rab_total) * 100)) : 0;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => setDetailProker(act)}
                    className="bk-card p-4 text-left space-y-2.5 hover:border-orange-500 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-sm">{act.name}</h3>
                      <span className="px-2 py-0.5 rounded-md bk-pill text-[10px] font-mono-num font-bold text-orange-700 dark:text-orange-300 shrink-0">
                        {act.jenis}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {act.divisi} • {act.estimated_date}
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono-num">
                        <span>Terpakai: {formatRupiah(realisasi)}</span>
                        <span className="font-bold text-orange-600 dark:text-orange-400">
                          RAB {formatRupiah(act.rab_total)}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-orange-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#FF7300] to-emerald-500 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 5: LAPORAN VISUAL + DETAIL + CETAK FORMAL */}
        {tab === "laporan" && (
          <section className="space-y-4">
            <div className="bk-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-base sm:text-lg font-extrabold">
                  Laporan Keuangan {org.name}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ringkasan saldo, realisasi kegiatan, export Excel (CSV), & cetak dokumen formal A4.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={exportCsvReport}
                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Export Excel</span>
                </button>
                <button
                  type="button"
                  onClick={printFormalReport}
                  className="px-3 py-2 rounded-xl bk-pill text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak Formal</span>
                </button>
              </div>
            </div>

            {/* 4 KPI Ringkasan */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div className="bk-card p-3.5">
                <div className="text-[10px] font-mono-num uppercase font-bold text-emerald-700 dark:text-emerald-400">
                  Total Pemasukan
                </div>
                <div className="font-mono-num text-base sm:text-lg font-extrabold text-emerald-700 dark:text-emerald-300 mt-0.5">
                  {formatRupiah(totalIn)}
                </div>
              </div>
              <div className="bk-card p-3.5">
                <div className="text-[10px] font-mono-num uppercase font-bold text-rose-700 dark:text-rose-400">
                  Total Pengeluaran
                </div>
                <div className="font-mono-num text-base sm:text-lg font-extrabold text-rose-600 dark:text-rose-300 mt-0.5">
                  {formatRupiah(totalOut)}
                </div>
              </div>
              <div className="bk-card p-3.5">
                <div className="text-[10px] font-mono-num uppercase font-bold text-slate-500 dark:text-slate-400">
                  Surplus / Defisit
                </div>
                <div className="font-mono-num text-base sm:text-lg font-extrabold mt-0.5">
                  {totalIn - totalOut >= 0 ? "+" : ""}
                  {formatRupiah(totalIn - totalOut)}
                </div>
              </div>
              <div className="bk-hero-saldo p-3.5">
                <div className="text-[10px] font-mono-num uppercase font-bold text-emerald-200">
                  Saldo Akhir
                </div>
                <div className="font-mono-num text-base sm:text-lg font-extrabold text-white mt-0.5">
                  {formatRupiah(totalBalance)}
                </div>
              </div>
            </div>

            <CashflowChart transactions={orgTransactions} title="Tren Pemasukan vs Pengeluaran" />

            {/* Rekap Saldo per Dompet */}
            <div className="bk-card overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 font-display text-sm font-extrabold">
                Rekap Saldo per Dompet ({orgWallets.length})
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {orgWallets.map((w) => (
                  <div key={w.id} className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold truncate">{w.name}</div>
                      <div className="text-[10.5px] font-mono-num text-slate-500 dark:text-slate-400">
                        {WALLET_TYPE_LABELS[w.type]} • {w.account_number}
                      </div>
                    </div>
                    <div className="font-mono-num font-extrabold text-emerald-700 dark:text-emerald-400 shrink-0">
                      {formatRupiah(w.current_balance)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Rekap Realisasi Kegiatan */}
            {orgActivities.length > 0 && (
              <div className="bk-card overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 font-display text-sm font-extrabold">
                  Ringkasan Realisasi Kegiatan ({orgActivities.length})
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {orgActivities.map((act) => {
                    const real = (act.items || []).reduce((s, it) => s + it.nominal, 0) || act.realisasi_total || 0;
                    const sisa = Math.max(0, act.rab_total - real);
                    return (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => setDetailProker(act)}
                        className="w-full px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 flex items-center justify-between gap-2 text-left text-xs cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="font-bold truncate">{act.name}</div>
                          <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                            {act.divisi} • {act.items?.length || 0} item belanja
                          </div>
                        </div>
                        <div className="text-right font-mono-num shrink-0">
                          <div className="font-extrabold text-rose-600 dark:text-rose-400">
                            Terpakai {formatRupiah(real)}
                          </div>
                          <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                            RAB {formatRupiah(act.rab_total)} • Sisa {formatRupiah(sisa)}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Mobile Bottom Navigation Dock (Emerald Treasury) */}
      <nav
        aria-label="Navigasi Bawah User"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[66px] bg-white/98 dark:bg-[#090D16]/98 border-t border-slate-200 dark:border-slate-800 px-2 flex items-center justify-around shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex-1 max-w-[82px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-transform active:scale-95 ${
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
            </button>
          );
        })}
      </nav>

      {/* Guided Tour Spotlight Khusus Mode Demo */}
      <DemoGuidedTour
        storageKey="bk_demo_tour_portal_v1"
        steps={PORTAL_TOUR_STEPS}
        forceOpen={replayTour}
        onClose={() => setReplayTour(false)}
      />

      {/* MODAL LOGIN CEPAT ADMIN */}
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
                  Pilih peran untuk mencoba panel admin {org.name}.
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
                className="bk-btn-primary w-full py-3 px-4 rounded-xl text-xs flex items-center gap-2 cursor-pointer"
              >
                <Wallet className="w-4 h-4" />
                <span>Masuk Admin Bendahara (Full Akses)</span>
              </button>
              {org.settings.modules.absensi && (
                <button
                  type="button"
                  onClick={() => quickLoginAs("internal")}
                  className="w-full py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Masuk Admin Kaderisasi (Non-Keuangan)</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => quickLoginAs("super_admin")}
                className="w-full py-3 px-4 rounded-xl bg-slate-900 dark:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-orange-400" />
                <span>Masuk Super Admin (Kelola Semua Mitra)</span>
              </button>
              <Link
                href="/demo"
                className="w-full py-2.5 px-4 rounded-xl bk-pill text-xs font-bold text-center block text-orange-700 dark:text-orange-300"
              >
                Ganti Template Demo Lain
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* WIZARD BAYAR KAS MANDIRI + UPLOAD BUKTI */}
      {showPayWizard && (
        <div
          onClick={(e) => e.target === e.currentTarget && setShowPayWizard(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bk-card w-full max-w-md p-5 space-y-4 my-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold">Bayar Kas Mandiri</h2>
              <button
                type="button"
                onClick={() => setShowPayWizard(false)}
                className="w-8 h-8 rounded-full bk-pill flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {wizSuccess ? (
              <div className="py-4 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                <div className="font-display text-base font-extrabold">
                  Pengajuan Kas Terkirim!
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Berstatus <strong>Menunggu Verifikasi Bendahara</strong>. Coba klik{" "}
                  <strong>Login Admin</strong> untuk melihat & memverifikasi pengajuan ini!
                </p>
                <button
                  type="button"
                  onClick={() => setShowPayWizard(false)}
                  className="bk-btn-primary px-5 py-2.5 rounded-xl text-xs cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitWizard} className="space-y-3">
                <div>
                  <label className="block text-[10.5px] font-bold uppercase text-slate-500 mb-1">
                    1. Pilih Nama Anggota
                  </label>
                  <select
                    value={wizMemberId}
                    onChange={(e) => {
                      setWizMemberId(e.target.value);
                      setWizPeriods([]);
                    }}
                    className="w-full rounded-xl px-3 py-2 text-xs font-bold bk-pill"
                  >
                    {orgMembers.map((m) => (
                      <option key={m.id} value={m.id} className="text-slate-900">
                        {m.full_name}
                      </option>
                    ))}
                  </select>
                </div>

                {(() => {
                  const memberPaidSet = new Set(
                    orgDues
                      .filter((d) => d.member_id === wizMemberId && d.status === "verified")
                      .map((d) => d.period_label)
                  );
                  const memberPendingSet = new Set(
                    orgTransactions
                      .filter((t) => t.status === "pending" && t.member_id === wizMemberId)
                      .flatMap((t) => t.period_labels || [])
                  );
                  const paidList = Array.from(memberPaidSet);
                  return (
                    <div>
                      <label className="block text-[10.5px] font-bold uppercase text-slate-500 mb-1">
                        2. Pilih Periode Kas ({wizPeriods.length} dipilih ={" "}
                        {formatRupiah(wizPeriods.length * (org.settings.dues_amount || 10000))})
                      </label>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                        Sudah Lunas:{" "}
                        <strong className="text-emerald-700 dark:text-emerald-400">
                          {paidList.length > 0 ? paidList.join(", ") : "Belum ada"}
                        </strong>
                      </p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {periodLabels.map((lbl) => {
                          const isPaid = memberPaidSet.has(lbl);
                          const isPending = !isPaid && memberPendingSet.has(lbl);
                          const active = wizPeriods.includes(lbl);
                          return (
                            <button
                              key={lbl}
                              type="button"
                              disabled={isPaid || isPending}
                              onClick={() =>
                                setWizPeriods((prev) =>
                                  prev.includes(lbl) ? prev.filter((x) => x !== lbl) : [...prev, lbl]
                                )
                              }
                              className={`py-1.5 px-1 rounded-lg text-[10.5px] font-mono-num font-bold transition-all ${
                                isPaid
                                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300 cursor-not-allowed opacity-85"
                                  : isPending
                                  ? "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300 cursor-not-allowed opacity-85"
                                  : active
                                  ? "bk-btn-primary cursor-pointer"
                                  : "bk-pill text-slate-600 dark:text-slate-300 cursor-pointer hover:border-emerald-500"
                              }`}
                            >
                              {lbl} {isPaid ? "✓" : isPending ? "..." : ""}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                <div>
                  <label className="block text-[10.5px] font-bold uppercase text-slate-500 mb-1">
                    3. Transfer ke Rekening / Dompet
                  </label>
                  <select
                    value={wizWalletId}
                    onChange={(e) => setWizWalletId(e.target.value)}
                    className="w-full rounded-xl px-3 py-2 text-xs font-bold bk-pill"
                  >
                    {orgWallets.map((w) => (
                      <option key={w.id} value={w.id} className="text-slate-900">
                        {w.name} ({w.account_number})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10.5px] font-bold uppercase text-slate-500 mb-1">
                    4. Bukti Transfer (Opsional di Demo)
                  </label>
                  <label className="w-full py-2.5 px-3 rounded-xl bk-pill border-dashed flex items-center justify-center gap-2 text-xs font-bold cursor-pointer">
                    <Upload className="w-4 h-4 text-orange-600" />
                    <span>{wizProofUrl ? "Bukti Terlampir ✓" : "Upload Screenshot Bukti"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleWizardProof}
                      className="hidden"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={wizPeriods.length === 0}
                  className="bk-btn-primary w-full py-2.5 rounded-xl text-xs cursor-pointer disabled:opacity-40"
                >
                  Kirim Pengajuan Pembayaran
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL DETAIL BUKTI TRANSAKSI */}
      {detailTx && (
        <div
          onClick={(e) => e.target === e.currentTarget && setDetailTx(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bk-card w-full max-w-sm p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold">Detail Transaksi</h2>
              <button
                type="button"
                onClick={() => setDetailTx(null)}
                className="w-8 h-8 rounded-full bk-pill flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between"><span className="text-slate-500">Tanggal</span><span className="font-mono-num font-bold">{detailTx.tx_date}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Kategori</span><span className="font-bold">{detailTx.category}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Dompet</span><span className="font-bold">{walletNameMap.get(detailTx.account_id) || "-"}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Nominal</span><span className="font-mono-num font-extrabold text-orange-600">{formatRupiah(detailTx.amount)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Status</span><span className="font-mono-num font-bold uppercase">{detailTx.status}</span></div>
              <div className="pt-2 border-t border-orange-200/70 dark:border-slate-800">
                <span className="text-slate-500 block mb-0.5">Keterangan</span>
                <p className="font-semibold">{detailTx.description}</p>
              </div>
              {detailTx.proof_url && (
                <img
                  src={detailTx.proof_url}
                  alt="Bukti Transaksi"
                  className="w-full max-h-48 object-contain rounded-xl border border-slate-200 dark:border-slate-700 mt-2"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL DETAIL KEGIATAN: RINCIAN BELANJA -> REKAP REALISASI -> RAB */}
      {detailProker && (() => {
        const items = detailProker.items || [];
        const realisasiSum = items.length > 0
          ? items.reduce((s, it) => s + it.nominal, 0)
          : (detailProker.realisasi_total || 0);
        const catTotals = items.reduce<Record<string, number>>((acc, it) => {
          const k = it.kategori || "Lainnya";
          acc[k] = (acc[k] || 0) + it.nominal;
          return acc;
        }, {});
        const sisaRab = Math.max(0, detailProker.rab_total - realisasiSum);
        return (
          <div
            onClick={(e) => e.target === e.currentTarget && setDetailProker(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          >
            <div className="bk-card w-full max-w-md max-h-[88vh] overflow-y-auto p-5 space-y-3.5 text-xs my-auto">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="font-display text-base font-extrabold leading-snug">
                    {detailProker.name}
                  </h2>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {detailProker.jenis} • {detailProker.divisi} • {detailProker.estimated_date}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailProker(null)}
                  className="w-8 h-8 rounded-full bk-pill flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 1. Rincian Belanja (Beli Apa Saja) */}
              <div className="space-y-2">
                <div className="text-[10.5px] font-mono-num uppercase font-bold text-emerald-700 dark:text-emerald-400">
                  1. Rincian Belanja Nyata ({items.length} item)
                </div>
                {items.length > 0 ? (
                  <div className="rounded-xl bk-pill divide-y divide-slate-200 dark:divide-slate-700/80 overflow-hidden">
                    {items.map((item, i) => (
                      <div key={i} className="px-3 py-2.5 flex items-start justify-between gap-2.5">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-800 dark:text-slate-100">
                            {item.nama_barang}
                          </div>
                          <div className="text-[10.5px] text-slate-500 dark:text-slate-400 font-mono-num mt-0.5">
                            {item.qty} • {item.kategori} • {item.tanggal}
                          </div>
                        </div>
                        <div className="font-mono-num font-extrabold text-rose-600 dark:text-rose-400 shrink-0">
                          {formatRupiah(item.nominal)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bk-pill text-center text-slate-500 dark:text-slate-400">
                    Belum ada rincian pembelian barang untuk kegiatan ini.
                  </div>
                )}
              </div>

              {/* 2. Rekap Realisasi Otomatis per Kategori (Sinkron 100% dari Rincian di atas) */}
              {Object.keys(catTotals).length > 0 && (
                <div className="p-3 rounded-xl bk-pill space-y-1.5 font-mono-num">
                  <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 mb-1">
                    2. Rekap Realisasi per Kategori (Otomatis)
                  </div>
                  {Object.entries(catTotals).map(([kat, sum]) => (
                    <div key={kat} className="flex justify-between">
                      <span>{kat}</span>
                      <strong>{formatRupiah(sum)}</strong>
                    </div>
                  ))}
                  <div className="pt-1.5 border-t border-slate-200 dark:border-slate-700 flex justify-between font-extrabold text-rose-600 dark:text-rose-400">
                    <span>Total Realisasi (Terpakai)</span>
                    <span>{formatRupiah(realisasiSum)}</span>
                  </div>
                </div>
              )}

              {/* 3. Perbandingan Rencana Anggaran (RAB) vs Terpakai */}
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 space-y-1.5 font-mono-num">
                <div className="text-[10px] uppercase font-bold text-emerald-800 dark:text-emerald-300 mb-1">
                  3. Perbandingan Rencana (RAB) vs Realisasi
                </div>
                <div className="flex justify-between">
                  <span>Batas Rencana (RAB)</span>
                  <strong>{formatRupiah(detailProker.rab_total)}</strong>
                </div>
                <div className="flex justify-between text-rose-600 dark:text-rose-400">
                  <span>Sudah Terpakai</span>
                  <strong>{formatRupiah(realisasiSum)}</strong>
                </div>
                <div className="pt-1.5 border-t border-emerald-200 dark:border-emerald-500/30 flex justify-between text-emerald-700 dark:text-emerald-400 font-extrabold">
                  <span>Sisa Anggaran</span>
                  <span>{formatRupiah(sisaRab)}</span>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      <TransitionOverlay show={Boolean(loadingMsg)} message={loadingMsg} />
    </div>
  );
}
