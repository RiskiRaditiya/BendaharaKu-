import type { DuesCycle, MemberFieldsConfig, ModulesConfig, OrgType, WalletType } from "./types";

export interface OrgPreset {
  id: OrgType;
  label: string;
  subtitle: string;
  defaultDuesCycle: DuesCycle;
  defaultDuesAmount: number;
  modules: ModulesConfig;
  memberFields: MemberFieldsConfig;
  suggestedWallets: Array<{ name: string; type: WalletType }>;
}

export const ORG_PRESETS: OrgPreset[] = [
  {
    id: "ormawa",
    label: "UKM / Ormawa Kampus",
    subtitle: "Kas pengurus, proker/RAB, absensi kaderisasi, & portal transparansi.",
    defaultDuesCycle: "monthly",
    defaultDuesAmount: 10000,
    modules: { proker: true, absensi: true, public_portal: true },
    memberFields: {
      no_induk: true,
      divisi: true,
      jabatan: true,
      prodi_instansi: true,
      gender: true,
      birth_date: false,
      no_wa: true,
      email: true,
      address: false,
    },
    suggestedWallets: [
      { name: "Kas Tunai (Brankas)", type: "cash" },
      { name: "Bank BSI Organisasi", type: "bank" },
      { name: "GoPay Bendahara", type: "ewallet" },
      { name: "QRIS Organisasi", type: "qris" },
    ],
  },
  {
    id: "rtrw",
    label: "RT / RW / Perumahan",
    subtitle: "Iuran warga bulanan, kas keamanan/kebersihan, & transparansi warga.",
    defaultDuesCycle: "monthly",
    defaultDuesAmount: 25000,
    modules: { proker: true, absensi: false, public_portal: true },
    memberFields: {
      no_induk: false,
      divisi: true,
      jabatan: false,
      prodi_instansi: false,
      gender: false,
      birth_date: false,
      no_wa: true,
      email: false,
      address: true,
    },
    suggestedWallets: [
      { name: "Kas Tunai RT", type: "cash" },
      { name: "Bank BCA Kas Warga", type: "bank" },
      { name: "DANA Bendahara", type: "ewallet" },
    ],
  },
  {
    id: "masjid",
    label: "Masjid / DKM / Majelis",
    subtitle: "Kotak amal, infaq, donasi pembangunan, & laporan saldo jamaah.",
    defaultDuesCycle: "none",
    defaultDuesAmount: 0,
    modules: { proker: true, absensi: false, public_portal: true },
    memberFields: {
      no_induk: false,
      divisi: true,
      jabatan: true,
      prodi_instansi: false,
      gender: false,
      birth_date: false,
      no_wa: true,
      email: false,
      address: true,
    },
    suggestedWallets: [
      { name: "Kotak Amal Tunai", type: "cash" },
      { name: "Bank BSI Operasional", type: "bank" },
      { name: "Bank BSI Pembangunan", type: "bank" },
      { name: "QRIS Infaq Masjid", type: "qris" },
    ],
  },
  {
    id: "komunitas",
    label: "Komunitas / Kelas / Arisan",
    subtitle: "Iuran rutin mingguan atau bulanan yang simpel & cepat dicek di HP.",
    defaultDuesCycle: "weekly",
    defaultDuesAmount: 5000,
    modules: { proker: false, absensi: false, public_portal: true },
    memberFields: {
      no_induk: false,
      divisi: false,
      jabatan: false,
      prodi_instansi: true,
      gender: false,
      birth_date: true,
      no_wa: true,
      email: true,
      address: false,
    },
    suggestedWallets: [
      { name: "Tunai Bendahara", type: "cash" },
      { name: "SeaBank / BCA", type: "bank" },
      { name: "DANA / OVO", type: "ewallet" },
    ],
  },
];

export const WALLET_TYPE_LABELS: Record<WalletType, string> = {
  cash: "Tunai / Brankas",
  bank: "Rekening Bank",
  ewallet: "E-Wallet",
  qris: "QRIS",
  other: "Lainnya",
};

export const DUES_CYCLE_LABELS: Record<DuesCycle, string> = {
  weekly: "Mingguan",
  monthly: "Bulanan",
  semester: "Per Semester / Tahunan",
  none: "Sukarela (Tanpa Iuran Wajib)",
};

export function formatRupiah(amount: number): string {
  const num = Number(amount) || 0;
  const prefix = num < 0 ? "-Rp " : "Rp ";
  return prefix + Math.abs(num).toLocaleString("id-ID");
}
