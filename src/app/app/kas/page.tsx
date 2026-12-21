"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Copy, Download, FileText, Mail, MessageCircle, Plus, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { RupiahInput } from "@/components/RupiahInput";
import { downloadKwitansiPng, terbilangRupiah, type KwitansiPayload } from "@/lib/kwitansi";
import { CONTACT_WA_DISPLAY, DUES_CYCLE_LABELS, formatRupiah } from "@/lib/presets";
import { useAppStore } from "@/lib/store";
import type { MemberRecord } from "@/lib/types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export default function KasPage() {
  const { activeOrg, activeMembers, activeDues, activeWallets, recordDuesPayment } = useAppStore();
  const [payModal, setPayModal] = useState<{ member: MemberRecord; label: string } | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [walletId, setWalletId] = useState("");
  const [kwitansiModal, setKwitansiModal] = useState<KwitansiPayload | null>(null);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [reminderTab, setReminderTab] = useState<"wa" | "email">("wa");
  const [copiedId, setCopiedId] = useState("");

  const activeOnlyMembers = useMemo(
    () => activeMembers.filter((m) => m.is_active),
    [activeMembers]
  );
  const enabledWallets = useMemo(
    () => activeWallets.filter((w) => w.is_active),
    [activeWallets]
  );

  const nominal = activeOrg?.settings.dues_amount || 10000;
  const cycle = activeOrg?.settings.dues_cycle || "monthly";
  const periodLabels =
    cycle === "semester" ? ["Smt 1", "Smt 2"] : cycle === "weekly" ? ["M1", "M2", "M3", "M4"] : MONTHS;

  const openPayModal = (member: MemberRecord, label: string) => {
    const existing = activeDues.find(
      (d) => d.member_id === member.id && d.period_label === label
    );
    const remaining = Math.max(0, nominal - (existing?.paid_amount || 0));
    setPayAmount(String(remaining || nominal));
    setWalletId(enabledWallets[0]?.id || "");
    setPayModal({ member, label });
  };

  const handleConfirmPay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payModal || !walletId) return;
    recordDuesPayment({
      member_id: payModal.member.id,
      period_year: 2026,
      period_label: payModal.label,
      paid_amount: Number(payAmount) || 0,
      target_amount: nominal,
      wallet_id: walletId,
    });
    setPayModal(null);
  };

  const openKwitansi = (member: MemberRecord) => {
    const paid = activeDues.filter(
      (d) => d.member_id === member.id && d.status === "verified"
    );
    if (paid.length === 0) return;
    const total = paid.reduce((sum, d) => sum + d.paid_amount, 0);
    setKwitansiModal({
      noKwitansi: `KWT/2026/${(activeOrg?.slug || "ORG").toUpperCase().slice(0, 6)}/${member.id.toUpperCase()}`,
      memberName: member.full_name,
      noInduk: member.no_induk || "-",
      divisi: member.divisi || "-",
      jabatan: member.jabatan || "Anggota",
      year: 2026,
      paidLabels: paid.map((p) => p.period_label),
      totalAmount: total,
      tanggalCetak: new Date().toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }),
    });
  };

  return (
    <AppShell
      title="Iuran Kas & Kwitansi"
      subtitle={`${DUES_CYCLE_LABELS[cycle]} • ${formatRupiah(nominal)} per periode`}
    >
      {cycle === "none" ? (
        <div className="bk-card p-6 text-center space-y-2">
          <h1 className="font-display text-base font-extrabold">
            Mode Iuran Sukarela Aktif
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Organisasi ini diatur tanpa iuran wajib. Kamu bisa mengaktifkan siklus kas kapan
            saja di menu Pengaturan.
          </p>
        </div>
      ) : (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono-num font-bold text-slate-500 dark:text-slate-400">
              {activeOnlyMembers.length} Anggota Aktif
            </span>
            <button
              type="button"
              onClick={() => setShowReminderModal(true)}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Pengingat WA & Email</span>
            </button>
          </div>
          {activeOnlyMembers.map((m) => {
            const memberDues = activeDues.filter((d) => d.member_id === m.id);
            const verifiedCount = memberDues.filter((d) => d.status === "verified").length;
            const partialCount = memberDues.filter((d) => d.status === "partial").length;

            return (
              <div key={m.id} className="bk-card p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold truncate">{m.full_name}</h3>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num truncate">
                      {m.divisi || "-"} • {verifiedCount}/{periodLabels.length} Lunas
                      {partialCount > 0 ? ` • ${partialCount} Cicilan` : ""}
                    </div>
                  </div>
                  {verifiedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => openKwitansi(m)}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Kwitansi</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                  {periodLabels.map((lbl) => {
                    const rec = memberDues.find((d) => d.period_label === lbl);
                    const isLunas = rec?.status === "verified";
                    const isPartial = rec?.status === "partial";
                    return (
                      <button
                        key={lbl}
                        type="button"
                        disabled={isLunas}
                        onClick={() => openPayModal(m, lbl)}
                        className={`p-2 rounded-xl border text-center font-mono-num text-[11px] font-bold transition-all ${
                          isLunas
                            ? "bg-emerald-100 border-emerald-300 text-emerald-800 dark:bg-emerald-500/15 dark:border-emerald-500/35 dark:text-emerald-300 cursor-default"
                            : isPartial
                            ? "bg-amber-100 border-amber-300 text-amber-800 dark:bg-amber-500/15 dark:border-amber-500/35 dark:text-amber-300 cursor-pointer"
                            : "bk-pill text-slate-600 dark:text-slate-300 hover:border-orange-500 cursor-pointer"
                        }`}
                      >
                        <div>{lbl}</div>
                        <div className="text-[9.5px] font-sans mt-0.5">
                          {isLunas
                            ? "Lunas"
                            : isPartial
                            ? `${Math.round((rec.paid_amount / 1000) * 10) / 10}rb`
                            : "+ Bayar"}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Modal Input Bayar / Cicilan */}
      {payModal && (
        <div
          onClick={(e) => e.target === e.currentTarget && setPayModal(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bk-card w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-extrabold">
                  Catat Iuran / Cicilan
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {payModal.member.full_name} • Periode {payModal.label}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayModal(null)}
                className="w-8 h-8 rounded-full bk-pill flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmPay} className="space-y-3">
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Masuk ke Dompet
                </label>
                <select
                  value={walletId}
                  onChange={(e) => setWalletId(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs font-semibold bk-pill focus:outline-none"
                >
                  {enabledWallets.map((w) => (
                    <option key={w.id} value={w.id} className="text-slate-900">
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Nominal Dibayar (Bisa Cicil &lt; {formatRupiah(nominal)})
                </label>
                <RupiahInput
                  required
                  value={payAmount}
                  onChange={(num) => setPayAmount(num > 0 ? String(num) : "")}
                  className="w-full rounded-xl px-3 py-2 text-sm font-mono-num font-bold bk-pill focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="bk-btn-primary w-full py-2.5 rounded-xl text-xs cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Simpan Pembayaran</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Preview Kwitansi Resmi Custom */}
      {kwitansiModal && activeOrg && (
        <div
          onClick={(e) => e.target === e.currentTarget && setKwitansiModal(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3.5 overflow-y-auto"
        >
          <div className="bk-card w-full max-w-md p-4 sm:p-5 space-y-3.5 my-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span className="font-display text-sm font-extrabold">
                  Kwitansi Resmi Iuran Kas
                </span>
              </div>
              <button
                type="button"
                onClick={() => setKwitansiModal(null)}
                className="w-8 h-8 rounded-full bk-pill flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-white text-slate-900 rounded-xl p-4 border border-slate-200 border-t-4 border-t-orange-500 space-y-3 text-xs">
              <div className="border-b-2 border-orange-500 pb-2.5 flex justify-between gap-2">
                <div>
                  <div className="text-[10px] font-black text-orange-600 uppercase">
                    {activeOrg.settings.kwitansi.org_name || activeOrg.name}
                  </div>
                  <div className="text-[9.5px] text-slate-500">
                    {activeOrg.settings.kwitansi.org_subtitle}
                  </div>
                  <div className="text-sm font-extrabold mt-0.5">KWITANSI RESMI IURAN KAS</div>
                </div>
                <div className="text-right font-mono-num text-[9.5px] text-slate-500 shrink-0">
                  <div className="font-bold text-slate-800">{kwitansiModal.noKwitansi}</div>
                  <div>{kwitansiModal.tanggalCetak}</div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Sudah Terima Dari</span>
                  <span className="font-bold">{kwitansiModal.memberName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Periode Lunas</span>
                  <span className="font-mono-num font-bold text-emerald-700">
                    {kwitansiModal.paidLabels.join(", ")}
                  </span>
                </div>
              </div>

              <div className="bg-slate-100 rounded-xl p-3 border border-slate-200 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-[10.5px] font-bold text-slate-600">TOTAL TERBAYAR</span>
                  <span className="font-mono-num text-base font-extrabold text-emerald-700">
                    {formatRupiah(kwitansiModal.totalAmount)}
                  </span>
                </div>
                <div className="text-[10px] italic text-slate-500 border-t border-slate-200 pt-1">
                  Terbilang: <strong className="not-italic text-slate-800">{terbilangRupiah(kwitansiModal.totalAmount)}</strong>
                </div>
              </div>

              <div className="pt-2 border-t border-dashed border-slate-300 flex items-end justify-between gap-2">
                <div className="text-[9.5px] text-slate-500">
                  <span className="inline-block px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                    LUNAS TERVERIFIKASI
                  </span>
                  <div className="mt-1">Sah melalui BendaharaKu</div>
                </div>
                <div className="text-center text-[10px] min-w-[130px]">
                  <div className="text-slate-500">
                    {activeOrg.settings.kwitansi.kota}, {kwitansiModal.tanggalCetak}
                  </div>
                  <div className="font-bold">{activeOrg.settings.kwitansi.jabatan_ttd}</div>
                  <div className="relative h-14 my-1 flex items-center justify-center">
                    {activeOrg.settings.kwitansi.ttd_url && (
                      <img
                        src={activeOrg.settings.kwitansi.ttd_url}
                        alt="TTD"
                        className="max-h-12 object-contain mix-blend-multiply"
                      />
                    )}
                    {activeOrg.settings.kwitansi.use_stempel &&
                      activeOrg.settings.kwitansi.stempel_url && (
                        <img
                          src={activeOrg.settings.kwitansi.stempel_url}
                          alt="Stempel"
                          className="absolute left-1/2 top-1/2 -translate-x-2/3 -translate-y-1/2 max-h-14 opacity-90 mix-blend-multiply pointer-events-none"
                        />
                      )}
                  </div>
                  <div className="font-extrabold underline">
                    {activeOrg.settings.kwitansi.nama_ttd || "Bendahara Umum"}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => downloadKwitansiPng(kwitansiModal, activeOrg.settings.kwitansi)}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Kwitansi PNG HD</span>
            </button>
          </div>
        </div>
      )}

      {/* Modal Auto-Reminder WA & Email */}
      {showReminderModal && activeOrg && (
        <div
          onClick={(e) => e.target === e.currentTarget && setShowReminderModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bk-card w-full max-w-md p-5 space-y-3.5 my-auto">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-extrabold">Pengingat Iuran Kas</h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Kirim pesan formal WhatsApp atau lihat contoh email otomatis.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReminderModal(false)}
                className="w-8 h-8 rounded-full bk-pill flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bk-pill">
              <button
                type="button"
                onClick={() => setReminderTab("wa")}
                className={`py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  reminderTab === "wa" ? "bk-btn-primary" : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={() => setReminderTab("email")}
                className={`py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  reminderTab === "email" ? "bk-btn-primary" : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Pratinjau Email</span>
              </button>
            </div>

            {reminderTab === "wa" ? (
              <div className="space-y-2.5">
                <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 text-[11px] text-amber-800 dark:text-amber-300">
                  Catatan Mode Demo: seluruh tombol WA diarahkan aman ke nomor demo{" "}
                  <strong className="font-mono-num">{CONTACT_WA_DISPLAY}</strong> agar tidak
                  mengirim pesan ke nomor orang lain.
                </div>
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {activeOnlyMembers.map((m) => {
                    const paidCount = activeDues.filter(
                      (d) => d.member_id === m.id && d.status === "verified"
                    ).length;
                    const unpaidCount = Math.max(0, 3 - paidCount);
                    const msg = `Assalamu'alaikum / Halo ${m.full_name}, izin mengingatkan iuran kas ${activeOrg.name} sebesar ${formatRupiah(
                      Math.max(1, unpaidCount) * nominal
                    )}. Pembayaran dapat dilakukan melalui rekening resmi di portal ${activeOrg.name}. Terima kasih.`;
                    const waUrl = m.no_wa
                      ? `https://wa.me/${m.no_wa.replace(/[^\d]/g, "")}?text=${encodeURIComponent(msg)}`
                      : "";
                    return (
                      <div key={m.id} className="p-3 rounded-xl bk-pill flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{m.full_name}</div>
                          <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                            {paidCount} periode lunas
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(msg);
                              setCopiedId(m.id);
                              setTimeout(() => setCopiedId(""), 1500);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                            <span>{copiedId === m.id ? "Tersalin" : "Salin"}</span>
                          </button>
                          {waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[10.5px] font-bold inline-flex items-center gap-1"
                            >
                              <MessageCircle className="w-3 h-3" />
                              <span>WA</span>
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 text-[11px] text-emerald-800 dark:text-emerald-300">
                  Pada versi aktif (non-demo), email pengingat formal seperti di bawah ini bisa
                  dijadwalkan otomatis terkirim setiap minggu ke seluruh anggota.
                </div>
                <div className="bg-white text-slate-900 rounded-xl p-4 border border-slate-200 border-t-4 border-t-emerald-600 space-y-2.5 text-[11px]">
                  <div className="border-b border-slate-200 pb-2">
                    <div className="text-[10px] font-extrabold text-emerald-700 uppercase">
                      {activeOrg.settings.kwitansi.org_name || activeOrg.name}
                    </div>
                    <div className="text-[9.5px] text-slate-500">
                      {activeOrg.settings.kwitansi.org_subtitle}
                    </div>
                  </div>
                  <p className="leading-relaxed">
                    Assalamu&apos;alaikum warahmatullahi wabarakatuh,
                    <br />
                    Dengan hormat, kami izin menyampaikan pengingat iuran kas periode berjalan
                    dengan rincian sebagai berikut:
                  </p>
                  <div className="rounded-lg border border-slate-200 divide-y divide-slate-200 text-[10.5px]">
                    <div className="px-2.5 py-1.5 flex justify-between"><span className="text-slate-500">Nama</span><strong>{activeOnlyMembers[0]?.full_name || "Nama Anggota"}</strong></div>
                    <div className="px-2.5 py-1.5 flex justify-between"><span className="text-slate-500">Bulan Belum Lunas</span><strong>Nov, Des (2 bulan)</strong></div>
                    <div className="px-2.5 py-1.5 flex justify-between bg-emerald-50"><span className="font-bold text-emerald-800">Total Nominal</span><strong className="font-mono-num text-emerald-800">{formatRupiah(nominal * 2)}</strong></div>
                  </div>
                  <div className="pt-1 text-center">
                    <span className="inline-block px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-[10.5px]">
                      Buka Portal Pembayaran Kas
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
