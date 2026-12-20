"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type {
  ActivityRecord,
  AttendanceRecord,
  DuesPaymentRecord,
  MemberRecord,
  Organization,
  OrgSettings,
  PaymentAccount,
  PlanStatus,
  SessionUser,
  TransactionRecord,
  UserRole,
  WalletType,
} from "./types";
import { ORG_PRESETS } from "./presets";

const STORAGE_KEY = "bendaharaku_state_v2";

interface AppState {
  user: SessionUser | null;
  organizations: Organization[];
  wallets: PaymentAccount[];
  transactions: TransactionRecord[];
  members: MemberRecord[];
  duesPayments: DuesPaymentRecord[];
  activities: ActivityRecord[];
  attendance: AttendanceRecord[];
}

const INITIAL_STATE: AppState = {
  user: null,
  organizations: [
    {
      id: "org-demo-1",
      slug: "ldk-imip-demo",
      name: "LDK IMIP Polimedia (Demo)",
      org_type: "ormawa",
      plan_type: "period_1y",
      plan_status: "active",
      expired_at: "2027-12-31",
      member_count: 44,
      storage_mb: 18.4,
      settings: {
        dues_cycle: "monthly",
        dues_amount: 10000,
        modules: { proker: true, absensi: true, public_portal: true },
        member_fields: ORG_PRESETS[0].memberFields,
        kwitansi: {
          org_name: "LEMBAGA DAKWAH KAMPUS (LDK) IMIP",
          org_subtitle: "Biro Bendahara Umum - Polimedia",
          kota: "Jakarta",
          jabatan_ttd: "Bendahara Umum",
          nama_ttd: "Riski Raditiya",
          nim_ttd: "",
          use_stempel: true,
          stempel_url: "",
          ttd_url: "",
        },
      },
    },
    {
      id: "org-demo-2",
      slug: "rt04-melati",
      name: "Kas Warga RT 04 / RW 02 Melati",
      org_type: "rtrw",
      plan_type: "period_6m",
      plan_status: "active",
      expired_at: "2027-06-30",
      member_count: 62,
      storage_mb: 11.2,
      settings: {
        dues_cycle: "monthly",
        dues_amount: 25000,
        modules: { proker: true, absensi: false, public_portal: true },
        member_fields: ORG_PRESETS[1].memberFields,
        kwitansi: {
          org_name: "PENGURUS RT 04 / RW 02 MELATI",
          org_subtitle: "Bendahara Lingkungan",
          kota: "Depok",
          jabatan_ttd: "Bendahara RT",
          nama_ttd: "Budi Santoso",
          nim_ttd: "",
          use_stempel: true,
          stempel_url: "",
          ttd_url: "",
        },
      },
    },
    {
      id: "org-demo-3",
      slug: "dkm-al-ikhlas",
      name: "DKM Masjid Al-Ikhlas",
      org_type: "masjid",
      plan_type: "lifetime",
      plan_status: "active",
      expired_at: "Selamanya",
      member_count: 28,
      storage_mb: 24.7,
      settings: {
        dues_cycle: "none",
        dues_amount: 0,
        modules: { proker: true, absensi: false, public_portal: true },
        member_fields: ORG_PRESETS[2].memberFields,
        kwitansi: {
          org_name: "DKM MASJID AL-IKHLAS",
          org_subtitle: "Divisi Keuangan & Infaq",
          kota: "Bekasi",
          jabatan_ttd: "Bendahara DKM",
          nama_ttd: "H. Ahmad Fauzi",
          nim_ttd: "",
          use_stempel: true,
          stempel_url: "",
          ttd_url: "",
        },
      },
    },
  ],
  wallets: [
    {
      id: "w-1",
      organization_id: "org-demo-1",
      name: "Kas Tunai (Brankas)",
      type: "cash",
      account_number: "-",
      account_holder: "Biro Bendahara",
      opening_balance: 500000,
      current_balance: 1450000,
      is_active: true,
    },
    {
      id: "w-2",
      organization_id: "org-demo-1",
      name: "Bank BSI Organisasi",
      type: "bank",
      account_number: "7192837465",
      account_holder: "LDK IMIP Polimedia",
      opening_balance: 2000000,
      current_balance: 4850000,
      is_active: true,
    },
    {
      id: "w-3",
      organization_id: "org-demo-1",
      name: "Bank BCA Operasional",
      type: "bank",
      account_number: "5480192834",
      account_holder: "Riski Raditiya",
      opening_balance: 0,
      current_balance: 1200000,
      is_active: true,
    },
    {
      id: "w-4",
      organization_id: "org-demo-1",
      name: "GoPay Bendahara",
      type: "ewallet",
      account_number: "089603102069",
      account_holder: "Bendahara Ikhwan",
      opening_balance: 150000,
      current_balance: 680000,
      is_active: true,
    },
    {
      id: "w-5",
      organization_id: "org-demo-1",
      name: "QRIS Donasi & Kas",
      type: "qris",
      account_number: "ID1029384756",
      account_holder: "LDK IMIP",
      opening_balance: 0,
      current_balance: 420000,
      is_active: true,
    },
  ],
  transactions: [
    {
      id: "tx-1",
      organization_id: "org-demo-1",
      account_id: "w-2",
      type: "income",
      amount: 1500000,
      category: "Dana Kemahasiswaan",
      description: "Pencairan dana operasional proker semester ganjil",
      status: "verified",
      tx_date: "2026-12-10",
    },
    {
      id: "tx-2",
      organization_id: "org-demo-1",
      account_id: "w-4",
      type: "income",
      amount: 320000,
      category: "Iuran Kas",
      description: "Rekap iuran kas pengurus bulan Desember",
      status: "verified",
      tx_date: "2026-12-14",
    },
    {
      id: "tx-3",
      organization_id: "org-demo-1",
      account_id: "w-1",
      type: "expense",
      amount: 275000,
      category: "Konsumsi Rapat",
      description: "Konsumsi rapat koordinasi akhir tahun",
      status: "verified",
      tx_date: "2026-12-16",
    },
    {
      id: "tx-4",
      organization_id: "org-demo-1",
      account_id: "w-2",
      target_account_id: "w-1",
      type: "transfer",
      amount: 500000,
      category: "Transfer Antar Dompet",
      description: "Tarik tunai dari Bank BSI ke Brankas Tunai",
      status: "verified",
      tx_date: "2026-12-18",
    },
  ],
  members: [
    {
      id: "m-1",
      organization_id: "org-demo-1",
      full_name: "Riski Raditiya",
      no_induk: "2490343138",
      divisi: "Biro Bendahara",
      jabatan: "Kepala Departemen",
      prodi_instansi: "Teknologi Rekayasa Multimedia",
      gender: "Ikhwan",
      birth_date: "",
      no_wa: "6285972535329",
      email: "riski@example.com",
      address: "",
      is_active: true,
    },
    {
      id: "m-2",
      organization_id: "org-demo-1",
      full_name: "Hafiz Alfariz",
      no_induk: "2490444040",
      divisi: "Pimpinan Utama",
      jabatan: "Ketua Umum",
      prodi_instansi: "Desain Grafis",
      gender: "Ikhwan",
      birth_date: "",
      no_wa: "6281234567801",
      email: "hafiz@example.com",
      address: "",
      is_active: true,
    },
    {
      id: "m-3",
      organization_id: "org-demo-1",
      full_name: "Nurul Kamilah",
      no_induk: "2470402063",
      divisi: "Departemen Kaderisasi",
      jabatan: "Kepala Departemen",
      prodi_instansi: "Animasi",
      gender: "Akhwat",
      birth_date: "",
      no_wa: "6281234567802",
      email: "nurul@example.com",
      address: "",
      is_active: true,
    },
    {
      id: "m-4",
      organization_id: "org-demo-1",
      full_name: "Talitha Ranti Ardiningrum",
      no_induk: "2490343152",
      divisi: "Pimpinan Utama",
      jabatan: "Koor Keakhwatan",
      prodi_instansi: "Penyiaran",
      gender: "Akhwat",
      birth_date: "",
      no_wa: "6281234567803",
      email: "talitha@example.com",
      address: "",
      is_active: true,
    },
    {
      id: "m-5",
      organization_id: "org-demo-1",
      full_name: "Ahmad Demisioner",
      no_induk: "2390341011",
      divisi: "Departemen Syi'ar Islam",
      jabatan: "Staff Ahli",
      prodi_instansi: "Fotografi",
      gender: "Ikhwan",
      birth_date: "",
      no_wa: "",
      email: "",
      address: "",
      is_active: false,
    },
  ],
  duesPayments: [
    { id: "d-1", organization_id: "org-demo-1", member_id: "m-1", period_year: 2026, period_label: "Jan", amount: 10000, paid_amount: 10000, status: "verified", wallet_id: "w-4", paid_at: "2026-01-15" },
    { id: "d-2", organization_id: "org-demo-1", member_id: "m-1", period_year: 2026, period_label: "Feb", amount: 10000, paid_amount: 10000, status: "verified", wallet_id: "w-4", paid_at: "2026-02-14" },
    { id: "d-3", organization_id: "org-demo-1", member_id: "m-1", period_year: 2026, period_label: "Mar", amount: 10000, paid_amount: 10000, status: "verified", wallet_id: "w-2", paid_at: "2026-03-10" },
    { id: "d-4", organization_id: "org-demo-1", member_id: "m-2", period_year: 2026, period_label: "Jan", amount: 10000, paid_amount: 10000, status: "verified", wallet_id: "w-1", paid_at: "2026-01-20" },
    { id: "d-5", organization_id: "org-demo-1", member_id: "m-2", period_year: 2026, period_label: "Feb", amount: 10000, paid_amount: 5000, status: "partial", wallet_id: "w-1", paid_at: "2026-02-22" },
    { id: "d-6", organization_id: "org-demo-1", member_id: "m-3", period_year: 2026, period_label: "Jan", amount: 10000, paid_amount: 10000, status: "verified", wallet_id: "w-5", paid_at: "2026-01-12" },
  ],
  activities: [
    {
      id: "act-1",
      organization_id: "org-demo-1",
      name: "Rapat Kerja Kabinet 2026",
      jenis: "Program Kerja",
      divisi: "Departemen Kaderisasi",
      estimated_date: "2026-02-15",
      target_peserta: "Semua",
      rab_total: 1200000,
      status: "Selesai",
    },
    {
      id: "act-2",
      organization_id: "org-demo-1",
      name: "Kajian Rutin Bulanan",
      jenis: "Agenda Kerja",
      divisi: "Departemen Syi'ar Islam",
      estimated_date: "2026-03-20",
      target_peserta: "Semua",
      rab_total: 350000,
      status: "Running",
    },
  ],
  attendance: [
    { id: "att-1", organization_id: "org-demo-1", activity_id: "act-1", member_id: "m-1", status: "hadir_wajib" },
    { id: "att-2", organization_id: "org-demo-1", activity_id: "act-1", member_id: "m-2", status: "hadir_wajib" },
    { id: "att-3", organization_id: "org-demo-1", activity_id: "act-1", member_id: "m-3", status: "hadir_wajib" },
  ],
};

interface StoreContextValue extends AppState {
  hydrated: boolean;
  theme: "light" | "dark";
  toggleTheme: () => void;
  activeOrg: Organization | null;
  activeWallets: PaymentAccount[];
  activeTransactions: TransactionRecord[];
  activeMembers: MemberRecord[];
  activeDues: DuesPaymentRecord[];
  activeActivities: ActivityRecord[];
  activeAttendance: AttendanceRecord[];
  addMember: (input: Omit<MemberRecord, "id" | "organization_id" | "is_active">) => void;
  toggleMemberActive: (memberId: string) => void;
  recordDuesPayment: (input: {
    member_id: string;
    period_year: number;
    period_label: string;
    paid_amount: number;
    target_amount: number;
    wallet_id: string;
  }) => void;
  addActivity: (input: {
    name: string;
    jenis: "Program Kerja" | "Agenda Kerja";
    divisi: string;
    estimated_date: string;
    target_peserta: "Semua" | "Ikhwan" | "Akhwat";
    rab_total: number;
  }) => void;
  setAttendanceStatus: (
    activityId: string,
    memberId: string,
    status: AttendanceRecord["status"]
  ) => void;
  loginDemo: (role: UserRole, email?: string) => void;
  logout: () => void;
  switchOrg: (orgId: string) => void;
  createOrganization: (input: {
    name: string;
    slug: string;
    org_type: Organization["org_type"];
    settings: OrgSettings;
    initialWallets: Array<{
      name: string;
      type: WalletType;
      account_number: string;
      account_holder: string;
      opening_balance: number;
    }>;
  }) => Organization;
  updateOrgSettings: (orgId: string, settings: OrgSettings) => void;
  updateOrgStatus: (orgId: string, status: PlanStatus) => void;
  addWallet: (wallet: {
    name: string;
    type: WalletType;
    account_number: string;
    account_holder: string;
    opening_balance: number;
  }) => void;
  toggleWalletActive: (walletId: string) => void;
  transferBetweenWallets: (input: {
    fromAccountId: string;
    toAccountId: string;
    amount: number;
    description: string;
  }) => { ok: boolean; error?: string };
  addTransaction: (input: {
    account_id: string;
    type: "income" | "expense";
    amount: number;
    category: string;
    description: string;
  }) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AppState;
        if (parsed && Array.isArray(parsed.organizations)) {
          setState(parsed);
        }
      }
      const savedTheme = localStorage.getItem("bk_theme");
      const nextTheme = savedTheme === "dark" ? "dark" : "light";
      setTheme(nextTheme);
      document.documentElement.classList.toggle("dark", nextTheme === "dark");
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state, hydrated]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      try {
        localStorage.setItem("bk_theme", next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  const loginDemo = (role: UserRole, email?: string) => {
    const firstOrgId = state.organizations[0]?.id || "org-demo-1";
    const names: Record<UserRole, string> = {
      super_admin: "Super Admin BendaharaKu",
      owner: "Riski Raditiya (Bendahara)",
      bendahara: "Bendahara Organisasi",
      internal: "Admin Kaderisasi",
    };
    setState((prev) => ({
      ...prev,
      user: {
        id: "u-" + role,
        email: email || `${role}@bendaharaku.id`,
        full_name: names[role],
        role,
        active_org_id: firstOrgId,
      },
    }));
  };

  const logout = () => {
    setState((prev) => ({ ...prev, user: null }));
  };

  const switchOrg = (orgId: string) => {
    setState((prev) =>
      prev.user ? { ...prev, user: { ...prev.user, active_org_id: orgId } } : prev
    );
  };

  const createOrganization: StoreContextValue["createOrganization"] = (input) => {
    const newId = "org-" + Date.now();
    const cleanSlug =
      input.slug
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-|-$/g, "") || newId;
    const newOrg: Organization = {
      id: newId,
      slug: cleanSlug,
      name: input.name.trim(),
      org_type: input.org_type,
      plan_type: "period_1y",
      plan_status: "active",
      expired_at: "2027-12-31",
      member_count: 1,
      storage_mb: 0.2,
      settings: input.settings,
    };
    const newWallets: PaymentAccount[] = input.initialWallets.map((w, idx) => ({
      id: `w-${Date.now()}-${idx}`,
      organization_id: newId,
      name: w.name.trim(),
      type: w.type,
      account_number: w.account_number.trim() || "-",
      account_holder: w.account_holder.trim() || input.name.trim(),
      opening_balance: Number(w.opening_balance) || 0,
      current_balance: Number(w.opening_balance) || 0,
      is_active: true,
    }));

    setState((prev) => ({
      ...prev,
      organizations: [newOrg, ...prev.organizations],
      wallets: [...newWallets, ...prev.wallets],
      user: prev.user
        ? { ...prev.user, active_org_id: newId }
        : {
            id: "u-owner",
            email: "owner@bendaharaku.id",
            full_name: input.settings.kwitansi.nama_ttd || "Bendahara Organisasi",
            role: "owner",
            active_org_id: newId,
          },
    }));
    return newOrg;
  };

  const updateOrgSettings = (orgId: string, settings: OrgSettings) => {
    setState((prev) => ({
      ...prev,
      organizations: prev.organizations.map((o) =>
        o.id === orgId ? { ...o, settings } : o
      ),
    }));
  };

  const updateOrgStatus = (orgId: string, plan_status: PlanStatus) => {
    setState((prev) => ({
      ...prev,
      organizations: prev.organizations.map((o) =>
        o.id === orgId ? { ...o, plan_status } : o
      ),
    }));
  };

  const activeOrgId = state.user?.active_org_id || state.organizations[0]?.id || "";
  const activeOrg = state.organizations.find((o) => o.id === activeOrgId) || null;
  const activeWallets = state.wallets.filter((w) => w.organization_id === activeOrgId);
  const activeTransactions = state.transactions.filter(
    (t) => t.organization_id === activeOrgId
  );
  const activeMembers = state.members.filter((m) => m.organization_id === activeOrgId);
  const activeDues = state.duesPayments.filter((d) => d.organization_id === activeOrgId);
  const activeActivities = state.activities.filter((a) => a.organization_id === activeOrgId);
  const activeAttendance = state.attendance.filter((a) => a.organization_id === activeOrgId);

  const addMember: StoreContextValue["addMember"] = (input) => {
    if (!activeOrgId) return;
    const next: MemberRecord = {
      ...input,
      id: "m-" + Date.now(),
      organization_id: activeOrgId,
      is_active: true,
    };
    setState((prev) => ({
      ...prev,
      members: [next, ...prev.members],
      organizations: prev.organizations.map((o) =>
        o.id === activeOrgId ? { ...o, member_count: o.member_count + 1 } : o
      ),
    }));
  };

  const toggleMemberActive = (memberId: string) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId ? { ...m, is_active: !m.is_active } : m
      ),
    }));
  };

  const recordDuesPayment: StoreContextValue["recordDuesPayment"] = (input) => {
    if (!activeOrgId || input.paid_amount <= 0) return;
    const isFull = input.paid_amount >= input.target_amount;
    const existing = state.duesPayments.find(
      (d) =>
        d.organization_id === activeOrgId &&
        d.member_id === input.member_id &&
        d.period_year === input.period_year &&
        d.period_label === input.period_label
    );
    const prevPaid = existing ? existing.paid_amount : 0;
    const nextPaid = Math.min(input.target_amount, prevPaid + input.paid_amount);
    const nextStatus: DuesPaymentRecord["status"] =
      nextPaid >= input.target_amount ? "verified" : "partial";
    const today = new Date().toISOString().slice(0, 10);
    const member = state.members.find((m) => m.id === input.member_id);

    const tx: TransactionRecord = {
      id: "tx-kas-" + Date.now(),
      organization_id: activeOrgId,
      account_id: input.wallet_id,
      type: "income",
      amount: input.paid_amount,
      category: isFull ? "Iuran Kas" : "Cicilan Kas",
      description: `${isFull ? "Iuran Kas" : "Cicilan Kas"} ${member?.full_name || "Anggota"} (${input.period_label} ${input.period_year})`,
      status: "verified",
      tx_date: today,
    };

    setState((prev) => ({
      ...prev,
      duesPayments: existing
        ? prev.duesPayments.map((d) =>
            d.id === existing.id
              ? { ...d, paid_amount: nextPaid, status: nextStatus, wallet_id: input.wallet_id, paid_at: today }
              : d
          )
        : [
            ...prev.duesPayments,
            {
              id: "d-" + Date.now(),
              organization_id: activeOrgId,
              member_id: input.member_id,
              period_year: input.period_year,
              period_label: input.period_label,
              amount: input.target_amount,
              paid_amount: nextPaid,
              status: nextStatus,
              wallet_id: input.wallet_id,
              paid_at: today,
            },
          ],
      wallets: prev.wallets.map((w) =>
        w.id === input.wallet_id ? { ...w, current_balance: w.current_balance + input.paid_amount } : w
      ),
      transactions: [tx, ...prev.transactions],
    }));
  };

  const addActivity: StoreContextValue["addActivity"] = (input) => {
    if (!activeOrgId) return;
    const isInternal = state.user?.role === "internal";
    const next: ActivityRecord = {
      id: "act-" + Date.now(),
      organization_id: activeOrgId,
      name: input.name.trim(),
      jenis: input.jenis,
      divisi: input.divisi.trim() || "Umum",
      estimated_date: input.estimated_date || new Date().toISOString().slice(0, 10),
      target_peserta: input.target_peserta,
      rab_total: isInternal ? 0 : Math.max(0, Number(input.rab_total) || 0),
      status: "Running",
    };
    setState((prev) => ({ ...prev, activities: [next, ...prev.activities] }));
  };

  const setAttendanceStatus: StoreContextValue["setAttendanceStatus"] = (
    activityId,
    memberId,
    status
  ) => {
    if (!activeOrgId) return;
    setState((prev) => {
      const idx = prev.attendance.findIndex(
        (a) => a.activity_id === activityId && a.member_id === memberId
      );
      if (idx >= 0) {
        const copy = prev.attendance.slice();
        copy[idx] = { ...copy[idx], status };
        return { ...prev, attendance: copy };
      }
      return {
        ...prev,
        attendance: [
          ...prev.attendance,
          {
            id: "att-" + Date.now() + "-" + memberId,
            organization_id: activeOrgId,
            activity_id: activityId,
            member_id: memberId,
            status,
          },
        ],
      };
    });
  };

  const addWallet: StoreContextValue["addWallet"] = (wallet) => {
    if (!activeOrgId) return;
    const bal = Number(wallet.opening_balance) || 0;
    const next: PaymentAccount = {
      id: "w-" + Date.now(),
      organization_id: activeOrgId,
      name: wallet.name.trim(),
      type: wallet.type,
      account_number: wallet.account_number.trim() || "-",
      account_holder: wallet.account_holder.trim() || "-",
      opening_balance: bal,
      current_balance: bal,
      is_active: true,
    };
    setState((prev) => ({ ...prev, wallets: [...prev.wallets, next] }));
  };

  const toggleWalletActive = (walletId: string) => {
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) =>
        w.id === walletId ? { ...w, is_active: !w.is_active } : w
      ),
    }));
  };

  const transferBetweenWallets: StoreContextValue["transferBetweenWallets"] = ({
    fromAccountId,
    toAccountId,
    amount,
    description,
  }) => {
    const val = Number(amount) || 0;
    if (!fromAccountId || !toAccountId || fromAccountId === toAccountId) {
      return { ok: false, error: "Pilih dua dompet yang berbeda." };
    }
    if (val <= 0) {
      return { ok: false, error: "Nominal transfer harus lebih dari Rp 0." };
    }
    const source = state.wallets.find((w) => w.id === fromAccountId);
    if (!source || source.current_balance < val) {
      return { ok: false, error: "Saldo dompet asal tidak mencukupi." };
    }
    const tx: TransactionRecord = {
      id: "tx-" + Date.now(),
      organization_id: activeOrgId,
      account_id: fromAccountId,
      target_account_id: toAccountId,
      type: "transfer",
      amount: val,
      category: "Transfer Antar Dompet",
      description: description.trim() || "Pemindahan saldo antar dompet",
      status: "verified",
      tx_date: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) => {
        if (w.id === fromAccountId) return { ...w, current_balance: w.current_balance - val };
        if (w.id === toAccountId) return { ...w, current_balance: w.current_balance + val };
        return w;
      }),
      transactions: [tx, ...prev.transactions],
    }));
    return { ok: true };
  };

  const addTransaction: StoreContextValue["addTransaction"] = (input) => {
    if (!activeOrgId) return;
    const val = Number(input.amount) || 0;
    if (val <= 0) return;
    const tx: TransactionRecord = {
      id: "tx-" + Date.now(),
      organization_id: activeOrgId,
      account_id: input.account_id,
      type: input.type,
      amount: val,
      category: input.category.trim() || "Umum",
      description: input.description.trim() || "-",
      status: "verified",
      tx_date: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) => {
        if (w.id !== input.account_id) return w;
        const delta = input.type === "income" ? val : -val;
        return { ...w, current_balance: w.current_balance + delta };
      }),
      transactions: [tx, ...prev.transactions],
    }));
  };

  return (
    <StoreContext.Provider
      value={{
        ...state,
        hydrated,
        theme,
        toggleTheme,
        activeOrg,
        activeWallets,
        activeTransactions,
        activeMembers,
        activeDues,
        activeActivities,
        activeAttendance,
        addMember,
        toggleMemberActive,
        recordDuesPayment,
        addActivity,
        setAttendanceStatus,
        loginDemo,
        logout,
        switchOrg,
        createOrganization,
        updateOrgSettings,
        updateOrgStatus,
        addWallet,
        toggleWalletActive,
        transferBetweenWallets,
        addTransaction,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useAppStore must be used within StoreProvider");
  return ctx;
}
