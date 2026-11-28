import React, { useState } from 'react';
import { 
  Database, 
  ShieldCheck, 
  Layout, 
  Server, 
  Layers, 
  KeyRound, 
  GitBranch, 
  Clock, 
  HardDrive, 
  CheckCircle2, 
  Copy, 
  Check, 
  FileCode,
  FileSpreadsheet
} from 'lucide-react';

export const ArchitectureDocs: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'erd' | 'approval_aging' | 'ui_ux' | 'tech_stack'>('erd');
  const [copiedSql, setCopiedSql] = useState(false);

  const sqlSchemaCode = `-- =====================================================================
-- SKEMA BASIS DATA: APLIKASI MONITORING OPERASIONAL PINANG JAMBI
-- Engine: PostgreSQL 15+ / Supabase / Cloud SQL
-- =====================================================================

-- 1. ENUMS
CREATE TYPE user_role AS ENUM ('SUPER_ADMIN', 'FIELD_STAFF', 'WAREHOUSE_OPERATOR', 'INVESTOR');
CREATE TYPE ca_status AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'DISBURSED', 'SETTLED', 'REJECTED');
CREATE TYPE batch_stage AS ENUM ('PETANI', 'PENGERINGAN_SLA', 'GUDANG_SORTIR', 'PENGIRIMAN', 'TERJUAL');
CREATE TYPE pinang_grade AS ENUM ('BETARA_SUPER', 'BETARA_BULAT', 'PINANG_BELAH', 'PINANG_ASALAN');
CREATE TYPE attachment_type AS ENUM ('TIMBANGAN', 'NOTA_PEMBELIAN', 'BUKTI_BAYAR', 'MUTASI_BANK');

-- 2. USERS & ROLES
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'FIELD_STAFF',
    phone VARCHAR(30),
    assigned_region VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. PETANI MITRA (FARMERS)
CREATE TABLE farmers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    phone VARCHAR(30),
    village VARCHAR(100) NOT NULL, -- e.g. Desa Serdang Jaya, Betara
    district VARCHAR(100) NOT NULL, -- e.g. Tanjung Jabung Barat
    total_volume_sold_kg NUMERIC(12, 2) DEFAULT 0,
    rating NUMERIC(3, 2) DEFAULT 5.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. BATCH PRODUKSI KOMODITAS
CREATE TABLE batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_code VARCHAR(50) UNIQUE NOT NULL, -- e.g. BATCH-JMB-2026-04
    initial_date DATE NOT NULL DEFAULT CURRENT_DATE,
    total_wet_weight_kg NUMERIC(10, 2) DEFAULT 0,
    estimated_dry_weight_kg NUMERIC(10, 2) DEFAULT 0,
    actual_dry_weight_kg NUMERIC(10, 2),
    total_purchase_cost NUMERIC(15, 2) DEFAULT 0,
    operational_cost NUMERIC(15, 2) DEFAULT 0,
    total_capital_required NUMERIC(15, 2) DEFAULT 0,
    stage batch_stage NOT NULL DEFAULT 'PETANI',
    location VARCHAR(200) NOT NULL,
    is_sold BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. CASH ADVANCES (TALANGAN KAS LAPANGAN)
CREATE TABLE cash_advances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ca_number VARCHAR(50) UNIQUE NOT NULL, -- e.g. CA/2026/04/001
    staff_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    target_region VARCHAR(150) NOT NULL,
    requested_amount NUMERIC(15, 2) NOT NULL,
    approved_amount NUMERIC(15, 2),
    status ca_status NOT NULL DEFAULT 'PENDING_APPROVAL',
    purpose TEXT NOT NULL,
    requested_date DATE DEFAULT CURRENT_DATE,
    approved_date DATE,
    approved_by UUID REFERENCES users(id),
    disbursed_date DATE,
    settled_date DATE,
    realized_amount NUMERIC(15, 2) DEFAULT 0,
    remaining_amount NUMERIC(15, 2) DEFAULT 0,
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. TRANSAKSI PEMBELIAN PINANG (PURCHASES)
CREATE TABLE purchases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    purchase_number VARCHAR(50) UNIQUE NOT NULL,
    ca_id UUID NOT NULL REFERENCES cash_advances(id) ON DELETE RESTRICT,
    batch_id UUID NOT NULL REFERENCES batches(id) ON DELETE RESTRICT,
    farmer_id UUID NOT NULL REFERENCES farmers(id) ON DELETE RESTRICT,
    grade pinang_grade NOT NULL,
    gross_weight_kg NUMERIC(10, 2) NOT NULL,
    tare_weight_kg NUMERIC(10, 2) NOT NULL DEFAULT 0,
    net_weight_kg NUMERIC(10, 2) NOT NULL,
    price_per_kg NUMERIC(10, 2) NOT NULL,
    total_price NUMERIC(15, 2) NOT NULL,
    payment_method VARCHAR(20) NOT NULL DEFAULT 'CASH',
    created_by_id UUID NOT NULL REFERENCES users(id),
    transaction_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. CA DOKUMEN / LAMPIRAN BUKTI FISIK (MANDATORY PROOFS)
CREATE TABLE ca_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    purchase_id UUID REFERENCES purchases(id) ON DELETE CASCADE,
    ca_id UUID REFERENCES cash_advances(id) ON DELETE CASCADE,
    type attachment_type NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL, -- CDN / S3 / Cloudinary URL
    file_size_kb INT,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. SETTLEMENT CASH ADVANCE (REKONSILIASI KASIR)
CREATE TABLE ca_settlements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ca_id UUID UNIQUE NOT NULL REFERENCES cash_advances(id) ON DELETE RESTRICT,
    settled_by_staff_id UUID NOT NULL REFERENCES users(id),
    settled_date DATE DEFAULT CURRENT_DATE,
    total_disbursed NUMERIC(15, 2) NOT NULL,
    total_realized NUMERIC(15, 2) NOT NULL,
    remaining_cash_returned NUMERIC(15, 2) NOT NULL,
    difference_status VARCHAR(20) DEFAULT 'BALANCED',
    notes TEXT,
    verified_by_admin_id UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. INVENTORY SLA (PENGERINGAN 7 HARI & KADAR AIR)
CREATE TABLE inventory_sla (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_id UUID UNIQUE NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
    drying_start_date DATE NOT NULL,
    target_drying_days INT DEFAULT 7,
    current_day INT DEFAULT 0,
    initial_moisture_percent NUMERIC(5, 2) DEFAULT 43.0,
    current_moisture_percent NUMERIC(5, 2) DEFAULT 43.0,
    target_moisture_percent NUMERIC(5, 2) DEFAULT 13.0,
    weather_condition VARCHAR(50) DEFAULT 'TERIK',
    sla_status VARCHAR(30) DEFAULT 'ON_TRACK',
    last_turned_over_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. PEMETAAN ALOKASI INVESTOR (INVESTOR ALLOCATIONS)
CREATE TABLE investor_allocations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    investor_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    batch_id UUID NOT NULL REFERENCES batches(id) ON DELETE RESTRICT,
    allocated_capital NUMERIC(15, 2) NOT NULL,
    ownership_percentage NUMERIC(5, 2) NOT NULL, -- Rasio Kepemilikan (%)
    allocated_weight_kg NUMERIC(10, 2) NOT NULL,
    realized_revenue NUMERIC(15, 2) DEFAULT 0,
    profit_earned NUMERIC(15, 2) DEFAULT 0,
    roi_percentage NUMERIC(6, 2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. TRANSAKSI PENJUALAN EKSPOR (SALES)
CREATE TABLE sales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_id UUID UNIQUE NOT NULL REFERENCES batches(id) ON DELETE RESTRICT,
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    buyer_name VARCHAR(150) NOT NULL,
    buyer_location VARCHAR(200) NOT NULL,
    sale_date DATE NOT NULL DEFAULT CURRENT_DATE,
    sold_weight_kg NUMERIC(10, 2) NOT NULL,
    price_per_kg_sold NUMERIC(10, 2) NOT NULL,
    total_gross_revenue NUMERIC(15, 2) NOT NULL,
    total_batch_cost NUMERIC(15, 2) NOT NULL,
    net_profit NUMERIC(15, 2) NOT NULL,
    margin_percentage NUMERIC(6, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- INDEXES FOR HIGH-PERFORMANCE QUERYING
CREATE INDEX idx_ca_staff_status ON cash_advances(staff_id, status);
CREATE INDEX idx_ca_disbursed_date ON cash_advances(disbursed_date);
CREATE INDEX idx_purchases_ca ON purchases(ca_id);
CREATE INDEX idx_purchases_batch ON purchases(batch_id);
CREATE INDEX idx_investor_alloc_user ON investor_allocations(investor_user_id);
CREATE INDEX idx_batches_stage ON batches(stage);`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(sqlSchemaCode);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950/70 border border-slate-700/80 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              Technical Architecture & Deliverables
            </span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Arsitektur Sistem & Spesifikasi Teknis PinangOps Jambi
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Dokumentasi komprehensif skema ERD PostgreSQL, algoritma aging CA, matriks approval, dan rekomendasi stack cloud.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('erd')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              activeTab === 'erd' ? 'bg-amber-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            1. ERD & Skema DB
          </button>
          <button
            onClick={() => setActiveTab('approval_aging')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              activeTab === 'approval_aging' ? 'bg-amber-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            2. Approval & Aging
          </button>
          <button
            onClick={() => setActiveTab('ui_ux')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              activeTab === 'ui_ux' ? 'bg-amber-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            3. Struktur UI/UX
          </button>
          <button
            onClick={() => setActiveTab('tech_stack')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              activeTab === 'tech_stack' ? 'bg-amber-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            4. Tech Stack & S3
          </button>
        </div>
      </div>

      {/* TAB 1: ERD & SKEMA BASIS DATA */}
      {activeTab === 'erd' && (
        <div className="space-y-6">
          {/* Visual ERD Entity Relation Cards */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <Database className="w-5 h-5 text-amber-400" />
              Diagram Relasi Entitas (Entity Relationship Architecture)
            </h3>
            <p className="text-xs text-slate-400 mb-5">
              Hubungan kardinalitas antar tabel (1:M, 1:1, M:N) dirancang dengan integritas referensial kuat (ACID) untuk mencegah ketidaksinkronan dana talangan dan fisik komoditas.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {/* Card 1: Users & Cash Advance */}
              <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-3.5 space-y-2">
                <div className="font-bold text-emerald-400 flex items-center justify-between">
                  <span>Users & Roles (1)</span>
                  <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded text-slate-400 font-mono">1 : M</span>
                </div>
                <div className="text-slate-300">
                  <p className="font-semibold text-white">Relasi ke:</p>
                  <ul className="list-disc list-inside text-slate-400 space-y-0.5 mt-1">
                    <li><b>Cash_Advances:</b> Staff mengajukan banyak CA.</li>
                    <li><b>Investor_Allocations:</b> Investor memetakan modal ke banyak batch.</li>
                    <li><b>Audit Log & Approvals:</b> Owner menyetujui CA & Settlement.</li>
                  </ul>
                </div>
              </div>

              {/* Card 2: Cash Advance -> Purchases -> Attachments */}
              <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-3.5 space-y-2">
                <div className="font-bold text-amber-400 flex items-center justify-between">
                  <span>Cash_Advances (1)</span>
                  <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded text-slate-400 font-mono">1 : M & 1 : 1</span>
                </div>
                <div className="text-slate-300">
                  <p className="font-semibold text-white">Relasi ke:</p>
                  <ul className="list-disc list-inside text-slate-400 space-y-0.5 mt-1">
                    <li><b>Purchases (1:M):</b> 1 CA dipakai untuk banyak transaksi serap petani.</li>
                    <li><b>CA_Settlements (1:1):</b> Tepat 1 rekonsiliasi akhir penutup CA.</li>
                    <li><b>CA_Attachments (1:M):</b> Foto kuitansi, nota timbangan, bukti transfer.</li>
                  </ul>
                </div>
              </div>

              {/* Card 3: Batches -> SLA & Investors */}
              <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-3.5 space-y-2">
                <div className="font-bold text-blue-400 flex items-center justify-between">
                  <span>Batches (1)</span>
                  <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded text-slate-400 font-mono">1 : 1 & 1 : M</span>
                </div>
                <div className="text-slate-300">
                  <p className="font-semibold text-white">Relasi ke:</p>
                  <ul className="list-disc list-inside text-slate-400 space-y-0.5 mt-1">
                    <li><b>Inventory_SLA (1:1):</b> Siklus pengeringan 7 hari & kadar air batch.</li>
                    <li><b>Investor_Allocations (1:M):</b> Banyak investor dalam 1 batch komoditas.</li>
                    <li><b>Sales (1:1):</b> Transaksi ekspor FOB ketika batch siap jual.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* DDL SQL Script Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FileCode className="w-5 h-5 text-amber-400" />
                <span className="font-bold text-white text-sm">PostgreSQL Production DDL Script</span>
              </div>
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
              >
                {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSql ? 'Disalin ke Clipboard' : 'Salin Skrip SQL'}</span>
              </button>
            </div>

            <pre className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-[11px] font-mono text-emerald-300/90 overflow-x-auto max-h-[500px] leading-relaxed">
              {sqlSchemaCode}
            </pre>
          </div>
        </div>
      )}

      {/* TAB 2: LOGIKA APPROVAL & AGING ALGORITHM */}
      {activeTab === 'approval_aging' && (
        <div className="space-y-6">
          {/* Approval Matrix Flow */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-emerald-400" />
              Logika Approval Matrix Cash Advance (CA)
            </h3>
            <p className="text-xs text-slate-400 mb-5">
              Alur status state-machine dana talangan untuk menjamin tidak ada pencairan tanpa otorisasi pimpinan.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs">
              <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 text-center">
                <div className="w-7 h-7 rounded-full bg-slate-700 text-white font-bold mx-auto mb-1 flex items-center justify-center">1</div>
                <div className="font-bold text-white">DRAFT</div>
                <div className="text-[11px] text-slate-400 mt-1">Staff kasir menyiapkan rencana serap & estimasi tonase</div>
              </div>

              <div className="bg-amber-950/60 p-3.5 rounded-xl border border-amber-700 text-center">
                <div className="w-7 h-7 rounded-full bg-amber-500 text-black font-bold mx-auto mb-1 flex items-center justify-center">2</div>
                <div className="font-bold text-amber-300">PENDING_APPROVAL</div>
                <div className="text-[11px] text-amber-200/80 mt-1">Masuk antrean review Owner. Notifikasi WhatsApp & Web</div>
              </div>

              <div className="bg-blue-950/60 p-3.5 rounded-xl border border-blue-700 text-center">
                <div className="w-7 h-7 rounded-full bg-blue-500 text-white font-bold mx-auto mb-1 flex items-center justify-center">3</div>
                <div className="font-bold text-blue-300">APPROVED</div>
                <div className="text-[11px] text-blue-200/80 mt-1">Owner menyetujui nominal penuh atau disesuaikan</div>
              </div>

              <div className="bg-indigo-950/60 p-3.5 rounded-xl border border-indigo-700 text-center">
                <div className="w-7 h-7 rounded-full bg-indigo-500 text-white font-bold mx-auto mb-1 flex items-center justify-center">4</div>
                <div className="font-bold text-indigo-300">DISBURSED</div>
                <div className="text-[11px] text-indigo-200/80 mt-1">Dana cair ke rekening kasir. Counter timer aging dimulai!</div>
              </div>

              <div className="bg-emerald-950/60 p-3.5 rounded-xl border border-emerald-700 text-center">
                <div className="w-7 h-7 rounded-full bg-emerald-500 text-white font-bold mx-auto mb-1 flex items-center justify-center">5</div>
                <div className="font-bold text-emerald-300">SETTLED</div>
                <div className="text-[11px] text-emerald-200/80 mt-1">Nota fisik diverifikasi + sisa kas masuk kembali ke pool</div>
              </div>
            </div>
          </div>

          {/* Aging Algorithm Formulation */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-rose-400" />
              Algoritma Perhitungan Aging Report CA Lapangan
            </h3>
            
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-amber-300">
              <p className="font-bold text-white">// 1. Formula Hari Penuaan (Aging Days Formula):</p>
              <p className="mt-1">AgingDays = FLOOR((CURRENT_DATE - DisbursedDate))</p>
              <p className="mt-2 text-slate-400">// 2. Evaluasi Status SLA:</p>
              <p>IF (AgingDays &lt;= 2) -&gt; STATUS = 'NORMAL_GREEN' (Aman)</p>
              <p>ELSE IF (AgingDays == 3) -&gt; STATUS = 'WARNING_YELLOW' (Peringatan Batas SLA Hari Ini)</p>
              <p>ELSE IF (AgingDays &gt; 3) -&gt; STATUS = 'OVERDUE_RED' (Pelanggaran SLA 3 Hari)</p>
              <p className="mt-2 text-rose-400">// 3. Enforcement Policy (Aturan Penalti Sistem):</p>
              <p>IF (EXISTS (CA WHERE staff_id = @StaffId AND AgingDays &gt; 3 AND status != 'SETTLED')) &#123;</p>
              <p>&nbsp;&nbsp;BLOCK_NEW_CA_REQUEST(staff_id, reason="Harap selesaikan settlement CA sebelumnya");</p>
              <p>&nbsp;&nbsp;ALERT_OWNER_DASHBOARD(staff_id, outstanding_amount);</p>
              <p>&#125;</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/80 text-emerald-200">
                <span className="font-bold text-emerald-400 block mb-1">Hari 1 - 2 (Hijau / Aman):</span>
                <span>Kasir bergerak ke kebun petani Betara / Geragai. Melakukan transaksi pembelian tunai & upload nota timbangan realtime.</span>
              </div>

              <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-800/80 text-amber-200">
                <span className="font-bold text-amber-400 block mb-1">Hari 3 (Kuning / Peringatan):</span>
                <span>Sistem mengirim push alert ke kasir untuk menyerahkan sisa uang kas & berkas fisik ke kantor pusat Jambi.</span>
              </div>

              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/80 text-rose-200">
                <span className="font-bold text-rose-400 block mb-1">Hari &gt; 3 (Merah / Overdue Freeze):</span>
                <span>Kasir masuk blacklist sementara. Tombol "Ajukan CA Baru" dinonaktifkan otomatis sampai settlement disetujui Owner.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: STRUKTUR UI/UX DASHBOARD */}
      {activeTab === 'ui_ux' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-6">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Layout className="w-5 h-5 text-amber-400" />
            Spesifikasi Tata Letak UI/UX Dashboard
          </h3>
          <p className="text-xs text-slate-400">
            Desain difokuskan pada compact data-density, zero-confusion navigation, dan isolasi hak akses peran secara mutlak.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Owner UI */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 space-y-3">
              <div className="font-bold text-white flex items-center gap-1.5 text-sm">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                a) Dashboard Owner / Direktur
              </div>
              <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
                <li><b>KPI Bar:</b> Total Kas Pool, Total CA Outstanding, Realisasi Laba, Tonase Pinang.</li>
                <li><b>Aging Alert Widget:</b> Highlight CAs &gt; 3 hari dengan badge merah & nama kasir penanggung jawab.</li>
                <li><b>Approval Queue Modal:</b> Opsi setujui, ubah nilai pagu cair, atau tolak permohonan dana.</li>
                <li><b>Global Margin & Batch Profit:</b> Analisis harga beli per kg vs harga jual ekspor FOB Talang Duku.</li>
              </ul>
            </div>

            {/* Field Staff UI */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 space-y-3">
              <div className="font-bold text-white flex items-center gap-1.5 text-sm">
                <Layout className="w-4 h-4 text-amber-400" />
                b) Dashboard Tim Lapangan / Kasir
              </div>
              <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
                <li><b>Mobile-First Quick Actions:</b> Tombol mengambang "Input Pembelian Petani".</li>
                <li><b>Kamera & Mandatory Proof:</b> Form menolak simpan jika foto timbangan, nota fisik & kuitansi belum diupload.</li>
                <li><b>Saldo CA di Tangan:</b> Indikator sisa saldo tunai yang belum terpakai.</li>
                <li><b>Form Rekonsiliasi Settlement:</b> Perhitungan otomatis sisa dana tunai yang harus disetor kembali.</li>
              </ul>
            </div>

            {/* Investor UI */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 space-y-3">
              <div className="font-bold text-white flex items-center gap-1.5 text-sm">
                <Layers className="w-4 h-4 text-purple-400" />
                c) Dashboard Multi-Investor (View-Only)
              </div>
              <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
                <li><b>Isolasi Data (Row-Level Security):</b> Investor hanya melihat portofolio miliknya.</li>
                <li><b>Modal Mapping:</b> Berapa rupiah terpakai di batch aktif, berapa sisa cash pool, berapa hasil penjualan.</li>
                <li><b>Pelacak Fisik Komoditas:</b> Stepper 5-tahap (Di Petani → Jemur SLA → Gudang Sortir → Pengiriman → Terjual).</li>
                <li><b>Kalkulator ROI:</b> Transparansi pembagian dividen laba bersih per batch komoditas.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: REKOMENDASI TECH STACK & CLOUD STORAGE */}
      {activeTab === 'tech_stack' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-6">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-amber-400" />
            Rekomendasi Tech Stack & Solusi Cloud Storage Lapangan
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Storage Architecture for Remote Field Photos */}
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4 space-y-3">
              <h4 className="font-bold text-amber-300 flex items-center gap-1.5 text-sm">
                <HardDrive className="w-4 h-4 text-amber-400" />
                Manajemen Upload Dokumen Lapangan (S3 / Cloudinary)
              </h4>
              <p className="text-slate-300">
                Kondisi lapangan di pelosok perkebunan Tanjung Jabung Barat memiliki sinyal seluler terbatas (3G/4G). Arsitektur upload foto timbangan dirancang khusus:
              </p>
              <div className="space-y-2 text-slate-300">
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="font-semibold text-white block">1. Client-Side Image Compression (PWA Engine):</span>
                  <span className="text-slate-400">Kompresi foto HP 8MB menjadi ~300KB format WebP dengan resolusi optimal teks nota (1600x1200) sebelum dikirim, menghemat kuota & mencegah timeout.</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="font-semibold text-white block">2. Direct Upload via Pre-signed URL (AWS S3 / Cloudflare R2):</span>
                  <span className="text-slate-400">Browser upload langsung ke object storage bucket tanpa membebani memori server aplikasi backend.</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="font-semibold text-white block">3. Immutable Storage & WORM Policy:</span>
                  <span className="text-slate-400">Kuitansi dan foto timbangan di-lock untuk kepentingan audit finansial dan kepatuhan hukum perpajakan komoditas.</span>
                </div>
              </div>
            </div>

            {/* Application Frameworks Stack */}
            <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4 space-y-3">
              <h4 className="font-bold text-emerald-300 flex items-center gap-1.5 text-sm">
                <Server className="w-4 h-4 text-emerald-400" />
                Rekomendasi Arsitektur Backend & Database
              </h4>
              <div className="space-y-2 text-slate-300">
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="font-semibold text-white block">Frontend: React 19 / Next.js 15 (App Router) + Tailwind CSS</span>
                  <span className="text-slate-400">PWA berkemampuan offline cache, kamera native integration, responsive tablet untuk mandor gudang.</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="font-semibold text-white block">Backend: Node.js (TypeScript) + Fastify / NestJS</span>
                  <span className="text-slate-400">Micro-services atau modular monolith dengan REST API & WebSocket untuk update status pengeringan real-time.</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="font-semibold text-white block">Database: Managed PostgreSQL (Cloud SQL / Supabase)</span>
                  <span className="text-slate-400">Transaksional ACID ketat untuk mutasi uang CA, Row-Level Security (RLS) untuk membatasi view investor.</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="font-semibold text-white block">Auth & Security: JWT + RBAC (Role-Based Access Control)</span>
                  <span className="text-slate-400">Multi-tenant role gating antara Owner, Kasir, Gudang, dan Multi-Investor View-Only.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
