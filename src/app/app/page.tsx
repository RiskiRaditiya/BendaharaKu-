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
import { RupiahInput } from "@/components/RupiahInput";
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

  // Cicilan, Rekonsiliasi, Tutup Buku, & Confirm Pending Action Modals
  const [cicilanTx, setCicilanTx] = useState<TransactionRecord | null>(null);
  const [cicilanAmount, setCicilanAmount] = useState<number>(0);
  const [confirmPendingAction, setConfirmPendingAction] = useState<{
    tx: TransactionRecord;
    mode: "approve" | "reject";
  } | null>(null);
  const [showRekonModal, setShowRekonModal] = useState(false);
  const [rekonWalletId, setRekonWalletId] = useState("");
  const [rekonActual, setRekonActual] = useState<number>(0);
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
    setCicilanAmount(0);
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
      {/* 1. Signature Deep-Emerald Hero Debit Card */}
      <section id="admin-tour-hero" className="bk-hero-saldo p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono-num uppercase font-bold text-emerald-200">
              Total Saldo Gabungan ({enabledWallets.length} Dompet Aktif)
            </div>
            <div className="font-mono-num text-3xl sm:text-4xl font-black mt-1 text-white tracking-tight">
              {formatRupiah(totalBalance)}
            </div>
          </div>
          {activeOrg?.settings.modules.public_portal && (
            <Link
              href={`/o/${activeOrg.slug}`}
              className="px-3 py-1.5 rounded-xl bg-white text-emerald-900 hover:bg-emerald-50 text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 shadow-sm"
            >
              <span>Portal User</span>
            </Link>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <div className="rounded-xl bg-white/10 backdrop-blur-xs border border-white/15 px-3 py-2.5">
            <div className="text-[10px] font-mono-num uppercase font-bold text-emerald-200">
              Total Pemasukan
            </div>
            <div className="font-mono-num text-sm sm:text-base font-extrabold text-white mt-0.5">
              +{formatRupiah(totalIncome)}
            </div>
          </div>
          <div className="rounded-xl bg-white/10 backdrop-blur-xs border border-white/15 px-3 py-2.5">
            <div className="text-[10px] font-mono-num uppercase font-bold text-rose-200">
              Total Pengeluaran
            </div>
            <div className="font-mono-num text-sm sm:text-base font-extrabold text-white mt-0.5">
              -{formatRupiah(totalExpense)}
            </div>
          </div>
        </div>
      </section>

      {/* 2. 4 Circular Admin Quick Actions (Digital Bank Style) */}
      <section className="grid grid-cols-4 gap-2 py-1">
        <Link
          href="/app/dompet"
          className="flex flex-col items-center gap-1.5 py-2 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors active:scale-95"
        >
          <span className="w-12 h-12 rounded-2xl bk-card flex items-center justify-center text-emerald-700 dark:text-emerald-400">
            <Plus className="w-5 h-5" />
          </span>
          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">Dompet</span>
        </Link>

        <button
          type="button"
          onClick={() => {
            const first = enabledWallets[0];
            setRekonWalletId(first?.id || "");
            setRekonActual(first?.current_balance || 0);
            setShowRekonModal(true);
          }}
          className="flex flex-col items-center gap-1.5 py-2 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors cursor-pointer active:scale-95"
        >
          <span className="w-12 h-12 rounded-2xl bk-card flex items-center justify-center text-emerald-700 dark:text-emerald-400">
            <Scale className="w-5 h-5" />
          </span>
          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">Rekonsiliasi</span>
        </button>

        <button
          type="button"
          onClick={() => setShowTutupBukuModal(true)}
          className="flex flex-col items-center gap-1.5 py-2 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors cursor-pointer active:scale-95"
        >
          <span className="w-12 h-12 rounded-2xl bk-card flex items-center justify-center text-emerald-700 dark:text-emerald-400">
            <Lock className="w-5 h-5" />
          </span>
          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">Tutup Buku</span>
        </button>

        <Link
          href="/app/kegiatan"
          className="flex flex-col items-center gap-1.5 py-2 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors active:scale-95"
        >
          <span className="w-12 h-12 rounded-2xl bk-card flex items-center justify-center text-emerald-700 dark:text-emerald-400">
            <Wallet className="w-5 h-5" />
          </span>
          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">Kegiatan</span>
        </Link>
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
                      onClick={() => setConfirmPendingAction({ tx, mode: "approve" })}
                      className="py-2 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Lunas</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCicilanTx(tx);
                        setCicilanAmount(Math.round(remaining / 2));
                      }}
                      className="py-2 px-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold cursor-pointer"
                    >
                      Cicilan
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmPendingAction({ tx, mode: "reject" })}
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

      {/* Horizontal Snap-Scroll ATM Wallet Cards */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display text-sm sm:text-base font-extrabold">
            Saldo Per Dompet ({enabledWallets.length})
          </h2>
          <Link
            href="/app/dompet"
            className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            Kelola Semua
          </Link>
        </div>
        <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1">
          {enabledWallets.map((w) => (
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
                <RupiahInput
                  required
                  placeholder="50.000"
                  value={amount}
                  onChange={(num) => setAmount(num > 0 ? String(num) : "")}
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

      {/* Modal Konfirmasi Lunas / Tolak Pending */}
      {confirmPendingAction && (
        <div
          onClick={(e) => e.target === e.currentTarget && setConfirmPendingAction(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bk-card w-full max-w-sm p-5 space-y-3.5">
            <h2 className="font-display text-base font-extrabold">
              {confirmPendingAction.mode === "approve"
                ? "Konfirmasi Lunaskan Pengajuan?"
                : "Konfirmasi Tolak Pengajuan?"}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {confirmPendingAction.mode === "approve" ? (
                <>
                  Pengajuan <strong>{confirmPendingAction.tx.description}</strong> sebesar{" "}
                  <strong className="font-mono-num">
                    {formatRupiah(confirmPendingAction.tx.amount)}
                  </strong>{" "}
                  akan ditandai <strong>LUNAS</strong> dan otomatis menambah saldo dompet.
                </>
              ) : (
                <>
                  Pengajuan <strong>{confirmPendingAction.tx.description}</strong> sebesar{" "}
                  <strong className="font-mono-num">
                    {formatRupiah(confirmPendingAction.tx.amount)}
                  </strong>{" "}
                  akan <strong>DITOLAK</strong> dan tidak masuk ke saldo dompet.
                </>
              )}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmPendingAction(null)}
                className="py-2.5 rounded-xl bk-pill text-xs font-bold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmPendingAction.mode === "approve") {
                    approveTransaction(confirmPendingAction.tx.id);
                  } else {
                    rejectTransaction(confirmPendingAction.tx.id);
                  }
                  setConfirmPendingAction(null);
                }}
                className={`py-2.5 rounded-xl text-white text-xs font-bold cursor-pointer ${
                  confirmPendingAction.mode === "approve"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                {confirmPendingAction.mode === "approve" ? "Ya, Lunaskan" : "Ya, Tolak"}
              </button>
            </div>
          </div>
        </div>
      )}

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
              <RupiahInput
                required
                value={cicilanAmount}
                onChange={(num) => setCicilanAmount(num)}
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
                  if (w) setRekonActual(w.current_balance);
                }}
                className="w-full rounded-xl px-3 py-2 text-xs font-bold bk-pill"
              >
                {enabledWallets.map((w) => (
                  <option key={w.id} value={w.id} className="text-slate-900">
                    {w.name} (Saat ini: {formatRupiah(w.current_balance)})
                  </option>
                ))}
              </select>
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 mb-1">
                  Saldo Aktual Sebenarnya (Rp)
                </label>
                <RupiahInput
                  required
                  value={rekonActual}
                  onChange={(num) => setRekonActual(num)}
                  placeholder="Contoh: 1.500.000"
                  className="w-full rounded-xl px-3 py-2 text-sm font-mono-num font-bold bk-pill"
                />
              </div>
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
