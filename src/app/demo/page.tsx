"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Landmark,
  MessageCircle,
  Moon,
  Plus,
  QrCode,
  Smartphone,
  Sun,
  Trash2,
  Wallet,
} from "lucide-react";
import {
  buildWaOrderLink,
  DUES_CYCLE_LABELS,
  formatRupiah,
  ORG_PRESETS,
  WALLET_CARD_CLASS,
  WALLET_TYPE_LABELS,
} from "@/lib/presets";
import { RupiahInput } from "@/components/RupiahInput";
import { TransitionOverlay } from "@/components/TransitionOverlay";
import { useAppStore } from "@/lib/store";
import type { DuesCycle, OrgType, WalletType } from "@/lib/types";

interface CustomWalletDraft {
  name: string;
  type: WalletType;
  account_number: string;
  account_holder: string;
  opening_balance: number;
}

function WalletIcon({ type }: { type: WalletType }) {
  if (type === "bank") return <Landmark className="w-4 h-4" />;
  if (type === "ewallet") return <Smartphone className="w-4 h-4" />;
  if (type === "qris") return <QrCode className="w-4 h-4" />;
  return <Wallet className="w-4 h-4" />;
}

function DemoPickerInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTemplate = (searchParams.get("template") as OrgType) || "ormawa";
  const validInitial: OrgType = ORG_PRESETS.some((p) => p.id === initialTemplate)
    ? initialTemplate
    : "ormawa";

  const { launchPresetDemo, createOrganization, theme, toggleTheme } = useAppStore();

  const [selectedId, setSelectedId] = useState<OrgType>(validInitial);
  const [walletCount, setWalletCount] = useState<number>(4);
  const [enteringMsg, setEnteringMsg] = useState("");

  // Custom template editable fields (pre-filled with examples so user doesn't have to type from scratch)
  const [customOrgName, setCustomOrgName] = useState("Karang Taruna Tunas Bangsa");
  const [customDuesCycle, setCustomDuesCycle] = useState<DuesCycle>("monthly");
  const [customDuesAmount, setCustomDuesAmount] = useState(15000);
  const [customWallets, setCustomWallets] = useState<CustomWalletDraft[]>(
    ORG_PRESETS.find((p) => p.id === "custom")?.suggestedWallets || []
  );

  const activePreset = ORG_PRESETS.find((p) => p.id === selectedId) || ORG_PRESETS[0];
  const maxPresetWallets = activePreset.suggestedWallets.length;
  const effectiveWalletCount = Math.min(walletCount, maxPresetWallets);
  const previewWallets =
    selectedId === "custom"
      ? customWallets
      : activePreset.suggestedWallets.slice(0, effectiveWalletCount);

  const handleStartDemo = () => {
    setEnteringMsg(`Menyiapkan Demo ${activePreset.shortLabel}...`);
    setTimeout(() => {
      if (selectedId === "custom") {
        const created = createOrganization({
          name: customOrgName.trim() || "Organisasi Custom Demo",
          slug: "custom-demo-" + Date.now().toString().slice(-4),
          org_type: "custom",
          settings: {
            dues_cycle: customDuesCycle,
            dues_amount: customDuesCycle === "none" ? 0 : Number(customDuesAmount) || 0,
            modules: { proker: true, absensi: false, public_portal: true },
            member_fields: activePreset.memberFields,
            kwitansi: {
              org_name: (customOrgName.trim() || "ORGANISASI CUSTOM").toUpperCase(),
              org_subtitle: "Biro Bendahara Umum",
              kota: "Jakarta",
              jabatan_ttd: "Bendahara Umum",
              nama_ttd: "Bendahara Demo",
              nim_ttd: "",
              use_stempel: true,
              stempel_url: "",
              ttd_url: "",
            },
          },
          initialWallets: customWallets,
        });
        router.push(`/o/${created.slug}`);
        return;
      }

      const slug = launchPresetDemo(selectedId, effectiveWalletCount);
      router.push(`/o/${slug}`);
    }, 420);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b border-orange-200/80 dark:border-slate-800 bg-white/90 dark:bg-[#080C14]/90 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bk-pill text-xs font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </Link>
          <span className="font-display text-sm font-extrabold">Pilih Template Mode Demo</span>
          <button
            type="button"
            onClick={toggleTheme}
            className="w-8 h-8 rounded-full bk-pill flex items-center justify-center text-orange-600 dark:text-orange-400 cursor-pointer"
            title="Ganti Tema"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <main className="max-w-4xl w-full mx-auto px-4 py-6 space-y-5 flex-1">
        {/* Step 1: Pilih Template */}
        <section className="bk-card p-4 sm:p-5 space-y-3.5">
          <div>
            <div className="text-[10.5px] font-mono-num uppercase font-bold text-orange-600 dark:text-orange-400">
              LANGKAH 1
            </div>
            <h1 className="font-display text-lg sm:text-xl font-extrabold">
              Mau Coba Template Organisasi yang Mana?
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Data contoh sudah diisi otomatis, jadi kamu bisa langsung masuk tanpa mengetik dari
              awal.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {ORG_PRESETS.map((p) => {
              const active = selectedId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(p.id);
                    setWalletCount(Math.min(4, p.suggestedWallets.length));
                  }}
                  className={`p-3.5 rounded-2xl text-left border-2 transition-all cursor-pointer ${
                    active
                      ? "border-orange-500 bg-orange-50 dark:bg-orange-500/15 shadow-sm"
                      : "border-orange-200/70 dark:border-slate-800 hover:border-orange-400 bg-white dark:bg-[#0F1623]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-extrabold text-sm">{p.shortLabel}</span>
                    {active && (
                      <span className="w-5 h-5 rounded-full bk-btn-primary flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 text-white" />
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-mono-num font-bold text-orange-600 dark:text-orange-400 mt-1">
                    {p.duesLabel}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                    {p.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 2: Pilih Jumlah Dompet / Edit Custom */}
        <section className="bk-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <div className="text-[10.5px] font-mono-num uppercase font-bold text-orange-600 dark:text-orange-400">
                LANGKAH 2
              </div>
              <h2 className="font-display text-base sm:text-lg font-extrabold">
                {selectedId === "custom"
                  ? "Atur Nama & Dompet Custom Sesukamu"
                  : `Pilih Jumlah Contoh Dompet (${effectiveWalletCount} Dompet Aktif)`}
              </h2>
            </div>

            {selectedId !== "custom" ? (
              <div className="flex items-center gap-1.5 flex-wrap">
                {[2, 3, 4, 5].map((cnt) => {
                  const disabled = cnt > maxPresetWallets;
                  if (disabled) return null;
                  const active = effectiveWalletCount === cnt;
                  return (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setWalletCount(cnt)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono-num font-bold cursor-pointer transition-all ${
                        active
                          ? "bk-btn-primary"
                          : "bk-pill text-slate-700 dark:text-slate-200 hover:border-orange-400"
                      }`}
                    >
                      {cnt} Dompet
                    </button>
                  );
                })}
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setCustomWallets((prev) => [
                    ...prev,
                    {
                      name: "Bank / E-Wallet Baru",
                      type: "bank",
                      account_number: "0001234567",
                      account_holder: "Bendahara",
                      opening_balance: 500000,
                    },
                  ])
                }
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer self-start"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Dompet</span>
              </button>
            )}
          </div>

          {selectedId === "custom" ? (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                    Nama Organisasi
                  </label>
                  <input
                    type="text"
                    value={customOrgName}
                    onChange={(e) => setCustomOrgName(e.target.value)}
                    className="w-full rounded-xl px-3 py-2 text-xs font-bold bk-pill focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                    Siklus Iuran
                  </label>
                  <select
                    value={customDuesCycle}
                    onChange={(e) => setCustomDuesCycle(e.target.value as DuesCycle)}
                    className="w-full rounded-xl px-3 py-2 text-xs font-semibold bk-pill focus:outline-none"
                  >
                    {Object.entries(DUES_CYCLE_LABELS).map(([k, lbl]) => (
                      <option key={k} value={k} className="text-slate-900">
                        {lbl}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                    Nominal Iuran (Rp)
                  </label>
                  <RupiahInput
                    disabled={customDuesCycle === "none"}
                    value={customDuesCycle === "none" ? 0 : customDuesAmount}
                    onChange={(num) => setCustomDuesAmount(num)}
                    className="w-full rounded-xl px-3 py-2 text-xs font-mono-num font-bold bk-pill focus:outline-none disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="space-y-2">
                {customWallets.map((w, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bk-pill grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                  >
                    <input
                      type="text"
                      value={w.name}
                      onChange={(e) =>
                        setCustomWallets((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item))
                        )
                      }
                      className="sm:col-span-5 rounded-lg px-2.5 py-1.5 text-xs font-bold bg-white dark:bg-slate-900 border border-orange-200 dark:border-slate-700"
                    />
                    <select
                      value={w.type}
                      onChange={(e) =>
                        setCustomWallets((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, type: e.target.value as WalletType } : item
                          )
                        )
                      }
                      className="sm:col-span-3 rounded-lg px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-orange-200 dark:border-slate-700"
                    >
                      {Object.entries(WALLET_TYPE_LABELS).map(([k, lbl]) => (
                        <option key={k} value={k}>
                          {lbl}
                        </option>
                      ))}
                    </select>
                    <RupiahInput
                      value={w.opening_balance}
                      onChange={(num) =>
                        setCustomWallets((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, opening_balance: num }
                              : item
                          )
                        )
                      }
                      className="sm:col-span-3 rounded-lg px-2.5 py-1.5 text-xs font-mono-num font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                    />
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        disabled={customWallets.length <= 1}
                        onClick={() =>
                          setCustomWallets((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="p-1.5 rounded-lg text-rose-500 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {previewWallets.map((w, idx) => (
                <div
                  key={idx}
                  className={`${WALLET_CARD_CLASS[w.type]} p-3.5 flex items-center justify-between gap-2`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-white/80 dark:bg-slate-900/70 flex items-center justify-center shrink-0">
                      <WalletIcon type={w.type} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold truncate">{w.name}</div>
                      <div className="text-[10.5px] text-slate-600 dark:text-slate-300 font-mono-num truncate">
                        {WALLET_TYPE_LABELS[w.type]}
                      </div>
                    </div>
                  </div>
                  <div className="font-mono-num text-xs font-extrabold shrink-0">
                    {formatRupiah(w.opening_balance)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* CTA Masuk Dashboard User Demo */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <button
            type="button"
            onClick={handleStartDemo}
            className="bk-btn-primary flex-1 py-3.5 px-5 rounded-xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Masuk ke Dashboard User ({activePreset.shortLabel})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href={buildWaOrderLink(activePreset.label)}
            target="_blank"
            rel="noopener noreferrer"
            className="py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Konsultasi Penyesuaian</span>
          </a>
        </div>
      </main>
      <TransitionOverlay show={Boolean(enteringMsg)} message={enteringMsg} />
    </div>
  );
}

export default function DemoPage() {
  return (
    <Suspense fallback={<div className="min-h-screen p-8 text-center text-xs">Memuat pilihan demo...</div>}>
      <DemoPickerInner />
    </Suspense>
  );
}
