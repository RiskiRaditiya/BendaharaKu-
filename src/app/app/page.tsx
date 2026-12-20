"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  Clock,
  Landmark,
  Lock,
  Plus,
  QrCode,
  Scale,
  Smartphone,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CashflowChart } from "@/components/CashflowChart";
import { DemoGuidedTour, type TourStep } from "@/components/DemoGuidedTour";
import { formatRupiah, WALLET_CARD_CLASS, WALLET_TYPE_LABELS } from "@/lib/presets";
import { useAppStore } from "@/lib/store";
import type { TransactionRecord, WalletType } from "@/lib/types";

const ADMIN_TOUR_STEPS: TourStep[] = [
  {
    targetId: "admin-tour-pending",
    title: "1. Verifikasi Kas Pending & Cicilan",
    description:
      "Pengajuan kas dari Portal User masuk ke sini. Kamu bisa klik Terima Lunas, catat Cicilan (bayar setengah), atau Tolak.",
  },
  {
    targetId: "admin-tour-hero",
    title: "2. Tutup Buku, Rekonsiliasi & Dompet Dinamis",
    description:
      "Gunakan tombol Tutup Buku untuk mengunci bulan yang sudah beres, Rekonsiliasi untuk menyesuaikan saldo aktual bank/brankas, atau Kelola Dompet untuk tambah rekening tanpa batas.",
  },
];

function WalletIcon({ type }: { type: WalletType }) {
  if (type === "bank") return <Landmark className="w-4 h-4" />;
  if (type === "ewallet") return <Smartphone className="w-4 h-4" />;
  if (type === "qris") return <QrCode className="w-4 h-4" />;
  return <Wallet className="w-4 h-4" />;
}

export default function OrgDashboardPage() {
  const {
    activeOrg,
    activeWallets,
    activeTransactions,
    activeLockedPeriods,
    addTransaction,
    approveTransaction,
    approvePartialTransaction,
    rejectTransaction,
    deleteTransaction,
    reconcileWallet,
    toggleLockPeriod,
  } = useAppStore();

  const [txType, setTxType] = useState<"income" | "expense">("income");
  const [accountId, setAccountId] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Iuran Kas");
  const [description, setDescription] = useState("");
  const [savedNotice, setSavedNotice] = useState("");

  // Cicilan, Rekonsiliasi, & Tutup Buku Modals
  const [cicilanTx, setCicilanTx] = useState<TransactionRecord | null>(null);
  const [cicilanAmount, setCicilanAmount] = useState("");
  const [showRekonModal, setShowRekonModal] = useState(false);
  const [rekonWalletId, setRekonWalletId] = useState("");
  const [rekonActual, setRekonActual] = useState("");
  const [rekonNote, setRekonNote] = useState("");
  const [showTutupBukuModal, setShowTutupBukuModal] = useState(false);

  const enabledWallets = activeWallets.filter((w) => w.is_active);
  const effectiveAccountId = accountId || enabledWallets[0]?.id || "";
  const totalBalance = enabledWallets.reduce((sum, w) => sum + w.current_balance, 0);

  const pendingQueue = activeTransactions.filter(
    (t) => t.status === "pending" || t.status === "partial"
  );
  const verifiedTransactions = activeTransactions.filter((t) => t.status === "verified");
  const totalIncome = verifiedTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = verifiedTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const handleQuickTx = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount) || 0;
    if (!effectiveAccountId || num <= 0) return;
    addTransaction({
      account_id: effectiveAccountId,
      type: txType,
      amount: num,
      category,
      description: description || `${txType === "income" ? "Pemasukan" : "Pengeluaran"} ${category}`,
    });
    setAmount("");
    setDescription("");
    setSavedNotice("Transaksi berhasil dicatat & saldo dompet diperbarui.");
    setTimeout(() => setSavedNotice(""), 2500);
  };

  const handleConfirmCicilan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cicilanTx) return;
    approvePartialTransaction(cicilanTx.id, Number(cicilanAmount) || 0);
    setCicilanTx(null);
    setCicilanAmount("");
  };

  const handleConfirmRekon = (e: React.FormEvent) => {
    e.preventDefault();
    const wId = rekonWalletId || enabledWallets[0]?.id || "";
    if (!wId) return;
    reconcileWallet(wId, Number(rekonActual) || 0, rekonNote);
    setShowRekonModal(false);
    setRekonNote("");
  };

  const walletNameMap = new Map(activeWallets.map((w) => [w.id, w.name]));

  return (
    <AppShell
      title={activeOrg?.name || "Dashboard Bendahara"}
      subtitle={`Portal Publik: /o/${activeOrg?.slug || "-"} • ${enabledWallets.length} dompet aktif`}
    >
      {/* Hero Consolidated Balance (Signature Bendahara2026) */}
      <section id="admin-tour-hero" className="bk-hero-saldo p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono-num uppercase font-extrabold bk-hero-saldo-title">
              Total Saldo Gabungan ({enabledWallets.length} Dompet Aktif)
            </div>
            <div className="font-mono-num text-3xl sm:text-4xl font-black mt-1 bk-hero-saldo-amount">
              {formatRupiah(totalBalance)}
            </div>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <Link
              href="/app/dompet"
              className="bk-btn-primary px-3 py-2 rounded-xl text-xs inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Dompet</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                const first = enabledWallets[0];
                setRekonWalletId(first?.id || "");
                setRekonActual(String(first?.current_balance || 0));
                setShowRekonModal(true);
              }}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-orange-300 dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
              <span>Rekonsiliasi</span>
            </button>
            <button
              type="button"
              onClick={() => setShowTutupBukuModal(true)}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-orange-300 dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
              <span>Tutup Buku</span>
            </button>
            {activeOrg?.settings.modules.public_portal && (
              <Link
                href={`/o/${activeOrg.slug}`}
                className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <span>Portal User</span>
              </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="bk-flow-in p-3">
            <div className="text-[10.5px] font-mono-num uppercase font-bold text-emerald-700 dark:text-emerald-400">
              Total Pemasukan
            </div>
            <div className="font-mono-num text-base sm:text-lg font-extrabold text-emerald-700 dark:text-emerald-300 mt-0.5">
              {formatRupiah(totalIncome)}
            </div>
          </div>
          <div className="bk-flow-out p-3">
            <div className="text-[10.5px] font-mono-num uppercase font-bold text-rose-700 dark:text-rose-400">
              Total Pengeluaran
            </div>
            <div className="font-mono-num text-base sm:text-lg font-extrabold text-rose-700 dark:text-rose-300 mt-0.5">
              {formatRupiah(totalExpense)}
            </div>
          </div>
        </div>
      </section>

      {/* Antrean Verifikasi Pending (Terima / Cicilan / Tolak - Mirip Bendahara2026) */}
      <section id="admin-tour-pending" className="bk-card p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <h2 className="font-display text-sm sm:text-base font-extrabold">
              Menunggu Verifikasi ({pendingQueue.length})
            </h2>
          </div>
          <span className="text-[10.5px] font-mono-num text-slate-500 dark:text-slate-400">
            Pengajuan dari Portal User
          </span>
        </div>

        {pendingQueue.length === 0 ? (
          <div className="p-4 rounded-xl bk-pill text-center text-xs text-slate-500 dark:text-slate-400">
            Semua pengajuan kas sudah diverifikasi.
          </div>
        ) : (
          <div className="space-y-2.5">
            {pendingQueue.map((tx) => {
              const paid = tx.paid_amount || 0;
              const remaining = Math.max(0, tx.amount - paid);
              return (
                <div
                  key={tx.id}
                  className="p-3.5 rounded-xl bk-pill space-y-2.5 overflow-hidden max-w-full"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="text-xs sm:text-sm font-bold break-words">
                        {tx.description}
                      </div>
                      <div className="text-[10.5px] font-mono-num text-slate-500 dark:text-slate-400 mt-0.5">
                        {tx.tx_date} • {walletNameMap.get(tx.account_id) || "Dompet"}
                        {paid > 0 ? ` • Sudah cicil ${formatRupiah(paid)}` : ""}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono-num text-xs sm:text-sm font-extrabold text-amber-700 dark:text-amber-400">
                        {formatRupiah(tx.amount)}
                      </div>
                      <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300 text-[9.5px] font-mono-num font-bold uppercase">
                        {tx.status === "partial" ? "CICILAN" : "PENDING"}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => approveTransaction(tx.id)}
                      className="py-2 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Lunas</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCicilanTx(tx);
                        setCicilanAmount(String(Math.round(remaining / 2)));
                      }}
                      className="py-2 px-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold cursor-pointer"
                    >
                      Cicilan
                    </button>
                    <button
                      type="button"
                      onClick={() => rejectTransaction(tx.id)}
                      className="py-2 px-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Tolak</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Dynamic Wallets Grid */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display text-sm sm:text-base font-extrabold">
            Saldo Per Dompet Dinamis
          </h2>
          <Link
            href="/app/dompet"
            className="text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline"
          >
            Lihat Semua ({activeWallets.length})
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {enabledWallets.map((w) => (
            <div
              key={w.id}
              className={`${WALLET_CARD_CLASS[w.type]} p-3.5 flex items-center justify-between gap-3`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/85 dark:bg-slate-900/75 flex items-center justify-center shrink-0">
                  <WalletIcon type={w.type} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold truncate">{w.name}</div>
                  <div className="text-[10.5px] text-slate-600 dark:text-slate-300 truncate font-mono-num">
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

      {/* Grafik Arus Kas */}
      <CashflowChart transactions={activeTransactions} />

      {/* Quick Transaction + Recent Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-5 bk-card p-4 sm:p-5 space-y-3">
          <h2 className="font-display text-sm sm:text-base font-extrabold">
            Catat Transaksi Cepat
          </h2>

          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bk-pill">
            <button
              type="button"
              onClick={() => setTxType("income")}
              className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                txType === "income"
                  ? "bg-emerald-600 text-white"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              Pemasukan
            </button>
            <button
              type="button"
              onClick={() => setTxType("expense")}
              className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                txType === "expense"
                  ? "bg-rose-600 text-white"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              Pengeluaran
            </button>
          </div>

          <form onSubmit={handleQuickTx} className="space-y-2.5">
            <div>
              <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                Pilih Dompet
              </label>
              <select
                value={effectiveAccountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full rounded-xl px-3 py-2 text-xs font-semibold bk-pill focus:outline-none"
              >
                {enabledWallets.map((w) => (
                  <option key={w.id} value={w.id} className="text-slate-900">
                    {w.name} ({formatRupiah(w.current_balance)})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Nominal (Rp)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  placeholder="50000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs font-mono-num font-bold bk-pill focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Kategori
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs bk-pill focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                Keterangan
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Pembelian konsumsi rapat"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl px-3 py-2 text-xs bk-pill focus:outline-none"
              />
            </div>

            {savedNotice && (
              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                {savedNotice}
              </div>
            )}

            <button
              type="submit"
              className="bk-btn-primary w-full py-2.5 rounded-xl text-xs cursor-pointer"
            >
              Simpan Transaksi
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 bk-card p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm sm:text-base font-extrabold">
              Riwayat Transaksi Terverifikasi
            </h2>
            <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
              {verifiedTransactions.length} tercatat
            </span>
          </div>

          <div className="space-y-2">
            {verifiedTransactions.slice(0, 8).map((tx) => {
              const isInc = tx.type === "income";
              const isTrf = tx.type === "transfer";
              const accName = walletNameMap.get(tx.account_id) || "Dompet";
              const targetName = tx.target_account_id
                ? walletNameMap.get(tx.target_account_id) || "Dompet Tujuan"
                : "";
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
                      <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate font-mono-num">
                        {tx.tx_date} • {isTrf ? `${accName} -> ${targetName}` : accName}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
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
                    <button
                      type="button"
                      onClick={() => deleteTransaction(tx.id)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/15 cursor-pointer"
                      title="Hapus Transaksi"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Modal Cicilan */}
      {cicilanTx && (
        <div
          onClick={(e) => e.target === e.currentTarget && setCicilanTx(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bk-card w-full max-w-sm p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold">Catat Cicilan Masuk</h2>
              <button
                type="button"
                onClick={() => setCicilanTx(null)}
                className="w-8 h-8 rounded-full bk-pill flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {cicilanTx.description} (Target {formatRupiah(cicilanTx.amount)})
            </p>
            <form onSubmit={handleConfirmCicilan} className="space-y-3">
              <input
                type="number"
                required
                min={1}
                value={cicilanAmount}
                onChange={(e) => setCicilanAmount(e.target.value)}
                placeholder="Nominal cicilan diterima"
                className="w-full rounded-xl px-3 py-2 text-sm font-mono-num font-bold bk-pill"
              />
              <button
                type="submit"
                className="bk-btn-primary w-full py-2.5 rounded-xl text-xs cursor-pointer"
              >
                Simpan Cicilan
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Rekonsiliasi Saldo */}
      {showRekonModal && (
        <div
          onClick={(e) => e.target === e.currentTarget && setShowRekonModal(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bk-card w-full max-w-sm p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold">Rekonsiliasi Saldo Aktual</h2>
              <button
                type="button"
                onClick={() => setShowRekonModal(false)}
                className="w-8 h-8 rounded-full bk-pill flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Catat penyesuaian otomatis jika saldo fisik brankas / mutasi bank sedikit berbeda.
            </p>
            <form onSubmit={handleConfirmRekon} className="space-y-2.5">
              <select
                value={rekonWalletId}
                onChange={(e) => {
                  const id = e.target.value;
                  setRekonWalletId(id);
                  const w = enabledWallets.find((x) => x.id === id);
                  if (w) setRekonActual(String(w.current_balance));
                }}
                className="w-full rounded-xl px-3 py-2 text-xs font-bold bk-pill"
              >
                {enabledWallets.map((w) => (
                  <option key={w.id} value={w.id} className="text-slate-900">
                    {w.name} (Saat ini: {formatRupiah(w.current_balance)})
                  </option>
                ))}
              </select>
              <input
                type="number"
                required
                value={rekonActual}
                onChange={(e) => setRekonActual(e.target.value)}
                placeholder="Saldo aktual sebenarnya (Rp)"
                className="w-full rounded-xl px-3 py-2 text-sm font-mono-num font-bold bk-pill"
              />
              <input
                type="text"
                value={rekonNote}
                onChange={(e) => setRekonNote(e.target.value)}
                placeholder="Catatan penyesuaian (misal: biaya admin bank)"
                className="w-full rounded-xl px-3 py-2 text-xs bk-pill"
              />
              <button
                type="submit"
                className="bk-btn-primary w-full py-2.5 rounded-xl text-xs cursor-pointer"
              >
                Sesuaikan Saldo
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tutup Buku */}
      {showTutupBukuModal && (
        <div
          onClick={(e) => e.target === e.currentTarget && setShowTutupBukuModal(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bk-card w-full max-w-sm p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold">Tutup Buku (Kunci Periode)</h2>
              <button
                type="button"
                onClick={() => setShowTutupBukuModal(false)}
                className="w-8 h-8 rounded-full bk-pill flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kunci bulan yang laporannya sudah final agar transaksi tidak berubah tidak sengaja
              (bisa dibuka kembali oleh Bendahara jika perlu).
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06"].map((ym) => {
                const locked = activeLockedPeriods.includes(ym);
                return (
                  <button
                    key={ym}
                    type="button"
                    onClick={() => toggleLockPeriod(ym)}
                    className={`py-2 px-2 rounded-xl text-[11px] font-mono-num font-bold cursor-pointer inline-flex items-center justify-center gap-1 ${
                      locked
                        ? "bg-amber-600 text-white"
                        : "bk-pill text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {locked && <Lock className="w-3 h-3" />}
                    <span>{ym}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <DemoGuidedTour storageKey="bk_demo_tour_admin_v1" steps={ADMIN_TOUR_STEPS} />
    </AppShell>
  );
}
