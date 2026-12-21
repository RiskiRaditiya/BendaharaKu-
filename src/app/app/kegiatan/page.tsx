"use client";

import React, { useState } from "react";
import { CalendarDays, CheckSquare, Plus, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { RupiahInput } from "@/components/RupiahInput";
import { formatRupiah } from "@/lib/presets";
import { useAppStore } from "@/lib/store";
import type { AttendanceRecord } from "@/lib/types";

export default function KegiatanPage() {
  const {
    user,
    activeOrg,
    activeActivities,
    activeMembers,
    activeAttendance,
    addActivity,
    setAttendanceStatus,
  } = useAppStore();

  const isInternal = user?.role === "internal";
  const [selectedActId, setSelectedActId] = useState(activeActivities[0]?.id || "");
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [jenis, setJenis] = useState<"Program Kerja" | "Agenda Kerja">("Program Kerja");
  const [divisi, setDivisi] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [rab, setRab] = useState("0");

  const activeOnlyMembers = activeMembers.filter((m) => m.is_active);
  const currentActId = selectedActId || activeActivities[0]?.id || "";

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addActivity({
      name,
      jenis,
      divisi,
      estimated_date: date,
      target_peserta: "Semua",
      rab_total: isInternal ? 0 : Number(rab) || 0,
    });
    setName("");
    setDivisi("");
    setRab("0");
    setShowAdd(false);
  };

  return (
    <AppShell
      title="Kegiatan & Absensi"
      subtitle={`${activeOrg?.name || "Organisasi"} • Proker, Agenda & Kehadiran Pengurus`}
    >
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-display text-base sm:text-lg font-extrabold">
          Daftar Kegiatan ({activeActivities.length})
        </h1>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="bk-btn-primary px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showAdd ? "Tutup" : "Tambah Kegiatan"}</span>
        </button>
      </div>

      {showAdd && (
        <section className="bk-card p-4 sm:p-5 space-y-3">
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                Nama Kegiatan
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Rapat Kerja / Kajian Bulanan"
                className="w-full rounded-xl px-3 py-2 text-xs font-semibold bk-pill focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                Jenis
              </label>
              <select
                value={jenis}
                onChange={(e) => setJenis(e.target.value as "Program Kerja" | "Agenda Kerja")}
                className="w-full rounded-xl px-3 py-2 text-xs font-semibold bk-pill focus:outline-none"
              >
                <option value="Program Kerja">Program Kerja</option>
                <option value="Agenda Kerja">Agenda Kerja</option>
              </select>
            </div>
            <div>
              <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                Divisi Penyelenggara
              </label>
              <input
                type="text"
                value={divisi}
                onChange={(e) => setDivisi(e.target.value)}
                placeholder="Contoh: Departemen Kaderisasi"
                className="w-full rounded-xl px-3 py-2 text-xs bk-pill focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                Estimasi Tanggal
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl px-3 py-2 text-xs bk-pill focus:outline-none"
              />
            </div>

            {!isInternal ? (
              <div className="sm:col-span-2">
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Estimasi Anggaran / RAB (Rp)
                </label>
                <RupiahInput
                  value={rab}
                  onChange={(num) => setRab(String(num))}
                  placeholder="0"
                  className="w-full rounded-xl px-3 py-2 text-xs font-mono-num font-bold bk-pill focus:outline-none"
                />
              </div>
            ) : (
              <div className="sm:col-span-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-[11px] text-amber-800 dark:text-amber-300 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>RAB otomatis terkunci Rp 0 untuk akun Kaderisasi / Internal.</span>
              </div>
            )}

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="bk-btn-primary w-full py-2.5 rounded-xl text-xs cursor-pointer"
              >
                Simpan Kegiatan
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Activity Chips */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {activeActivities.map((act) => {
          const isSel = act.id === currentActId;
          return (
            <button
              key={act.id}
              type="button"
              onClick={() => setSelectedActId(act.id)}
              className={`p-3.5 rounded-2xl text-left border transition-all cursor-pointer ${
                isSel
                  ? "border-orange-500 bg-orange-50 dark:bg-orange-500/15"
                  : "bk-card hover:border-orange-400"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm truncate">{act.name}</span>
                <span className="px-2 py-0.5 rounded-md bk-pill text-[10px] font-mono-num font-bold shrink-0">
                  {act.jenis}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 truncate">
                  <CalendarDays className="w-3.5 h-3.5" />
                  {act.estimated_date} • {act.divisi}
                </span>
                {!isInternal && (
                  <span className="font-mono-num font-bold text-orange-600 dark:text-orange-400 shrink-0">
                    RAB {formatRupiah(act.rab_total)}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Checklist Absensi */}
      {currentActId && activeOrg?.settings.modules.absensi && (
        <section className="bk-card p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-orange-600 dark:text-orange-400" />
            <h2 className="font-display text-sm sm:text-base font-extrabold">
              Absensi Pengurus Aktif
            </h2>
          </div>

          <div className="space-y-2">
            {activeOnlyMembers.map((m) => {
              const rec = activeAttendance.find(
                (a) => a.activity_id === currentActId && a.member_id === m.id
              );
              const statuses: Array<{ key: AttendanceRecord["status"]; label: string; cls: string }> = [
                { key: "hadir_wajib", label: "Wajib", cls: "bg-emerald-600 text-white" },
                { key: "hadir_sunnah", label: "Sunnah", cls: "bg-sky-600 text-white" },
                { key: "izin", label: "Izin", cls: "bg-amber-600 text-white" },
                { key: "alfa", label: "Alfa", cls: "bg-rose-600 text-white" },
              ];
              return (
                <div
                  key={m.id}
                  className="p-3 rounded-xl bk-pill flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{m.full_name}</div>
                    <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                      {m.divisi || "-"}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-1 shrink-0">
                    {statuses.map((st) => {
                      const active = rec?.status === st.key;
                      return (
                        <button
                          key={st.key}
                          type="button"
                          onClick={() => setAttendanceStatus(currentActId, m.id, st.key)}
                          className={`px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold cursor-pointer transition-all ${
                            active
                              ? st.cls
                              : "bg-white dark:bg-slate-900 border border-orange-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </AppShell>
  );
}
