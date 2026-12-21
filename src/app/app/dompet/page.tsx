"use client";

import React, { useState } from "react";
import {
  Archive,
  ArrowLeftRight,
  Landmark,
  Plus,
  QrCode,
  RotateCcw,
  Smartphone,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { RupiahInput } from "@/components/RupiahInput";
import { formatRupiah, WALLET_TYPE_LABELS } from "@/lib/presets";
import { useAppStore } from "@/lib/store";
import type { WalletType } from "@/lib/types";

function WalletIcon({ type }: { type: WalletType }) {
  if (type === "bank") return <Landmark className="w-4.5 h-4.5" />;
  if (type === "ewallet") return <Smartphone className="w-4.5 h-4.5" />;
  if (type === "qris") return <QrCode className="w-4.5 h-4.5" />;
  return <Wallet className="w-4.5 h-4.5" />;
}

export default function DompetPage() {
  const { activeOrg, activeWallets, addWallet, toggleWalletActive, transferBetweenWallets } =
    useAppStore();

  const [name, setName] = useState("");
  const [type, setType] = useState<WalletType>("bank");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountHolder, setAccountHolder] = useState("");
  const [openingBalance, setOpeningBalance] = useState("0");

  const [fromId, setFromId] = useState("");
  const [toId, setToId] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [transferNote, setTransferNote] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const enabledWallets = activeWallets.filter((w) => w.is_active);
  const effectiveFrom = fromId || enabledWallets[0]?.id || "";
  const effectiveTo = toId || enabledWallets[1]?.id || "";

  const handleAddWallet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addWallet({
      name,
      type,
      account_number: accountNumber,
      account_holder: accountHolder,
      opening_balance: Number(openingBalance) || 0,
    });
    setName("");
    setAccountNumber("");
    setAccountHolder("");
    setOpeningBalance("0");
    setFeedback({ ok: true, msg: "Dompet baru berhasil ditambahkan." });
  };

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const res = transferBetweenWallets({
      fromAccountId: effectiveFrom,
      toAccountId: effectiveTo,
      amount: Number(transferAmount) || 0,
      description: transferNote,
    });
    if (res.ok) {
      setTransferAmount("");
      setTransferNote("");
      setFeedback({ ok: true, msg: "Transfer antar dompet berhasil dicatat." });
    } else {
      setFeedback({ ok: false, msg: res.error || "Transfer gagal." });
    }
  };

  return (
    <AppShell
      title="Dompet Dinamis"
      subtitle={`${activeOrg?.name || "Organisasi"} • Bebas tambah penyimpanan tanpa batas`}
    >
      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs font-bold border ${
            feedback.ok
              ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300"
              : "bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-500/15 dark:border-rose-500/30 dark:text-rose-300"
          }`}
        >
          {feedback.msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Form Tambah Dompet */}
        <section className="lg:col-span-6 bk-card p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-orange-600 dark:text-orange-400" />
            <h1 className="font-display text-base font-extrabold">Tambah Dompet Baru</h1>
          </div>
          <form onSubmit={handleAddWallet} className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Nama Dompet / Bank
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Bank Mandiri / DANA"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs font-semibold bk-pill focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Tipe Penyimpanan
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as WalletType)}
                  className="w-full rounded-xl px-3 py-2 text-xs font-semibold bk-pill focus:outline-none"
                >
                  {Object.entries(WALLET_TYPE_LABELS).map(([k, lbl]) => (
                    <option key={k} value={k} className="text-slate-900">
                      {lbl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  No Rekening / HP
                </label>
                <input
                  type="text"
                  placeholder="Opsional"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs font-mono-num bk-pill focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Atas Nama
                </label>
                <input
                  type="text"
                  placeholder="Nama pemilik rek"
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs bk-pill focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Saldo Awal (Rp)
                </label>
                <RupiahInput
                  value={openingBalance}
                  onChange={(num) => setOpeningBalance(String(num))}
                  placeholder="0"
                  className="w-full rounded-xl px-3 py-2 text-xs font-mono-num font-bold bk-pill focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="bk-btn-primary w-full py-2.5 rounded-xl text-xs cursor-pointer"
            >
              Simpan Dompet Baru
            </button>
          </form>
        </section>

        {/* Transfer Antar Dompet */}
        <section className="lg:col-span-6 bk-card p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h2 className="font-display text-base font-extrabold">Transfer Antar Dompet</h2>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Pindahkan saldo (misal tarik tunai Bank ke Brankas) tanpa mengubah total pemasukan
            atau pengeluaran.
          </p>
          <form onSubmit={handleTransfer} className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Dari Dompet
                </label>
                <select
                  value={effectiveFrom}
                  onChange={(e) => setFromId(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs font-semibold bk-pill focus:outline-none"
                >
                  {enabledWallets.map((w) => (
                    <option key={w.id} value={w.id} className="text-slate-900">
                      {w.name} ({formatRupiah(w.current_balance)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Ke Dompet
                </label>
                <select
                  value={effectiveTo}
                  onChange={(e) => setToId(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs font-semibold bk-pill focus:outline-none"
                >
                  {enabledWallets.map((w) => (
                    <option key={w.id} value={w.id} className="text-slate-900">
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Nominal Transfer (Rp)
                </label>
                <RupiahInput
                  required
                  placeholder="250.000"
                  value={transferAmount}
                  onChange={(num) => setTransferAmount(num > 0 ? String(num) : "")}
                  className="w-full rounded-xl px-3 py-2 text-xs font-mono-num font-bold bk-pill focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Catatan
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Tarik tunai kas"
                  value={transferNote}
                  onChange={(e) => setTransferNote(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs bk-pill focus:outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={enabledWallets.length < 2}
              className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
            >
              Proses Transfer Saldo
            </button>
          </form>
        </section>
      </div>

      {/* Daftar Seluruh Dompet */}
      <section className="bk-card p-4 sm:p-5 space-y-3">
        <h2 className="font-display text-base font-extrabold">
          Daftar Penyimpanan ({activeWallets.length} Dompet)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeWallets.map((w) => (
            <div
              key={w.id}
              className={`p-4 rounded-2xl bk-pill flex items-center justify-between gap-3 ${
                w.is_active ? "" : "opacity-60"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-orange-200 dark:border-slate-700 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                  <WalletIcon type={w.type} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-sm truncate">{w.name}</span>
                    {!w.is_active && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[9.5px] font-mono-num font-bold">
                        ARSIP
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num truncate">
                    {WALLET_TYPE_LABELS[w.type]} • {w.account_number} ({w.account_holder})
                  </div>
                  <div className="font-mono-num text-sm font-extrabold text-emerald-700 dark:text-emerald-400 mt-0.5">
                    {formatRupiah(w.current_balance)}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleWalletActive(w.id)}
                className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-orange-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
              >
                {w.is_active ? (
                  <>
                    <Archive className="w-3.5 h-3.5 text-slate-500" />
                    <span>Arsip</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Aktifkan</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
