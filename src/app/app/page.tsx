"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Building2,
  Landmark,
  Plus,
  QrCode,
  Smartphone,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { formatRupiah, WALLET_TYPE_LABELS } from "@/lib/presets";
import { useAppStore } from "@/lib/store";
import type { WalletType } from "@/lib/types";

function WalletIcon({ type }: { type: WalletType }) {
  if (type === "bank") return <Landmark className="w-4 h-4" />;
  if (type === "ewallet") return <Smartphone className="w-4 h-4" />;
  if (type === "qris") return <QrCode className="w-4 h-4" />;
  return <Wallet className="w-4 h-4" />;
}

export default function OrgDashboardPage() {
  const { activeOrg, activeWallets, activeTransactions, addTransaction } = useAppStore();

  const [txType, setTxType] = useState<"income" | "expense">("income");
  const [accountId, setAccountId] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Iuran Kas");
  const [description, setDescription] = useState("");
  const [savedNotice, setSavedNotice] = useState("");

  const enabledWallets = activeWallets.filter((w) => w.is_active);
  const effectiveAccountId = accountId || enabledWallets[0]?.id || "";
  const totalBalance = enabledWallets.reduce((sum, w) => sum + w.current_balance, 0);
  const totalIncome = activeTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = activeTransactions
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

  const walletNameMap = new Map(activeWallets.map((w) => [w.id, w.name]));

  return (
    <AppShell
      title={activeOrg?.name || "Dashboard Organisasi"}
      subtitle={`Portal Publik: /o/${activeOrg?.slug || "-"} • ${enabledWallets.length} dompet aktif`}
    >
      {/* Hero Consolidated Balance */}
      <section className="bk-card p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono-num uppercase font-bold text-orange-600 dark:text-orange-400">
              Total Saldo Gabungan ({enabledWallets.length} Dompet Aktif)
            </div>
            <div className="font-mono-num text-3xl sm:text-4xl font-extrabold mt-1">
              {formatRupiah(totalBalance)}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href="/app/dompet"
              className="bk-btn-primary px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Kelola Dompet</span>
            </Link>
            {activeOrg?.settings.modules.public_portal && (
              <Link
                href={`/o/${activeOrg.slug}`}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <span>Portal Anggota</span>
              </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25">
            <div className="text-[10.5px] font-mono-num uppercase font-bold text-emerald-700 dark:text-emerald-400">
              Total Pemasukan
            </div>
            <div className="font-mono-num text-base sm:text-lg font-extrabold text-emerald-700 dark:text-emerald-300 mt-0.5">
              {formatRupiah(totalIncome)}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25">
            <div className="text-[10.5px] font-mono-num uppercase font-bold text-rose-700 dark:text-rose-400">
              Total Pengeluaran
            </div>
            <div className="font-mono-num text-base sm:text-lg font-extrabold text-rose-700 dark:text-rose-300 mt-0.5">
              {formatRupiah(totalExpense)}
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Wallets Grid (Unlimited) */}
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
            <div key={w.id} className="bk-card p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bk-pill text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                  <WalletIcon type={w.type} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold truncate">{w.name}</div>
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate font-mono-num">
                    {WALLET_TYPE_LABELS[w.type]} {w.account_number !== "-" ? `• ${w.account_number}` : ""}
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono-num text-xs sm:text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                  {formatRupiah(w.current_balance)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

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
              Riwayat Transaksi Terbaru
            </h2>
            <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
              {activeTransactions.length} tercatat
            </span>
          </div>

          <div className="space-y-2">
            {activeTransactions.map((tx) => {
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
            {activeTransactions.length === 0 && (
              <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400 flex flex-col items-center gap-2">
                <Building2 className="w-5 h-5 opacity-50" />
                <span>Belum ada transaksi pada organisasi ini.</span>
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
