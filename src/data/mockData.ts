import { 
  User, 
  CashAdvance, 
  Farmer, 
  Buyer, 
  MasterGrade, 
  PurchaseTransaction, 
  SaleTransaction, 
  InvestorSlot, 
  OperationalTrip, 
  ChartOfAccount, 
  AccountingPeriod, 
  CommodityConditionReport, 
  OpexTransaction, 
  InventoryStock,
  Agent,
  OrgStructureMember,
  PendingAuthorization,
  AuditTrailLog,
  MasterInvestor,
  DailyPriceReport
} from '../types';

// ---------------- 5 USERS SIMULATION ----------------
export const INITIAL_5_USERS: User[] = [
  {
    id: 'user-superuser',
    name: 'H. Syahrul Ramadhan',
    email: 'owner@ayahagronusantara.co.id',
    username: 'superuser',
    role: 'SUPERUSER',
    phone: '+62 812-7489-1100',
    title: 'Super User / Direktur Utama (Akses Seluruh Menu & Otoritas Penuh)',
    status: 'ACTIVE',
    createdAt: '2026-01-10',
    password: 'password123',
    mustChangePassword: false,
    resetStatus: 'NONE'
  },
  {
    id: 'user-operation',
    name: 'Rudi Hartono',
    email: 'operation@ayahagronusantara.co.id',
    username: 'adminop',
    role: 'ADMIN_OPERATION',
    phone: '+62 852-6691-3420',
    title: 'Admin Operational (Input Beli Multi-Grade, Gudang/Stok & Jual)',
    status: 'ACTIVE',
    createdAt: '2026-01-15',
    password: 'password123',
    mustChangePassword: false,
    resetStatus: 'NONE'
  },
  {
    id: 'user-finance',
    name: 'Siti Nurhaliza, S.Ak',
    email: 'finance@ayahagronusantara.co.id',
    username: 'adminfin',
    role: 'ADMIN_FINANCE',
    phone: '+62 813-6789-2010',
    title: 'Admin Finance (COA, Laporan Keuangan, Tutup Buku & CA)',
    status: 'ACTIVE',
    createdAt: '2026-01-15',
    password: 'password123',
    mustChangePassword: false,
    resetStatus: 'NONE'
  },
  {
    id: 'user-investor-1',
    name: 'H. Ridwan Siregar',
    email: 'ridwan.investor@gmail.com',
    username: 'investor1',
    role: 'INVESTOR',
    phone: '0812-7489-9012',
    investorId: 'INV-9012-0001-001',
    title: 'Investor Kemitraan (1 Slot @ Rp 20jt)',
    status: 'ACTIVE',
    createdAt: '2026-08-01',
    password: 'password123',
    mustChangePassword: false,
    resetStatus: 'NONE'
  },
  {
    id: 'user-investor-2',
    name: 'PT Nusantara Agro Kapital',
    email: 'investor2@nusantaragroup.id',
    username: 'investor2',
    role: 'INVESTOR',
    phone: '0821-5099-4400',
    investorId: 'INV-4400-0002-002',
    title: 'Investor Korporasi Kemitraan Slot',
    status: 'ACTIVE',
    createdAt: '2026-09-01',
    password: 'password123',
    mustChangePassword: false,
    resetStatus: 'NONE'
  }
];

// ---------------- MASTER INVESTOR BASELINE ----------------
export const INITIAL_INVESTORS: MasterInvestor[] = [
  {
    id: 'INV-9012-0001-001',
    name: 'H. Ridwan Siregar',
    nik: '1571012304850001',
    phone: '0812-7489-9012',
    address: 'Jl. Kolonel Abunjani No. 45, Danau Sipin, Kota Jambi',
    npwp: '08.234.567.8-331.000',
    bankName: 'Bank Mandiri',
    accountNumber: '110-00-9988776-1',
    accountHolderName: 'H. Ridwan Siregar',
    email: 'ridwan.investor@gmail.com',
    status: 'ACTIVE',
    registeredDate: '2026-08-01',
    addedBy: 'Super User'
  },
  {
    id: 'INV-4400-0002-002',
    name: 'PT Nusantara Agro Kapital',
    nik: '1571021508820002',
    phone: '0821-5099-4400',
    address: 'Sentra Bisnis The Hok, Jambi Selatan, Kota Jambi',
    npwp: '02.456.789.1-331.000',
    bankName: 'Bank BCA',
    accountNumber: '056-8899-123',
    accountHolderName: 'PT Nusantara Agro Kapital',
    email: 'investor2@nusantaragroup.id',
    status: 'ACTIVE',
    registeredDate: '2026-09-01',
    addedBy: 'Super User'
  }
];

// ---------------- MASTER GRADES ----------------
export const INITIAL_GRADES: MasterGrade[] = [
  {
    id: 'grd-01',
    code: 'GRADE-SUPER',
    name: 'Betara Super (Bulat Utuh Ekspor)',
    description: 'Biji pinang bulat seragam, daging padat kemerahan, kadar air ≤13%, bebas kutu & jamur basah.',
    targetMoisturePct: 13.0,
    benchmarkPricePerKg: 14500,
    status: 'ACTIVE'
  },
  {
    id: 'grd-02',
    code: 'GRADE-BULAT',
    name: 'Betara Bulat Kering Standar',
    description: 'Pinang gelondong bulat kering jemur, kadar air ≤14%, cocok untuk sortasi pengupasan.',
    targetMoisturePct: 14.0,
    benchmarkPricePerKg: 12500,
    status: 'ACTIVE'
  },
  {
    id: 'grd-03',
    code: 'GRADE-BELAH',
    name: 'Pinang Belah (Kualitas A)',
    description: 'Pinang belah dua kering oven/lantai jemur, bersih dari sabut, kadar air ≤12.5%.',
    targetMoisturePct: 12.5,
    benchmarkPricePerKg: 16000,
    status: 'ACTIVE'
  },
  {
    id: 'grd-04',
    code: 'GRADE-ASALAN',
    name: 'Pinang Asalan Basah (Kebun Petani)',
    description: 'Pinang basah baru kupas kulit dari pohon petani, kadar air ~40-45%, perlu penjemuran 7 hari.',
    targetMoisturePct: 42.0,
    benchmarkPricePerKg: 7800,
    status: 'ACTIVE'
  }
];

// ---------------- 1 DATA PETANI DUMMY BASELINE ----------------
export const INITIAL_FARMERS: Farmer[] = [
  {
    id: 'fm-001',
    name: 'Pak Syamsudin',
    phone: '+62 812-7401-9988',
    village: 'Desa Serdang Jaya',
    district: 'Betara, Tanjung Jabung Barat',
    bankName: 'Bank BRI',
    accountNumber: '5678-01-002934-53-1',
    accountHolderName: 'Syamsudin',
    status: 'ACTIVE',
    addedBy: 'Rudi Hartono (Admin Operation)',
    totalVolumeSoldKg: 1200
  }
];

// ---------------- 1 DATA BUYER DUMMY BASELINE ----------------
export const INITIAL_BUYERS: Buyer[] = [
  {
    id: 'by-001',
    name: 'Bapak Hendra Gunawan',
    companyName: 'PT Sumatera Pinang Eksportir',
    phone: '+62 811-987-654',
    location: 'Kawasan Industri Talang Duku, Muaro Jambi',
    address: 'Jl. Pelabuhan Samudera No. 88, Talang Duku, Jambi',
    status: 'ACTIVE',
    addedBy: 'H. Syahrul Ramadhan (Superuser)',
    totalVolumeBoughtKg: 1000
  }
];

// ---------------- 1 DATA AGENT (DENGAN LEBIH DARI 1 REKENING BANK) ----------------
export const INITIAL_AGENTS: Agent[] = [
  {
    id: 'agt-001',
    name: 'Baharuddin Al-Banjari',
    phone: '+62 813-7922-1044',
    email: 'baharuddin.broker@gmail.com',
    address: 'Jl. Patimura No. 14, Kota Jambi',
    bankAccounts: [
      {
        id: 'acc-agt-1',
        bankName: 'Bank BCA',
        accountNumber: '882-019-7744',
        accountHolderName: 'Baharuddin Al-Banjari',
        isPrimary: true
      },
      {
        id: 'acc-agt-2',
        bankName: 'Bank BRI',
        accountNumber: '0032-01-055112-50-9',
        accountHolderName: 'Baharuddin Al-Banjari',
        isPrimary: false
      }
    ],
    status: 'ACTIVE',
    addedBy: 'H. Syahrul Ramadhan (Superuser)',
    totalSlotsReferred: 1,
    totalIncentiveEarned: 600000,
    createdAt: '2026-09-15'
  }
];

// ---------------- STRUKTUR ORGANISASI RESMI PT AYAH AGRO NUSANTARA ----------------
export const INITIAL_ORG_MEMBERS: OrgStructureMember[] = [
  {
    id: 'org-01',
    name: 'Prof. Dr. H. M. Yahuza, M.M.',
    position: 'Komisaris Utama',
    department: 'DEWAN_KOMISARIS',
    phone: '+62 811-740-001',
    email: 'komisaris@ayahagronusantara.co.id',
    joinDate: '2025-01-01',
    level: 1,
    status: 'AKTIF',
    notes: 'Pengawas strategis korporasi dan tata kelola investasi kemitraan pinang'
  },
  {
    id: 'org-02',
    name: 'H. Syahrul Ramadhan',
    position: 'Direktur Utama',
    department: 'DIREKSI',
    reportsToId: 'org-01',
    reportsToName: 'Prof. Dr. H. M. Yahuza, M.M.',
    phone: '+62 812-7489-1100',
    email: 'syahrul@ayahagronusantara.co.id',
    joinDate: '2025-01-10',
    level: 2,
    status: 'AKTIF',
    notes: 'Pimpinan eksekutif operasional hulu-hilir ekspor pinang Jambi'
  },
  {
    id: 'org-03',
    name: 'Rudi Hartono',
    position: 'Direktur Operasional & Lapangan',
    department: 'OPERASIONAL',
    reportsToId: 'org-02',
    reportsToName: 'H. Syahrul Ramadhan',
    phone: '+62 852-6691-3420',
    email: 'rudi@ayahagronusantara.co.id',
    joinDate: '2025-01-15',
    level: 3,
    status: 'AKTIF',
    notes: 'Penanggung jawab serap panen petani, SLA penjemuran & logistik gudang'
  },
  {
    id: 'org-04',
    name: 'Siti Nurhaliza, S.Ak',
    position: 'Direktur Keuangan & Akuntansi',
    department: 'KEUANGAN',
    reportsToId: 'org-02',
    reportsToName: 'H. Syahrul Ramadhan',
    phone: '+62 813-6789-2010',
    email: 'siti@ayahagronusantara.co.id',
    joinDate: '2025-01-15',
    level: 3,
    status: 'AKTIF',
    notes: 'Penanggung jawab perbendaharaan, cash advance, bagi hasil & buku kas'
  },
  {
    id: 'org-05',
    name: 'Ahmad Sanusi',
    position: 'Kepala Gudang & Sortasi Sentra Betara',
    department: 'LOGISTIK_GUDANG',
    reportsToId: 'org-03',
    reportsToName: 'Rudi Hartono',
    phone: '+62 812-7890-4411',
    email: 'gudang.betara@ayahagronusantara.co.id',
    joinDate: '2025-02-01',
    level: 4,
    status: 'AKTIF',
    notes: 'Supervisi lantai jemur, kendali kadar air (MC ≤13%) dan karung goni 50kg'
  }
];

// ---------------- 1 DATA CASH ADVANCE BASELINE ----------------
export const INITIAL_CASH_ADVANCES: CashAdvance[] = [
  {
    id: 'ca-001',
    caNumber: 'CA-23102026-0001',
    staffId: 'user-operation',
    staffName: 'Rudi Hartono (Admin Operation)',
    targetRegion: 'Sentra Betara - Serap Kebun Desa Serdang Jaya',
    date: '2026-10-23',
    purpose: 'Serap panen pinang basah petani Poktan Serdang Jaya (Trip 1)',
    requestedAmount: 25_000_000,
    approvedAmount: 25_000_000,
    destinationBank: 'Bank BRI',
    destinationAccountNumber: '0032-01-049281-50-4',
    destinationAccountHolder: 'Rudi Hartono',
    notes: 'Pembelian langsung tunai timbangan petani untuk pinang mutu super.',
    status: 'DISBURSED',
    approvedDate: '2026-10-23',
    approvedBy: 'H. Syahrul Ramadhan (Superuser)',
    disbursedDate: '2026-10-23',
    disbursedBy: 'Siti Nurhaliza, S.Ak',
    financeTransferRef: 'TRF/MDR/261023/0011',
    realizedAmount: 17_400_000,
    remainingAmount: 7_600_000,
    allocatedInvestorId: 'inv-001',
    allocatedInvestorName: 'H. Ridwan Siregar'
  }
];

// ---------------- 1 DATA PEMBELIAN BASELINE ----------------
export const INITIAL_PURCHASES: PurchaseTransaction[] = [
  {
    id: 'pch-001',
    purchaseNumber: 'TRX-PCH-202610-001',
    date: '2026-10-23',
    farmerId: 'fm-001',
    farmerName: 'Pak Syamsudin',
    farmerLocation: 'Desa Serdang Jaya, Betara',
    items: [
      {
        id: 'pitem-1',
        gradeId: 'grd-01',
        gradeCode: 'GRADE-SUPER',
        gradeName: 'Betara Super (Bulat Utuh Ekspor)',
        grossWeightKg: 1220,
        tareWeightKg: 20,
        netWeightKg: 1200,
        pricePerKg: 14500,
        subtotal: 17400000
      }
    ],
    totalNetWeightKg: 1200,
    totalPrice: 17400000,
    paymentType: 'CASH',
    caId: 'ca-001',
    caNumber: 'CA-23102026-0001',
    attachments: [
      {
        id: 'att-pch-1',
        name: 'foto_pinang_betara_super.jpg',
        fileType: 'JPG',
        url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80',
        sizeKb: 1420,
        uploadedAt: '2026-10-23',
        category: 'PINANG',
        categoryLabel: 'Foto Pinang yang Dibeli',
        notes: 'Pinang mutu Betara Super bulat utuh diserap dari kebun petani.'
      },
      {
        id: 'att-pch-2',
        name: 'foto_timbangan_digital_kebun.jpg',
        fileType: 'JPG',
        url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
        sizeKb: 980,
        uploadedAt: '2026-10-23',
        category: 'TIMBANGAN',
        categoryLabel: 'Foto Timbangan',
        notes: 'Hasil timbang gantung digital lapangan: Bruto 1.220 kg, Tara 20 kg (Netto 1.200 kg).'
      },
      {
        id: 'att-pch-3',
        name: 'foto_nota_timbangan_petani.jpg',
        fileType: 'JPG',
        url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80',
        sizeKb: 750,
        uploadedAt: '2026-10-23',
        category: 'NOTA',
        categoryLabel: 'Foto Nota Pembelian',
        notes: 'Nota timbangan resmi basah ditandatangani Pak Syamsudin dan Admin Op Rudi.'
      }
    ],
    notes: 'Timbangan basah diserap langsung di kebun petani Sentra Betara.',
    createdByName: 'Rudi Hartono (Admin Operation)',
    tripId: 'TRIP-202610-01',
    isLocked: false
  }
];

// ---------------- 1 DATA PENJUALAN BASELINE ----------------
export const INITIAL_SALES: SaleTransaction[] = [
  {
    id: 'sal-001',
    invoiceNumber: 'INV-202610-001',
    date: '2026-10-23',
    buyerId: 'by-001',
    buyerName: 'Bapak Hendra Gunawan',
    buyerCompanyName: 'PT Sumatera Pinang Eksportir',
    buyerLocation: 'Kawasan Industri Talang Duku, Muaro Jambi',
    buyerAddress: 'Jl. Pelabuhan Samudera No. 88, Talang Duku, Jambi',
    items: [
      {
        id: 'sitem-1',
        gradeId: 'grd-01',
        gradeCode: 'GRADE-SUPER',
        gradeName: 'Betara Super (Bulat Utuh Ekspor)',
        soldWeightKg: 1000,
        pricePerKg: 18500,
        subtotal: 18500000
      }
    ],
    totalSoldWeightKg: 1000,
    totalGrossRevenue: 18500000,
    tripId: 'TRIP-202610-01',
    notes: 'Penyerahan barang FOB Pelabuhan Talang Duku, kontainer siap muat.',
    createdByName: 'Rudi Hartono (Admin Operation)',
    paymentStatus: 'LUNAS',
    duePaymentDate: '2026-10-23',
    isLocked: false
  }
];

// ---------------- 1 DATA OPEX BASELINE ----------------
export const INITIAL_OPEX_TRANSACTIONS: OpexTransaction[] = [
  {
    id: 'opx-001',
    transactionNumber: 'OPX-202610-001',
    date: '2026-10-23',
    type: 'EXPENSE',
    category: 'TENAGA_KERJA',
    description: 'Upah 5 orang tenaga kerja penjemuran lantai Sentra Betara (Hari ke-3)',
    amount: 1500000,
    investorSourceId: 'inv-001',
    investorSourceName: 'H. Ridwan Siregar',
    paymentMethod: 'CASH',
    recipientName: 'Mandor Jemur Kadir',
    receiptAttachmentName: 'kuitansi_upah_jemur.pdf',
    createdByName: 'Siti Nurhaliza, S.Ak',
    isLocked: false
  }
];

// ---------------- 1 DATA INVESTOR SLOT BASELINE ----------------
export const INITIAL_INVESTOR_SLOTS: InvestorSlot[] = [
  {
    id: 'slot-001',
    investorId: 'INV-9012-0001-001',
    investorName: 'H. Ridwan Siregar',
    nik: '1571012304850001',
    phone: '0812-7489-9012',
    bankName: 'Bank Mandiri',
    accountNumber: '110-00-9988776-1',
    accountHolderName: 'H. Ridwan Siregar',
    slotCount: 1,
    investmentPerSlot: 20000000,
    totalInvestment: 20000000,
    contractStartDate: '2026-10-01',
    contractDurationMonths: 4,
    contractEndDate: '2027-01-31',
    monthsElapsed: 1,
    monthlyTripQuota: 3,
    profitPerTripPerSlot: 1200000,
    totalTripsCompleted: 1,
    totalProfitReceived: 1200000,
    status: 'ACTIVE',
    earlyExitPenaltyPct: 10,
    agentId: 'agt-001',
    agentName: 'Baharuddin Al-Banjari',
    agentIncentivePct: 3,
    agentIncentiveAmount: 600000,
    agentIncentiveStatus: 'PAID',
    agentIncentiveAgingDays: 0,
    agentIncentivePaidDate: '2026-10-05',
    contractNumber: 'KONTRAK/4/2026/10/01/0001/9012',
    contractGeneratedAt: '2026-10-01'
  }
];

// ---------------- 1 DATA OPERATIONAL TRIP BASELINE ----------------
export const INITIAL_OPERATIONAL_TRIPS: OperationalTrip[] = [
  {
    id: 'trip-001',
    tripCode: 'TRIP-202610-01',
    periodMonth: '2026-10',
    tripNumberInMonth: 1,
    status: 'PENGOLAHAN',
    purchaseStage: {
      status: 'COMPLETED',
      volumeKg: 1200,
      totalCost: 17400000,
      farmerNames: ['Pak Syamsudin (Desa Serdang Jaya)'],
      date: '2026-10-23'
    },
    processingStage: {
      status: 'IN_PROGRESS',
      dryingDay: 3,
      moisturePct: 24.5,
      location: 'Lantai Jemur Sentra Betara, Jambi',
      photoUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d6910a719?w=800&auto=format&fit=crop&q=80'
    },
    salesStage: {
      status: 'PENDING',
      buyerName: 'PT Sumatera Pinang Eksportir (Talang Duku)',
      soldVolumeKg: 1000,
      grossRevenue: 18500000,
      date: '2026-10-23',
      dividendDistributed: true,
      dividendPerSlot: 1200000
    },
    notes: 'Trip pertama bulan Oktober berjalan sesuai SLA pengeringan 7 hari di bawah cuaca terik Betara.'
  }
];

// ---------------- DATA KONDISI REAL FISIK GUDANG BASELINE ----------------
export const INITIAL_CONDITION_REPORTS: CommodityConditionReport[] = [
  {
    id: 'cond-002',
    batchCode: 'BATCH-JMB-2610-01',
    reportDate: '2026-10-23',
    gradeId: 'grd-01',
    gradeName: 'Betara Super (Bulat Utuh Ekspor)',
    stage: 'GUDANG_SORTIR',
    dryingDay: 6,
    moisturePercent: 12.8,
    targetMoisturePercent: 13.0,
    weather: 'PANAS_TERIK',
    physicalLocation: 'Gudang Sortir & Lantai Jemur Sentra Betara Blok A, Jambi',
    qualityCondition: 'Pasca pengiriman INV-202610-001 (1.000 kg), sisa stok fisik di gudang dalam kondisi kering merata kadar air 12.8% bebas jamur.',
    notes: 'Update kondisi gudang setelah penjualan 1.000 kg: 100 kg sudah kering & dikarungi siap jual, 40 kg masih tahap jemur finishing.',
    photoUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d6910a719?w=800&auto=format&fit=crop&q=80',
    reportedByName: 'Rudi Hartono (Admin Operation)',
    turnoverStatus: 'Update Pasca Penjualan INV-202610-001',
    driedKg: 100,
    readyToSellKg: 100,
    dryingKg: 40,
    shrinkageKg: 60,
    relatedSaleRef: 'INV-202610-001'
  },
  {
    id: 'cond-001',
    batchCode: 'BATCH-JMB-2610-01',
    reportDate: '2026-10-22',
    gradeId: 'grd-01',
    gradeName: 'Betara Super (Bulat Utuh Ekspor)',
    stage: 'PENGERINGAN_SLA',
    dryingDay: 5,
    moisturePercent: 16.5,
    targetMoisturePercent: 13.0,
    weather: 'PANAS_TERIK',
    physicalLocation: 'Lantai Jemur Sentra Betara Blok A, Jambi',
    qualityCondition: 'Penurunan kadar air optimal (-5.5%/hari), aroma pinang segar kemerahan tanpa jamur.',
    notes: 'Dari total serapan 1.200 kg, 900 kg sudah kering siap sortir karung dan 240 kg masih dijemur di lantai jemur.',
    photoUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
    reportedByName: 'Rudi Hartono (Admin Operation)',
    turnoverStatus: 'Proses Jemur Hari ke-5 dari 7 Hari SLA',
    driedKg: 900,
    readyToSellKg: 900,
    dryingKg: 240,
    shrinkageKg: 60
  }
];

// ---------------- DAILY REPORT HARGA BELI & HARGA JUAL PINANG ----------------
export const INITIAL_DAILY_PRICE_REPORTS: DailyPriceReport[] = [
  {
    id: 'dpr-001',
    date: '2026-10-17',
    gradeId: 'grd-01',
    gradeCode: 'GRADE-SUPER',
    gradeName: 'Betara Super (Bulat Utuh Ekspor)',
    buyPricePerKg: 13800,
    sellPricePerKg: 17800,
    notes: 'Harga awal pekan Sentra Betara, suplai petani cukup stabil.',
    recordedByName: 'Rudi Hartono (Admin Operation)'
  },
  {
    id: 'dpr-002',
    date: '2026-10-18',
    gradeId: 'grd-01',
    gradeCode: 'GRADE-SUPER',
    gradeName: 'Betara Super (Bulat Utuh Ekspor)',
    buyPricePerKg: 14000,
    sellPricePerKg: 18000,
    notes: 'Permintaan buyer ekspor Talang Duku naik tipis.',
    recordedByName: 'Rudi Hartono (Admin Operation)'
  },
  {
    id: 'dpr-003',
    date: '2026-10-19',
    gradeId: 'grd-01',
    gradeCode: 'GRADE-SUPER',
    gradeName: 'Betara Super (Bulat Utuh Ekspor)',
    buyPricePerKg: 14200,
    sellPricePerKg: 18100,
    notes: 'Penyesuaian harga kebun mengikuti kualitas kadar air rendah.',
    recordedByName: 'Rudi Hartono (Admin Operation)'
  },
  {
    id: 'dpr-004',
    date: '2026-10-20',
    gradeId: 'grd-01',
    gradeCode: 'GRADE-SUPER',
    gradeName: 'Betara Super (Bulat Utuh Ekspor)',
    buyPricePerKg: 14100,
    sellPricePerKg: 18250,
    notes: 'Cuaca terik mempercepat pengeringan, margin ekspor terjaga.',
    recordedByName: 'Rudi Hartono (Admin Operation)'
  },
  {
    id: 'dpr-005',
    date: '2026-10-21',
    gradeId: 'grd-01',
    gradeCode: 'GRADE-SUPER',
    gradeName: 'Betara Super (Bulat Utuh Ekspor)',
    buyPricePerKg: 14300,
    sellPricePerKg: 18300,
    notes: 'Persiapan muat kontainer ekspor awal bulan.',
    recordedByName: 'Rudi Hartono (Admin Operation)'
  },
  {
    id: 'dpr-006',
    date: '2026-10-22',
    gradeId: 'grd-01',
    gradeCode: 'GRADE-SUPER',
    gradeName: 'Betara Super (Bulat Utuh Ekspor)',
    buyPricePerKg: 14400,
    sellPricePerKg: 18400,
    notes: 'Buyer pelabuhan mengonfirmasi kenaikan harga beli FOB.',
    recordedByName: 'Rudi Hartono (Admin Operation)'
  },
  {
    id: 'dpr-007',
    date: '2026-10-23',
    gradeId: 'grd-01',
    gradeCode: 'GRADE-SUPER',
    gradeName: 'Betara Super (Bulat Utuh Ekspor)',
    buyPricePerKg: 14500,
    sellPricePerKg: 18500,
    notes: 'Harga realisasi serap petani Rp 14.500/kg & jual FOB Rp 18.500/kg.',
    recordedByName: 'Rudi Hartono (Admin Operation)'
  }
];

export const INITIAL_COA: ChartOfAccount[] = [
  { id: 'coa-101', accountCode: '1-1001', accountName: 'Kas Operasional Lapangan (CA)', nature: 'DEBIT', mapping: 'Asset', initialBalance: 0, isSystemDefault: true },
  { id: 'coa-102', accountCode: '1-1002', accountName: 'Kas Bank Operasional PT AYAH', nature: 'DEBIT', mapping: 'Asset', initialBalance: 0, isSystemDefault: true },
  { id: 'coa-103', accountCode: '1-1003', accountName: 'Persediaan Pinang di Gudang (Inventory)', nature: 'DEBIT', mapping: 'Asset', initialBalance: 0, isSystemDefault: true },
  { id: 'coa-104', accountCode: '1-1004', accountName: 'Piutang Pembelian (Asset)', nature: 'DEBIT', mapping: 'Asset', initialBalance: 0, isSystemDefault: true },
  { id: 'coa-201', accountCode: '2-1001', accountName: 'Kewajiban Jangka Pendek (Kewajiban)', nature: 'CREDIT', mapping: 'Liabilities', initialBalance: 0, isSystemDefault: true },
  { id: 'coa-202', accountCode: '2-1002', accountName: 'Hutang Komisi Insentif Agent', nature: 'CREDIT', mapping: 'Liabilities', initialBalance: 0, isSystemDefault: true },
  { id: 'coa-301', accountCode: '3-1001', accountName: 'Modal Investasi Kemitraan Slot', nature: 'CREDIT', mapping: 'Equity', initialBalance: 0, isSystemDefault: true },
  { id: 'coa-401', accountCode: '4-1001', accountName: 'Pendapatan Penjualan Pinang Ekspor', nature: 'CREDIT', mapping: 'Income', initialBalance: 0, isSystemDefault: true },
  { id: 'coa-402', accountCode: '4-2001', accountName: 'Pendapatan Pinalty (Pendapatan)', nature: 'CREDIT', mapping: 'Income', initialBalance: 0, isSystemDefault: true },
  { id: 'coa-501', accountCode: '5-1001', accountName: 'Beban Pokok Pembelian Pinang Petani', nature: 'DEBIT', mapping: 'Expense', initialBalance: 0, isSystemDefault: true },
  { id: 'coa-502', accountCode: '5-1002', accountName: 'Biaya Insentif (Biaya)', nature: 'DEBIT', mapping: 'Expense', initialBalance: 0, isSystemDefault: true },
  { id: 'coa-503', accountCode: '5-1003', accountName: 'Beban Bagi Hasil Kemitraan (Biaya)', nature: 'DEBIT', mapping: 'Expense', initialBalance: 0, isSystemDefault: true },
  { id: 'coa-504', accountCode: '5-2001', accountName: 'Beban Operasional Lapangan (OPEX)', nature: 'DEBIT', mapping: 'Expense', initialBalance: 0, isSystemDefault: true }
];

// ---------------- GENERATE ACCOUNTING PERIODS FROM 2025 TO 2036 ----------------
const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export const generateAccountingPeriods = (): AccountingPeriod[] => {
  const periods: AccountingPeriod[] = [];
  for (let year = 2025; year <= 2036; year++) {
    for (let month = 1; month <= 12; month++) {
      const monthStr = month < 10 ? `0${month}` : `${month}`;
      const periodKey = `${year}-${monthStr}`;
      const periodName = `${MONTH_NAMES[month - 1]} ${year}`;
      const lastDay = new Date(year, month, 0).getDate();
      const startDate = `${year}-${monthStr}-01`;
      const endDate = `${year}-${monthStr}-${lastDay}`;
      
      // Default: current period (2026-10) is OPEN, prior closed, future open
      const isPast = year < 2026 || (year === 2026 && month < 10);
      const isCurrent = year === 2026 && month === 10;
      
      periods.push({
        id: `prd-${periodKey}`,
        periodKey,
        periodName,
        year,
        month,
        startDate,
        endDate,
        status: isPast ? 'CLOSED' : 'OPEN',
        closedAt: isPast ? `${year}-${monthStr}-${lastDay} 23:59` : undefined,
        closedByName: isPast ? 'Siti Nurhaliza, S.Ak (Admin Finance)' : undefined,
        netProfitCalculated: isCurrent ? 1100000 : 0,
        retainedEarningsCalculated: isPast ? 35000000 : 0,
        totalRevenue: isCurrent ? 18500000 : 0,
        totalExpenses: isCurrent ? 17400000 : 0
      });
    }
  }
  return periods;
};

export const INITIAL_ACCOUNTING_PERIODS: AccountingPeriod[] = generateAccountingPeriods();

// ---------------- 1 PENDING AUTHORIZATION DUMMY ----------------
// Provides instant demonstration of the notification bell and dual-approval workflow!
export const INITIAL_PENDING_AUTHORIZATIONS: PendingAuthorization[] = [
  {
    id: 'auth-001',
    authNumber: 'AUTH-202610-001',
    entityType: 'INVESTOR_SLOT',
    entityId: 'slot-app-002',
    actionType: 'INVESTOR_SLOT',
    title: 'Pengajuan Beli Slot Kemitraan Baru (1 Slot @ 20jt)',
    description: 'Investor PT Nusantara Agro Kapital mengajukan pembelian 1 Slot (Rp 20.000.000) dengan referensi Agent Baharuddin Al-Banjari (Insentif 3%: Rp 600.000).',
    requestedById: 'user-investor-2',
    requestedByName: 'PT Nusantara Agro Kapital',
    requestedByRole: 'INVESTOR',
    requestedAt: '2026-10-23 09:30',
    allowedApproverRoles: ['SUPERUSER', 'ADMIN_FINANCE'],
    status: 'PENDING',
    proposedData: {
      investorId: 'inv-002',
      investorName: 'PT Nusantara Agro Kapital',
      slotCount: 1,
      totalInvestment: 20000000,
      agentId: 'agt-001',
      agentName: 'Baharuddin Al-Banjari',
      agentIncentiveAmount: 600000
    }
  }
];

// ---------------- INITIAL AUDIT TRAIL LOGS ----------------
export const INITIAL_AUDIT_LOGS: AuditTrailLog[] = [
  {
    id: 'audit-001',
    timestamp: '2026-10-23 08:00:15',
    date: '2026-10-23',
    month: '10',
    year: '2026',
    userId: 'user-superuser',
    userName: 'H. Syahrul Ramadhan',
    userRole: 'SUPERUSER',
    actionType: 'LOGIN',
    module: 'Authentication',
    targetRef: 'AUTH-SESSION',
    details: 'Login berhasil ke sistem PinangOps Jambi sebagai Super User / Direktur Utama',
    ipAddress: '180.252.164.22'
  },
  {
    id: 'audit-002',
    timestamp: '2026-10-23 08:15:30',
    date: '2026-10-23',
    month: '10',
    year: '2026',
    userId: 'user-operation',
    userName: 'Rudi Hartono',
    userRole: 'ADMIN_OPERATION',
    actionType: 'CREATE',
    module: 'Cash Advance',
    targetRef: 'CA-23102026-0001',
    details: 'Mengajukan Cash Advance Rp 25.000.000 untuk serap panen pinang basah Poktan Serdang Jaya',
    ipAddress: '180.252.164.24'
  },
  {
    id: 'audit-003',
    timestamp: '2026-10-23 08:30:10',
    date: '2026-10-23',
    month: '10',
    year: '2026',
    userId: 'user-superuser',
    userName: 'H. Syahrul Ramadhan',
    userRole: 'SUPERUSER',
    actionType: 'AUTHORIZE',
    module: 'Cash Advance',
    targetRef: 'CA-23102026-0001',
    details: 'Menyetujui (Author) Cash Advance CA-23102026-0001 nominal Rp 25.000.000',
    ipAddress: '180.252.164.22'
  },
  {
    id: 'audit-004',
    timestamp: '2026-10-23 08:45:00',
    date: '2026-10-23',
    month: '10',
    year: '2026',
    userId: 'user-finance',
    userName: 'Siti Nurhaliza, S.Ak',
    userRole: 'ADMIN_FINANCE',
    actionType: 'AUTHORIZE',
    module: 'Cash Advance',
    targetRef: 'CA-23102026-0001',
    details: 'Disbursement dana CA transfer Bank BRI Ref TRF/MDR/261023/0011 dialokasikan dari Investor H. Ridwan Siregar',
    ipAddress: '180.252.164.30'
  },
  {
    id: 'audit-005',
    timestamp: '2026-10-23 09:10:22',
    date: '2026-10-23',
    month: '10',
    year: '2026',
    userId: 'user-operation',
    userName: 'Rudi Hartono',
    userRole: 'ADMIN_OPERATION',
    actionType: 'CREATE',
    module: 'Pembelian Pinang',
    targetRef: 'TRX-PCH-202610-001',
    details: 'Input transaksi pembelian pinang Betara Super 1.200 kg @ Rp 14.500 dari Pak Syamsudin (Rp 17.400.000)',
    ipAddress: '180.252.164.24'
  },
  {
    id: 'audit-006',
    timestamp: '2026-10-23 09:30:45',
    date: '2026-10-23',
    month: '10',
    year: '2026',
    userId: 'user-investor-2',
    userName: 'PT Nusantara Agro Kapital',
    userRole: 'INVESTOR',
    actionType: 'SLOT_PURCHASE',
    module: 'Investor Slot',
    targetRef: 'AUTH-202610-001',
    details: 'Mengajukan pembelian 1 Slot Kemitraan @ Rp 20.000.000 online via Agent Baharuddin Al-Banjari',
    ipAddress: '114.124.201.88'
  }
];
