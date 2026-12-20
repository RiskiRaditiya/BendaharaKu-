"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  HardDrive,
  PauseCircle,
  PlayCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAppStore } from "@/lib/store";

export default function SuperAdminPage() {
  const router = useRouter();
  const { organizations, updateOrgStatus, switchOrg, loginDemo } = useAppStore();

  const totalMembers = organizations.reduce((acc, o) => acc + o.member_count, 0);
  const totalStorage = organizations.reduce((acc, o) => acc + o.storage_mb, 0);
  const activeCount = organizations.filter((o) => o.plan_status === "active").length;

  const openWorkspace = (orgId: string) => {
    loginDemo("super_admin", "superadmin@bendaharaku.id");
    switchOrg(orgId);
    router.push("/app");
  };

  return (
    <AppShell
      title="Super Admin Panel"
      subtitle="Kontrol seluruh mitra organisasi, status lisensi, dan penggunaan storage"
    >
      {/* KPI Platform */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bk-card p-4 space-y-1">
          <div className="text-[10.5px] font-mono-num uppercase font-bold text-slate-500 dark:text-slate-400">
            Total Mitra / Org
          </div>
          <div className="font-mono-num text-2xl font-extrabold text-orange-600 dark:text-orange-400">
            {organizations.length}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Building2 className="w-3.5 h-3.5" />
            <span>{activeCount} aktif beroperasi</span>
          </div>
        </div>

        <div className="bk-card p-4 space-y-1">
          <div className="text-[10.5px] font-mono-num uppercase font-bold text-slate-500 dark:text-slate-400">
            Total Anggota
          </div>
          <div className="font-mono-num text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {totalMembers}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            <span>Lintas seluruh organisasi</span>
          </div>
        </div>

        <div className="bk-card p-4 space-y-1">
          <div className="text-[10.5px] font-mono-num uppercase font-bold text-slate-500 dark:text-slate-400">
            Storage Terpakai
          </div>
          <div className="font-mono-num text-2xl font-extrabold text-sky-600 dark:text-sky-400">
            {totalStorage.toFixed(1)} MB
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <HardDrive className="w-3.5 h-3.5" />
            <span>Kompresi bukti ~150 KB/file</span>
          </div>
        </div>

        <div className="bk-card p-4 space-y-1">
          <div className="text-[10.5px] font-mono-num uppercase font-bold text-slate-500 dark:text-slate-400">
            Isolasi Data
          </div>
          <div className="font-mono-num text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            RLS ON
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Terpisah per organization_id</span>
          </div>
        </div>
      </section>

      {/* Daftar Mitra Organisasi */}
      <section className="bk-card p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-base sm:text-lg font-extrabold">
              Daftar Organisasi Terdaftar
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kelola status aktif/suspend dan buka workspace mitra untuk inspeksi cepat.
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {organizations.map((org) => {
            const isActive = org.plan_status === "active";
            return (
              <div
                key={org.id}
                className="p-3.5 rounded-2xl bk-pill flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-sm truncate">{org.name}</h3>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-mono-num font-bold uppercase ${
                        isActive
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-400"
                          : "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-400"
                      }`}
                    >
                      {org.plan_status}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-orange-100 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300 text-[10px] font-mono-num font-bold uppercase">
                      {org.plan_type}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>/o/{org.slug}</span>
                    <span>• {org.member_count} anggota</span>
                    <span>• {org.storage_mb} MB</span>
                    <span>• Exp: {org.expired_at}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openWorkspace(org.id)}
                    className="px-3 py-1.5 rounded-xl bk-btn-primary text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Buka</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateOrgStatus(org.id, isActive ? "suspended" : "active")
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                      isActive
                        ? "bg-rose-600 hover:bg-rose-700 text-white"
                        : "bg-emerald-600 hover:bg-emerald-700 text-white"
                    }`}
                  >
                    {isActive ? (
                      <>
                        <PauseCircle className="w-3.5 h-3.5" />
                        <span>Suspend</span>
                      </>
                    ) : (
                      <>
                        <PlayCircle className="w-3.5 h-3.5" />
                        <span>Aktifkan</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="bk-card p-4 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span>
          Skema database multi-tenant lengkap dengan <strong>Row-Level Security</strong> sudah
          tersedia di <code className="font-mono-num font-bold">supabase/schema.sql</code>, siap
          ditempel saat kamu buat project Supabase.
        </span>
      </div>
    </AppShell>
  );
}
