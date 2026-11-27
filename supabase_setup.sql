-- ============================================================
--  CASANOVA WEB  –  Supabase Database Setup
--  Run this entire file in Supabase → SQL Editor → New query
-- ============================================================

-- 1. ALLIANCES table
create table if not exists alliances (
  id          text primary key,
  name        text not null,
  subtitle    text not null default 'Alliance Division',
  description text not null default '',
  created_at  timestamptz not null default now()
);

-- 2. MEMBERS table
create table if not exists members (
  id          text primary key,
  codename    text not null,
  role        text not null default 'Member',
  division    text not null default 'CASANOVA',
  status      text not null default 'Online',
  rank        text not null default 'Operative',
  joined_at   text not null default '',
  contact     text not null default '-',
  bio         text not null default '',
  avatar      text not null default '',
  created_at  timestamptz not null default now()
);

-- 3. Disable RLS (public gang site — admin protected via UI password)
alter table alliances disable row level security;
alter table members   disable row level security;

-- 4. Seed default alliances
insert into alliances (id, name, subtitle, description) values
  ('VIP',       'VIP',       'Inner Circle',      'กลุ่มพันธมิตรระดับแกนนำและผู้สนับสนุนหลักของเครือข่าย CASANOVA'),
  ('ELITE',     'ELITE',     'High Command',      'หน่วยหัวกะทิที่รับผิดชอบภารกิจสำคัญและการประสานงานระดับสูง'),
  ('VANGUARD',  'VANGUARD',  'Frontline Unit',    'กองหน้าเคลื่อนที่เร็วประจำแนวปะทะและการเปิดพื้นที่ยุทธศาสตร์'),
  ('SHADOW',    'SHADOW',    'Covert Ops',        'หน่วยข่าวกรองและปฏิบัติการลับเฉพาะกิจในเงามืด'),
  ('APEX',      'APEX',      'Strike Division',   'กองกำลังจู่โจมหลักที่รวมผู้เล่นฝีมือระดับท็อปของเซิร์ฟเวอร์'),
  ('SYNDICATE', 'SYNDICATE', 'Trade & Logistics', 'ฝ่ายเศรษฐกิจ ทรัพยากร และการเจรจาพันธมิตรทางการค้า'),
  ('ROYAL',     'ROYAL',     'Sovereign Guard',   'องครักษ์พิทักษ์เกียรติยศและความมั่นคงของสภากลาง CASANOVA'),
  ('PHANTOM',   'PHANTOM',   'Night Watch',       'หน่วยลาดตระเวนช่วงดึกและการตอบโต้ฉับพลันตลอด 24 ชั่วโมง')
on conflict (id) do nothing;

-- 5. Seed default members
insert into members (id, codename, role, division, status, rank, joined_at, contact, bio) values
  ('mem-1', 'DON VEX',    'Founder / Leader', 'ROYAL',     'Online',     'Sovereign',  '2024-01-12', 'donvex#0001',       'ผู้ก่อตั้งและผู้นำสูงสุดแห่ง CASANOVA GANG ดูแลยุทธศาสตร์หลักและพันธมิตรทั้งหมด'),
  ('mem-2', 'NOIR KANE',  'Underboss',        'VIP',       'Online',     'Executive',  '2024-02-03', 'noirkane#0007',     'รองหัวหน้าแก๊ง ประสานงานสภากลางและการคัดเลือกสมาชิกเข้าสู่ Inner Circle'),
  ('mem-3', 'SILAS VALE', 'Tactician',        'ELITE',     'Online',     'Commander',  '2024-03-18', 'silas.v#1104',      'วางแผนยุทธวิธีและควบคุมการสั่งการภาคสนามของหน่วย ELITE'),
  ('mem-4', 'RAVEN X',    'Vanguard Lead',    'VANGUARD',  'In Mission', 'Captain',    '2024-04-09', 'ravenx#8842',       'ผู้นำแนวหน้าประจำหน่วย VANGUARD เชี่ยวชาญการบุกทะลวงและเปิดพื้นที่'),
  ('mem-5', 'NYX SHADE',  'Intel Officer',    'SHADOW',    'Online',     'Specialist', '2024-05-21', 'nyx.shade#4040',    'หัวหน้าหน่วยข่าวกรอง SHADOW รับผิดชอบการสืบค้นข้อมูลและการข่าวเชิงลึก'),
  ('mem-6', 'KAIROS',     'Apex Captain',     'APEX',      'Offline',    'Captain',    '2024-06-15', 'kairos#9090',       'หัวหน้ากองกำลังจู่โจม APEX ประจำการในภารกิจความเสี่ยงสูง'),
  ('mem-7', 'AURELIA',    'Treasury & Trade', 'SYNDICATE', 'Online',     'Director',   '2024-07-02', 'aurelia#2400',      'ผู้ดูแลคลังทรัพยากร เศรษฐกิจ และการเจรจาพันธมิตรกลุ่ม SYNDICATE'),
  ('mem-8', 'SPECTRE 09', 'Night Ops',        'PHANTOM',   'In Mission', 'Operative',  '2024-08-19', 'spectre09#7712',    'ปฏิบัติการลาดตระเวนช่วงดึกและคุ้มกันเขตอิทธิพลตลอด 24 ชั่วโมง')
on conflict (id) do nothing;
