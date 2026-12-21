export type OrgType = "ormawa" | "rtrw" | "masjid" | "komunitas" | "custom";
export type DuesCycle = "weekly" | "monthly" | "semester" | "none";
export type WalletType = "cash" | "bank" | "ewallet" | "qris" | "other";
export type PlanType = "demo" | "period_6m" | "period_1y" | "lifetime";
export type PlanStatus = "active" | "trial" | "suspended" | "expired";
export type UserRole = "super_admin" | "owner" | "bendahara" | "internal";

export interface MemberFieldsConfig {
  no_induk: boolean;
  divisi: boolean;
  jabatan: boolean;
  prodi_instansi: boolean;
  gender: boolean;
  birth_date: boolean;
  no_wa: boolean;
  email: boolean;
  address: boolean;
}

export interface ModulesConfig {
  proker: boolean;
  absensi: boolean;
  public_portal: boolean;
}

export interface KwitansiConfig {
  org_name: string;
  org_subtitle: string;
  kota: string;
  jabatan_ttd: string;
  nama_ttd: string;
  nim_ttd: string;
  use_stempel: boolean;
  stempel_url: string;
  ttd_url: string;
}

export interface OrgSettings {
  dues_cycle: DuesCycle;
  dues_amount: number;
  modules: ModulesConfig;
  member_fields: MemberFieldsConfig;
  kwitansi: KwitansiConfig;
}

export interface PaymentAccount {
  id: string;
  organization_id: string;
  name: string;
  type: WalletType;
  account_number: string;
  account_holder: string;
  opening_balance: number;
  current_balance: number;
  is_active: boolean;
}

export interface TransactionRecord {
  id: string;
  organization_id: string;
  account_id: string;
  target_account_id?: string;
  type: "income" | "expense" | "transfer";
  amount: number;
  paid_amount?: number;
  category: string;
  description: string;
  status: "verified" | "pending" | "partial" | "rejected";
  proof_url?: string;
  member_id?: string;
  period_labels?: string[];
  tx_date: string;
}

export interface Organization {
  id: string;
  slug: string;
  name: string;
  org_type: OrgType;
  plan_type: PlanType;
  plan_status: PlanStatus;
  expired_at: string;
  member_count: number;
  storage_mb: number;
  settings: OrgSettings;
}

export interface MemberRecord {
  id: string;
  organization_id: string;
  full_name: string;
  no_induk: string;
  divisi: string;
  jabatan: string;
  prodi_instansi: string;
  gender: string;
  birth_date: string;
  no_wa: string;
  email: string;
  address: string;
  is_active: boolean;
}

export interface DuesPaymentRecord {
  id: string;
  organization_id: string;
  member_id: string;
  period_year: number;
  period_label: string;
  amount: number;
  paid_amount: number;
  status: "verified" | "partial" | "pending";
  wallet_id: string;
  paid_at: string;
}

export interface ActivityPurchaseItem {
  nama_barang: string;
  kategori: string;
  qty: string;
  nominal: number;
  tanggal: string;
}

export interface ActivityRecord {
  id: string;
  organization_id: string;
  name: string;
  jenis: "Program Kerja" | "Agenda Kerja";
  divisi: string;
  estimated_date: string;
  target_peserta: "Semua" | "Ikhwan" | "Akhwat";
  rab_total: number;
  belanja_bahan?: number;
  belanja_sewa?: number;
  belanja_jasa?: number;
  belanja_lainnya?: number;
  realisasi_total?: number;
  items?: ActivityPurchaseItem[];
  status: "Running" | "Selesai";
}

export interface AttendanceRecord {
  id: string;
  organization_id: string;
  activity_id: string;
  member_id: string;
  status: "hadir_wajib" | "hadir_sunnah" | "izin" | "alfa";
}

export interface SessionUser {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  active_org_id: string;
}
