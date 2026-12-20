"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Download, Landmark, Moon, ShieldCheck, Sun, Wallet } from "lucide-react";
import { downloadKwitansiPng } from "@/lib/kwitansi";
import { formatRupiah, WALLET_TYPE_LABELS } from "@/lib/presets";
import { useAppStore } from "@/lib/store";

export default function PublicPortalPage() {
  const params = useParams<{ slug: string }>();
  const { organizations, wallets, members, duesPayments, theme, toggleTheme } = useAppStore();

  const org = organizations.find((o) => o.slug === params?.slug) || organizations[0];
  const orgWallets = wallets.filter((w) => w.organization_id === org?.id && w.is_active);
  const orgMembers = members.filter((m) => m.organization_id === org?.id && m.is_active);
  const orgDues = duesPayments.filter((d) => d.organization_id === org?.id);
  const totalBalance = orgWallets.reduce((sum, w) => sum + w.current_balance, 0);

  if (!org) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <div className="bk-card p-6 max-w-sm space-y-3">
          <h1 className="font-display text-lg font-extrabold">Portal Tidak Ditemukan</h1>
          <Link href="/" className="bk-btn-primary inline-block px-4 py-2 rounded-xl text-xs">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-10">
      <header className="sticky top-0 z-30 border-b border-orange-200/80 dark:border-slate-800 bg-white/90 dark:bg-[#080C14]/90 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/app"
              className="w-8 h-8 rounded-xl bk-pill flex items-center justify-center shrink-0"
              title="Kembali"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <div className="font-display text-sm font-extrabold truncate">{org.name}</div>
              <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                Portal Transparansi Keuangan Anggota
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="w-8 h-8 rounded-full bk-pill flex items-center justify-center text-orange-600 dark:text-orange-400 cursor-pointer shrink-0"
            title="Ganti Tema"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-5 space-y-5">
        {/* Saldo Transparansi */}
        <section className="bk-card p-5 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300 text-[10.5px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Transparansi Real-Time • Data Sensitif Anggota Dilindungi</span>
          </div>
          <div>
            <div className="text-[11px] font-mono-num uppercase font-bold text-slate-500 dark:text-slate-400">
              Total Saldo Kas Organisasi
            </div>
            <div className="font-mono-num text-3xl font-extrabold text-orange-600 dark:text-orange-400 mt-0.5">
              {formatRupiah(totalBalance)}
            </div>
          </div>
        </section>

        {/* Tujuan Transfer / Dompet Pembayaran */}
        <section className="bk-card p-4 sm:p-5 space-y-3">
          <h2 className="font-display text-base font-extrabold flex items-center gap-2">
            <Landmark className="w-4 h-4 text-orange-600 dark:text-orange-400" />
            <span>Rekening & Dompet Resmi Pembayaran</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {orgWallets.map((w) => (
              <div key={w.id} className="p-3.5 rounded-xl bk-pill flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{w.name}</div>
                  <div className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 truncate">
                    {WALLET_TYPE_LABELS[w.type]} • {w.account_number}
                  </div>
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                    a.n. {w.account_holder}
                  </div>
                </div>
                <Wallet className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0" />
              </div>
            ))}
          </div>
        </section>

        {/* Status Iuran Anggota & Unduh Kwitansi Resmi */}
        <section className="bk-card p-4 sm:p-5 space-y-3">
          <h2 className="font-display text-base font-extrabold">
            Status Iuran & Unduh Kwitansi Resmi
          </h2>
          <div className="space-y-2">
            {orgMembers.map((m) => {
              const verified = orgDues.filter(
                (d) => d.member_id === m.id && d.status === "verified"
              );
              const totalPaid = verified.reduce((s, d) => s + d.paid_amount, 0);
              return (
                <div
                  key={m.id}
                  className="p-3.5 rounded-xl bk-pill flex items-center justify-between gap-3"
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
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Kwitansi</span>
                    </button>
                  ) : (
                    <span className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-[10.5px] font-mono-num font-bold text-slate-600 dark:text-slate-300 shrink-0">
                      Belum Lunas
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
