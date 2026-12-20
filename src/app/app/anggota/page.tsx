"use client";

import React, { useMemo, useState } from "react";
import { Archive, Plus, RotateCcw, Search, UserCheck, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAppStore } from "@/lib/store";

function extractAngkatan(noInduk: string): string {
  const m = String(noInduk || "").trim().match(/^(1[89]|2[0-9])/);
  return m ? "20" + m[1] : "";
}

export default function AnggotaPage() {
  const { activeOrg, activeMembers, addMember, toggleMemberActive } = useAppStore();
  const fields = activeOrg?.settings.member_fields;

  const [tab, setTab] = useState<"active" | "archived">("active");
  const [search, setSearch] = useState("");
  const [angkatan, setAngkatan] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const [fullName, setFullName] = useState("");
  const [noInduk, setNoInduk] = useState("");
  const [divisi, setDivisi] = useState("");
  const [jabatan, setJabatan] = useState("Anggota");
  const [prodi, setProdi] = useState("");
  const [gender, setGender] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [noWa, setNoWa] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");

  const activePool = useMemo(() => activeMembers.filter((m) => m.is_active), [activeMembers]);
  const archivedPool = useMemo(() => activeMembers.filter((m) => !m.is_active), [activeMembers]);
  const currentPool = tab === "active" ? activePool : archivedPool;

  const angkatanList = useMemo(() => {
    const yrs = new Set(currentPool.map((m) => extractAngkatan(m.no_induk)).filter(Boolean));
    return Array.from(yrs).sort().reverse();
  }, [currentPool]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return currentPool.filter((m) => {
      if (angkatan && extractAngkatan(m.no_induk) !== angkatan) return false;
      if (!q) return true;
      return `${m.full_name} ${m.no_induk} ${m.divisi} ${m.jabatan}`.toLowerCase().includes(q);
    });
  }, [currentPool, angkatan, search]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    addMember({
      full_name: fullName.trim(),
      no_induk: noInduk.trim(),
      divisi: divisi.trim(),
      jabatan: jabatan.trim() || "Anggota",
      prodi_instansi: prodi.trim(),
      gender,
      birth_date: birthDate,
      no_wa: noWa.trim(),
      email: email.trim(),
      address: address.trim(),
    });
    setFullName("");
    setNoInduk("");
    setDivisi("");
    setProdi("");
    setNoWa("");
    setEmail("");
    setAddress("");
    setShowAdd(false);
  };

  return (
    <AppShell
      title="Database Anggota"
      subtitle={`${activeOrg?.name || "Organisasi"} • Field otomatis mengikuti Pengaturan`}
    >
      {/* Top Action + Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="bk-pill p-1 rounded-xl grid grid-cols-2 gap-1 flex-1 sm:max-w-sm">
          <button
            type="button"
            onClick={() => {
              setTab("active");
              setAngkatan("");
            }}
            className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              tab === "active"
                ? "bk-btn-primary shadow-sm"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Aktif ({activePool.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("archived");
              setAngkatan("");
            }}
            className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              tab === "archived"
                ? "bk-btn-primary shadow-sm"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Arsip ({archivedPool.length})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="bk-btn-primary px-4 py-2.5 rounded-xl text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showAdd ? "Tutup Form" : "Tambah Anggota"}</span>
        </button>
      </div>

      {/* Form Tambah Anggota Fleksibel */}
      {showAdd && (
        <section className="bk-card p-4 sm:p-5 space-y-3">
          <h2 className="font-display text-sm sm:text-base font-extrabold">
            Tambah Anggota Baru
          </h2>
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                Nama Lengkap *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama lengkap anggota"
                className="w-full rounded-xl px-3 py-2 text-xs font-semibold bk-pill focus:outline-none"
              />
            </div>

            {fields?.no_induk && (
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  NIM / No. Induk
                </label>
                <input
                  type="text"
                  value={noInduk}
                  onChange={(e) => setNoInduk(e.target.value)}
                  placeholder="Contoh: 2490343013"
                  className="w-full rounded-xl px-3 py-2 text-xs font-mono-num bk-pill focus:outline-none"
                />
              </div>
            )}

            {fields?.divisi && (
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Divisi / Grup / RT
                </label>
                <input
                  type="text"
                  value={divisi}
                  onChange={(e) => setDivisi(e.target.value)}
                  placeholder="Contoh: Departemen Kaderisasi / Blok A"
                  className="w-full rounded-xl px-3 py-2 text-xs bk-pill focus:outline-none"
                />
              </div>
            )}

            {fields?.jabatan && (
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Jabatan
                </label>
                <input
                  type="text"
                  value={jabatan}
                  onChange={(e) => setJabatan(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs bk-pill focus:outline-none"
                />
              </div>
            )}

            {fields?.prodi_instansi && (
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Prodi / Instansi
                </label>
                <input
                  type="text"
                  value={prodi}
                  onChange={(e) => setProdi(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs bk-pill focus:outline-none"
                />
              </div>
            )}

            {fields?.gender && (
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Jenis Kelamin
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs bk-pill focus:outline-none"
                >
                  <option value="">-- Pilih --</option>
                  <option value="Ikhwan">Ikhwan / Laki-laki</option>
                  <option value="Akhwat">Akhwat / Perempuan</option>
                </select>
              </div>
            )}

            {fields?.birth_date && (
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Tanggal Lahir
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs bk-pill focus:outline-none"
                />
              </div>
            )}

            {fields?.no_wa && (
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  No. WhatsApp
                </label>
                <input
                  type="tel"
                  value={noWa}
                  onChange={(e) => setNoWa(e.target.value)}
                  placeholder="62812..."
                  className="w-full rounded-xl px-3 py-2 text-xs font-mono-num bk-pill focus:outline-none"
                />
              </div>
            )}

            {fields?.email && (
              <div>
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Email (Auto-Reminder)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl px-3 py-2 text-xs bk-pill focus:outline-none"
                />
              </div>
            )}

            {fields?.address && (
              <div className="sm:col-span-2">
                <label className="block text-[10.5px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Alamat Rumah
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Jl. / Blok / No. Rumah"
                  className="w-full rounded-xl px-3 py-2 text-xs bk-pill focus:outline-none"
                />
              </div>
            )}

            <div className="sm:col-span-2 pt-1">
              <button
                type="submit"
                className="bk-btn-primary w-full py-2.5 rounded-xl text-xs cursor-pointer"
              >
                Simpan Anggota
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search + Angkatan Chips */}
      <div className="space-y-2">
        <div className="bk-card px-3.5 py-2.5 flex items-center gap-2.5">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, NIM, atau divisi..."
            className="w-full bg-transparent text-xs focus:outline-none"
          />
        </div>

        {angkatanList.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setAngkatan("")}
              className={`px-3 py-1 rounded-full text-[11px] font-mono-num font-bold whitespace-nowrap cursor-pointer ${
                angkatan === ""
                  ? "bk-btn-primary"
                  : "bk-pill text-slate-600 dark:text-slate-300"
              }`}
            >
              Semua Angkatan
            </button>
            {angkatanList.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setAngkatan(yr)}
                className={`px-3 py-1 rounded-full text-[11px] font-mono-num font-bold whitespace-nowrap cursor-pointer ${
                  angkatan === yr
                    ? "bk-btn-primary"
                    : "bk-pill text-slate-600 dark:text-slate-300"
                }`}
              >
                Angkatan {yr}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Member Cards */}
      <section className="space-y-2.5">
        {filtered.map((m) => (
          <div
            key={m.id}
            className="bk-card p-3.5 flex items-center justify-between gap-3 overflow-hidden"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-sm font-bold truncate">{m.full_name}</h3>
                {m.gender && (
                  <span className="px-2 py-0.5 rounded-md bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300 text-[10px] font-mono-num font-bold">
                    {m.gender}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num flex flex-wrap gap-x-2">
                {m.no_induk && <span>{m.no_induk}</span>}
                {m.divisi && <span>• {m.divisi}</span>}
                {m.jabatan && <span>- {m.jabatan}</span>}
              </div>
              {m.email && (
                <div className="text-[10.5px] text-sky-600 dark:text-sky-400 truncate">
                  {m.email}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => toggleMemberActive(m.id)}
              className="px-2.5 py-1.5 rounded-xl bk-pill text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
              title={m.is_active ? "Pindahkan ke Arsip" : "Aktifkan Kembali"}
            >
              {m.is_active ? (
                <>
                  <Archive className="w-3.5 h-3.5 text-slate-500" />
                  <span className="hidden sm:inline">Arsipkan</span>
                </>
              ) : (
                <>
                  <RotateCcw className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden sm:inline">Aktifkan</span>
                </>
              )}
            </button>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="bk-card py-10 text-center text-xs text-slate-500 dark:text-slate-400 flex flex-col items-center gap-2">
            <Users className="w-5 h-5 opacity-50" />
            <span>Tidak ada data anggota pada filter ini.</span>
          </div>
        )}
      </section>
    </AppShell>
  );
}
