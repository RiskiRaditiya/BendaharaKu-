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

const STORAGE_KEY = "bendaharaku_state_v6";

interface AppState {
  user: SessionUser | null;
  organizations: Organization[];
  wallets: PaymentAccount[];
  transactions: TransactionRecord[];
  members: MemberRecord[];
  duesPayments: DuesPaymentRecord[];
  activities: ActivityRecord[];
  attendance: AttendanceRecord[];
  lockedPeriods: Record<string, string[]>;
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
    {
      id: "org-demo-4",
      slug: "komunitas-desain",
      name: "Komunitas Desain Polimedia",
      org_type: "komunitas",
      plan_type: "period_6m",
      plan_status: "active",
      expired_at: "2027-06-30",
      member_count: 24,
      storage_mb: 6.5,
      settings: {
        dues_cycle: "weekly",
        dues_amount: 5000,
        modules: { proker: false, absensi: false, public_portal: true },
        member_fields: ORG_PRESETS[3].memberFields,
        kwitansi: {
          org_name: "KOMUNITAS DESAIN POLIMEDIA",
          org_subtitle: "Kas Rutin Mingguan",
          kota: "Jakarta",
          jabatan_ttd: "Bendahara Komunitas",
          nama_ttd: "Salsa Nabila",
          nim_ttd: "",
          use_stempel: true,
          stempel_url: "",
          ttd_url: "",
        },
      },
    },
  ],
  wallets: [
    // Org 1: UKM / Organisasi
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
      account_holder: "Organisasi Kampus",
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
      account_holder: "Bendahara",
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
      account_holder: "Organisasi",
      opening_balance: 0,
      current_balance: 420000,
      is_active: true,
    },
    // Org 2: RT/RW
    {
      id: "w-rt-1",
      organization_id: "org-demo-2",
      name: "Kas Tunai RT",
      type: "cash",
      account_number: "-",
      account_holder: "Pak Budi (Bendahara RT)",
      opening_balance: 850000,
      current_balance: 1850000,
      is_active: true,
    },
    {
      id: "w-rt-2",
      organization_id: "org-demo-2",
      name: "Bank BCA Kas Warga",
      type: "bank",
      account_number: "8820193847",
      account_holder: "Kas RT 04 Melati",
      opening_balance: 4000000,
      current_balance: 6400000,
      is_active: true,
    },
    {
      id: "w-rt-3",
      organization_id: "org-demo-2",
      name: "DANA Bendahara RT",
      type: "ewallet",
      account_number: "081288991122",
      account_holder: "Budi Santoso",
      opening_balance: 250000,
      current_balance: 750000,
      is_active: true,
    },
    // Org 3: Masjid / DKM
    {
      id: "w-dkm-1",
      organization_id: "org-demo-3",
      name: "Kotak Amal Tunai",
      type: "cash",
      account_number: "-",
      account_holder: "DKM Al-Ikhlas",
      opening_balance: 1250000,
      current_balance: 3250000,
      is_active: true,
    },
    {
      id: "w-dkm-2",
      organization_id: "org-demo-3",
      name: "Bank BSI Operasional",
      type: "bank",
      account_number: "7001928374",
      account_holder: "DKM Masjid Al-Ikhlas",
      opening_balance: 10000000,
      current_balance: 14500000,
      is_active: true,
    },
    {
      id: "w-dkm-3",
      organization_id: "org-demo-3",
      name: "Bank BSI Pembangunan",
      type: "bank",
      account_number: "7001928999",
      account_holder: "Panitia Renovasi",
      opening_balance: 20000000,
      current_balance: 28750000,
      is_active: true,
    },
    {
      id: "w-dkm-4",
      organization_id: "org-demo-3",
      name: "QRIS Infaq Masjid",
      type: "qris",
      account_number: "ID4455667788",
      account_holder: "Masjid Al-Ikhlas",
      opening_balance: 900000,
      current_balance: 2400000,
      is_active: true,
    },
    // Org 4: Komunitas
    {
      id: "w-kom-1",
      organization_id: "org-demo-4",
      name: "Tunai Bendahara",
      type: "cash",
      account_number: "-",
      account_holder: "Salsa Nabila",
      opening_balance: 120000,
      current_balance: 320000,
      is_active: true,
    },
    {
      id: "w-kom-2",
      organization_id: "org-demo-4",
      name: "SeaBank Kas Bersama",
      type: "bank",
      account_number: "901283746511",
      account_holder: "Salsa Nabila",
      opening_balance: 650000,
      current_balance: 1150000,
      is_active: true,
    },
    {
      id: "w-kom-3",
      organization_id: "org-demo-4",
      name: "DANA Komunitas",
      type: "ewallet",
      account_number: "085711223344",
      account_holder: "Salsa Nabila",
      opening_balance: 200000,
      current_balance: 480000,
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
    {
      id: "tx-pend-1",
      organization_id: "org-demo-1",
      account_id: "w-4",
      type: "income",
      amount: 20000,
      paid_amount: 0,
      category: "Iuran Kas",
      description: "Pengajuan Kas Talitha Ranti (Feb, Mar 2026)",
      status: "pending",
      member_id: "m-4",
      period_labels: ["Feb", "Mar"],
      tx_date: "2026-12-19",
    },
    {
      id: "tx-pend-2",
      organization_id: "org-demo-1",
      account_id: "w-5",
      type: "income",
      amount: 10000,
      paid_amount: 0,
      category: "Iuran Kas",
      description: "Pengajuan Kas Nurul Kamilah (Feb 2026)",
      status: "pending",
      member_id: "m-3",
      period_labels: ["Feb"],
      tx_date: "2026-12-20",
    },
    {
      id: "tx-rt-1",
      organization_id: "org-demo-2",
      account_id: "w-rt-2",
      type: "income",
      amount: 1550000,
      category: "Iuran Warga",
      description: "Rekap iuran keamanan & kebersihan Blok A-C",
      status: "verified",
      tx_date: "2026-12-12",
    },
    {
      id: "tx-rt-2",
      organization_id: "org-demo-2",
      account_id: "w-rt-1",
      type: "expense",
      amount: 650000,
      category: "Kebersihan",
      description: "Honor petugas sampah & fogging lingkungan",
      status: "verified",
      tx_date: "2026-12-15",
    },
    {
      id: "tx-dkm-1",
      organization_id: "org-demo-3",
      account_id: "w-dkm-1",
      type: "income",
      amount: 2150000,
      category: "Infaq Jumat",
      description: "Perolehan kotak amal shalat Jumat pekan ke-2",
      status: "verified",
      tx_date: "2026-12-11",
    },
    {
      id: "tx-dkm-2",
      organization_id: "org-demo-3",
      account_id: "w-dkm-2",
      type: "expense",
      amount: 950000,
      category: "Operasional Masjid",
      description: "Token listrik masjid & perawatan sound system",
      status: "verified",
      tx_date: "2026-12-14",
    },
    {
      id: "tx-kom-1",
      organization_id: "org-demo-4",
      account_id: "w-kom-2",
      type: "income",
      amount: 360000,
      category: "Kas Mingguan",
      description: "Iuran mingguan anggota komunitas pekan 1-3",
      status: "verified",
      tx_date: "2026-12-16",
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
      no_wa: "6285972535329",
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
      no_wa: "6285972535329",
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
      no_wa: "6285972535329",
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
    // RT/RW Members
    { id: "m-rt-1", organization_id: "org-demo-2", full_name: "Bapak Hendra Wijaya", no_induk: "", divisi: "Blok A No. 04", jabatan: "Warga", prodi_instansi: "", gender: "", birth_date: "", no_wa: "6285972535329", email: "", address: "Jl. Melati Blok A4", is_active: true },
    { id: "m-rt-2", organization_id: "org-demo-2", full_name: "Ibu Siti Rahmawati", no_induk: "", divisi: "Blok B No. 12", jabatan: "Warga", prodi_instansi: "", gender: "", birth_date: "", no_wa: "6285972535329", email: "", address: "Jl. Melati Blok B12", is_active: true },
    { id: "m-rt-3", organization_id: "org-demo-2", full_name: "Bapak Agus Pratama", no_induk: "", divisi: "Blok C No. 02", jabatan: "Ketua Keamanan", prodi_instansi: "", gender: "", birth_date: "", no_wa: "6285972535329", email: "", address: "Jl. Melati Blok C2", is_active: true },
    // Masjid DKM Members
    { id: "m-dkm-1", organization_id: "org-demo-3", full_name: "H. Ahmad Fauzi", no_induk: "", divisi: "Bendahara DKM", jabatan: "Bendahara", prodi_instansi: "", gender: "", birth_date: "", no_wa: "6285972535329", email: "", address: "RT 02", is_active: true },
    { id: "m-dkm-2", organization_id: "org-demo-3", full_name: "Ust. Salman Alfarisi", no_induk: "", divisi: "Bidang Dakwah", jabatan: "Koordinator", prodi_instansi: "", gender: "", birth_date: "", no_wa: "6285972535329", email: "", address: "RT 03", is_active: true },
    // Komunitas Members
    { id: "m-kom-1", organization_id: "org-demo-4", full_name: "Salsa Nabila", no_induk: "", divisi: "Desain UI", jabatan: "Bendahara", prodi_instansi: "Semester 5", gender: "", birth_date: "", no_wa: "6285972535329", email: "salsa@example.com", address: "", is_active: true },
    { id: "m-kom-2", organization_id: "org-demo-4", full_name: "Raka Mahendra", no_induk: "", divisi: "Motion", jabatan: "Anggota", prodi_instansi: "Semester 3", gender: "", birth_date: "", no_wa: "6285972535329", email: "raka@example.com", address: "", is_active: true },
  ],
  duesPayments: [
    { id: "d-1", organization_id: "org-demo-1", member_id: "m-1", period_year: 2026, period_label: "Jan", amount: 10000, paid_amount: 10000, status: "verified", wallet_id: "w-4", paid_at: "2026-01-15" },
    { id: "d-2", organization_id: "org-demo-1", member_id: "m-1", period_year: 2026, period_label: "Feb", amount: 10000, paid_amount: 10000, status: "verified", wallet_id: "w-4", paid_at: "2026-02-14" },
    { id: "d-3", organization_id: "org-demo-1", member_id: "m-1", period_year: 2026, period_label: "Mar", amount: 10000, paid_amount: 10000, status: "verified", wallet_id: "w-2", paid_at: "2026-03-10" },
    { id: "d-4", organization_id: "org-demo-1", member_id: "m-2", period_year: 2026, period_label: "Jan", amount: 10000, paid_amount: 10000, status: "verified", wallet_id: "w-1", paid_at: "2026-01-20" },
    { id: "d-5", organization_id: "org-demo-1", member_id: "m-2", period_year: 2026, period_label: "Feb", amount: 10000, paid_amount: 5000, status: "partial", wallet_id: "w-1", paid_at: "2026-02-22" },
    { id: "d-6", organization_id: "org-demo-1", member_id: "m-3", period_year: 2026, period_label: "Jan", amount: 10000, paid_amount: 10000, status: "verified", wallet_id: "w-5", paid_at: "2026-01-12" },
    { id: "d-rt-1", organization_id: "org-demo-2", member_id: "m-rt-1", period_year: 2026, period_label: "Jan", amount: 25000, paid_amount: 25000, status: "verified", wallet_id: "w-rt-2", paid_at: "2026-01-10" },
    { id: "d-rt-2", organization_id: "org-demo-2", member_id: "m-rt-1", period_year: 2026, period_label: "Feb", amount: 25000, paid_amount: 25000, status: "verified", wallet_id: "w-rt-2", paid_at: "2026-02-09" },
    { id: "d-rt-3", organization_id: "org-demo-2", member_id: "m-rt-2", period_year: 2026, period_label: "Jan", amount: 25000, paid_amount: 25000, status: "verified", wallet_id: "w-rt-3", paid_at: "2026-01-11" },
    { id: "d-kom-1", organization_id: "org-demo-4", member_id: "m-kom-1", period_year: 2026, period_label: "M1", amount: 5000, paid_amount: 5000, status: "verified", wallet_id: "w-kom-2", paid_at: "2026-12-02" },
    { id: "d-kom-2", organization_id: "org-demo-4", member_id: "m-kom-1", period_year: 2026, period_label: "M2", amount: 5000, paid_amount: 5000, status: "verified", wallet_id: "w-kom-2", paid_at: "2026-12-09" },
    { id: "d-kom-3", organization_id: "org-demo-4", member_id: "m-kom-2", period_year: 2026, period_label: "M1", amount: 5000, paid_amount: 5000, status: "verified", wallet_id: "w-kom-3", paid_at: "2026-12-03" },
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
      belanja_bahan: 450000,
      belanja_sewa: 350000,
      belanja_jasa: 250000,
      belanja_lainnya: 150000,
      realisasi_total: 1080000,
      items: [
        { nama_barang: "Nasi kotak & snack peserta", kategori: "Bahan & Konsumsi", qty: "45 pax", nominal: 450000, tanggal: "2026-02-14" },
        { nama_barang: "Sewa proyektor & sound system", kategori: "Sewa", qty: "1 paket", nominal: 350000, tanggal: "2026-02-15" },
        { nama_barang: "Cetak banner 3x1m & modul raker", kategori: "Jasa", qty: "1 paket", nominal: 180000, tanggal: "2026-02-13" },
        { nama_barang: "Air mineral galon & gelas", kategori: "Lainnya", qty: "4 dus", nominal: 100000, tanggal: "2026-02-15" },
      ],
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
      belanja_bahan: 150000,
      belanja_sewa: 0,
      belanja_jasa: 150000,
      belanja_lainnya: 50000,
      realisasi_total: 220000,
      items: [
        { nama_barang: "Snack kotak jamaah & pemateri", kategori: "Bahan & Konsumsi", qty: "30 pax", nominal: 120000, tanggal: "2026-03-19" },
        { nama_barang: "Transport / mukafaah pemateri", kategori: "Jasa", qty: "1 orang", nominal: 100000, tanggal: "2026-03-20" },
      ],
      status: "Running",
    },
    {
      id: "act-rt-1",
      organization_id: "org-demo-2",
      name: "Kerja Bakti & Fogging Lingkungan",
      jenis: "Program Kerja",
      divisi: "Lingkungan RT 04",
      estimated_date: "2026-04-05",
      target_peserta: "Semua",
      rab_total: 850000,
      belanja_bahan: 400000,
      belanja_sewa: 200000,
      belanja_jasa: 200000,
      belanja_lainnya: 50000,
      realisasi_total: 650000,
      items: [
        { nama_barang: "Cairan insektisida fogging & solar", kategori: "Bahan & Konsumsi", qty: "2 paket", nominal: 350000, tanggal: "2026-04-04" },
        { nama_barang: "Sewa mesin fogging + operator", kategori: "Sewa", qty: "1 hari", nominal: 150000, tanggal: "2026-04-05" },
        { nama_barang: "Gorengan, kopi & air mineral warga", kategori: "Bahan & Konsumsi", qty: "1 paket", nominal: 150000, tanggal: "2026-04-05" },
      ],
      status: "Running",
    },
    {
      id: "act-dkm-1",
      organization_id: "org-demo-3",
      name: "Renovasi Tempat Wudhu & Kanopi",
      jenis: "Program Kerja",
      divisi: "Panitia Pembangunan",
      estimated_date: "2026-05-10",
      target_peserta: "Semua",
      rab_total: 15000000,
      belanja_bahan: 9000000,
      belanja_sewa: 1500000,
      belanja_jasa: 4000000,
      belanja_lainnya: 500000,
      realisasi_total: 8200000,
      items: [
        { nama_barang: "Keramik anti-slip & semen 25 sak", kategori: "Bahan & Konsumsi", qty: "1 lot", nominal: 4700000, tanggal: "2026-05-02" },
        { nama_barang: "Kran air kuningan & pipa PVC", kategori: "Bahan & Konsumsi", qty: "12 set", nominal: 1100000, tanggal: "2026-05-03" },
        { nama_barang: "Upah tukang bangunan (4 hari)", kategori: "Jasa", qty: "2 orang", nominal: 2400000, tanggal: "2026-05-06" },
      ],
      status: "Running",
    },
  ],
  attendance: [
    { id: "att-1", organization_id: "org-demo-1", activity_id: "act-1", member_id: "m-1", status: "hadir_wajib" },
    { id: "att-2", organization_id: "org-demo-1", activity_id: "act-1", member_id: "m-2", status: "hadir_wajib" },
    { id: "att-3", organization_id: "org-demo-1", activity_id: "act-1", member_id: "m-3", status: "hadir_wajib" },
  ],
  lockedPeriods: {
    "org-demo-1": ["2026-01", "2026-02"],
  },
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
    belanja_bahan?: number;
    belanja_sewa?: number;
    belanja_jasa?: number;
    belanja_lainnya?: number;
  }) => void;
  setAttendanceStatus: (
    activityId: string,
    memberId: string,
    status: AttendanceRecord["status"]
  ) => void;
  submitPublicKasPayment: (input: {
    organization_id: string;
    member_id: string;
    member_name: string;
    wallet_id: string;
    period_labels: string[];
    amount: number;
    proof_url?: string;
  }) => void;
  approveTransaction: (txId: string) => void;
  approvePartialTransaction: (txId: string, paidAmount: number) => void;
  rejectTransaction: (txId: string) => void;
  deleteTransaction: (txId: string) => void;
  reconcileWallet: (walletId: string, actualBalance: number, note: string) => void;
  toggleLockPeriod: (periodYm: string) => void;
  activeLockedPeriods: string[];
  loginDemo: (role: UserRole, email?: string, orgId?: string) => void;
  logout: () => void;
  switchOrg: (orgId: string) => void;
  launchPresetDemo: (presetId: Organization["org_type"], walletCount: number) => string;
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

  const loginDemo = (role: UserRole, email?: string, orgId?: string) => {
    const targetOrgId = orgId || state.user?.active_org_id || state.organizations[0]?.id || "org-demo-1";
    const names: Record<UserRole, string> = {
      super_admin: "Super Admin BendaharaKu",
      owner: "Bendahara Organisasi",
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
        active_org_id: targetOrgId,
      },
    }));
  };

  const launchPresetDemo = (presetId: Organization["org_type"], walletCount: number): string => {
    const preset = ORG_PRESETS.find((p) => p.id === presetId) || ORG_PRESETS[0];
    const targetOrg =
      state.organizations.find((o) => o.slug === preset.demoSlug) || state.organizations[0];
    if (!targetOrg) return preset.demoSlug;

    const chosenCount = Math.max(1, Math.min(walletCount, preset.suggestedWallets.length));
    const freshWallets: PaymentAccount[] = preset.suggestedWallets
      .slice(0, chosenCount)
      .map((w, idx) => ({
        id: `w-demo-${targetOrg.id}-${idx}`,
        organization_id: targetOrg.id,
        name: w.name,
        type: w.type,
        account_number: w.account_number,
        account_holder: w.account_holder,
        opening_balance: w.opening_balance,
        current_balance: w.opening_balance,
        is_active: true,
      }));

    setState((prev) => ({
      ...prev,
      wallets: [
        ...prev.wallets.filter((w) => w.organization_id !== targetOrg.id),
        ...freshWallets,
      ],
      user: prev.user ? { ...prev.user, active_org_id: targetOrg.id } : prev.user,
    }));
    return targetOrg.slug;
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
  const activeLockedPeriods = state.lockedPeriods?.[activeOrgId] || [];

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
    const bahan = isInternal ? 0 : Math.max(0, Number(input.belanja_bahan) || 0);
    const sewa = isInternal ? 0 : Math.max(0, Number(input.belanja_sewa) || 0);
    const jasa = isInternal ? 0 : Math.max(0, Number(input.belanja_jasa) || 0);
    const lainnya = isInternal ? 0 : Math.max(0, Number(input.belanja_lainnya) || 0);
    const sumBreakdown = bahan + sewa + jasa + lainnya;
    const finalRab = isInternal ? 0 : sumBreakdown > 0 ? sumBreakdown : Math.max(0, Number(input.rab_total) || 0);
    const next: ActivityRecord = {
      id: "act-" + Date.now(),
      organization_id: activeOrgId,
      name: input.name.trim(),
      jenis: input.jenis,
      divisi: input.divisi.trim() || "Umum",
      estimated_date: input.estimated_date || new Date().toISOString().slice(0, 10),
      target_peserta: input.target_peserta,
      rab_total: finalRab,
      belanja_bahan: bahan,
      belanja_sewa: sewa,
      belanja_jasa: jasa,
      belanja_lainnya: lainnya,
      realisasi_total: 0,
      status: "Running",
    };
    setState((prev) => ({ ...prev, activities: [next, ...prev.activities] }));
  };

  const submitPublicKasPayment: StoreContextValue["submitPublicKasPayment"] = (input) => {
    const today = new Date().toISOString().slice(0, 10);
    const tx: TransactionRecord = {
      id: "tx-pub-" + Date.now(),
      organization_id: input.organization_id,
      account_id: input.wallet_id,
      type: "income",
      amount: input.amount,
      paid_amount: 0,
      category: "Iuran Kas",
      description: `Pengajuan Kas ${input.member_name} (${input.period_labels.join(", ")} 2026)`,
      status: "pending",
      proof_url: input.proof_url || "",
      member_id: input.member_id,
      period_labels: input.period_labels,
      tx_date: today,
    };
    setState((prev) => ({ ...prev, transactions: [tx, ...prev.transactions] }));
  };

  const approveTransaction = (txId: string) => {
    const tx = state.transactions.find((t) => t.id === txId);
    if (!tx || tx.status === "verified") return;
    const remainingToAdd = Math.max(0, tx.amount - (tx.paid_amount || 0));
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const nextDues = [...prev.duesPayments];
      if (tx.member_id && tx.period_labels && tx.period_labels.length > 0) {
        const perPeriod = Math.round(tx.amount / tx.period_labels.length);
        tx.period_labels.forEach((lbl) => {
          const idx = nextDues.findIndex(
            (d) =>
              d.organization_id === tx.organization_id &&
              d.member_id === tx.member_id &&
              d.period_label === lbl
          );
          if (idx >= 0) {
            nextDues[idx] = { ...nextDues[idx], paid_amount: perPeriod, status: "verified", paid_at: today };
          } else {
            nextDues.push({
              id: `d-apv-${Date.now()}-${lbl}`,
              organization_id: tx.organization_id,
              member_id: tx.member_id!,
              period_year: 2026,
              period_label: lbl,
              amount: perPeriod,
              paid_amount: perPeriod,
              status: "verified",
              wallet_id: tx.account_id,
              paid_at: today,
            });
          }
        });
      }
      return {
        ...prev,
        duesPayments: nextDues,
        transactions: prev.transactions.map((t) =>
          t.id === txId ? { ...t, status: "verified", paid_amount: t.amount } : t
        ),
        wallets: prev.wallets.map((w) =>
          w.id === tx.account_id ? { ...w, current_balance: w.current_balance + remainingToAdd } : w
        ),
      };
    });
  };

  const approvePartialTransaction = (txId: string, paidAmount: number) => {
    const tx = state.transactions.find((t) => t.id === txId);
    const val = Math.max(0, Number(paidAmount) || 0);
    if (!tx || val <= 0) return;
    const nextPaid = Math.min(tx.amount, (tx.paid_amount || 0) + val);
    const isNowFull = nextPaid >= tx.amount;
    if (isNowFull) {
      approveTransaction(txId);
      return;
    }
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) =>
        t.id === txId ? { ...t, status: "partial", paid_amount: nextPaid } : t
      ),
      wallets: prev.wallets.map((w) =>
        w.id === tx.account_id ? { ...w, current_balance: w.current_balance + val } : w
      ),
    }));
  };

  const rejectTransaction = (txId: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) =>
        t.id === txId ? { ...t, status: "rejected" } : t
      ),
    }));
  };

  const deleteTransaction = (txId: string) => {
    const tx = state.transactions.find((t) => t.id === txId);
    if (!tx) return;
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== txId),
      wallets: prev.wallets.map((w) => {
        if (tx.status !== "verified") return w;
        if (tx.type === "income" && w.id === tx.account_id) {
          return { ...w, current_balance: w.current_balance - tx.amount };
        }
        if (tx.type === "expense" && w.id === tx.account_id) {
          return { ...w, current_balance: w.current_balance + tx.amount };
        }
        if (tx.type === "transfer") {
          if (w.id === tx.account_id) return { ...w, current_balance: w.current_balance + tx.amount };
          if (w.id === tx.target_account_id) return { ...w, current_balance: w.current_balance - tx.amount };
        }
        return w;
      }),
    }));
  };

  const reconcileWallet = (walletId: string, actualBalance: number, note: string) => {
    const w = state.wallets.find((x) => x.id === walletId);
    if (!w) return;
    const diff = actualBalance - w.current_balance;
    if (diff === 0) return;
    const tx: TransactionRecord = {
      id: "tx-rek-" + Date.now(),
      organization_id: w.organization_id,
      account_id: walletId,
      type: diff > 0 ? "income" : "expense",
      amount: Math.abs(diff),
      category: "Rekonsiliasi Saldo",
      description: note.trim() || `Penyesuaian saldo aktual ${w.name}`,
      status: "verified",
      tx_date: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((x) =>
        x.id === walletId ? { ...x, current_balance: actualBalance } : x
      ),
      transactions: [tx, ...prev.transactions],
    }));
  };

  const toggleLockPeriod = (periodYm: string) => {
    if (!activeOrgId) return;
    setState((prev) => {
      const cur = prev.lockedPeriods?.[activeOrgId] || [];
      const exists = cur.includes(periodYm);
      const next = exists ? cur.filter((p) => p !== periodYm) : [...cur, periodYm].sort();
      return {
        ...prev,
        lockedPeriods: {
          ...(prev.lockedPeriods || {}),
          [activeOrgId]: next,
        },
      };
    });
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
        submitPublicKasPayment,
        approveTransaction,
        approvePartialTransaction,
        rejectTransaction,
        deleteTransaction,
        reconcileWallet,
        toggleLockPeriod,
        activeLockedPeriods,
        loginDemo,
        logout,
        switchOrg,
        launchPresetDemo,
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
