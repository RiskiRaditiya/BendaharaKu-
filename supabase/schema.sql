-- ============================================================
-- BENDAHARAKU - SUPABASE MULTI-TENANT SCHEMA & RLS POLICIES
-- Jalankan file ini di Supabase SQL Editor (Project Baru)
-- ============================================================

create extension if not exists "pgcrypto";

-- 1. PROFILES (Sinkron dengan auth.users, termasuk flag super_admin)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  full_name text not null default '',
  is_super_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. ORGANIZATIONS (Multi-Tenant Workspace)
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  org_type text not null default 'ormawa' check (org_type in ('ormawa', 'rtrw', 'masjid', 'komunitas', 'custom')),
  logo_url text default '',
  plan_type text not null default 'period_1y' check (plan_type in ('demo', 'period_6m', 'period_1y', 'lifetime')),
  plan_status text not null default 'active' check (plan_status in ('active', 'trial', 'suspended', 'expired')),
  expired_at timestamptz,
  settings_json jsonb not null default '{
    "dues_cycle": "monthly",
    "dues_amount": 10000,
    "modules": { "proker": true, "absensi": true, "public_portal": true },
    "member_fields": {
      "no_induk": true,
      "divisi": true,
      "jabatan": true,
      "prodi_instansi": true,
      "gender": true,
      "birth_date": false,
      "no_wa": true,
      "email": true,
      "address": false
    },
    "kwitansi": {
      "org_name": "",
      "org_subtitle": "Biro Bendahara Umum",
      "kota": "Jakarta",
      "jabatan_ttd": "Bendahara Umum",
      "nama_ttd": "",
      "nim_ttd": "",
      "use_stempel": true,
      "stempel_url": "",
      "ttd_url": ""
    }
  }'::jsonb,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- 3. ORG MEMBERSHIPS (1 Akun bisa gabung banyak organisasi dengan role berbeda)
create table if not exists public.org_memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'bendahara' check (role in ('owner', 'bendahara', 'internal')),
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

-- 4. PAYMENT ACCOUNTS (Dompet Dinamis - Unlimited per Organisasi)
create table if not exists public.payment_accounts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  type text not null default 'cash' check (type in ('cash', 'bank', 'ewallet', 'qris', 'other')),
  account_number text default '',
  account_holder text default '',
  qris_url text default '',
  opening_balance bigint not null default 0,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 5. MEMBERS (Pendataan Anggota Fleksibel + Arsip Aktif/Tidak Aktif)
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  full_name text not null,
  no_induk text default '',
  divisi text default '',
  jabatan text default 'Anggota',
  prodi_instansi text default '',
  gender text default '',
  birth_date date,
  no_wa text default '',
  email text default '',
  address text default '',
  extra_json jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6. ACTIVITIES (Proker / Agenda Kerja)
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  jenis text not null default 'Program Kerja',
  divisi text default '',
  estimated_date date,
  target_peserta text default 'Semua',
  rab_total bigint not null default 0,
  status text not null default 'Running',
  created_at timestamptz not null default now()
);

-- 7. TRANSACTIONS (Pemasukan, Pengeluaran, & Transfer Antar Dompet)
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  account_id uuid not null references public.payment_accounts(id),
  target_account_id uuid references public.payment_accounts(id),
  type text not null check (type in ('income', 'expense', 'transfer')),
  amount bigint not null check (amount > 0),
  paid_amount bigint not null default 0,
  category text default 'Umum',
  description text not null default '',
  status text not null default 'verified' check (status in ('verified', 'pending', 'partial', 'rejected')),
  proof_url text default '',
  member_id uuid references public.members(id) on delete set null,
  activity_id uuid references public.activities(id) on delete set null,
  tx_date date not null default current_date,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- 8. DUES PAYMENTS (Pelacakan Iuran Kas per Periode/Bulan)
create table if not exists public.dues_payments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  period_year int not null,
  period_label text not null,
  amount bigint not null default 0,
  transaction_id uuid references public.transactions(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (organization_id, member_id, period_year, period_label)
);

-- 9. ATTENDANCE (Absensi Kaderisasi)
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  activity_id uuid not null references public.activities(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  status text not null default 'hadir_wajib' check (status in ('hadir_wajib', 'hadir_sunnah', 'izin', 'alfa')),
  notes text default '',
  updated_at timestamptz not null default now(),
  unique (activity_id, member_id)
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) - ISOLASI KETAT PER ORGANISASI
-- ============================================================
alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.org_memberships enable row level security;
alter table public.payment_accounts enable row level security;
alter table public.members enable row level security;
alter table public.activities enable row level security;
alter table public.transactions enable row level security;
alter table public.dues_payments enable row level security;
alter table public.attendance enable row level security;

create or replace function public.is_super_admin()
returns boolean language sql security definer stable as $$
  select exists (select 1 from public.profiles where id = auth.uid() and is_super_admin = true);
$$;

create or replace function public.has_org_role(org_id uuid, allowed_roles text[])
returns boolean language sql security definer stable as $$
  select public.is_super_admin() or exists (
    select 1 from public.org_memberships
    where organization_id = org_id and user_id = auth.uid() and role = any(allowed_roles)
  );
$$;

-- Profiles
create policy "Users view own profile" on public.profiles
  for select using (id = auth.uid() or public.is_super_admin());
create policy "Users update own profile" on public.profiles
  for update using (id = auth.uid());

-- Organizations
create policy "Members and Super Admin read orgs" on public.organizations
  for select using (public.has_org_role(id, array['owner','bendahara','internal']));
create policy "Authenticated users create org" on public.organizations
  for insert with check (auth.uid() is not null);
create policy "Owner/Bendahara/SuperAdmin update org" on public.organizations
  for update using (public.has_org_role(id, array['owner','bendahara']));

-- Memberships
create policy "Read memberships" on public.org_memberships
  for select using (user_id = auth.uid() or public.has_org_role(organization_id, array['owner','bendahara']));
create policy "Manage memberships" on public.org_memberships
  for all using (public.has_org_role(organization_id, array['owner','bendahara']));

-- Payment Accounts (Hanya Owner/Bendahara/SuperAdmin)
create policy "Finance read payment accounts" on public.payment_accounts
  for select using (public.has_org_role(organization_id, array['owner','bendahara']));
create policy "Finance write payment accounts" on public.payment_accounts
  for all using (public.has_org_role(organization_id, array['owner','bendahara']));

-- Transactions & Dues (Hanya Owner/Bendahara/SuperAdmin)
create policy "Finance manage transactions" on public.transactions
  for all using (public.has_org_role(organization_id, array['owner','bendahara']));
create policy "Finance manage dues" on public.dues_payments
  for all using (public.has_org_role(organization_id, array['owner','bendahara']));

-- Members, Activities & Attendance (Owner, Bendahara, & Internal/Kaderisasi)
create policy "Org staff manage members" on public.members
  for all using (public.has_org_role(organization_id, array['owner','bendahara','internal']));
create policy "Org staff manage activities" on public.activities
  for all using (public.has_org_role(organization_id, array['owner','bendahara','internal']));
create policy "Org staff manage attendance" on public.attendance
  for all using (public.has_org_role(organization_id, array['owner','bendahara','internal']));
