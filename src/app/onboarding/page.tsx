"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Plus, Trash2, Wallet } from "lucide-react";
import { DUES_CYCLE_LABELS, ORG_PRESETS, WALLET_TYPE_LABELS } from "@/lib/presets";
import { useAppStore } from "@/lib/store";
import type { DuesCycle, OrgType, WalletType } from "@/lib/types";

interface DraftWallet {
  name: string;
  type: WalletType;
  account_number: string;
  account_holder: string;
  opening_balance: number;
}

export default function OnboardingPage() {
  const router = useRouter();
  const { createOrganization } = useAppStore();

  const [selectedType, setSelectedType] = useState<OrgType>("ormawa");
  const [orgName, setOrgName] = useState("");
  const [slug, setSlug] = useState("");
  const [bendaharaName, setBendaharaName] = useState("");
  const [duesCycle, setDuesCycle] = useState<DuesCycle>("monthly");
  const [duesAmount, setDuesAmount] = useState(10000);
  const [wallets, setWallets] = useState<DraftWallet[]>([
    { name: "Kas Tunai (Brankas)", type: "cash", account_number: "-", account_holder: "", opening_balance: 0 },
    { name: "Bank BSI Organisasi", type: "bank", account_number: "", account_holder: "", opening_balance: 0 },
    { name: "GoPay Bendahara", type: "ewallet", account_number: "", account_holder: "", opening_balance: 0 },
  ]);

  const applyPreset = (type: OrgType) => {
    setSelectedType(type);
    const preset = ORG_PRESETS.find((p) => p.id === type);
    if (!preset) return;
    setDuesCycle(preset.defaultDuesCycle);
    setDuesAmount(preset.defaultDuesAmount);
    setWallets(
      preset.suggestedWallets.map((w) => ({
        name: w.name,
        type: w.type,
        account_number: w.type === "cash" ? "-" : "",
        account_holder: "",
        opening_balance: 0,
      }))
    );
  };

  const addDraftWallet = () => {
    setWallets((prev) => [
      ...prev,
      { name: "Rekening Bank Baru", type: "bank", account_number: "", account_holder: "", opening_balance: 0 },
    ]);
  };

  const updateWallet = (idx: number, patch: Partial<DraftWallet>) => {
    setWallets((prev) => prev.map((w, i) => (i === idx ? { ...w, ...patch } : w)));
  };

  const removeWallet = (idx: number) => {
    if (wallets.length <= 1) return;
    setWallets((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim()) return;
    const preset = ORG_PRESETS.find((p) => p.id === selectedType) || ORG_PRESETS[0];
    createOrganization({
      name: orgName,
      slug: slug || orgName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      org_type: selectedType,
      settings: {
        dues_cycle: duesCycle,
        dues_amount: duesCycle === "none" ? 0 : Number(duesAmount) || 0,
        modules: { ...preset.modules },
        member_fields: { ...preset.memberFields },
        kwitansi: {
          org_name: orgName.trim().toUpperCase(),
          org_subtitle: "Biro Bendahara Umum",
          kota: "Jakarta",
          jabatan_ttd: "Bendahara Umum",
          nama_ttd: bendaharaName.trim() || "Bendahara Umum",
          nim_ttd: "",
          use_stempel: true,
          stempel_url: "",
          ttd_url: "",
        },
      },
      initialWallets: wallets,
    });
    router.push("/app");
  };

  return (
    <div className="min-h-screen py-6 px-4">
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bk-pill text-xs font-bold text-slate-700 dark:text-slate-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali</span>
          </Link>
          <span className="text-xs font-mono-num font-bold text-orange-600 dark:text-orange-400">
            SETUP ORGANISASI BARU
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* 1. Pilih Preset */}
          <section className="bk-card p-5 space-y-3">
            <div>
              <h1 className="font-display text-lg font-extrabold">1. Pilih Jenis Organisasi</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Otomatis menyesuaikan field anggota, siklus iuran, dan saran dompet.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ORG_PRESETS.map((p) => {
                const active = selectedType === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p.id)}
                    className={`p-3.5 rounded-xl text-left border transition-all cursor-pointer ${
                      active
                        ? "border-orange-500 bg-orange-50 dark:bg-orange-500/15"
                        : "border-orange-200/70 dark:border-slate-800 hover:border-orange-400"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm">{p.label}</span>
                      {active && (
                        <span className="w-5 h-5 rounded-full bk-btn-primary flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {p.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Identitas & Iuran */}
          <section className="bk-card p-5 space-y-3.5">
            <h2 className="font-display text-base font-extrabold">2. Identitas & Siklus Iuran</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Nama Organisasi
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: HIMATIF / RT 05 Melati"
                  value={orgName}
                  onChange={(e) => {
                    setOrgName(e.target.value);
                    setSlug(
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-|-$/g, "")
                    );
                  }}
                  className="w-full rounded-xl px-3 py-2 text-sm bk-pill focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Link Portal Publik
                </label>
                <div className="flex items-center rounded-xl bk-pill px-3 py-2 text-xs">
                  <span className="text-slate-400 font-mono-num">bendaharaku.id/o/</span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="nama-org"
                    className="bg-transparent font-mono-num font-bold focus:outline-none flex-1 min-w-0"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Nama Bendahara (untuk Kwitansi)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Riski Raditiya"
                  value={bendaharaName}
                  onChange={(e) => setBendaharaName(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-sm bk-pill focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                    Siklus Kas
                  </label>
                  <select
                    value={duesCycle}
                    onChange={(e) => setDuesCycle(e.target.value as DuesCycle)}
                    className="w-full rounded-xl px-2.5 py-2 text-xs font-semibold bk-pill focus:outline-none"
                  >
                    {Object.entries(DUES_CYCLE_LABELS).map(([k, lbl]) => (
                      <option key={k} value={k} className="text-slate-900">
                        {lbl}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                    Nominal (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={duesCycle === "none"}
                    value={duesCycle === "none" ? 0 : duesAmount}
                    onChange={(e) => setDuesAmount(Number(e.target.value))}
                    className="w-full rounded-xl px-2.5 py-2 text-xs font-mono-num font-bold bk-pill focus:outline-none disabled:opacity-50"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 3. Dompet Dinamis Awal (Unlimited) */}
          <section className="bk-card p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-extrabold">
                  3. Dompet / Penyimpanan Kas ({wallets.length} Dompet)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Bebas tambah berapa pun dompet (Tunai, banyak Bank, E-Wallet, QRIS).
                </p>
              </div>
              <button
                type="button"
                onClick={addDraftWallet}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Dompet</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {wallets.map((w, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bk-pill grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                >
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      required
                      value={w.name}
                      onChange={(e) => updateWallet(idx, { name: e.target.value })}
                      placeholder="Nama Dompet / Bank"
                      className="w-full rounded-lg px-2.5 py-1.5 text-xs font-bold bg-white dark:bg-slate-900 border border-orange-200 dark:border-slate-700"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <select
                      value={w.type}
                      onChange={(e) => updateWallet(idx, { type: e.target.value as WalletType })}
                      className="w-full rounded-lg px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-orange-200 dark:border-slate-700"
                    >
                      {Object.entries(WALLET_TYPE_LABELS).map(([k, lbl]) => (
                        <option key={k} value={k}>
                          {lbl}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      value={w.account_number}
                      onChange={(e) => updateWallet(idx, { account_number: e.target.value })}
                      placeholder="No Rek / HP"
                      className="w-full rounded-lg px-2.5 py-1.5 text-xs font-mono-num bg-white dark:bg-slate-900 border border-orange-200 dark:border-slate-700"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="number"
                      min={0}
                      value={w.opening_balance}
                      onChange={(e) =>
                        updateWallet(idx, { opening_balance: Number(e.target.value) || 0 })
                      }
                      placeholder="Saldo Awal"
                      className="w-full rounded-lg px-2.5 py-1.5 text-xs font-mono-num bg-white dark:bg-slate-900 border border-orange-200 dark:border-slate-700"
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      disabled={wallets.length <= 1}
                      onClick={() => removeWallet(idx)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/15 disabled:opacity-30 cursor-pointer"
                      title="Hapus Dompet"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <button
            type="submit"
            className="bk-btn-primary w-full py-3 rounded-xl text-sm cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-orange-500/20"
          >
            <Wallet className="w-4 h-4" />
            <span>Selesai & Buka Dashboard Organisasi</span>
          </button>
        </form>
      </div>
    </div>
  );
}
