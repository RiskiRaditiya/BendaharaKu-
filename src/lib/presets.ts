import type { DuesCycle, MemberFieldsConfig, ModulesConfig, OrgType, WalletType } from "./types";

export const CONTACT_WA_NUMBER = "6285972535329";
export const CONTACT_WA_DISPLAY = "0859-7253-5329";

export interface OrgPreset {
  id: OrgType;
  label: string;
  shortLabel: string;
  subtitle: string;
  groupLabel: string;
  duesLabel: string;
  demoSlug: string;
  highlights: string[];
  defaultDuesCycle: DuesCycle;
  defaultDuesAmount: number;
  modules: ModulesConfig;
  memberFields: MemberFieldsConfig;
  suggestedWallets: Array<{
    name: string;
    type: WalletType;
    account_number: string;
    account_holder: string;
    opening_balance: number;
  }>;
}

export const ORG_PRESETS: OrgPreset[] = [
  {
    id: "ormawa",
    label: "UKM / Organisasi / Ormawa",
    shortLabel: "Organisasi",
    subtitle: "Cocok untuk UKM, BEM, Himpunan, OSIS, dan organisasi mahasiswa/pelajar.",
    groupLabel: "Departemen / Divisi",
    duesLabel: "Iuran Kas Pengurus (Bulanan)",
    demoSlug: "ldk-imip-demo",
    highlights: [
      "Kelola kas pengurus + cicilan & kwitansi resmi",
      "Proker, estimasi RAB, & realisasi anggaran",
      "Absensi kaderisasi & arsip pengurus demisioner",
    ],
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
      { name: "Kas Tunai (Brankas)", type: "cash", account_number: "-", account_holder: "Bendahara Umum", opening_balance: 1450000 },
      { name: "Bank BSI Organisasi", type: "bank", account_number: "7192837465", account_holder: "Kas Organisasi", opening_balance: 4850000 },
      { name: "GoPay Bendahara", type: "ewallet", account_number: "089603102069", account_holder: "Bendahara", opening_balance: 680000 },
      { name: "QRIS Donasi & Kas", type: "qris", account_number: "ID1029384756", account_holder: "Organisasi", opening_balance: 420000 },
      { name: "Bank BCA Operasional", type: "bank", account_number: "5480192834", account_holder: "Bendahara 2", opening_balance: 1200000 },
    ],
  },
  {
    id: "rtrw",
    label: "RT / RW / Perumahan",
    shortLabel: "RT / RW",
    subtitle: "Cocok untuk iuran warga bulanan, kas keamanan, kebersihan, dan acara 17-an.",
    groupLabel: "Blok / Gang",
    duesLabel: "Iuran Warga (Bulanan)",
    demoSlug: "rt04-melati",
    highlights: [
      "Pendataan warga berdasarkan Blok & No. Rumah",
      "Transparansi saldo & laporan iuran warga di HP",
      "Kwitansi resmi per KK tanpa cetak kertas",
    ],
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
      { name: "Kas Tunai RT", type: "cash", account_number: "-", account_holder: "Bendahara RT 04", opening_balance: 1850000 },
      { name: "Bank BCA Kas Warga", type: "bank", account_number: "8820193847", account_holder: "Kas RT 04 Melati", opening_balance: 6400000 },
      { name: "DANA Bendahara RT", type: "ewallet", account_number: "081288991122", account_holder: "Pak Budi (Bendahara)", opening_balance: 750000 },
      { name: "QRIS Iuran Warga", type: "qris", account_number: "ID9910293844", account_holder: "RT 04 Melati", opening_balance: 350000 },
      { name: "Bank BRI Dana Sosial", type: "bank", account_number: "034101009283", account_holder: "Sosial RT 04", opening_balance: 2100000 },
    ],
  },
  {
    id: "masjid",
    label: "Masjid / DKM / Majelis",
    shortLabel: "Masjid / DKM",
    subtitle: "Cocok untuk pencatatan kotak amal, infaq Jumat, dan dana pembangunan masjid.",
    groupLabel: "Bidang / Sie",
    duesLabel: "Infaq & Donasi (Sukarela)",
    demoSlug: "dkm-al-ikhlas",
    highlights: [
      "Pisah dompet Operasional, Pembangunan, & Kotak Amal",
      "Tanpa iuran wajib, fokus transparansi infaq jamaah",
      "Laporan saldo & rincian belanja langsung bisa dicek jamaah",
    ],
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
      { name: "Kotak Amal Tunai", type: "cash", account_number: "-", account_holder: "DKM Al-Ikhlas", opening_balance: 3250000 },
      { name: "Bank BSI Operasional", type: "bank", account_number: "7001928374", account_holder: "DKM Masjid Al-Ikhlas", opening_balance: 14500000 },
      { name: "Bank BSI Pembangunan", type: "bank", account_number: "7001928999", account_holder: "Panitia Renovasi", opening_balance: 28750000 },
      { name: "QRIS Infaq Masjid", type: "qris", account_number: "ID4455667788", account_holder: "Masjid Al-Ikhlas", opening_balance: 2400000 },
      { name: "Bank Muamalat ZIS", type: "bank", account_number: "3010099881", account_holder: "Unit ZIS Al-Ikhlas", opening_balance: 5100000 },
    ],
  },
  {
    id: "komunitas",
    label: "Komunitas / Kelas / Arisan",
    shortLabel: "Komunitas",
    subtitle: "Cocok untuk kas kelas, komunitas hobi, tim olahraga, atau arisan rutin.",
    groupLabel: "Grup / Tim",
    duesLabel: "Iuran Kas (Mingguan / Bulanan)",
    demoSlug: "komunitas-desain",
    highlights: [
      "Tampilan super ringan tanpa modul proker yang rumit",
      "Cek siapa yang sudah bayar & belum bayar dalam 1 layar",
      "Bisa pakai banyak e-wallet (DANA, OVO, SeaBank, Tunai)",
    ],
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
      { name: "Tunai Bendahara", type: "cash", account_number: "-", account_holder: "Bendahara Kelas", opening_balance: 320000 },
      { name: "SeaBank Kas Bersama", type: "bank", account_number: "901283746511", account_holder: "Salsa (Bendahara)", opening_balance: 1150000 },
      { name: "DANA Komunitas", type: "ewallet", account_number: "085711223344", account_holder: "Salsa", opening_balance: 480000 },
      { name: "OVO Kas", type: "ewallet", account_number: "085711223344", account_holder: "Salsa", opening_balance: 210000 },
    ],
  },
  {
    id: "custom",
    label: "Custom (Bebas Atur Sendiri)",
    shortLabel: "Custom",
    subtitle: "Bebas tentukan nama organisasi, jumlah dompet, siklus kas, dan modul sendiri.",
    groupLabel: "Bebas (Custom)",
    duesLabel: "Bebas (Mingguan / Bulanan / Sukarela)",
    demoSlug: "custom-org-demo",
    highlights: [
      "Bebas isi nama organisasi & istilah grup sendiri",
      "Bebas tambah 1 sampai 10+ rekening Bank & E-Wallet",
      "Bisa konsultasi penyesuaian fitur khusus ke developer",
    ],
    defaultDuesCycle: "monthly",
    defaultDuesAmount: 15000,
    modules: { proker: true, absensi: false, public_portal: true },
    memberFields: {
      no_induk: false,
      divisi: true,
      jabatan: true,
      prodi_instansi: false,
      gender: false,
      birth_date: false,
      no_wa: true,
      email: true,
      address: false,
    },
    suggestedWallets: [
      { name: "Kas Tunai", type: "cash", account_number: "-", account_holder: "Bendahara", opening_balance: 500000 },
      { name: "Rekening Bank Utama", type: "bank", account_number: "1234567890", account_holder: "Organisasi", opening_balance: 2500000 },
      { name: "E-Wallet Bendahara", type: "ewallet", account_number: "081234567890", account_holder: "Bendahara", opening_balance: 400000 },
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

export const WALLET_CARD_CLASS: Record<WalletType, string> = {
  cash: "bk-wallet-cash",
  bank: "bk-wallet-bank",
  ewallet: "bk-wallet-ewallet",
  qris: "bk-wallet-qris",
  other: "bk-wallet-other",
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

export function buildWaOrderLink(templateLabel?: string): string {
  const text = templateLabel
    ? `Halo Kak, saya tertarik dengan BendaharaKu (Template: ${templateLabel}). Boleh tanya soal penyesuaian & order?`
    : "Halo Kak, saya tertarik menggunakan BendaharaKu untuk organisasi kami. Boleh info detail penyesuaian & pemesanannya?";
  return `https://wa.me/${CONTACT_WA_NUMBER}?text=${encodeURIComponent(text)}`;
}
