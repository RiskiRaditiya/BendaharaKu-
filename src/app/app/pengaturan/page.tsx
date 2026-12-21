"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Save, Trash2, Upload } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { processTransparentImageFile } from "@/lib/kwitansi";
import { DUES_CYCLE_LABELS } from "@/lib/presets";
import { useAppStore } from "@/lib/store";
import type { DuesCycle, MemberFieldsConfig, OrgSettings } from "@/lib/types";

const MEMBER_FIELD_LABELS: Array<{ key: keyof MemberFieldsConfig; label: string }> = [
  { key: "no_induk", label: "NIM / No. Induk" },
  { key: "divisi", label: "Divisi / Grup / RT" },
  { key: "jabatan", label: "Jabatan" },
  { key: "prodi_instansi", label: "Prodi / Instansi" },
  { key: "gender", label: "Jenis Kelamin" },
  { key: "birth_date", label: "Tanggal Lahir" },
  { key: "no_wa", label: "Nomor WhatsApp" },
  { key: "email", label: "Email (Auto-Reminder)" },
  { key: "address", label: "Alamat Rumah" },
];

export default function PengaturanPage() {
  const { activeOrg, updateOrgSettings } = useAppStore();
  const [draft, setDraft] = useState<OrgSettings | null>(activeOrg?.settings || null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (activeOrg) setDraft(activeOrg.settings);
  }, [activeOrg]);

  if (!activeOrg || !draft) {
    return (
      <AppShell title="Pengaturan Organisasi">
        <div className="bk-card p-6 text-center text-sm text-slate-500">
          Pilih organisasi terlebih dahulu.
        </div>
      </AppShell>
    );
  }

  const handleUploadAsset = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "stempel_url" | "ttd_url"
  ) => {
    const file = e.target.files?.[0];
    if (!file || !draft) return;
    try {
      const dataUrl = await processTransparentImageFile(file);
      setDraft({
        ...draft,
        kwitansi: { ...draft.kwitansi, [field]: dataUrl },
      });
    } catch {
      // ignore invalid file
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateOrgSettings(activeOrg.id, draft);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <AppShell
      title="Pengaturan Universal"
      subtitle={`${activeOrg.name} • Sesuaikan iuran, field anggota, modul, dan kwitansi`}
    >
      <form onSubmit={handleSave} className="space-y-4">
        {saved && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Pengaturan organisasi berhasil disimpan!</span>
          </div>
        )}

        {/* 1. Siklus Iuran */}
        <section className="bk-card p-4 sm:p-5 space-y-3">
          <h1 className="font-display text-base font-extrabold">1. Pengaturan Iuran Kas</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                Siklus Iuran
              </label>
              <select
                value={draft.dues_cycle}
                onChange={(e) =>
                  setDraft({ ...draft, dues_cycle: e.target.value as DuesCycle })
                }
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
                Nominal Iuran per Siklus (Rp)
              </label>
              <input
                type="number"
                min={0}
                disabled={draft.dues_cycle === "none"}
                value={draft.dues_cycle === "none" ? 0 : draft.dues_amount}
                onChange={(e) =>
                  setDraft({ ...draft, dues_amount: Number(e.target.value) || 0 })
                }
                className="w-full rounded-xl px-3 py-2 text-xs font-mono-num font-bold bk-pill focus:outline-none disabled:opacity-50"
              />
            </div>
          </div>
        </section>

        {/* 2. Field Anggota Opsional */}
        <section className="bk-card p-4 sm:p-5 space-y-3">
          <div>
            <h2 className="font-display text-base font-extrabold">
              2. Field Pendataan Anggota (Opsional)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Field wajib hanyalah Nama & Status Aktif. Centang field tambahan yang dibutuhkan
              organisasimu.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {MEMBER_FIELD_LABELS.map((item) => (
              <label
                key={item.key}
                className="p-3 rounded-xl bk-pill flex items-center gap-2 text-xs font-semibold cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={draft.member_fields[item.key]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      member_fields: {
                        ...draft.member_fields,
                        [item.key]: e.target.checked,
                      },
                    })
                  }
                  className="accent-orange-500 w-4 h-4"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </section>

        {/* 3. Modul Opsional */}
        <section className="bk-card p-4 sm:p-5 space-y-3">
          <h2 className="font-display text-base font-extrabold">3. Modul Aktif</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { key: "proker" as const, label: "Modul Kegiatan & Anggaran" },
              { key: "absensi" as const, label: "Modul Absensi & Kaderisasi" },
              { key: "public_portal" as const, label: "Portal Transparansi Anggota" },
            ].map((m) => (
              <label
                key={m.key}
                className="p-3 rounded-xl bk-pill flex items-center gap-2 text-xs font-bold cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={draft.modules[m.key]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      modules: { ...draft.modules, [m.key]: e.target.checked },
                    })
                  }
                  className="accent-orange-500 w-4 h-4"
                />
                <span>{m.label}</span>
              </label>
            ))}
          </div>
        </section>

        {/* 4. Pengaturan Kwitansi Resmi */}
        <section className="bk-card p-4 sm:p-5 space-y-3">
          <h2 className="font-display text-base font-extrabold">
            4. Kop & Penandatangan Kwitansi Resmi
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                Nama Kop Organisasi
              </label>
              <input
                type="text"
                value={draft.kwitansi.org_name}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    kwitansi: { ...draft.kwitansi, org_name: e.target.value },
                  })
                }
                className="w-full rounded-xl px-3 py-2 text-xs font-semibold bk-pill focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                Subjudul Kop
              </label>
              <input
                type="text"
                value={draft.kwitansi.org_subtitle}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    kwitansi: { ...draft.kwitansi, org_subtitle: e.target.value },
                  })
                }
                className="w-full rounded-xl px-3 py-2 text-xs bk-pill focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                Nama Bendahara
              </label>
              <input
                type="text"
                value={draft.kwitansi.nama_ttd}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    kwitansi: { ...draft.kwitansi, nama_ttd: e.target.value },
                  })
                }
                className="w-full rounded-xl px-3 py-2 text-xs font-semibold bk-pill focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                Jabatan & Kota
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={draft.kwitansi.jabatan_ttd}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      kwitansi: { ...draft.kwitansi, jabatan_ttd: e.target.value },
                    })
                  }
                  placeholder="Bendahara Umum"
                  className="w-full rounded-xl px-3 py-2 text-xs bk-pill focus:outline-none"
                />
                <input
                  type="text"
                  value={draft.kwitansi.kota}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      kwitansi: { ...draft.kwitansi, kota: e.target.value },
                    })
                  }
                  placeholder="Jakarta"
                  className="w-full rounded-xl px-3 py-2 text-xs bk-pill focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3 rounded-xl bk-pill space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  Stempel Organisasi
                </span>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.kwitansi.use_stempel}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        kwitansi: { ...draft.kwitansi, use_stempel: e.target.checked },
                      })
                    }
                    className="accent-orange-500"
                  />
                  <span>Tampilkan</span>
                </label>
              </div>
              <div className="h-16 rounded-lg bg-white border border-dashed border-slate-300 flex items-center justify-center p-1.5">
                {draft.kwitansi.stempel_url ? (
                  <img
                    src={draft.kwitansi.stempel_url}
                    alt="Stempel"
                    className="max-h-14 object-contain"
                  />
                ) : (
                  <span className="text-[10.5px] text-slate-400 italic">Belum ada stempel</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 py-1.5 px-2.5 rounded-lg bg-orange-500/15 text-orange-600 dark:text-orange-400 text-[11px] font-bold text-center cursor-pointer inline-flex items-center justify-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Stempel</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => handleUploadAsset(e, "stempel_url")}
                    className="hidden"
                  />
                </label>
                {draft.kwitansi.stempel_url && (
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({ ...draft, kwitansi: { ...draft.kwitansi, stempel_url: "" } })
                    }
                    className="p-1.5 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 cursor-pointer"
                    title="Hapus Stempel"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="p-3 rounded-xl bk-pill space-y-2">
              <span className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Tanda Tangan Bendahara (Opsional)
              </span>
              <div className="h-16 rounded-lg bg-white border border-dashed border-slate-300 flex items-center justify-center p-1.5">
                {draft.kwitansi.ttd_url ? (
                  <img
                    src={draft.kwitansi.ttd_url}
                    alt="TTD"
                    className="max-h-14 object-contain"
                  />
                ) : (
                  <span className="text-[10.5px] text-slate-400 italic">Area TTD kosong</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1 py-1.5 px-2.5 rounded-lg bg-orange-500/15 text-orange-600 dark:text-orange-400 text-[11px] font-bold text-center cursor-pointer inline-flex items-center justify-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload TTD</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => handleUploadAsset(e, "ttd_url")}
                    className="hidden"
                  />
                </label>
                {draft.kwitansi.ttd_url && (
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({ ...draft, kwitansi: { ...draft.kwitansi, ttd_url: "" } })
                    }
                    className="p-1.5 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 cursor-pointer"
                    title="Kosongkan TTD"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        <button
          type="submit"
          className="bk-btn-primary w-full py-3 rounded-xl text-sm cursor-pointer flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>Simpan Semua Pengaturan</span>
        </button>
      </form>
    </AppShell>
  );
}
