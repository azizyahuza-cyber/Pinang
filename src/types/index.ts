export type UserRole = 
  | 'SUPERUSER' 
  | 'ADMIN_OPERATION' 
  | 'ADMIN_FINANCE' 
  | 'INVESTOR';

export interface User {
  id: string;
  name: string;
  email: string;
  username?: string;
  role: UserRole;
  phone: string;
  avatar?: string;
  investorId?: string; // If role is INVESTOR
  title: string;
  status?: 'ACTIVE' | 'INACTIVE';
  createdAt?: string;
  password?: string;
  mustChangePassword?: boolean;
  resetRequested?: boolean;
  resetRequestedAt?: string;
  resetReason?: string;
  resetStatus?: 'NONE' | 'PENDING' | 'APPROVED';
}

export type CAStatus = 
  | 'PENDING_APPROVAL' // Baru diajukan oleh Admin Operation, menunggu Superuser
  | 'APPROVED'         // Disetujui Superuser, menunggu alokasi & transfer Finance
  | 'DISBURSED'        // Ditransfer oleh Finance (Real money), siap dipakai beli pinang
  | 'SETTLED'          // Sudah dipertanggungjawabkan dengan nota & sisa uang dikembalikan
  | 'REJECTED';        // Ditolak Superuser dengan alasan

export interface Attachment {
  id: string;
  name: string;
  fileType: 'PDF' | 'JPG' | 'JPEG' | 'PNG' | 'TIF';
  url: string;
  sizeKb: number;
  uploadedAt: string;
  category?: 'PINANG' | 'TIMBANGAN' | 'NOTA' | 'LAINNYA';
  categoryLabel?: string;
  notes?: string;
}

export interface BankAccountDetails {
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
}

export interface CashAdvance {
  id: string;
  caNumber: string; // Format: CA-ddmmyyyy-0001
  staffId: string;
  staffName: string;
  targetRegion: string;
  date: string; // Tanggal pengajuan
  purpose: string;
  requestedAmount: number;
  approvedAmount?: number;
  
  // Detail Rekening Tujuan
  destinationBank: string;
  destinationAccountNumber: string;
  destinationAccountHolder: string;
  notes: string;
  
  status: CAStatus;
  
  // Superuser Approval
  approvedDate?: string;
  approvedBy?: string;
  rejectionReason?: string;
  
  // Finance Disbursement
  disbursedDate?: string;
  disbursedBy?: string;
  financeTransferRef?: string;
  allocatedInvestorId?: string;
  allocatedInvestorName?: string;
  
  // Settlement info
  settledDate?: string;
  realizedAmount: number;
  remainingAmount: number;
  settlementNotes?: string;
  settlementAttachments?: Attachment[];
}

export interface Farmer {
  id: string;
  name: string;
  phone: string;
  village: string;
  district: string;
  bankName?: string;
  accountNumber?: string;
  accountHolderName?: string;
  status: 'ACTIVE' | 'PENDING_APPROVAL';
  addedBy: string;
  totalVolumeSoldKg: number;
}

export interface Buyer {
  id: string;
  name: string;
  companyName: string;
  phone: string;
  location: string;
  address?: string;
  status: 'ACTIVE' | 'PENDING_APPROVAL';
  addedBy: string;
  totalVolumeBoughtKg: number;
}

export interface MasterGrade {
  id: string;
  code: string; // e.g. "GRADE-SUPER", "GRADE-BULAT", "GRADE-BELAH", "GRADE-ASALAN"
  name: string;
  description: string;
  targetMoisturePct: number;
  benchmarkPricePerKg: number;
  status: 'ACTIVE' | 'INACTIVE';
}

// ---------------- MASTER AGENT (MULTI-REKENING) ----------------
export interface AgentBankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
  isPrimary?: boolean;
}

export interface Agent {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  bankAccounts: AgentBankAccount[]; // BISA LEBIH DARI 1 REK
  status: 'ACTIVE' | 'PENDING_APPROVAL';
  addedBy: string;
  totalSlotsReferred: number;
  totalIncentiveEarned: number;
  createdAt?: string;
}

// ---------------- STRUKTUR ORGANISASI ----------------
export interface OrgStructureMember {
  id: string;
  name: string;
  position: string;
  department: 'DEWAN_KOMISARIS' | 'DIREKSI' | 'OPERASIONAL' | 'KEUANGAN' | 'LOGISTIK_GUDANG' | 'LAPANGAN';
  reportsToId?: string;
  reportsToName?: string;
  phone: string;
  email: string;
  joinDate: string;
  level: 1 | 2 | 3 | 4 | 5; // 1: Komisaris, 2: Direktur Utama, 3: Direktur, 4: Manager/Supervisor, 5: Staf
  status: 'AKTIF' | 'CUTI' | 'NONAKTIF';
  notes?: string;
  photoUrl?: string;
}

// ---------------- MASTER INVESTOR ----------------
export interface MasterInvestor {
  id: string; // "INV-4digitHp-4digitKTP-001" (sesuaikan dengan jumlah investor)
  name: string; // Nama Lengkap
  nik: string; // 16 digit NIK KTP
  phone: string; // No HP
  address: string; // Alamat
  npwp: string; // NPWP
  bankName: string; // Nama Bank
  accountNumber: string; // No Rekening
  accountHolderName: string; // Nama Pemilik Rekening
  email?: string;
  status: 'ACTIVE' | 'INACTIVE';
  registeredDate: string;
  addedBy: string;
}

// ---------------- DUAL AUTHORIZATION & NOTIFICATION MATRIX ----------------
export type ApprovalActionType = 'CREATE' | 'EDIT' | 'DELETE' | 'CASH_ADVANCE' | 'INVESTOR_SLOT' | 'BREAK_SLOT' | 'BREAK_KONTRAK' | 'PASSWORD_RESET';
export type ApprovalEntityType = 'PEMBELIAN' | 'PENJUALAN' | 'CASH_ADVANCE' | 'PETANI' | 'BUYER' | 'GRADE' | 'USER' | 'COA' | 'AGENT' | 'OPEX' | 'INVESTOR_SLOT' | 'STRUKTUR_ORGANISASI' | 'INVESTOR' | 'BREAK_KONTRAK' | 'PASSWORD_RESET';

export interface PendingAuthorization {
  id: string;
  authNumber: string; // e.g. "AUTH-202610-001"
  entityType: ApprovalEntityType;
  entityId: string;
  actionType: ApprovalActionType;
  title: string;
  description: string;
  requestedById: string;
  requestedByName: string;
  requestedByRole: UserRole;
  requestedAt: string;
  allowedApproverRoles: UserRole[];
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  resolvedById?: string;
  resolvedByName?: string;
  resolvedByRole?: UserRole;
  resolvedAt?: string;
  rejectionReason?: string;
  previousData?: any;
  proposedData?: any;
}

// ---------------- AUDIT TRAIL ----------------
export interface AuditTrailLog {
  id: string;
  timestamp: string; // YYYY-MM-DD HH:mm:ss
  date: string;      // YYYY-MM-DD
  month: string;     // 01 - 12
  year: string;      // 2025 - 2036
  userId: string;
  userName: string;
  userRole: UserRole;
  actionType: 'LOGIN' | 'CREATE' | 'EDIT' | 'DELETE' | 'AUTHORIZE' | 'REJECT' | 'SETTLE' | 'CLOSE_PERIOD' | 'OPEN_PERIOD' | 'SLOT_PURCHASE' | 'EXPORT_DATA' | 'DRIVE_SYNC';
  module: string;
  targetRef: string;
  details: string;
  ipAddress?: string;
}

export interface PurchaseItem {
  id: string;
  gradeId: string;
  gradeCode: string;
  gradeName: string;
  grossWeightKg: number;
  tareWeightKg: number;
  netWeightKg: number;
  pricePerKg: number;
  subtotal: number;
}

export interface PurchaseTransaction {
  id: string;
  purchaseNumber: string;
  date: string;
  farmerId: string;
  farmerName: string;
  farmerLocation: string;
  items: PurchaseItem[];
  totalNetWeightKg: number;
  totalPrice: number;
  paymentType: 'CASH' | 'TRANSFER';
  
  // If paymentType is CASH -> select CA
  caId?: string;
  caNumber?: string;
  
  // If paymentType is TRANSFER -> Bank destination & Finance verification
  transferDetails?: BankAccountDetails;
  paymentStatus?: 'LUNAS' | 'MENUNGGU_PEMBAYARAN_FINANCE';
  paidDate?: string;
  paidBy?: string;
  financeTransferRef?: string;
  
  attachments: Attachment[];
  notes?: string;
  createdByName: string;
  batchId?: string;
  tripId?: string;
  isLocked?: boolean;
}

export interface SaleItem {
  id: string;
  gradeId: string;
  gradeCode: string;
  gradeName: string;
  soldWeightKg: number;
  pricePerKg: number;
  subtotal: number;
}

export interface SaleTransaction {
  id: string;
  invoiceNumber: string;
  date: string;
  buyerId: string;
  buyerName: string;
  buyerCompanyName?: string;
  buyerLocation: string;
  buyerAddress?: string;
  items: SaleItem[];
  totalSoldWeightKg: number;
  totalGrossRevenue: number;
  batchId?: string;
  tripId?: string;
  notes?: string;
  createdByName: string;
  paymentStatus: 'LUNAS' | 'MENUNGGU_PEMBAYARAN';
  duePaymentDate?: string;
  paidDate?: string;
  paidBy?: string;
  isLocked?: boolean;
}

export interface ManualJournalEntry {
  id: string;
  voucherNumber: string;
  date: string;
  debitAccountId: string;
  debitAccountCode: string;
  debitAccountName: string;
  debitMapping: AccountMapping;
  creditAccountId: string;
  creditAccountCode: string;
  creditAccountName: string;
  creditMapping: AccountMapping;
  amount: number;
  description: string;
  createdByName: string;
  createdAt: string;
}

export interface InventoryStock {
  gradeId: string;
  gradeCode: string;
  gradeName: string;
  totalPurchasedKg: number;
  shrinkageKg: number;
  totalSoldKg: number;
  availableStockKg: number;
  driedStockKg: number;
  dryingStockKg: number;
  readyStockKg: number;
  averageCostPerKg: number;
  totalAssetValue: number;
  lastConditionUpdatedAt?: string;
}

export interface StockMovement {
  id: string;
  date: string;
  gradeId: string;
  gradeName: string;
  type: 'IN_PURCHASE' | 'OUT_SALE' | 'ADJUSTMENT' | 'SHRINKAGE';
  quantityKg: number;
  referenceNumber: string;
  notes: string;
  balanceAfterKg: number;
}

export type CommodityStage = 
  | 'PETANI_TERIMA'      // Baru masuk dari timbangan petani
  | 'PENGERINGAN_SLA'    // SLA 7 hari pengeringan matahari
  | 'GUDANG_SORTIR'      // Masuk gudang, sortasi grade & packing 50kg
  | 'PENGIRIMAN_PELABUHAN' // Truk muat ke Pelabuhan Talang Duku
  | 'TERJUAL';           // Terjual ekspor FOB

export interface CommodityConditionReport {
  id: string;
  batchCode: string;
  reportDate: string;
  gradeId?: string;
  gradeName?: string;
  stage: CommodityStage;
  dryingDay: number; // 1 s/d 7
  moisturePercent: number; // e.g. 42% -> 13%
  targetMoisturePercent: number; // e.g. 13%
  weather: 'PANAS_TERIK' | 'BERAWAN' | 'HUJAN_RINGAN' | 'HUJAN_LEBAT';
  physicalLocation: string;
  qualityCondition: string;
  notes: string;
  photoUrl: string;
  reportedByName: string;
  turnoverStatus: string;
  // Daily real warehouse condition quantities (kg)
  driedKg?: number;       // Sudah kering (kg)
  readyToSellKg?: number; // Siap jual (kg)
  dryingKg?: number;      // Sedang dijemur / basah (kg)
  shrinkageKg?: number;   // Susut pengolahan (kg)
  relatedSaleRef?: string; // Referensi invoice penjualan terkait (jika update pasca jual)
  updatedAt?: string;
  updatedByName?: string;
}

export interface DailyPriceReport {
  id: string;
  date: string; // YYYY-MM-DD
  gradeId: string;
  gradeCode: string;
  gradeName: string;
  buyPricePerKg: number;
  sellPricePerKg: number;
  notes?: string;
  recordedByName: string;
  updatedAt?: string;
}

export type OpexCategory = 
  | 'TENAGA_KERJA'         // Upah jemur, kupas, sortir mandor/buruh
  | 'PACKING_KARUNG'        // Karung goni 50kg, tali rafia, jarum karung
  | 'ANGKUT_EKSPEDISI'      // Sewa armada truk ke Pelabuhan Talang Duku
  | 'SEWA_FASILITAS'        // Sewa lantai jemur Betara & gudang
  | 'BBM_TRANSPORT'         // Bensin/solar operasional serap kebun
  | 'LISTRIK_AIR_MAINTENANCE' // Operasional & pemeliharaan gudang
  | 'PEMASUKAN_NON_TRADING' // Pemasukan lain-lain / retur
  | 'LAIN_LAIN';

export interface OpexTransaction {
  id: string;
  transactionNumber: string;
  date: string;
  type: 'EXPENSE' | 'INCOME';
  category: OpexCategory;
  description: string;
  amount: number;
  investorSourceId: string;
  investorSourceName: string;
  paymentMethod: 'CASH' | 'TRANSFER';
  recipientName: string;
  receiptAttachmentName?: string;
  receiptAttachmentUrl?: string;
  createdByName: string;
  isLocked?: boolean;
}

// ---------------- INVESTOR SLOT & ONLINE PURCHASE & CONTRACT ----------------
// 1 slot = 20jt, 4 bulan kontrak, 3 trip/bulan, bagi hasil 1.2jt/trip (1 bln = 3.6jt, 4 bln = 14.4jt)
// Break contract penalty: 10% dari modal investasi (wajib konfirmasi 10 hari sebelumnya, cair maks 7 hari kerja)
export interface InvestorSlot {
  id: string;
  investorId: string;
  investorName: string;
  nik?: string;
  phone?: string;
  bankName?: string;
  accountNumber?: string;
  accountHolderName?: string;
  slotCount: number;
  investmentPerSlot: number; // 20.000.000
  totalInvestment: number; // slotCount * 20.000.000
  contractStartDate: string;
  contractDurationMonths: number; // 4
  contractEndDate: string;
  monthsElapsed: number;
  monthlyTripQuota: number; // 3
  profitPerTripPerSlot: number; // 1.200.000
  totalTripsCompleted: number; // max 12 (4 x 3)
  totalProfitReceived: number;
  status: 'ACTIVE' | 'BREAK_EARLY' | 'COMPLETED' | 'PENDING_APPROVAL' | 'BREAK_PENDING' | 'BREAK_APPROVED' | 'BREAK_PAID';
  earlyExitPenaltyPct: number; // 10%
  breakDate?: string;
  breakRequestedAt?: string;
  breakApprovedAt?: string;
  breakApprovedBy?: string;
  breakRefundDueDays?: number; // max 7 hari kerja
  breakPaymentStatus?: 'UNPAID' | 'PAID';
  breakPaymentDate?: string;
  breakPaymentRef?: string;
  breakRefundAmount?: number; // 90% (e.g. 18.000.000)
  penaltyDeduction?: number; // 10% (e.g. 2.000.000)
  refundedPrincipal?: number;
  
  // Agent & Incentive
  agentId?: string;
  agentName?: string;
  agentIncentivePct?: number; // 3%
  agentIncentiveAmount?: number; // 600.000 per slot
  agentIncentiveStatus?: 'UNPAID' | 'PAID';
  agentIncentiveAgingDays?: number;
  agentIncentivePaidDate?: string;
  // Nature Account selections for journal
  bankAccountId?: string;
  liabilityAccountId?: string;
  
  // Electronic Contract details
  contractNumber?: string;
  contractGeneratedAt?: string;
}

export interface OperationalTrip {
  id: string;
  tripCode: string; // e.g. "TRIP-202610-01"
  periodMonth: string; // "2026-10"
  tripNumberInMonth: number; // 1, 2, 3
  status: 'PEMBELIAN' | 'PENGOLAHAN' | 'PENJUALAN' | 'SELESAI';
  
  // Phase 1: Pembelian Pinang
  purchaseStage: {
    status: 'COMPLETED' | 'IN_PROGRESS' | 'PENDING';
    volumeKg: number;
    totalCost: number;
    farmerNames: string[];
    date: string;
  };

  // Phase 2: Pengolahan (Jemur / SLA / Sortir)
  processingStage: {
    status: 'COMPLETED' | 'IN_PROGRESS' | 'PENDING';
    dryingDay: number;
    moisturePct: number;
    location: string;
    photoUrl?: string;
  };

  // Phase 3: Penjualan
  salesStage: {
    status: 'COMPLETED' | 'IN_PROGRESS' | 'PENDING';
    buyerName?: string;
    soldVolumeKg?: number;
    grossRevenue?: number;
    date?: string;
    dividendDistributed: boolean;
    dividendPerSlot: number; // 1.200.000
  };

  notes: string;
}

// ---------------- FINANCIAL ACCOUNTING & COA MODEL ----------------
export type AccountNature = 'DEBIT' | 'CREDIT';
export type AccountMapping = 'Asset' | 'Liabilities' | 'Equity' | 'Income' | 'Expense';

export interface ChartOfAccount {
  id: string;
  accountCode: string; // e.g. "1-1001"
  accountName: string;
  nature: AccountNature;
  mapping: AccountMapping;
  description?: string;
  isSystemDefault?: boolean;
  initialBalance: number;
}

export interface GeneralLedgerEntry {
  id: string;
  date: string;
  accountCode: string;
  accountName: string;
  mapping: AccountMapping;
  referenceNo: string;
  description: string;
  debit: number;
  credit: number;
  period: string; // "2026-10"
}

export interface AccountingPeriod {
  id: string;
  periodKey: string; // "2026-10"
  periodName: string; // "Oktober 2026"
  year: number;       // 2025 s.d. 2036
  month: number;      // 1 s.d. 12
  startDate: string;
  endDate: string;
  status: 'OPEN' | 'CLOSED';
  closedAt?: string;
  closedByName?: string;
  netProfitCalculated: number;
  retainedEarningsCalculated: number;
  totalRevenue: number;
  totalExpenses: number;
}

export interface InvestorProfile {
  id: string;
  name: string;
  company?: string;
  email: string;
  totalCapitalDeposited: number;
  allocatedCapital: number;
  allocatedOpex: number;
  availableCashPool: number;
  totalProfitReceived: number;
  averageRoi: number;
  activeBatchesCount: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'ALERT' | 'SUCCESS';
  targetRole: UserRole | 'ALL';
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  authorInfo?: string;
  targetUserId?: string;
  targetInvestorId?: string;
  category?: 'APPROVAL' | 'TRANSACTION' | 'INVESTOR_PORTFOLIO' | 'PASSWORD_RESET' | 'SYSTEM';
}
