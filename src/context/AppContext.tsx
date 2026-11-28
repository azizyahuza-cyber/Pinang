import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { 
  User, 
  CashAdvance, 
  PurchaseTransaction, 
  SaleTransaction, 
  Farmer, 
  Buyer,
  MasterGrade,
  InvestorSlot,
  OperationalTrip,
  ChartOfAccount,
  AccountingPeriod,
  GeneralLedgerEntry,
  InventoryStock,
  NotificationItem,
  Attachment,
  CommodityConditionReport,
  OpexTransaction,
  Agent,
  OrgStructureMember,
  PendingAuthorization,
  AuditTrailLog,
  ManualJournalEntry,
  UserRole,
  MasterInvestor,
  DailyPriceReport
} from '../types';
import { 
  INITIAL_5_USERS, 
  INITIAL_GRADES,
  INITIAL_FARMERS, 
  INITIAL_BUYERS,
  INITIAL_AGENTS,
  INITIAL_ORG_MEMBERS,
  INITIAL_CASH_ADVANCES, 
  INITIAL_PURCHASES, 
  INITIAL_SALES,
  INITIAL_INVESTOR_SLOTS,
  INITIAL_OPERATIONAL_TRIPS,
  INITIAL_COA,
  INITIAL_ACCOUNTING_PERIODS,
  INITIAL_OPEX_TRANSACTIONS,
  INITIAL_CONDITION_REPORTS,
  INITIAL_PENDING_AUTHORIZATIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_INVESTORS,
  INITIAL_DAILY_PRICE_REPORTS
} from '../data/mockData';
import { 
  saveToPersistentStorage, 
  loadFromPersistentStorage, 
  downloadDriveBackupJson, 
  GDRIVE_ACCOUNT,
  TARGET_DRIVE_FOLDER_NAME,
  DriveFileInfo,
  ensureCompanyDriveFolder,
  listFilesInCompanyFolder,
  syncSnapshotToGoogleDrive,
  loadDatabaseFromGoogleDrive,
  deleteFileFromGoogleDrive
} from '../utils/driveStorage';
import {
  initGoogleAuth,
  googleSignIn,
  getGoogleAccessToken,
  getCurrentGoogleUser,
  googleSignOut
} from '../utils/googleAuth';
import { FIREBASE_CONSOLE_URL } from '../utils/firebaseClient';
import {
  syncWorkspaceSnapshotToFirestore,
  FirestoreSyncCounts
} from '../utils/firestoreSync';
import { isNotificationForUser } from '../utils/notificationFilter';

export const SIMULATED_TODAY = '2026-10-23';

interface AppContextType {
  currentUser: User | null;
  login: (userId: string, inputPassword?: string) => { success: boolean; message?: string };
  logout: () => void;
  users: User[];
  addUser: (data: Omit<User, 'id' | 'createdAt'>) => void;
  editUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
  changePassword: (userId: string, oldPassword: string, newPassword: string) => { success: boolean; message: string };
  requestPasswordReset: (emailOrUsername: string, reason?: string) => { success: boolean; message: string };
  approvePasswordReset: (userId: string) => void;
  completePasswordReset: (userId: string, newPassword: string) => { success: boolean; message: string };
  
  // Data State
  cashAdvances: CashAdvance[];
  purchases: PurchaseTransaction[];
  sales: SaleTransaction[];
  farmers: Farmer[];
  buyers: Buyer[];
  grades: MasterGrade[];
  agents: Agent[];
  masterInvestors: MasterInvestor[];
  orgMembers: OrgStructureMember[];
  investorSlots: InvestorSlot[];
  operationalTrips: OperationalTrip[];
  coaList: ChartOfAccount[];
  periods: AccountingPeriod[];
  opexTransactions: OpexTransaction[];
  conditionReports: CommodityConditionReport[];
  dailyPriceReports: DailyPriceReport[];
  notifications: NotificationItem[];
  pendingAuthorizations: PendingAuthorization[];
  auditLogs: AuditTrailLog[];
  
  // Computed Inventory
  inventoryStocks: InventoryStock[];
  totalWarehouseKg: number;
  warehouseCapacityKg: number;
  
  // Navigation
  activeView: string;
  setActiveView: (view: string) => void;
  
  // CA Management
  generateNextCANumber: (dateStr: string) => string;
  canRequestNewCA: () => { allowed: boolean; activeCount: number; message?: string };
  requestCashAdvance: (data: {
    date: string;
    purpose: string;
    requestedAmount: number;
    destinationBank: string;
    destinationAccountNumber: string;
    destinationAccountHolder: string;
    notes: string;
    targetRegion: string;
  }) => { success: boolean; message: string };
  approveCashAdvance: (caId: string, approvedAmount?: number) => void;
  rejectCashAdvance: (caId: string, reason: string) => void;
  disburseCashAdvance: (caId: string, transferRef: string) => void;
  settleCashAdvance: (caId: string, returnedAmount: number, notes: string, attachments: Attachment[]) => void;
  deleteCashAdvance: (id: string) => { success: boolean; requiresApproval?: boolean; message: string };
  
  // Purchases & Sales
  createPurchase: (data: Omit<PurchaseTransaction, 'id' | 'purchaseNumber' | 'createdByName'>) => { success: boolean; message: string };
  editPurchase: (id: string, data: Partial<PurchaseTransaction>) => { success: boolean; requiresApproval?: boolean; message: string };
  deletePurchase: (id: string) => { success: boolean; requiresApproval?: boolean; message: string };
  
  createSale: (data: Omit<SaleTransaction, 'id' | 'invoiceNumber' | 'createdByName'>) => { success: boolean; message: string };
  editSale: (id: string, data: Partial<SaleTransaction>) => { success: boolean; requiresApproval?: boolean; message: string };
  deleteSale: (id: string) => { success: boolean; requiresApproval?: boolean; message: string };
  
  // Master Data: Farmer, Buyer, Grade
  addFarmer: (data: Omit<Farmer, 'id' | 'status' | 'addedBy' | 'totalVolumeSoldKg'>) => void;
  editFarmer: (id: string, updates: Partial<Farmer>) => { success: boolean; requiresApproval?: boolean; message: string };
  deleteFarmer: (id: string) => { success: boolean; requiresApproval?: boolean; message: string };
  approveFarmer: (id: string) => void;
  
  addBuyer: (data: Omit<Buyer, 'id' | 'status' | 'addedBy' | 'totalVolumeBoughtKg'>) => void;
  editBuyer: (id: string, updates: Partial<Buyer>) => { success: boolean; requiresApproval?: boolean; message: string };
  deleteBuyer: (id: string) => { success: boolean; requiresApproval?: boolean; message: string };
  approveBuyer: (id: string) => void;
  
  addGrade: (data: Omit<MasterGrade, 'id'>) => void;
  editGrade: (id: string, updates: Partial<MasterGrade>) => { success: boolean; requiresApproval?: boolean; message: string };
  deleteGrade: (id: string) => { success: boolean; requiresApproval?: boolean; message: string };
  
  // Master Data: Agent (Multi-Rekening)
  addAgent: (data: Omit<Agent, 'id' | 'totalSlotsReferred' | 'totalIncentiveEarned' | 'createdAt'>) => void;
  editAgent: (id: string, updates: Partial<Agent>) => { success: boolean; requiresApproval?: boolean; message: string };
  deleteAgent: (id: string) => { success: boolean; requiresApproval?: boolean; message: string };
  
  // Master Data: Investor
  addMasterInvestor: (data: Omit<MasterInvestor, 'id' | 'registeredDate'>) => { success: boolean; requiresApproval?: boolean; message: string };
  editMasterInvestor: (id: string, updates: Partial<MasterInvestor>) => { success: boolean; requiresApproval?: boolean; message: string };
  deleteMasterInvestor: (id: string) => { success: boolean; requiresApproval?: boolean; message: string };
  generateInvestorId: (phone: string, nik: string, seq?: number) => string;
  generateContractNumber: (dateStr: string, nik: string, phone: string) => string;

  // Master Data: Struktur Organisasi
  addOrgMember: (data: Omit<OrgStructureMember, 'id'>) => void;
  editOrgMember: (id: string, updates: Partial<OrgStructureMember>) => { success: boolean; requiresApproval?: boolean; message: string };
  deleteOrgMember: (id: string) => { success: boolean; requiresApproval?: boolean; message: string };
  
  // Master Data: COA
  addCOA: (data: Omit<ChartOfAccount, 'id'>) => void;
  editCOA: (id: string, updates: Partial<ChartOfAccount>) => { success: boolean; requiresApproval?: boolean; message: string };
  deleteCOA: (id: string) => { success: boolean; requiresApproval?: boolean; message: string };
  
  // Close and Open Period (2025 s.d. 2036)
  closePeriod: (periodId: string) => void;
  openPeriod: (periodId: string) => void;
  
  // Investor Slot Rules & Online Application & Contract
  buySlot: (investorId: string, investorName: string, slotCount: number, agentId?: string) => void;
  breakContractEarly: (slotId: string, penaltyPct?: number) => { penaltyAmount: number; refundedPrincipal: number };
  requestBreakContract: (slotId: string, reason?: string) => { success: boolean; message: string };
  payBreakContractRefund: (slotId: string, transferRef: string) => void;
  payAgentIncentive: (slotId: string, transferRef: string) => void;
  
  // Dual-Authorization Workflow
  approveAuthorizationRequest: (authId: string) => void;
  rejectAuthorizationRequest: (authId: string, reason: string) => void;
  
  // OPEX, Manual Journals & Reporting
  addOpexTransaction: (data: Omit<OpexTransaction, 'id' | 'transactionNumber' | 'createdByName'>) => void;
  deleteOpexTransaction: (id: string) => { success: boolean; requiresApproval?: boolean; message: string };
  manualJournals: ManualJournalEntry[];
  addManualJournal: (data: Omit<ManualJournalEntry, 'id' | 'voucherNumber' | 'createdByName' | 'createdAt'>) => void;
  deleteManualJournal: (id: string) => void;
  addConditionReport: (data: Omit<CommodityConditionReport, 'id' | 'reportedByName'>) => void;
  editConditionReport: (id: string, updates: Partial<CommodityConditionReport>) => void;
  deleteConditionReport: (id: string) => void;
  addDailyPriceReport: (data: Omit<DailyPriceReport, 'id' | 'recordedByName'>) => void;
  editDailyPriceReport: (id: string, updates: Partial<DailyPriceReport>) => void;
  deleteDailyPriceReport: (id: string) => void;
  
  // Purchase & Sales Payment Actions
  payPurchaseTransfer: (purchaseId: string, transferRef?: string) => void;
  markSaleAsPaid: (saleId: string) => void;
  distributeInvestorDividends: (slotIds: string[]) => { success: boolean; count: number; totalAmount: number; message: string };
  approveSlotWithAgentAndAccounts: (authId: string, agentId: string, incentivePct: number, bankAccountId: string, liabilityAccountId: string) => void;

  // General Ledger
  generalLedgerEntries: GeneralLedgerEntry[];
  
  // Audit Trail & Logging
  logAuditTrail: (actionType: AuditTrailLog['actionType'], module: string, targetRef: string, details: string) => void;
  
  // Google Drive, Firebase Firestore & Persistence
  gdriveAccount: string;
  driveUserEmail: string | null;
  driveFolderName: string;
  driveFolderId: string | null;
  driveFolderUrl: string | null;
  driveFiles: DriveFileInfo[];
  isDriveConnected: boolean;
  isDriveSynced: boolean;
  driveSyncStatus: 'IDLE' | 'SYNCING' | 'SAVED' | 'NEEDS_AUTH' | 'ERROR';
  driveSyncError: string | null;
  driveAutoSaveEnabled: boolean;
  lastDriveSyncTime: string;
  isFirebaseConnected: boolean;
  firebaseSyncStatus: 'IDLE' | 'SYNCING' | 'SAVED' | 'NEEDS_AUTH' | 'ERROR';
  firebaseSyncError: string | null;
  firebaseDocCounts: FirestoreSyncCounts | null;
  lastFirebaseSyncTime: string;
  firebaseConsoleUrl: string;
  syncToFirestoreNow: () => Promise<boolean>;
  connectGoogleDrive: () => Promise<{ success: boolean; hasExistingCloudData?: boolean; error?: string }>;
  disconnectGoogleDrive: () => Promise<void>;
  setDriveAutoSaveEnabled: (enabled: boolean) => void;
  syncGoogleDrive: () => Promise<boolean>;
  restoreFromGoogleDriveCloud: () => Promise<boolean>;
  deleteDriveCloudFile: (fileId: string) => Promise<boolean>;
  downloadDriveBackup: () => void;
  restoreFromDriveJson: (jsonData: any) => boolean;
  cleanseAllTransactions: () => void;
  
  // Aging & Helpers
  calculateAgingDays: (disbursedDate?: string) => number;
  formatRupiah: (val: number) => string;
  showAgingPopup: boolean;
  setShowAgingPopup: (show: boolean) => void;
  dismissAgingPopup: () => void;
  markAllNotificationsAsRead: (userId?: string, userRole?: string) => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial persistent state if available
  const savedState = useMemo(() => loadFromPersistentStorage(), []);

  const migratedUsers = useMemo(() => {
    const targetEmails = new Set([
      'owner@ayahagronusantara.co.id',
      'operation@ayahagronusantara.co.id',
      'finance@ayahagronusantara.co.id'
    ]);
    const baseUsers: User[] = savedState?.users || INITIAL_5_USERS;
    return baseUsers.map((u) =>
      targetEmails.has(u.email.toLowerCase()) && (!u.password || u.password === 'password123')
        ? { ...u, password: 'sahabat123' }
        : u
    );
  }, [savedState]);

  const [users, setUsers] = useState<User[]>(migratedUsers);
  // No automatic login: main screen starts with manual username & password login
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [cashAdvances, setCashAdvances] = useState<CashAdvance[]>(savedState?.cashAdvances || INITIAL_CASH_ADVANCES);
  const [purchases, setPurchases] = useState<PurchaseTransaction[]>(savedState?.purchases || INITIAL_PURCHASES);
  const [sales, setSales] = useState<SaleTransaction[]>(savedState?.sales || INITIAL_SALES);
  const [farmers, setFarmers] = useState<Farmer[]>(savedState?.farmers || INITIAL_FARMERS);
  const [buyers, setBuyers] = useState<Buyer[]>(savedState?.buyers || INITIAL_BUYERS);
  const [grades, setGrades] = useState<MasterGrade[]>(savedState?.grades || INITIAL_GRADES);
  const [agents, setAgents] = useState<Agent[]>(savedState?.agents || INITIAL_AGENTS);
  const [masterInvestors, setMasterInvestors] = useState<MasterInvestor[]>(savedState?.masterInvestors || INITIAL_INVESTORS);
  const [orgMembers, setOrgMembers] = useState<OrgStructureMember[]>(savedState?.orgMembers || INITIAL_ORG_MEMBERS);
  const [investorSlots, setInvestorSlots] = useState<InvestorSlot[]>(savedState?.investorSlots || INITIAL_INVESTOR_SLOTS);
  const [operationalTrips, setOperationalTrips] = useState<OperationalTrip[]>(savedState?.operationalTrips || INITIAL_OPERATIONAL_TRIPS);
  const [coaList, setCoaList] = useState<ChartOfAccount[]>(savedState?.coaList || INITIAL_COA);
  const [periods, setPeriods] = useState<AccountingPeriod[]>(savedState?.periods || INITIAL_ACCOUNTING_PERIODS);
  const [opexTransactions, setOpexTransactions] = useState<OpexTransaction[]>(savedState?.opexTransactions || INITIAL_OPEX_TRANSACTIONS);
  const [manualJournals, setManualJournals] = useState<ManualJournalEntry[]>(savedState?.manualJournals || []);
  const [conditionReports, setConditionReports] = useState<CommodityConditionReport[]>(savedState?.conditionReports || INITIAL_CONDITION_REPORTS);
  const [dailyPriceReports, setDailyPriceReports] = useState<DailyPriceReport[]>(savedState?.dailyPriceReports || INITIAL_DAILY_PRICE_REPORTS);
  const [pendingAuthorizations, setPendingAuthorizations] = useState<PendingAuthorization[]>(savedState?.pendingAuthorizations || INITIAL_PENDING_AUTHORIZATIONS);
  const [auditLogs, setAuditLogs] = useState<AuditTrailLog[]>(savedState?.auditLogs || INITIAL_AUDIT_LOGS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(savedState?.notifications || []);

  const [activeView, setActiveView] = useState<string>('dashboard');
  const [showAgingPopup, setShowAgingPopup] = useState<boolean>(true);
  
  // Real Google Drive & Firebase Firestore Sync State
  const [driveUserEmail, setDriveUserEmail] = useState<string | null>(null);
  const [isDriveConnected, setIsDriveConnected] = useState<boolean>(false);
  const [driveFolderId, setDriveFolderId] = useState<string | null>(null);
  const [driveFolderUrl, setDriveFolderUrl] = useState<string | null>(null);
  const [driveFiles, setDriveFiles] = useState<DriveFileInfo[]>([]);
  const [isDriveSynced, setIsDriveSynced] = useState<boolean>(false);
  const [driveSyncStatus, setDriveSyncStatus] = useState<'IDLE' | 'SYNCING' | 'SAVED' | 'NEEDS_AUTH' | 'ERROR'>('NEEDS_AUTH');
  const [driveSyncError, setDriveSyncError] = useState<string | null>(null);
  const [driveAutoSaveEnabled, setDriveAutoSaveEnabled] = useState<boolean>(false);
  const [lastDriveSyncTime, setLastDriveSyncTime] = useState<string>('Belum disinkronkan ke Cloud');

  const [isFirebaseConnected, setIsFirebaseConnected] = useState<boolean>(false);
  const [firebaseSyncStatus, setFirebaseSyncStatus] = useState<'IDLE' | 'SYNCING' | 'SAVED' | 'NEEDS_AUTH' | 'ERROR'>('NEEDS_AUTH');
  const [firebaseSyncError, setFirebaseSyncError] = useState<string | null>(null);
  const [firebaseDocCounts, setFirebaseDocCounts] = useState<FirestoreSyncCounts | null>(null);
  const [lastFirebaseSyncTime, setLastFirebaseSyncTime] = useState<string>('Belum disinkronkan');

  // Initialize Firebase Auth listener for Firestore + Google Drive OAuth token
  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (fbUser, hasDriveToken) => {
        setIsFirebaseConnected(true);
        setFirebaseSyncStatus('IDLE');
        setDriveUserEmail(fbUser.email || GDRIVE_ACCOUNT);
        if (hasDriveToken) {
          setIsDriveConnected(true);
          setDriveSyncStatus('IDLE');
        } else {
          setIsDriveConnected(false);
          setDriveSyncStatus('NEEDS_AUTH');
        }
      },
      () => {
        setIsFirebaseConnected(false);
        setFirebaseSyncStatus('NEEDS_AUTH');
        setIsDriveConnected(false);
        setDriveUserEmail(null);
        setDriveSyncStatus('NEEDS_AUTH');
      }
    );
    return () => unsubscribe();
  }, []);

  const buildSnapshotPayload = useCallback(() => ({
    users,
    cashAdvances,
    purchases,
    sales,
    farmers,
    buyers,
    grades,
    agents,
    masterInvestors,
    orgMembers,
    investorSlots,
    operationalTrips,
    coaList,
    periods,
    opexTransactions,
    manualJournals,
    conditionReports,
    dailyPriceReports,
    pendingAuthorizations,
    auditLogs,
    notifications
  }), [
    users, cashAdvances, purchases, sales, farmers, buyers, grades, agents,
    masterInvestors, orgMembers, investorSlots, operationalTrips, coaList, periods,
    opexTransactions, manualJournals, conditionReports, dailyPriceReports, pendingAuthorizations, auditLogs, notifications
  ]);

  // Auto-save to localStorage, sync to Firebase Firestore, AND sync to Google Drive folder "PT AYAH Agro Nusantara"
  useEffect(() => {
    const snapshot = buildSnapshotPayload();
    saveToPersistentStorage(snapshot);

    const fbUser = getCurrentGoogleUser();
    const shouldSyncFirebase = isFirebaseConnected && fbUser != null;
    const shouldSyncDrive = isDriveConnected && driveAutoSaveEnabled;

    if (!shouldSyncFirebase && !shouldSyncDrive) {
      return;
    }

    const timer = setTimeout(async () => {
      if (shouldSyncFirebase && fbUser) {
        try {
          setFirebaseSyncStatus('SYNCING');
          setFirebaseSyncError(null);
          const counts = await syncWorkspaceSnapshotToFirestore(
            fbUser,
            currentUser?.role || 'ADMIN_OPERATION',
            {
              purchases,
              sales,
              cashAdvances,
              opexTransactions,
              conditionReports,
              dailyPriceReports,
              auditLogs
            }
          );
          setFirebaseDocCounts(counts);
          setFirebaseSyncStatus('SAVED');
          setLastFirebaseSyncTime(new Date().toLocaleString('id-ID'));
        } catch (err: any) {
          console.error('Auto-sync Firebase Firestore error:', err);
          setFirebaseSyncStatus('ERROR');
          setFirebaseSyncError(err?.message || 'Gagal sinkronisasi ke Firebase Firestore.');
        }
      }

      if (shouldSyncDrive) {
        const token = await getGoogleAccessToken();
        if (!token) {
          setIsDriveConnected(false);
          setDriveSyncStatus('NEEDS_AUTH');
          return;
        }

        try {
          setDriveSyncStatus('SYNCING');
          setDriveSyncError(null);
          const res = await syncSnapshotToGoogleDrive(token, snapshot, driveUserEmail, driveFolderId);
          setDriveFolderId(res.folder.id);
          if (res.folder.webViewLink) setDriveFolderUrl(res.folder.webViewLink);
          setDriveFiles(res.files);
          setIsDriveSynced(true);
          setDriveSyncStatus('SAVED');
          setLastDriveSyncTime(new Date().toLocaleString('id-ID'));
        } catch (err: any) {
          console.error('Auto-sync Google Drive error:', err);
          setDriveSyncStatus('ERROR');
          setDriveSyncError(err?.message || 'Gagal sinkronisasi ke Google Drive.');
        }
      }
    }, 650);

    return () => clearTimeout(timer);
  }, [
    buildSnapshotPayload,
    isFirebaseConnected,
    isDriveConnected,
    driveAutoSaveEnabled,
    driveUserEmail,
    driveFolderId,
    currentUser?.role,
    purchases,
    sales,
    cashAdvances,
    opexTransactions,
    conditionReports,
    dailyPriceReports,
    auditLogs
  ]);

  // Logging function
  const logAuditTrail = (
    actionType: AuditTrailLog['actionType'], 
    module: string, 
    targetRef: string, 
    details: string
  ) => {
    const now = new Date();
    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
    const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const timestamp = `${dateStr} ${timeStr}`;

    const newLog: AuditTrailLog = {
      id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp,
      date: dateStr,
      month: pad(now.getMonth() + 1),
      year: String(now.getFullYear()),
      userId: currentUser?.id || 'sys',
      userName: currentUser?.name || 'System',
      userRole: currentUser?.role || 'SUPERUSER',
      actionType,
      module,
      targetRef,
      details,
      ipAddress: '180.252.164.22'
    };

    setAuditLogs(prev => [newLog, ...prev]);
  };

  const login = (identifier: string, inputPassword?: string): { success: boolean; message?: string } => {
    const cleanId = identifier.trim().toLowerCase();
    const found = users.find(
      u =>
        u.id === identifier ||
        (u.username && u.username.toLowerCase() === cleanId) ||
        u.email.toLowerCase() === cleanId
    );
    if (!found) return { success: false, message: 'Username atau email tidak ditemukan.' };

    if (inputPassword !== undefined) {
      const correctPw = found.password || 'sahabat123';
      if (inputPassword !== correctPw) {
        return { success: false, message: 'Password salah. Silakan periksa kembali atau minta reset ke Super User.' };
      }
    }

    setCurrentUser(found);
    logAuditTrail('LOGIN', 'Authentication', found.id, `User ${found.name} (${found.role}) login ke sistem`);
    if (found.role === 'INVESTOR') {
      setActiveView('investor');
    } else {
      setActiveView('dashboard');
    }
    return { success: true };
  };

  const changePassword = (userId: string, oldPassword: string, newPassword: string): { success: boolean; message: string } => {
    const user = users.find(u => u.id === userId);
    if (!user) return { success: false, message: 'User tidak ditemukan.' };
    
    const currentPw = user.password || 'sahabat123';
    if (oldPassword !== currentPw) {
      return { success: false, message: 'Kata sandi lama yang Anda masukkan salah.' };
    }
    if (newPassword.length < 6) {
      return { success: false, message: 'Kata sandi baru minimal 6 karakter.' };
    }

    const updatedUser: User = {
      ...user,
      password: newPassword,
      mustChangePassword: false,
      resetStatus: 'NONE'
    };

    setUsers(prev => prev.map(u => u.id === userId ? updatedUser : u));

    if (currentUser?.id === userId) {
      setCurrentUser(updatedUser);
    }

    logAuditTrail('EDIT', 'User Password', userId, `Pengguna ${user.name} mengubah kata sandi akun.`);
    return { success: true, message: 'Kata sandi berhasil diperbarui!' };
  };

  const requestPasswordReset = (emailOrUsername: string, reason: string = 'Lupa kata sandi'): { success: boolean; message: string } => {
    const target = users.find(u => 
      u.email.toLowerCase() === emailOrUsername.trim().toLowerCase() || 
      (u.username && u.username.toLowerCase() === emailOrUsername.trim().toLowerCase())
    );
    if (!target) {
      return { success: false, message: 'Akun dengan email / username tersebut tidak terdaftar dalam sistem.' };
    }

    const updatedUser: User = {
      ...target,
      resetRequested: true,
      resetRequestedAt: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
      resetReason: reason,
      resetStatus: 'PENDING'
    };

    setUsers(prev => prev.map(u => u.id === target.id ? updatedUser : u));

    // Create authorization request for Super User
    const authId = `auth-pwd-${Date.now()}`;
    const newAuth: PendingAuthorization = {
      id: authId,
      authNumber: `AUTH-PWD-${Date.now().toString().slice(-4)}`,
      entityType: 'PASSWORD_RESET',
      entityId: target.id,
      actionType: 'PASSWORD_RESET',
      title: `Permintaan Reset Password: ${target.name} (${target.role})`,
      description: `Pengguna ${target.name} (${target.email}) meminta reset kata sandi. Catatan: ${reason}. Memerlukan Otorisasi Super User.`,
      requestedById: target.id,
      requestedByName: target.name,
      requestedByRole: target.role,
      requestedAt: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
      allowedApproverRoles: ['SUPERUSER'],
      status: 'PENDING',
      proposedData: {
        userId: target.id,
        userName: target.name,
        userEmail: target.email,
        role: target.role,
        reason
      }
    };
    setPendingAuthorizations(prev => [newAuth, ...prev]);

    // Send notification to Super User
    const superNotif: NotificationItem = {
      id: `notif-pwd-req-${Date.now()}`,
      title: `Permintaan Reset Password: ${target.name}`,
      message: `${target.name} (${target.role} - ${target.email}) mengajukan reset password. Silakan verifikasi dan berikan otorisasi.`,
      type: 'WARNING',
      targetRole: 'SUPERUSER',
      timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
      read: false,
      category: 'PASSWORD_RESET'
    };
    setNotifications(prev => [superNotif, ...prev]);

    logAuditTrail('CREATE', 'Password Reset Request', target.id, `${target.name} meminta reset password ke Super User.`);

    return { 
      success: true, 
      message: `Permintaan reset password telah dikirim ke Super User (Owner). Menunggu otorisasi.` 
    };
  };

  const approvePasswordReset = (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (!target) return;

    setUsers(prev => prev.map(u => u.id === userId ? {
      ...u,
      resetStatus: 'APPROVED',
      mustChangePassword: true
    } : u));

    const notif: NotificationItem = {
      id: `notif-pwd-approved-${Date.now()}`,
      title: 'Reset Password Disetujui Super User',
      message: `Permintaan reset password untuk akun ${target.name} telah disetujui Super User. Pengguna diminta memasukkan kata sandi baru saat login.`,
      type: 'SUCCESS',
      targetRole: target.role,
      targetUserId: target.id,
      timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
      read: false,
      category: 'PASSWORD_RESET'
    };
    setNotifications(prev => [notif, ...prev]);

    logAuditTrail('AUTHORIZE', 'Password Reset', target.id, `Super User menyetujui permintaan reset kata sandi untuk ${target.name}`);
  };

  const completePasswordReset = (userId: string, newPassword: string): { success: boolean; message: string } => {
    const user = users.find(u => u.id === userId);
    if (!user) return { success: false, message: 'User tidak ditemukan.' };
    if (newPassword.length < 6) return { success: false, message: 'Kata sandi baru minimal 6 karakter.' };

    const updatedUser: User = {
      ...user,
      password: newPassword,
      mustChangePassword: false,
      resetRequested: false,
      resetStatus: 'NONE'
    };

    setUsers(prev => prev.map(u => u.id === userId ? updatedUser : u));
    setCurrentUser(updatedUser);

    logAuditTrail('EDIT', 'Password Reset Complete', userId, `${user.name} berhasil mengatur kata sandi baru pasca-reset.`);
    return { success: true, message: 'Kata sandi baru berhasil disimpan!' };
  };

  const logout = () => {
    if (currentUser) {
      logAuditTrail('LOGIN', 'Authentication', currentUser.id, `User ${currentUser.name} keluar/logout`);
    }
    setCurrentUser(null);
  };

  const calculateAgingDays = (disbursedDate?: string): number => {
    if (!disbursedDate) return 0;
    const diff = Math.floor((new Date(SIMULATED_TODAY).getTime() - new Date(disbursedDate).getTime()) / (1000 * 3600 * 24));
    return diff > 0 ? diff : 0;
  };

  const formatRupiah = (val: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(val);
  };

  const syncToFirestoreNow = async (): Promise<boolean> => {
    const fbUser = getCurrentGoogleUser();
    if (!fbUser) {
      setFirebaseSyncStatus('NEEDS_AUTH');
      setFirebaseSyncError('Silakan Sign in with Google terlebih dahulu untuk menyinkronkan data ke Firebase Firestore.');
      return false;
    }

    try {
      setFirebaseSyncStatus('SYNCING');
      setFirebaseSyncError(null);
      const counts = await syncWorkspaceSnapshotToFirestore(
        fbUser,
        currentUser?.role || 'ADMIN_OPERATION',
        {
          purchases,
          sales,
          cashAdvances,
          opexTransactions,
          conditionReports,
          dailyPriceReports,
          auditLogs
        }
      );
      setFirebaseDocCounts(counts);
      setIsFirebaseConnected(true);
      setFirebaseSyncStatus('SAVED');
      setLastFirebaseSyncTime(new Date().toLocaleString('id-ID'));
      return true;
    } catch (err: any) {
      setFirebaseSyncStatus('ERROR');
      setFirebaseSyncError(err?.message || 'Gagal sinkronisasi ke Firebase Firestore.');
      return false;
    }
  };

  const connectGoogleDrive = async (): Promise<{ success: boolean; hasExistingCloudData?: boolean; error?: string }> => {
    try {
      setDriveSyncStatus('SYNCING');
      setDriveSyncError(null);
      const authRes = await googleSignIn();
      if (!authRes) {
        setDriveSyncStatus('NEEDS_AUTH');
        return { success: false, error: 'Gagal menghubungkan akun Google.' };
      }

      const { user, accessToken } = authRes;
      setIsFirebaseConnected(true);
      setDriveUserEmail(user.email || GDRIVE_ACCOUNT);

      // Sync to Firebase Firestore immediately on verified sign-in
      try {
        setFirebaseSyncStatus('SYNCING');
        setFirebaseSyncError(null);
        const counts = await syncWorkspaceSnapshotToFirestore(
          user,
          currentUser?.role || 'ADMIN_OPERATION',
          {
            purchases,
            sales,
            cashAdvances,
            opexTransactions,
            conditionReports,
            dailyPriceReports,
            auditLogs
          }
        );
        setFirebaseDocCounts(counts);
        setFirebaseSyncStatus('SAVED');
        setLastFirebaseSyncTime(new Date().toLocaleString('id-ID'));
      } catch (fbErr: any) {
        setFirebaseSyncStatus('ERROR');
        setFirebaseSyncError(fbErr?.message || 'Gagal sinkronisasi ke Firebase Firestore.');
      }

      // Ensure dedicated folder "PT AYAH Agro Nusantara" exists in Google Drive
      try {
        const folder = await ensureCompanyDriveFolder(accessToken);
        setIsDriveConnected(true);
        setDriveFolderId(folder.id);
        if (folder.webViewLink) setDriveFolderUrl(folder.webViewLink);

        const files = await listFilesInCompanyFolder(accessToken, folder.id);
        setDriveFiles(files);

        const hasExistingCloudData = files.some(f => f.name === 'PT_AYAH_Agro_Nusantara_Database.json');

        if (!hasExistingCloudData) {
          const snapshot = buildSnapshotPayload();
          const res = await syncSnapshotToGoogleDrive(accessToken, snapshot, user.email, folder.id);
          setDriveFiles(res.files);
          setIsDriveSynced(true);
          setDriveAutoSaveEnabled(true);
          setDriveSyncStatus('SAVED');
          setLastDriveSyncTime(new Date().toLocaleString('id-ID'));
        } else {
          setDriveSyncStatus('IDLE');
        }

        logAuditTrail('DRIVE_SYNC', 'Google Drive & Firebase', TARGET_DRIVE_FOLDER_NAME, `Terhubung ke Firebase & Google Drive (${user.email || GDRIVE_ACCOUNT}) folder "${TARGET_DRIVE_FOLDER_NAME}"`);
        return { success: true, hasExistingCloudData };
      } catch (driveErr: any) {
        const driveMsg =
          driveErr?.message ||
          'Gagal mengakses folder Google Drive. Pastikan izin akses Google Drive dicentang saat login Google.';
        setIsDriveConnected(false);
        setDriveSyncStatus('ERROR');
        setDriveSyncError(driveMsg);
        return { success: false, error: driveMsg };
      }
    } catch (err: any) {
      const msg = err?.message || 'Gagal menghubungkan ke Google Drive & Firebase.';
      setDriveSyncStatus('ERROR');
      setDriveSyncError(msg);
      return { success: false, error: msg };
    }
  };

  const disconnectGoogleDrive = async () => {
    await googleSignOut();
    setIsFirebaseConnected(false);
    setFirebaseSyncStatus('NEEDS_AUTH');
    setFirebaseDocCounts(null);
    setIsDriveConnected(false);
    setDriveUserEmail(null);
    setDriveFolderId(null);
    setDriveFolderUrl(null);
    setDriveFiles([]);
    setDriveAutoSaveEnabled(false);
    setIsDriveSynced(false);
    setDriveSyncStatus('NEEDS_AUTH');
  };

  // Google Drive Manual Sync (saves to real Google Drive folder "PT AYAH Agro Nusantara")
  const syncGoogleDrive = async (): Promise<boolean> => {
    const snapshot = buildSnapshotPayload();
    saveToPersistentStorage(snapshot);

    const token = await getGoogleAccessToken();
    if (!token) {
      setDriveSyncStatus('NEEDS_AUTH');
      setDriveSyncError('Silakan Sign in with Google untuk menyimpan data ke folder PT AYAH Agro Nusantara.');
      return false;
    }

    try {
      setDriveSyncStatus('SYNCING');
      setDriveSyncError(null);
      const res = await syncSnapshotToGoogleDrive(token, snapshot, driveUserEmail, driveFolderId);
      setDriveFolderId(res.folder.id);
      if (res.folder.webViewLink) setDriveFolderUrl(res.folder.webViewLink);
      setDriveFiles(res.files);
      setIsDriveSynced(true);
      setDriveAutoSaveEnabled(true);
      setDriveSyncStatus('SAVED');
      const syncTime = new Date().toLocaleString('id-ID');
      setLastDriveSyncTime(syncTime);
      logAuditTrail('DRIVE_SYNC', 'Google Drive', TARGET_DRIVE_FOLDER_NAME, `Sinkronisasi database & transaksi berhasil ke folder "${TARGET_DRIVE_FOLDER_NAME}" (${driveUserEmail || GDRIVE_ACCOUNT})`);
      return true;
    } catch (err: any) {
      setDriveSyncStatus('ERROR');
      setDriveSyncError(err?.message || 'Gagal sinkronisasi ke Google Drive.');
      return false;
    }
  };

  const restoreFromGoogleDriveCloud = async (): Promise<boolean> => {
    const token = await getGoogleAccessToken();
    if (!token) {
      setDriveSyncStatus('NEEDS_AUTH');
      return false;
    }
    try {
      setDriveSyncStatus('SYNCING');
      setDriveSyncError(null);
      const result = await loadDatabaseFromGoogleDrive(token);
      if (!result || !result.snapshot) {
        setDriveSyncStatus('ERROR');
        setDriveSyncError(`File database belum ditemukan di folder "${TARGET_DRIVE_FOLDER_NAME}".`);
        return false;
      }
      setDriveFolderId(result.folder.id);
      if (result.folder.webViewLink) setDriveFolderUrl(result.folder.webViewLink);
      const ok = restoreFromDriveJson(result.snapshot);
      if (ok) {
        const files = await listFilesInCompanyFolder(token, result.folder.id);
        setDriveFiles(files);
        setIsDriveSynced(true);
        setDriveAutoSaveEnabled(true);
        setDriveSyncStatus('SAVED');
        setLastDriveSyncTime(new Date().toLocaleString('id-ID'));
      }
      return ok;
    } catch (err: any) {
      setDriveSyncStatus('ERROR');
      setDriveSyncError(err?.message || 'Gagal memuat data dari Google Drive.');
      return false;
    }
  };

  const deleteDriveCloudFile = async (fileId: string): Promise<boolean> => {
    const token = await getGoogleAccessToken();
    if (!token) {
      setDriveSyncStatus('NEEDS_AUTH');
      return false;
    }
    try {
      setDriveSyncStatus('SYNCING');
      await deleteFileFromGoogleDrive(token, fileId);
      if (driveFolderId) {
        const files = await listFilesInCompanyFolder(token, driveFolderId);
        setDriveFiles(files);
      }
      setDriveSyncStatus('IDLE');
      logAuditTrail('DELETE', 'Google Drive File', fileId, `Menghapus file di folder Google Drive "${TARGET_DRIVE_FOLDER_NAME}"`);
      return true;
    } catch (err: any) {
      setDriveSyncStatus('ERROR');
      setDriveSyncError(err?.message || 'Gagal menghapus file di Google Drive.');
      return false;
    }
  };

  const downloadDriveBackup = () => {
    downloadDriveBackupJson(buildSnapshotPayload());
    logAuditTrail('EXPORT_DATA', 'Backup', 'JSON-GDRIVE', `Unduh file backup JSON database (${TARGET_DRIVE_FOLDER_NAME})`);
  };

  const restoreFromDriveJson = (jsonData: any): boolean => {
    try {
      const data = jsonData?.data || jsonData;
      if (data.users) setUsers(data.users);
      if (data.cashAdvances) setCashAdvances(data.cashAdvances);
      if (data.purchases) setPurchases(data.purchases);
      if (data.sales) setSales(data.sales);
      if (data.farmers) setFarmers(data.farmers);
      if (data.buyers) setBuyers(data.buyers);
      if (data.grades) setGrades(data.grades);
      if (data.agents) setAgents(data.agents);
      if (data.masterInvestors) setMasterInvestors(data.masterInvestors);
      if (data.orgMembers) setOrgMembers(data.orgMembers);
      if (data.investorSlots) setInvestorSlots(data.investorSlots);
      if (data.operationalTrips) setOperationalTrips(data.operationalTrips);
      if (data.coaList) setCoaList(data.coaList);
      if (data.periods) setPeriods(data.periods);
      if (data.opexTransactions) setOpexTransactions(data.opexTransactions);
      if (data.conditionReports) setConditionReports(data.conditionReports);
      if (data.dailyPriceReports) setDailyPriceReports(data.dailyPriceReports);
      if (data.pendingAuthorizations) setPendingAuthorizations(data.pendingAuthorizations);
      if (data.auditLogs) setAuditLogs(data.auditLogs);
      logAuditTrail('DRIVE_SYNC', 'Database Restore', 'RESTORE_SUCCESS', 'Berhasil merestore seluruh data dari backup Google Drive');
      return true;
    } catch (err) {
      console.error('Failed to restore from JSON:', err);
      return false;
    }
  };

  const cleanseAllTransactions = () => {
    setPurchases([]);
    setSales([]);
    setCashAdvances([]);
    setOpexTransactions([]);
    setManualJournals([]);
    setInvestorSlots([]);
    setOperationalTrips([]);
    setConditionReports([]);
    setDailyPriceReports([]);
    setPendingAuthorizations([]);
    setNotifications([]);

    saveToPersistentStorage({
      users,
      cashAdvances: [],
      purchases: [],
      sales: [],
      farmers,
      buyers,
      grades,
      agents,
      masterInvestors,
      orgMembers,
      investorSlots: [],
      operationalTrips: [],
      coaList,
      periods,
      opexTransactions: [],
      manualJournals: [],
      conditionReports: [],
      dailyPriceReports: [],
      pendingAuthorizations: [],
      auditLogs,
      notifications: []
    });

    setIsDriveSynced(true);
    setLastDriveSyncTime(new Date().toLocaleString('id-ID'));
    logAuditTrail('DELETE', 'System Cleansing', 'ALL_TRANSACTIONS', `Seluruh transaksi operasional, pembelian, penjualan, CA, OPEX, dan slot telah dibersihkan untuk trial end-to-end. Master data dipertahankan. Backup Google Drive (${GDRIVE_ACCOUNT}) tersinkronisasi.`);
  };

  // ---------------- CA NUMBER GENERATOR & FLOW (CA-yyyymmdd-Nama User-000x) ----------------
  const generateNextCANumber = (dateStr: string, userName?: string): string => {
    const rawDate = dateStr.replace(/-/g, ''); // yyyymmdd e.g. 20261023
    const uName = (userName || currentUser?.name || 'Rudi Hartono').trim();
    const existingForDay = cashAdvances.filter(ca => ca.caNumber.startsWith(`CA-${rawDate}`));
    const seq = existingForDay.length + 1;
    const seqStr = seq.toString().padStart(4, '0');
    return `CA-${rawDate}-${uName}-${seqStr}`;
  };

  const canRequestNewCA = (): { allowed: boolean; activeCount: number; message?: string } => {
    const active = cashAdvances.filter(ca => 
      ca.status === 'PENDING_APPROVAL' || ca.status === 'APPROVED' || ca.status === 'DISBURSED'
    );
    if (active.length >= 2) {
      return {
        allowed: false,
        activeCount: active.length,
        message: 'Pengajuan ditolak sistem: Anda memiliki 2 Cash Advance yang belum selesai (settle). Selesaikan settlement terlebih dahulu sebelum mengajukan CA baru.'
      };
    }
    return { allowed: true, activeCount: active.length };
  };

  const requestCashAdvance = (data: {
    date: string;
    purpose: string;
    requestedAmount: number;
    destinationBank: string;
    destinationAccountNumber: string;
    destinationAccountHolder: string;
    notes: string;
    targetRegion: string;
  }) => {
    const check = canRequestNewCA();
    if (!check.allowed) {
      return { success: false, message: check.message || 'Maksimal 2 CA aktif.' };
    }

    const caNumber = generateNextCANumber(data.date, currentUser?.name);
    const newCA: CashAdvance = {
      id: `ca-${Date.now()}`,
      caNumber,
      staffId: currentUser?.id || 'user-op',
      staffName: currentUser?.name || 'Admin Operational',
      targetRegion: data.targetRegion,
      date: data.date,
      purpose: data.purpose,
      requestedAmount: data.requestedAmount,
      destinationBank: data.destinationBank,
      destinationAccountNumber: data.destinationAccountNumber,
      destinationAccountHolder: data.destinationAccountHolder,
      notes: data.notes,
      status: 'PENDING_APPROVAL',
      realizedAmount: 0,
      remainingAmount: 0
    };

    setCashAdvances(prev => [newCA, ...prev]);

    // Create authorization request
    const authReq: PendingAuthorization = {
      id: `auth-ca-${Date.now()}`,
      authNumber: `AUTH-${caNumber}`,
      entityType: 'CASH_ADVANCE',
      entityId: newCA.id,
      actionType: 'CASH_ADVANCE',
      title: `Pengajuan CA Baru ${caNumber} (${formatRupiah(data.requestedAmount)})`,
      description: `Diajukan oleh ${newCA.staffName} untuk peruntukan: ${data.purpose}. Bank Tujuan: ${data.destinationBank} No. ${data.destinationAccountNumber} a.n ${data.destinationAccountHolder}`,
      requestedById: currentUser?.id || 'sys',
      requestedByName: currentUser?.name || 'Admin Operational',
      requestedByRole: currentUser?.role || 'ADMIN_OPERATION',
      requestedAt: `${SIMULATED_TODAY} 10:00`,
      allowedApproverRoles: ['SUPERUSER'],
      status: 'PENDING',
      proposedData: newCA
    };

    setPendingAuthorizations(prev => [authReq, ...prev]);
    logAuditTrail('CREATE', 'Cash Advance', caNumber, `Pengajuan Cash Advance nominal ${formatRupiah(data.requestedAmount)} untuk ${data.purpose}`);

    return { success: true, message: `Cash Advance ${caNumber} berhasil diajukan dan menunggu persetujuan (Author) Super User.` };
  };

  const approveCashAdvance = (caId: string, approvedAmount?: number) => {
    setCashAdvances(prev => prev.map(ca => {
      if (ca.id === caId) {
        return {
          ...ca,
          status: 'APPROVED',
          approvedAmount: approvedAmount !== undefined ? approvedAmount : ca.requestedAmount,
          approvedDate: SIMULATED_TODAY,
          approvedBy: currentUser?.name || 'Superuser'
        };
      }
      return ca;
    }));

    // Update authorization status
    setPendingAuthorizations(prev => prev.map(a => {
      if (a.entityId === caId && a.status === 'PENDING') {
        return {
          ...a,
          status: 'APPROVED',
          resolvedById: currentUser?.id,
          resolvedByName: currentUser?.name,
          resolvedByRole: currentUser?.role,
          resolvedAt: `${SIMULATED_TODAY} 11:00`
        };
      }
      return a;
    }));

    const ca = cashAdvances.find(c => c.id === caId);
    logAuditTrail('AUTHORIZE', 'Cash Advance', ca?.caNumber || caId, `Super User menyetujui (Author) Cash Advance nominal ${formatRupiah(approvedAmount || ca?.requestedAmount || 0)}`);
  };

  const rejectCashAdvance = (caId: string, reason: string) => {
    setCashAdvances(prev => prev.map(ca => {
      if (ca.id === caId) {
        return {
          ...ca,
          status: 'REJECTED',
          rejectionReason: reason
        };
      }
      return ca;
    }));

    setPendingAuthorizations(prev => prev.map(a => {
      if (a.entityId === caId && a.status === 'PENDING') {
        return {
          ...a,
          status: 'REJECTED',
          resolvedById: currentUser?.id,
          resolvedByName: currentUser?.name,
          resolvedByRole: currentUser?.role,
          resolvedAt: `${SIMULATED_TODAY} 11:00`,
          rejectionReason: reason
        };
      }
      return a;
    }));

    const ca = cashAdvances.find(c => c.id === caId);
    logAuditTrail('REJECT', 'Cash Advance', ca?.caNumber || caId, `Super User menolak Cash Advance dengan alasan: ${reason}`);
  };

  const disburseCashAdvance = (caId: string, transferRef: string) => {
    setCashAdvances(prev => prev.map(ca => {
      if (ca.id === caId) {
        const nominal = ca.approvedAmount || ca.requestedAmount;
        return {
          ...ca,
          status: 'DISBURSED',
          disbursedDate: SIMULATED_TODAY,
          disbursedBy: currentUser?.name || 'Admin Finance',
          financeTransferRef: transferRef,
          remainingAmount: nominal,
          realizedAmount: 0
        };
      }
      return ca;
    }));

    const ca = cashAdvances.find(c => c.id === caId);
    logAuditTrail('AUTHORIZE', 'Cash Advance', ca?.caNumber || caId, `Admin Finance mencairkan dana CA dengan bukti transfer ${transferRef}`);
  };

  const settleCashAdvance = (caId: string, returnedAmount: number, notes: string, attachments: Attachment[]) => {
    setCashAdvances(prev => prev.map(ca => {
      if (ca.id === caId) {
        const nominal = ca.approvedAmount || ca.requestedAmount;
        const realized = nominal - returnedAmount;
        return {
          ...ca,
          status: 'SETTLED',
          settledDate: SIMULATED_TODAY,
          realizedAmount: realized,
          remainingAmount: 0,
          settlementNotes: notes,
          settlementAttachments: attachments
        };
      }
      return ca;
    }));

    const ca = cashAdvances.find(c => c.id === caId);
    logAuditTrail('SETTLE', 'Cash Advance', ca?.caNumber || caId, `Settlement Cash Advance selesai. Sisa kas kembali ${formatRupiah(returnedAmount)}.`);
  };

  // ---------------- DUAL-AUTHORIZATION RULE HELPER ----------------
  // Rule:
  // 1. When anyone edits: requires authorization from SUPERUSER or ADMIN_FINANCE.
  // 2. When ADMIN_FINANCE edits or deletes: requires authorization from ADMIN_OPERATION or SUPERUSER.
  // 3. When SUPERUSER deletes/edits: executed immediately.
  const routeAuthorizationOrExecute = (
    action: 'EDIT' | 'DELETE',
    entityType: PendingAuthorization['entityType'],
    entityId: string,
    title: string,
    description: string,
    previousData: any,
    proposedData: any,
    executeDirectly: () => void
  ): { success: boolean; requiresApproval?: boolean; message: string } => {
    const isSuper = currentUser?.role === 'SUPERUSER';
    const isFin = currentUser?.role === 'ADMIN_FINANCE';

    // If Super User, execute directly
    if (isSuper) {
      executeDirectly();
      logAuditTrail(action, entityType, entityId, `Super User mengeksekusi langsung ${action} pada ${entityType}: ${title}`);
      return { success: true, message: `Data berhasil di-${action.toLowerCase()} secara langsung.` };
    }

    // Determine allowed roles to author:
    // If user is Admin Finance -> requires ADMIN_OPERATION or SUPERUSER
    // If any other user edits -> requires SUPERUSER or ADMIN_FINANCE
    const allowedRoles: UserRole[] = isFin 
      ? ['ADMIN_OPERATION', 'SUPERUSER']
      : ['SUPERUSER', 'ADMIN_FINANCE'];

    const authId = `auth-${Date.now()}`;
    const newAuth: PendingAuthorization = {
      id: authId,
      authNumber: `AUTH-${Date.now().toString().slice(-6)}`,
      entityType,
      entityId,
      actionType: action,
      title: `${action === 'DELETE' ? 'Penghapusan' : 'Perubahan'} Data ${entityType}: ${title}`,
      description: `${currentUser?.name} (${currentUser?.role}) mengajukan ${action} pada ${title}. Memerlukan Author dari: ${allowedRoles.join(' / ')}. ${description}`,
      requestedById: currentUser?.id || 'sys',
      requestedByName: currentUser?.name || 'User',
      requestedByRole: currentUser?.role || 'ADMIN_OPERATION',
      requestedAt: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
      allowedApproverRoles: allowedRoles,
      status: 'PENDING',
      previousData,
      proposedData
    };

    setPendingAuthorizations(prev => [newAuth, ...prev]);

    // Send in-app notification item
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: `Menunggu Author: ${action} ${entityType}`,
      message: `${currentUser?.name} mengajukan ${action.toLowerCase()} data ${title}. Harap lakukan persetujuan (Author).`,
      type: 'WARNING',
      targetRole: allowedRoles[0],
      timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
      read: false
    };
    setNotifications(prev => [notif, ...prev]);

    logAuditTrail(action, entityType, entityId, `Pengajuan ${action} ${entityType} dikirim ke antrian Author (${allowedRoles.join('/')})`);

    return { 
      success: true, 
      requiresApproval: true, 
      message: `Pengajuan ${action === 'DELETE' ? 'hapus' : 'edit'} berhasil dikirim dan menunggu persetujuan (Author) dari ${allowedRoles.join(' atau ')}.` 
    };
  };

  // ---------------- APPROVE / REJECT AUTHORIZATION ----------------
  const approveAuthorizationRequest = (authId: string) => {
    const auth = pendingAuthorizations.find(a => a.id === authId);
    if (!auth) return;

    // Apply the proposed change
    if (auth.actionType === 'DELETE') {
      if (auth.entityType === 'PEMBELIAN') {
        setPurchases(prev => prev.filter(p => p.id !== auth.entityId));
      } else if (auth.entityType === 'PENJUALAN') {
        setSales(prev => prev.filter(s => s.id !== auth.entityId));
      } else if (auth.entityType === 'CASH_ADVANCE') {
        setCashAdvances(prev => prev.filter(c => c.id !== auth.entityId));
      } else if (auth.entityType === 'OPEX') {
        setOpexTransactions(prev => prev.filter(o => o.id !== auth.entityId));
      } else if (auth.entityType === 'PETANI') {
        setFarmers(prev => prev.filter(f => f.id !== auth.entityId));
      } else if (auth.entityType === 'BUYER') {
        setBuyers(prev => prev.filter(b => b.id !== auth.entityId));
      } else if (auth.entityType === 'GRADE') {
        setGrades(prev => prev.filter(g => g.id !== auth.entityId));
      } else if (auth.entityType === 'AGENT') {
        setAgents(prev => prev.filter(ag => ag.id !== auth.entityId));
      } else if (auth.entityType === 'STRUKTUR_ORGANISASI') {
        setOrgMembers(prev => prev.filter(m => m.id !== auth.entityId));
      } else if (auth.entityType === 'COA') {
        setCoaList(prev => prev.filter(c => c.id !== auth.entityId));
      } else if (auth.entityType === 'INVESTOR') {
        setMasterInvestors(prev => prev.filter(m => m.id !== auth.entityId));
      }
    } else if (auth.actionType === 'EDIT') {
      const updates = auth.proposedData;
      if (auth.entityType === 'PEMBELIAN') {
        setPurchases(prev => prev.map(p => p.id === auth.entityId ? { ...p, ...updates } : p));
      } else if (auth.entityType === 'PENJUALAN') {
        setSales(prev => prev.map(s => s.id === auth.entityId ? { ...s, ...updates } : s));
      } else if (auth.entityType === 'PETANI') {
        setFarmers(prev => prev.map(f => f.id === auth.entityId ? { ...f, ...updates } : f));
      } else if (auth.entityType === 'BUYER') {
        setBuyers(prev => prev.map(b => b.id === auth.entityId ? { ...b, ...updates } : b));
      } else if (auth.entityType === 'GRADE') {
        setGrades(prev => prev.map(g => g.id === auth.entityId ? { ...g, ...updates } : g));
      } else if (auth.entityType === 'AGENT') {
        setAgents(prev => prev.map(ag => ag.id === auth.entityId ? { ...ag, ...updates } : ag));
      } else if (auth.entityType === 'STRUKTUR_ORGANISASI') {
        setOrgMembers(prev => prev.map(m => m.id === auth.entityId ? { ...m, ...updates } : m));
      } else if (auth.entityType === 'COA') {
        setCoaList(prev => prev.map(c => c.id === auth.entityId ? { ...c, ...updates } : c));
      } else if (auth.entityType === 'INVESTOR') {
        setMasterInvestors(prev => prev.map(m => m.id === auth.entityId ? { ...m, ...updates } : m));
      }
    } else if (auth.actionType === 'INVESTOR_SLOT') {
      // Approve Investor Slot Application
      const slotData = auth.proposedData;
      const d = new Date(SIMULATED_TODAY);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const cleanNik = (slotData.nik || '0001').replace(/\D/g, '');
      const last4Nik = cleanNik.slice(-4).padStart(4, '0');
      const cleanPhone = (slotData.phone || '9012').replace(/\D/g, '');
      const last4Phone = cleanPhone.slice(-4).padStart(4, '0');
      const cNum = `KONTRAK/4/${yyyy}/${mm}/${dd}/${last4Nik}/${last4Phone}`;

      const newSlot: InvestorSlot = {
        id: `slot-${Date.now()}`,
        investorId: slotData.investorId,
        investorName: slotData.investorName,
        nik: slotData.nik,
        phone: slotData.phone,
        bankName: slotData.bankName,
        accountNumber: slotData.accountNumber,
        accountHolderName: slotData.accountHolderName,
        slotCount: slotData.slotCount,
        investmentPerSlot: 20000000,
        totalInvestment: slotData.totalInvestment,
        contractStartDate: SIMULATED_TODAY,
        contractDurationMonths: 4,
        contractEndDate: '2027-02-28',
        monthsElapsed: 1,
        monthlyTripQuota: 3,
        profitPerTripPerSlot: 1200000,
        totalTripsCompleted: 0,
        totalProfitReceived: 0,
        status: 'ACTIVE',
        earlyExitPenaltyPct: 10,
        agentId: slotData.agentId,
        agentName: slotData.agentName,
        agentIncentivePct: 3,
        agentIncentiveAmount: slotData.agentIncentiveAmount,
        agentIncentiveStatus: 'UNPAID',
        agentIncentiveAgingDays: 1,
        contractNumber: cNum,
        contractGeneratedAt: SIMULATED_TODAY
      };
      setInvestorSlots(prev => [newSlot, ...prev]);

      // If referred by Agent, update agent stats
      if (slotData.agentId) {
        setAgents(prev => prev.map(ag => {
          if (ag.id === slotData.agentId) {
            return {
              ...ag,
              totalSlotsReferred: ag.totalSlotsReferred + slotData.slotCount,
              totalIncentiveEarned: ag.totalIncentiveEarned + slotData.agentIncentiveAmount
            };
          }
          return ag;
        }));
      }
    } else if (auth.actionType === 'BREAK_KONTRAK') {
      const slotId = auth.entityId;
      const slotData = auth.proposedData;
      setInvestorSlots(prev => prev.map(s => {
        if (s.id === slotId) {
          return {
            ...s,
            status: 'BREAK_APPROVED',
            breakApprovedAt: SIMULATED_TODAY,
            breakApprovedBy: `${currentUser?.name} (${currentUser?.role})`,
            breakPaymentStatus: 'UNPAID',
            breakRefundAmount: slotData?.refundAmount || 18000000,
            penaltyDeduction: slotData?.penaltyAmount || 2000000,
            breakRefundDueDays: 7
          };
        }
        return s;
      }));

      // Individual notification for the specific investor who requested break
      const invUser = users.find(u => u.investorId === slotData?.investorId || u.name === slotData?.investorName);
      const breakInvestorNotif: NotificationItem = {
        id: `notif-break-inv-${Date.now()}`,
        title: `Permohonan Break Kontrak Telah Di-Author & Disetujui`,
        message: `Permohonan Break Kontrak Kemitraan Anda (${slotData?.investorId}) telah disetujui oleh manajemen (${currentUser?.name}). Admin Finance akan memproses transfer pengembalian pokok 90% (Rp 18.000.000) maksimal dalam 7 hari kerja.`,
        type: 'WARNING',
        targetRole: 'INVESTOR',
        targetUserId: invUser?.id,
        targetInvestorId: slotData?.investorId,
        category: 'INVESTOR_PORTFOLIO',
        timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
        read: false,
        authorInfo: `Disetujui oleh ${currentUser?.name} (${currentUser?.role})`
      };

      // Internal team notifications
      const staffBreakNotif: NotificationItem = {
        id: `notif-break-broadcast-${Date.now()}`,
        title: `Break Kontrak Disetujui: ${slotData?.investorId}`,
        message: `ID Investor ${slotData?.investorId} (${slotData?.investorName}) telah resmi di-author untuk Break Kontrak Kemitraan (10% Penalty).`,
        type: 'WARNING',
        targetRole: 'SUPERUSER',
        timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
        read: false,
        authorInfo: `Disetujui oleh ${currentUser?.name} (${currentUser?.role})`
      };

      // Immediate task for Admin Finance
      const financeTaskNotif: NotificationItem = {
        id: `notif-fin-refund-${Date.now()}`,
        title: `PENGEMBALIAN DANA BREAK KONTRAK (Maks. 7 Hari Kerja)`,
        message: `Permohonan break investor ${slotData?.investorId} (${slotData?.investorName}) telah di-author. Admin Finance WAJIB mentransfer pengembalian pokok 90% sebesar Rp 18.000.000 maksimal dalam 7 hari kerja.`,
        type: 'WARNING',
        targetRole: 'ADMIN_FINANCE',
        timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
        read: false
      };

      setNotifications(prev => [breakInvestorNotif, staffBreakNotif, financeTaskNotif, ...prev]);
    } else if (auth.actionType === 'PASSWORD_RESET') {
      approvePasswordReset(auth.entityId);
    } else if (auth.actionType === 'CASH_ADVANCE') {
      approveCashAdvance(auth.entityId);
    } else if (auth.actionType === 'CREATE') {
      if (auth.entityType === 'PETANI') {
        setFarmers(prev => prev.map(f => f.id === auth.entityId ? { ...f, status: 'ACTIVE' } : f));
      } else if (auth.entityType === 'BUYER') {
        setBuyers(prev => prev.map(b => b.id === auth.entityId ? { ...b, status: 'ACTIVE' } : b));
      } else if (auth.entityType === 'AGENT') {
        setAgents(prev => prev.map(ag => ag.id === auth.entityId ? { ...ag, status: 'ACTIVE' } : ag));
      } else if (auth.entityType === 'GRADE') {
        setGrades(prev => prev.map(g => g.id === auth.entityId ? { ...g, status: 'ACTIVE' } : g));
      } else if (auth.entityType === 'INVESTOR') {
        setMasterInvestors(prev => prev.map(m => m.id === auth.entityId ? { ...m, status: 'ACTIVE' } : m));
      }
    }

    // Mark as approved and clear notification for other users
    const nowStr = `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`;
    setPendingAuthorizations(prev => prev.map(a => {
      if (a.id === authId) {
        return {
          ...a,
          status: 'APPROVED',
          resolvedById: currentUser?.id,
          resolvedByName: currentUser?.name,
          resolvedByRole: currentUser?.role,
          resolvedAt: nowStr
        };
      }
      return a;
    }));

    // Add explicit broadcast notification that it is approved
    const broadcastNotif: NotificationItem = {
      id: `notif-approved-${Date.now()}`,
      title: `Disetujui: ${auth.title}`,
      message: `Permintaan ${auth.title} sudah di-author oleh ${currentUser?.name} (${currentUser?.role}) pada ${nowStr}.`,
      type: 'SUCCESS',
      targetRole: 'ALL',
      timestamp: nowStr,
      read: false,
      authorInfo: `Sudah di-author oleh ${currentUser?.name}`
    };
    setNotifications(prev => [broadcastNotif, ...prev]);

    logAuditTrail('AUTHORIZE', auth.entityType, auth.entityId, `Permintaan ${auth.title} disetujui (Author) oleh ${currentUser?.name}`);
  };

  const rejectAuthorizationRequest = (authId: string, reason: string) => {
    const auth = pendingAuthorizations.find(a => a.id === authId);
    if (!auth) return;

    const nowStr = `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`;
    setPendingAuthorizations(prev => prev.map(a => {
      if (a.id === authId) {
        return {
          ...a,
          status: 'REJECTED',
          resolvedById: currentUser?.id,
          resolvedByName: currentUser?.name,
          resolvedByRole: currentUser?.role,
          resolvedAt: nowStr,
          rejectionReason: reason
        };
      }
      return a;
    }));

    const notif: NotificationItem = {
      id: `notif-rejected-${Date.now()}`,
      title: `Ditolak: ${auth.title}`,
      message: `Permintaan ${auth.title} ditolak oleh ${currentUser?.name}. Alasan: ${reason}`,
      type: 'ALERT',
      targetRole: 'ALL',
      timestamp: nowStr,
      read: false
    };
    setNotifications(prev => [notif, ...prev]);

    logAuditTrail('REJECT', auth.entityType, auth.entityId, `Permintaan ${auth.title} ditolak oleh ${currentUser?.name}. Alasan: ${reason}`);
  };

  // ---------------- PURCHASES ACTIONS ----------------
  const createPurchase = (data: Omit<PurchaseTransaction, 'id' | 'purchaseNumber' | 'createdByName'>) => {
    const purchaseSeq = purchases.length + 1;
    const seqStr = purchaseSeq.toString().padStart(3, '0');
    const purchaseNumber = `TRX-PCH-202610-${seqStr}`;

    const paymentStatus = data.paymentType === 'CASH' ? 'LUNAS' : 'MENUNGGU_PEMBAYARAN_FINANCE';
    const newPurchase: PurchaseTransaction = {
      ...data,
      id: `pch-${Date.now()}`,
      purchaseNumber,
      paymentStatus,
      paidDate: data.paymentType === 'CASH' ? data.date : undefined,
      createdByName: currentUser?.name || 'Admin Operation',
      isLocked: false
    };

    setPurchases(prev => [newPurchase, ...prev]);

    // If CASH payment, deduct remaining from CA
    if (data.paymentType === 'CASH' && data.caId) {
      setCashAdvances(prev => prev.map(ca => {
        if (ca.id === data.caId) {
          const newRealized = ca.realizedAmount + data.totalPrice;
          const newRemaining = Math.max(0, (ca.approvedAmount || ca.requestedAmount) - newRealized);
          return {
            ...ca,
            realizedAmount: newRealized,
            remainingAmount: newRemaining
          };
        }
        return ca;
      }));
    }

    if (data.paymentType === 'TRANSFER') {
      const notif: NotificationItem = {
        id: `notif-pch-req-${Date.now()}`,
        title: 'Pembelian Pinang Menunggu Pembayaran Transfer',
        message: `Admin Operation telah input pembelian ${purchaseNumber} (${data.farmerName}) total ${formatRupiah(data.totalPrice)}. Harap Admin Finance segera proses bayar.`,
        type: 'WARNING',
        targetRole: 'ADMIN_FINANCE',
        timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
        read: false
      };
      setNotifications(prev => [notif, ...prev]);
    }

    logAuditTrail('CREATE', 'Pembelian Pinang', purchaseNumber, `Input transaksi pembelian pinang ${data.totalNetWeightKg}kg dari ${data.farmerName} total ${formatRupiah(data.totalPrice)}`);
    return { success: true, message: `Transaksi pembelian ${purchaseNumber} berhasil disimpan.` };
  };

  const payPurchaseTransfer = (purchaseId: string, transferRef: string = 'TRF/BNI/PETANI/001') => {
    setPurchases(prev => prev.map(p => {
      if (p.id === purchaseId) {
        return {
          ...p,
          paymentStatus: 'LUNAS',
          paidDate: SIMULATED_TODAY,
          paidBy: currentUser?.name || 'Admin Finance',
          financeTransferRef: transferRef
        };
      }
      return p;
    }));

    const p = purchases.find(item => item.id === purchaseId);
    if (p) {
      logAuditTrail('AUTHORIZE', 'Pembelian Pinang', p.purchaseNumber, `Admin Finance membayar transfer pembelian pinang ${p.purchaseNumber} sebesar ${formatRupiah(p.totalPrice)}`);
      
      const notif: NotificationItem = {
        id: `notif-pch-paid-${Date.now()}`,
        title: `Pembelian Pinang Telah Dibayar`,
        message: `Pembelian pinang ${p.purchaseNumber} (${p.farmerName}) telah dibayar lunas oleh ${currentUser?.name}. Stok gudang pinang telah bertambah.`,
        type: 'SUCCESS',
        targetRole: 'ADMIN_OPERATION',
        timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
        read: false
      };
      setNotifications(prev => [notif, ...prev]);
    }
  };

  const editPurchase = (id: string, data: Partial<PurchaseTransaction>) => {
    const existing = purchases.find(p => p.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'EDIT',
      'PEMBELIAN',
      id,
      `Pembelian ${existing.purchaseNumber}`,
      `Perubahan data pembelian pinang dari ${existing.farmerName}`,
      existing,
      data,
      () => {
        setPurchases(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
      }
    );
  };

  const deletePurchase = (id: string) => {
    const existing = purchases.find(p => p.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'DELETE',
      'PEMBELIAN',
      id,
      `Pembelian ${existing.purchaseNumber}`,
      `Penghapusan transaksi pembelian ${existing.totalNetWeightKg} kg dari ${existing.farmerName}`,
      existing,
      null,
      () => {
        setPurchases(prev => prev.filter(p => p.id !== id));
      }
    );
  };

  // ---------------- SALES ACTIONS ----------------
  const createSale = (data: Omit<SaleTransaction, 'id' | 'invoiceNumber' | 'createdByName'>) => {
    // Validate sold weights against live warehouse inventory per grade
    for (const item of data.items) {
      const stock = inventoryStocks.find(st => st.gradeId === item.gradeId);
      const avail = stock ? stock.availableStockKg : 0;
      if (item.soldWeightKg > avail) {
        return {
          success: false,
          message: `Stok gudang untuk ${item.gradeName} tidak mencukupi. Tersedia: ${avail.toLocaleString('id-ID')} kg, diminta jual: ${item.soldWeightKg.toLocaleString('id-ID')} kg. Silakan input pembelian pinang atau sesuaikan volume jual.`
        };
      }
    }

    const saleSeq = sales.length + 1;
    const seqStr = saleSeq.toString().padStart(3, '0');
    const invoiceNumber = `INV-202610-${seqStr}`;

    const newSale: SaleTransaction = {
      ...data,
      id: `sal-${Date.now()}`,
      invoiceNumber,
      paymentStatus: 'MENUNGGU_PEMBAYARAN',
      createdByName: currentUser?.name || 'Admin Operation',
      isLocked: false
    };

    setSales(prev => [newSale, ...prev]);

    const notif: NotificationItem = {
      id: `notif-sal-created-${Date.now()}`,
      title: 'Transaksi Penjualan Pinang Baru',
      message: `Invoice ${invoiceNumber} telah diterbitkan untuk ${data.buyerName} total ${formatRupiah(data.totalGrossRevenue)}. Piutang tercatat & stok gudang berkurang.`,
      type: 'INFO',
      targetRole: 'ADMIN_FINANCE',
      timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
      read: false
    };
    setNotifications(prev => [notif, ...prev]);

    logAuditTrail('CREATE', 'Penjualan Pinang', invoiceNumber, `Invoice penjualan dibuat untuk ${data.buyerName} total ${formatRupiah(data.totalGrossRevenue)}`);
    return { success: true, message: `Invoice penjualan ${invoiceNumber} berhasil disimpan. Stok gudang otomatis berkurang; silakan perbarui kondisi gudang real fisik (kering & siap jual).` };
  };

  const markSaleAsPaid = (saleId: string) => {
    setSales(prev => prev.map(s => {
      if (s.id === saleId) {
        return {
          ...s,
          paymentStatus: 'LUNAS',
          paidDate: SIMULATED_TODAY,
          paidBy: currentUser?.name || 'Admin Operation'
        };
      }
      return s;
    }));

    const s = sales.find(item => item.id === saleId);
    if (s) {
      logAuditTrail('AUTHORIZE', 'Penjualan Pinang', s.invoiceNumber, `Pembayaran invoice penjualan ${s.invoiceNumber} (${s.buyerName}) sebesar ${formatRupiah(s.totalGrossRevenue)} telah diterima LUNAS.`);

      // Trigger notification to Admin Finance and Super User for Bagi Hasil
      const notif: NotificationItem = {
        id: `notif-sale-paid-${Date.now()}`,
        title: `Penjualan Lunas - Bagi Hasil Siap Dibagikan`,
        message: `Invoice ${s.invoiceNumber} telah dibayar pembeli. Harap Admin Finance / Super User melakukan pembagian bagi hasil ke investor sebesar Rp 1.200.000 / slot.`,
        type: 'SUCCESS',
        targetRole: 'ADMIN_FINANCE',
        timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
        read: false
      };
      setNotifications(prev => [notif, ...prev]);
    }
  };

  const editSale = (id: string, data: Partial<SaleTransaction>) => {
    const existing = sales.find(s => s.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'EDIT',
      'PENJUALAN',
      id,
      `Penjualan ${existing.invoiceNumber}`,
      `Perubahan invoice penjualan untuk ${existing.buyerName}`,
      existing,
      data,
      () => {
        setSales(prev => prev.map(s => s.id === id ? { ...s, ...data } : s));
      }
    );
  };

  const deleteSale = (id: string) => {
    const existing = sales.find(s => s.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'DELETE',
      'PENJUALAN',
      id,
      `Penjualan ${existing.invoiceNumber}`,
      `Penghapusan invoice penjualan ke ${existing.buyerName}`,
      existing,
      null,
      () => {
        setSales(prev => prev.filter(s => s.id !== id));
      }
    );
  };

  const deleteCashAdvance = (id: string) => {
    const existing = cashAdvances.find(c => c.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'DELETE',
      'CASH_ADVANCE',
      id,
      `Cash Advance ${existing.caNumber}`,
      `Penghapusan CA ${existing.caNumber} nominal ${formatRupiah(existing.requestedAmount)}`,
      existing,
      null,
      () => {
        setCashAdvances(prev => prev.filter(c => c.id !== id));
      }
    );
  };

  // ---------------- MASTER FARMER ----------------
  const addFarmer = (data: Omit<Farmer, 'id' | 'status' | 'addedBy' | 'totalVolumeSoldKg'>) => {
    const isSuper = currentUser?.role === 'SUPERUSER';
    const newId = `fm-${Date.now()}`;
    const newFarmer: Farmer = {
      ...data,
      id: newId,
      status: isSuper ? 'ACTIVE' : 'PENDING_APPROVAL',
      addedBy: currentUser ? `${currentUser.name} (${currentUser.role})` : 'Staf',
      totalVolumeSoldKg: 0
    };
    setFarmers(prev => [newFarmer, ...prev]);

    if (!isSuper) {
      const authId = `auth-fm-${Date.now()}`;
      const newAuth: PendingAuthorization = {
        id: authId,
        authNumber: `AUTH-${Date.now().toString().slice(-6)}`,
        entityType: 'PETANI',
        entityId: newId,
        actionType: 'CREATE',
        title: `Pendaftaran Petani Baru: ${data.name}`,
        description: `${currentUser?.name} (${currentUser?.role}) mendaftarkan petani baru ${data.name} (${data.village}). Memerlukan Author Super User.`,
        requestedById: currentUser?.id || 'sys',
        requestedByName: currentUser?.name || 'User',
        requestedByRole: currentUser?.role || 'ADMIN_OPERATION',
        requestedAt: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
        allowedApproverRoles: ['SUPERUSER'],
        status: 'PENDING',
        proposedData: newFarmer
      };
      setPendingAuthorizations(prev => [newAuth, ...prev]);

      const notif: NotificationItem = {
        id: `notif-fm-${Date.now()}`,
        title: 'Petani Baru Memerlukan Author',
        message: `${currentUser?.name} mendaftarkan petani ${data.name}. Harap Super User lakukan persetujuan (Author).`,
        type: 'WARNING',
        targetRole: 'SUPERUSER',
        timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
        read: false
      };
      setNotifications(prev => [notif, ...prev]);
    }

    logAuditTrail('CREATE', 'Master Petani', newFarmer.name, `Tambah petani baru ${newFarmer.name} (${newFarmer.village})`);
  };

  const editFarmer = (id: string, updates: Partial<Farmer>) => {
    const existing = farmers.find(f => f.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'EDIT',
      'PETANI',
      id,
      `Petani ${existing.name}`,
      `Perubahan data petani ${existing.name}`,
      existing,
      updates,
      () => {
        setFarmers(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
      }
    );
  };

  const deleteFarmer = (id: string) => {
    const existing = farmers.find(f => f.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'DELETE',
      'PETANI',
      id,
      `Petani ${existing.name}`,
      `Penghapusan data petani ${existing.name}`,
      existing,
      null,
      () => {
        setFarmers(prev => prev.filter(f => f.id !== id));
      }
    );
  };

  const approveFarmer = (id: string) => {
    setFarmers(prev => prev.map(f => f.id === id ? { ...f, status: 'ACTIVE' } : f));
    logAuditTrail('AUTHORIZE', 'Master Petani', id, `Super User menyetujui akun petani ID ${id}`);
  };

  // ---------------- MASTER BUYER ----------------
  const addBuyer = (data: Omit<Buyer, 'id' | 'status' | 'addedBy' | 'totalVolumeBoughtKg'>) => {
    const isSuper = currentUser?.role === 'SUPERUSER';
    const newId = `by-${Date.now()}`;
    const newBuyer: Buyer = {
      ...data,
      id: newId,
      status: isSuper ? 'ACTIVE' : 'PENDING_APPROVAL',
      addedBy: currentUser ? `${currentUser.name} (${currentUser.role})` : 'Staf',
      totalVolumeBoughtKg: 0
    };
    setBuyers(prev => [newBuyer, ...prev]);

    if (!isSuper) {
      const authId = `auth-by-${Date.now()}`;
      const newAuth: PendingAuthorization = {
        id: authId,
        authNumber: `AUTH-${Date.now().toString().slice(-6)}`,
        entityType: 'BUYER',
        entityId: newId,
        actionType: 'CREATE',
        title: `Pendaftaran Buyer Baru: ${data.name}`,
        description: `${currentUser?.name} (${currentUser?.role}) mendaftarkan pembeli ${data.name} (${data.companyName}). Memerlukan Author Super User.`,
        requestedById: currentUser?.id || 'sys',
        requestedByName: currentUser?.name || 'User',
        requestedByRole: currentUser?.role || 'ADMIN_OPERATION',
        requestedAt: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
        allowedApproverRoles: ['SUPERUSER'],
        status: 'PENDING',
        proposedData: newBuyer
      };
      setPendingAuthorizations(prev => [newAuth, ...prev]);

      const notif: NotificationItem = {
        id: `notif-by-${Date.now()}`,
        title: 'Pembeli/Buyer Baru Memerlukan Author',
        message: `${currentUser?.name} mendaftarkan buyer ${data.companyName || data.name}. Harap Super User lakukan author.`,
        type: 'WARNING',
        targetRole: 'SUPERUSER',
        timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
        read: false
      };
      setNotifications(prev => [notif, ...prev]);
    }

    logAuditTrail('CREATE', 'Master Buyer', newBuyer.name, `Tambah buyer baru ${newBuyer.companyName || newBuyer.name}`);
  };

  const editBuyer = (id: string, updates: Partial<Buyer>) => {
    const existing = buyers.find(b => b.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'EDIT',
      'BUYER',
      id,
      `Buyer ${existing.name}`,
      `Perubahan data buyer ${existing.name}`,
      existing,
      updates,
      () => {
        setBuyers(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
      }
    );
  };

  const deleteBuyer = (id: string) => {
    const existing = buyers.find(b => b.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'DELETE',
      'BUYER',
      id,
      `Buyer ${existing.name}`,
      `Penghapusan data buyer ${existing.name}`,
      existing,
      null,
      () => {
        setBuyers(prev => prev.filter(b => b.id !== id));
      }
    );
  };

  const approveBuyer = (id: string) => {
    setBuyers(prev => prev.map(b => b.id === id ? { ...b, status: 'ACTIVE' } : b));
    logAuditTrail('AUTHORIZE', 'Master Buyer', id, `Super User menyetujui akun buyer ID ${id}`);
  };

  // ---------------- MASTER GRADE ----------------
  const addGrade = (data: Omit<MasterGrade, 'id'>) => {
    const isSuper = currentUser?.role === 'SUPERUSER';
    const newId = `grd-${Date.now()}`;
    const newGrade: MasterGrade = {
      ...data,
      id: newId
    };
    setGrades(prev => [...prev, newGrade]);

    if (!isSuper) {
      const authId = `auth-grd-${Date.now()}`;
      const newAuth: PendingAuthorization = {
        id: authId,
        authNumber: `AUTH-${Date.now().toString().slice(-6)}`,
        entityType: 'GRADE',
        entityId: newId,
        actionType: 'CREATE',
        title: `Penambahan Grade Pinang: ${data.name}`,
        description: `${currentUser?.name} (${currentUser?.role}) menambahkan grade mutu ${data.name} (${data.code}). Memerlukan Author Super User.`,
        requestedById: currentUser?.id || 'sys',
        requestedByName: currentUser?.name || 'User',
        requestedByRole: currentUser?.role || 'ADMIN_OPERATION',
        requestedAt: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
        allowedApproverRoles: ['SUPERUSER'],
        status: 'PENDING',
        proposedData: newGrade
      };
      setPendingAuthorizations(prev => [newAuth, ...prev]);
    }

    logAuditTrail('CREATE', 'Master Grade', newGrade.name, `Tambah grade baru ${newGrade.name} (${newGrade.code})`);
  };

  const editGrade = (id: string, updates: Partial<MasterGrade>) => {
    const existing = grades.find(g => g.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'EDIT',
      'GRADE',
      id,
      `Grade ${existing.name}`,
      `Perubahan spesifikasi grade ${existing.name}`,
      existing,
      updates,
      () => {
        setGrades(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g));
      }
    );
  };

  const deleteGrade = (id: string) => {
    const existing = grades.find(g => g.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'DELETE',
      'GRADE',
      id,
      `Grade ${existing.name}`,
      `Penghapusan grade ${existing.name}`,
      existing,
      null,
      () => {
        setGrades(prev => prev.filter(g => g.id !== id));
      }
    );
  };

  // ---------------- MASTER AGENT (MULTI-REKENING) ----------------
  const addAgent = (data: Omit<Agent, 'id' | 'totalSlotsReferred' | 'totalIncentiveEarned' | 'createdAt'>) => {
    const isSuper = currentUser?.role === 'SUPERUSER';
    const newId = `agt-${Date.now()}`;
    const newAgent: Agent = {
      ...data,
      id: newId,
      status: isSuper ? 'ACTIVE' : 'PENDING_APPROVAL',
      totalSlotsReferred: 0,
      totalIncentiveEarned: 0,
      createdAt: SIMULATED_TODAY
    };
    setAgents(prev => [newAgent, ...prev]);

    if (!isSuper) {
      const authId = `auth-agt-${Date.now()}`;
      const newAuth: PendingAuthorization = {
        id: authId,
        authNumber: `AUTH-${Date.now().toString().slice(-6)}`,
        entityType: 'AGENT',
        entityId: newId,
        actionType: 'CREATE',
        title: `Pendaftaran Agent Broker: ${data.name}`,
        description: `${currentUser?.name} (${currentUser?.role}) mendaftarkan agent broker ${data.name}. Memerlukan Author Super User.`,
        requestedById: currentUser?.id || 'sys',
        requestedByName: currentUser?.name || 'User',
        requestedByRole: currentUser?.role || 'ADMIN_OPERATION',
        requestedAt: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
        allowedApproverRoles: ['SUPERUSER'],
        status: 'PENDING',
        proposedData: newAgent
      };
      setPendingAuthorizations(prev => [newAuth, ...prev]);

      const notif: NotificationItem = {
        id: `notif-agt-${Date.now()}`,
        title: 'Agent Broker Baru Memerlukan Author',
        message: `${currentUser?.name} mendaftarkan agent ${data.name}. Harap Super User lakukan author.`,
        type: 'WARNING',
        targetRole: 'SUPERUSER',
        timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
        read: false
      };
      setNotifications(prev => [notif, ...prev]);
    }

    logAuditTrail('CREATE', 'Master Agent', newAgent.name, `Tambah agent broker baru ${newAgent.name} dengan ${newAgent.bankAccounts.length} rekening bank`);
  };

  const editAgent = (id: string, updates: Partial<Agent>) => {
    const existing = agents.find(ag => ag.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'EDIT',
      'AGENT',
      id,
      `Agent ${existing.name}`,
      `Perubahan profil agent ${existing.name}`,
      existing,
      updates,
      () => {
        setAgents(prev => prev.map(ag => ag.id === id ? { ...ag, ...updates } : ag));
      }
    );
  };

  const deleteAgent = (id: string) => {
    const existing = agents.find(ag => ag.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'DELETE',
      'AGENT',
      id,
      `Agent ${existing.name}`,
      `Penghapusan data agent ${existing.name}`,
      existing,
      null,
      () => {
        setAgents(prev => prev.filter(ag => ag.id !== id));
      }
    );
  };

  // ---------------- MASTER INVESTOR & UNIQUE ID / CONTRACT NUMBER GENERATORS ----------------
  const generateInvestorId = (phone: string, nik: string, seq?: number): string => {
    const cleanPhone = (phone || '').replace(/\D/g, '');
    const last4Phone = cleanPhone.slice(-4).padStart(4, '0');
    const cleanNik = (nik || '').replace(/\D/g, '');
    const last4Nik = cleanNik.slice(-4).padStart(4, '0');
    const seqNum = (seq ?? (masterInvestors.length + 1)).toString().padStart(3, '0');
    return `INV-${last4Phone}-${last4Nik}-${seqNum}`;
  };

  const generateContractNumber = (dateStr: string, nik: string, phone: string): string => {
    const d = new Date(dateStr);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const cleanNik = (nik || '0001').replace(/\D/g, '');
    const last4Nik = cleanNik.slice(-4).padStart(4, '0');
    const cleanPhone = (phone || '9012').replace(/\D/g, '');
    const last4Phone = cleanPhone.slice(-4).padStart(4, '0');
    return `KONTRAK/4/${yyyy}/${mm}/${dd}/${last4Nik}/${last4Phone}`;
  };

  const addMasterInvestor = (data: Omit<MasterInvestor, 'id' | 'registeredDate'>): { success: boolean; requiresApproval?: boolean; message: string } => {
    const isSuper = currentUser?.role === 'SUPERUSER';
    const newId = generateInvestorId(data.phone, data.nik, masterInvestors.length + 1);
    const newInvestor: MasterInvestor = {
      ...data,
      id: newId,
      registeredDate: SIMULATED_TODAY,
      addedBy: currentUser ? `${currentUser.name} (${currentUser.role})` : 'Super User'
    };

    setMasterInvestors(prev => [newInvestor, ...prev]);

    if (!isSuper) {
      const authId = `auth-inv-${Date.now()}`;
      const newAuth: PendingAuthorization = {
        id: authId,
        authNumber: `AUTH-${Date.now().toString().slice(-6)}`,
        entityType: 'INVESTOR',
        entityId: newId,
        actionType: 'CREATE',
        title: `Pendaftaran Investor Baru: ${data.name} (${newId})`,
        description: `${currentUser?.name} (${currentUser?.role}) mendaftarkan investor baru ${data.name}. Memerlukan Author Super User.`,
        requestedById: currentUser?.id || 'sys',
        requestedByName: currentUser?.name || 'User',
        requestedByRole: currentUser?.role || 'ADMIN_FINANCE',
        requestedAt: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
        allowedApproverRoles: ['SUPERUSER'],
        status: 'PENDING',
        proposedData: newInvestor
      };
      setPendingAuthorizations(prev => [newAuth, ...prev]);

      const notif: NotificationItem = {
        id: `notif-inv-${Date.now()}`,
        title: 'Investor Baru Memerlukan Author',
        message: `${currentUser?.name} mendaftarkan investor ${data.name} (${newId}). Harap Super User lakukan author.`,
        type: 'WARNING',
        targetRole: 'SUPERUSER',
        timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
        read: false
      };
      setNotifications(prev => [notif, ...prev]);

      logAuditTrail('CREATE', 'Master Investor', newInvestor.name, `Tambah investor baru ${newInvestor.name} (${newId}) menunggu author`);
      return { success: true, requiresApproval: true, message: `Investor ${newInvestor.name} (${newId}) berhasil didaftarkan dan menunggu author Super User.` };
    }

    logAuditTrail('CREATE', 'Master Investor', newInvestor.name, `Tambah investor baru ${newInvestor.name} (${newId})`);
    return { success: true, message: `Investor ${newInvestor.name} (${newId}) berhasil ditambahkan.` };
  };

  const editMasterInvestor = (id: string, updates: Partial<MasterInvestor>) => {
    const existing = masterInvestors.find(m => m.id === id);
    if (!existing) return { success: false, message: 'Data investor tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'EDIT',
      'INVESTOR',
      id,
      `Investor ${existing.name} (${existing.id})`,
      `Perubahan profil investor ${existing.name}`,
      existing,
      updates,
      () => {
        setMasterInvestors(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
      }
    );
  };

  const deleteMasterInvestor = (id: string) => {
    const existing = masterInvestors.find(m => m.id === id);
    if (!existing) return { success: false, message: 'Data investor tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'DELETE',
      'INVESTOR',
      id,
      `Investor ${existing.name} (${existing.id})`,
      `Penghapusan data investor ${existing.name}`,
      existing,
      null,
      () => {
        setMasterInvestors(prev => prev.filter(m => m.id !== id));
      }
    );
  };

  // ---------------- MASTER STRUKTUR ORGANISASI ----------------
  const addOrgMember = (data: Omit<OrgStructureMember, 'id'>) => {
    const newMember: OrgStructureMember = {
      ...data,
      id: `org-${Date.now()}`
    };
    setOrgMembers(prev => [...prev, newMember]);
    logAuditTrail('CREATE', 'Struktur Organisasi', newMember.name, `Tambah personil baru ${newMember.name} jabatan ${newMember.position}`);
  };

  const editOrgMember = (id: string, updates: Partial<OrgStructureMember>) => {
    const existing = orgMembers.find(m => m.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'EDIT',
      'STRUKTUR_ORGANISASI',
      id,
      `Personil ${existing.name}`,
      `Perubahan jabatan/data ${existing.name} (${existing.position})`,
      existing,
      updates,
      () => {
        setOrgMembers(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
      }
    );
  };

  const deleteOrgMember = (id: string) => {
    const existing = orgMembers.find(m => m.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'DELETE',
      'STRUKTUR_ORGANISASI',
      id,
      `Personil ${existing.name}`,
      `Penghapusan data personil ${existing.name} (${existing.position})`,
      existing,
      null,
      () => {
        setOrgMembers(prev => prev.filter(m => m.id !== id));
      }
    );
  };

  // ---------------- MASTER USER MAINTENANCE ----------------
  const addUser = (data: Omit<User, 'id' | 'createdAt'>) => {
    const newUser: User = {
      ...data,
      id: `usr-${Date.now()}`,
      createdAt: SIMULATED_TODAY
    };
    setUsers(prev => [...prev, newUser]);
    logAuditTrail('CREATE', 'User Maintenance', newUser.name, `Super User membuat akun pengguna baru ${newUser.name} role ${newUser.role}`);
  };

  const editUser = (id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
    logAuditTrail('EDIT', 'User Maintenance', id, `Super User memperbarui data pengguna ID ${id}`);
  };

  const deleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
    logAuditTrail('DELETE', 'User Maintenance', id, `Super User menghapus akun pengguna ID ${id}`);
  };

  // ---------------- MASTER COA ----------------
  const addCOA = (data: Omit<ChartOfAccount, 'id'>) => {
    const newCOA: ChartOfAccount = {
      ...data,
      id: `coa-${Date.now()}`
    };
    setCoaList(prev => [...prev, newCOA]);
    logAuditTrail('CREATE', 'Master COA', newCOA.accountCode, `Tambah akun buku besar ${newCOA.accountCode} - ${newCOA.accountName}`);
  };

  const editCOA = (id: string, updates: Partial<ChartOfAccount>) => {
    const existing = coaList.find(c => c.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'EDIT',
      'COA',
      id,
      `COA ${existing.accountCode}`,
      `Perubahan nama/sifat akun ${existing.accountCode}`,
      existing,
      updates,
      () => {
        setCoaList(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
      }
    );
  };

  const deleteCOA = (id: string) => {
    const existing = coaList.find(c => c.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'DELETE',
      'COA',
      id,
      `COA ${existing.accountCode}`,
      `Penghapusan akun buku besar ${existing.accountCode} - ${existing.accountName}`,
      existing,
      null,
      () => {
        setCoaList(prev => prev.filter(c => c.id !== id));
      }
    );
  };

  // ---------------- OPEX TRANSACTIONS ----------------
  const addOpexTransaction = (data: Omit<OpexTransaction, 'id' | 'transactionNumber' | 'createdByName'>) => {
    const seq = opexTransactions.length + 1;
    const seqStr = seq.toString().padStart(3, '0');
    const transactionNumber = `OPX-202610-${seqStr}`;

    const newOpex: OpexTransaction = {
      ...data,
      id: `opx-${Date.now()}`,
      transactionNumber,
      createdByName: currentUser?.name || 'Admin Finance',
      isLocked: false
    };

    setOpexTransactions(prev => [newOpex, ...prev]);
    logAuditTrail('CREATE', 'Beban OPEX', transactionNumber, `Pencatatan beban operasional ${formatRupiah(data.amount)} (${data.category}) untuk ${data.description}`);
  };

  const deleteOpexTransaction = (id: string) => {
    const existing = opexTransactions.find(o => o.id === id);
    if (!existing) return { success: false, message: 'Data tidak ditemukan.' };

    return routeAuthorizationOrExecute(
      'DELETE',
      'OPEX',
      id,
      `OPEX ${existing.transactionNumber}`,
      `Penghapusan transaksi beban OPEX ${existing.transactionNumber} nominal ${formatRupiah(existing.amount)}`,
      existing,
      null,
      () => {
        setOpexTransactions(prev => prev.filter(o => o.id !== id));
      }
    );
  };

  const addConditionReport = (data: Omit<CommodityConditionReport, 'id' | 'reportedByName'>) => {
    const nowTime = `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`;
    const newReport: CommodityConditionReport = {
      ...data,
      id: `cnd-${Date.now()}`,
      reportedByName: currentUser?.name || 'Admin Operation',
      updatedAt: nowTime,
      updatedByName: currentUser?.name || 'Admin Operation'
    };
    setConditionReports(prev => [newReport, ...prev]);
    logAuditTrail('CREATE', 'Laporan Real Fisik & Kondisi Gudang', data.batchCode, `Update kondisi gudang ${data.gradeName || data.batchCode}: Kering ${data.driedKg ?? 0} kg, Siap Jual ${data.readyToSellKg ?? 0} kg, Kadar air ${data.moisturePercent}%`);
  };

  const editConditionReport = (id: string, updates: Partial<CommodityConditionReport>) => {
    const nowTime = `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`;
    const existing = conditionReports.find(c => c.id === id);
    setConditionReports(prev => prev.map(c => {
      if (c.id === id) {
        return {
          ...c,
          ...updates,
          updatedAt: nowTime,
          updatedByName: currentUser?.name || 'Admin Operation'
        };
      }
      return c;
    }));
    logAuditTrail('EDIT', 'Laporan Real Fisik & Kondisi Gudang', existing?.batchCode || id, `Edit kondisi gudang ${updates.gradeName || existing?.gradeName || existing?.batchCode}: Kering ${updates.driedKg ?? existing?.driedKg ?? 0} kg, Siap Jual ${updates.readyToSellKg ?? existing?.readyToSellKg ?? 0} kg`);
  };

  const deleteConditionReport = (id: string) => {
    const existing = conditionReports.find(c => c.id === id);
    if (!existing) return;
    setConditionReports(prev => prev.filter(c => c.id !== id));
    logAuditTrail('DELETE', 'Laporan Real Fisik & Kondisi Gudang', existing.batchCode, `Hapus riwayat laporan kondisi gudang tanggal ${existing.reportDate}`);
  };

  // ---------------- DAILY PRICE REPORTS (HARGA BELI & HARGA JUAL PER HARI) ----------------
  const addDailyPriceReport = (data: Omit<DailyPriceReport, 'id' | 'recordedByName'>) => {
    const nowTime = `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`;
    const newItem: DailyPriceReport = {
      ...data,
      id: `dpr-${Date.now()}`,
      recordedByName: currentUser?.name || 'Admin Operation',
      updatedAt: nowTime
    };
    setDailyPriceReports(prev => [newItem, ...prev]);
    logAuditTrail('CREATE', 'Daily Report Harga', `${data.date} (${data.gradeCode})`, `Catat harga harian ${data.gradeName}: Beli ${formatRupiah(data.buyPricePerKg)}/kg, Jual ${formatRupiah(data.sellPricePerKg)}/kg`);
  };

  const editDailyPriceReport = (id: string, updates: Partial<DailyPriceReport>) => {
    const nowTime = `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`;
    const existing = dailyPriceReports.find(d => d.id === id);
    setDailyPriceReports(prev => prev.map(d => {
      if (d.id === id) {
        return {
          ...d,
          ...updates,
          updatedAt: nowTime
        };
      }
      return d;
    }));
    logAuditTrail('EDIT', 'Daily Report Harga', existing?.date || id, `Edit harga harian ${updates.gradeName || existing?.gradeName || ''}`);
  };

  const deleteDailyPriceReport = (id: string) => {
    const existing = dailyPriceReports.find(d => d.id === id);
    if (!existing) return;
    setDailyPriceReports(prev => prev.filter(d => d.id !== id));
    logAuditTrail('DELETE', 'Daily Report Harga', existing.date, `Hapus catatan harga harian tanggal ${existing.date} (${existing.gradeName})`);
  };

  // ---------------- CLOSE / OPEN PERIOD (2025 S.D. 2036) ----------------
  const closePeriod = (periodId: string) => {
    setPeriods(prev => prev.map(p => {
      if (p.id === periodId) {
        return {
          ...p,
          status: 'CLOSED',
          closedAt: `${SIMULATED_TODAY} 17:00`,
          closedByName: currentUser?.name || 'Admin Finance'
        };
      }
      return p;
    }));
    logAuditTrail('CLOSE_PERIOD', 'Tutup Buku', periodId, `Admin Finance melakukan TUTUP BUKU pada periode ${periodId}`);
  };

  const openPeriod = (periodId: string) => {
    setPeriods(prev => prev.map(p => {
      if (p.id === periodId) {
        return {
          ...p,
          status: 'OPEN',
          closedAt: undefined,
          closedByName: undefined
        };
      }
      return p;
    }));
    logAuditTrail('OPEN_PERIOD', 'Buka Buku', periodId, `Admin Finance / Superuser membuka kembali buku periode ${periodId}`);
  };

  // ---------------- INVESTOR ONLINE SLOT APPLICATION & CONTRACT ----------------
  const buySlot = (investorId: string, investorName: string, slotCount: number, agentId?: string) => {
    const nominal = slotCount * 20000000;
    const agent = agents.find(ag => ag.id === agentId);
    const agentIncentive = agent ? nominal * 0.03 : 0;
    const inv = masterInvestors.find(m => m.id === investorId);

    // Create an authorization request first as requested:
    // "pada menu investor, dapat mengajukan pembelian slot secara online namun harus diauthor terlebih dahulu oleh super user dan admin finance"
    const authId = `auth-slot-${Date.now()}`;
    const newAuth: PendingAuthorization = {
      id: authId,
      authNumber: `AUTH-SLOT-${Date.now().toString().slice(-4)}`,
      entityType: 'INVESTOR_SLOT',
      entityId: `slot-req-${Date.now()}`,
      actionType: 'INVESTOR_SLOT',
      title: `Pengajuan Beli Slot Kemitraan: ${investorName} (${slotCount} Slot)`,
      description: `Investor ${investorName} (${investorId}) mengajukan pembelian ${slotCount} Slot Kemitraan @ Rp 20.000.000 (Total: ${formatRupiah(nominal)}). Tenor 4 Bulan, 3 trip/bulan, bagi hasil Rp 1.200.000/trip.${agent ? ` Referensi Agent: ${agent.name} (Insentif: ${formatRupiah(agentIncentive)})` : ''}`,
      requestedById: currentUser?.id || 'sys',
      requestedByName: investorName,
      requestedByRole: 'INVESTOR',
      requestedAt: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
      allowedApproverRoles: ['SUPERUSER', 'ADMIN_FINANCE'],
      status: 'PENDING',
      proposedData: {
        investorId,
        investorName,
        nik: inv?.nik || '1571012304850001',
        phone: inv?.phone || '0812-7489-9012',
        bankName: inv?.bankName || 'Bank Mandiri',
        accountNumber: inv?.accountNumber || '110-00-9988776-1',
        accountHolderName: inv?.accountHolderName || investorName,
        slotCount,
        totalInvestment: nominal,
        agentId: agent?.id,
        agentName: agent?.name,
        agentIncentiveAmount: agentIncentive
      }
    };

    setPendingAuthorizations(prev => [newAuth, ...prev]);

    // Individual notification for the submitting investor
    const invUser = users.find(u => u.investorId === investorId || u.name === investorName);
    const invNotif: NotificationItem = {
      id: `notif-slot-inv-${Date.now()}`,
      title: 'Pengajuan Slot Kemitraan Berhasil Dikirim',
      message: `Pengajuan pembelian ${slotCount} slot senilai ${formatRupiah(nominal)} Anda (${investorId}) telah berhasil diajukan dan sedang menunggu otorisasi verifikasi dari manajemen.`,
      type: 'INFO',
      targetRole: 'INVESTOR',
      targetUserId: invUser?.id || currentUser?.id,
      targetInvestorId: investorId,
      category: 'INVESTOR_PORTFOLIO',
      timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
      read: false
    };

    // Notification to Super User & Finance
    const staffNotif: NotificationItem = {
      id: `notif-slot-staff-${Date.now()}`,
      title: 'Pengajuan Slot Kemitraan Baru',
      message: `${investorName} (${investorId}) mengajukan ${slotCount} slot senilai ${formatRupiah(nominal)}. Memerlukan Author Super User / Admin Finance.`,
      type: 'WARNING',
      targetRole: 'SUPERUSER',
      timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
      read: false,
      category: 'APPROVAL'
    };
    setNotifications(prev => [invNotif, staffNotif, ...prev]);

    logAuditTrail('SLOT_PURCHASE', 'Investor Slot', authId, `Investor ${investorName} (${investorId}) mengajukan pembelian ${slotCount} Slot`);
  };

  const requestBreakContract = (slotId: string, reason: string = 'Permohonan Pengakhiran Dini'): { success: boolean; message: string } => {
    const slot = investorSlots.find(s => s.id === slotId);
    if (!slot) return { success: false, message: 'Slot investor tidak ditemukan.' };

    const penaltyAmount = (slot.totalInvestment * 10) / 100; // 10% penalty
    const refundAmount = slot.totalInvestment - penaltyAmount; // 90% refund

    setInvestorSlots(prev => prev.map(s => {
      if (s.id === slotId) {
        return {
          ...s,
          status: 'BREAK_PENDING',
          breakRequestedAt: SIMULATED_TODAY
        };
      }
      return s;
    }));

    const authId = `auth-brk-${Date.now()}`;
    const newAuth: PendingAuthorization = {
      id: authId,
      authNumber: `AUTH-BRK-${Date.now().toString().slice(-4)}`,
      entityType: 'BREAK_KONTRAK',
      entityId: slotId,
      actionType: 'BREAK_KONTRAK',
      title: `Pengajuan Break Kontrak: ${slot.investorId} (${slot.investorName})`,
      description: `Investor ${slot.investorName} (ID: ${slot.investorId}) mengajukan Break Kontrak Kemitraan Slot ${slot.contractNumber || slot.id}. Penalti 10%: ${formatRupiah(penaltyAmount)}, Pengembalian Pokok 90%: ${formatRupiah(refundAmount)}. Memerlukan Author dari: Admin Finance / Admin Operation / Super User. Catatan: ${reason}`,
      requestedById: currentUser?.id || 'sys',
      requestedByName: slot.investorName,
      requestedByRole: currentUser?.role || 'INVESTOR',
      requestedAt: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
      allowedApproverRoles: ['SUPERUSER', 'ADMIN_FINANCE', 'ADMIN_OPERATION'],
      status: 'PENDING',
      proposedData: {
        slotId,
        investorId: slot.investorId,
        investorName: slot.investorName,
        totalInvestment: slot.totalInvestment,
        penaltyAmount,
        refundAmount
      }
    };

    setPendingAuthorizations(prev => [newAuth, ...prev]);

    // Individual notification for the submitting investor
    const invUser = users.find(u => u.investorId === slot.investorId || u.name === slot.investorName);
    const invBreakReqNotif: NotificationItem = {
      id: `notif-brk-inv-${Date.now()}`,
      title: `Pengajuan Break Kontrak Anda Telah Dikirim`,
      message: `Permohonan Break Kontrak untuk Slot Kemitraan Anda (${slot.investorId} - ${slot.contractNumber || slot.id}) dengan penalti 10% (${formatRupiah(penaltyAmount)}) telah berhasil diajukan dan sedang menunggu Author manajemen.`,
      type: 'WARNING',
      targetRole: 'INVESTOR',
      targetUserId: invUser?.id || currentUser?.id,
      targetInvestorId: slot.investorId,
      category: 'INVESTOR_PORTFOLIO',
      timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
      read: false
    };

    // Internal staff notification
    const staffBreakReqNotif: NotificationItem = {
      id: `notif-brk-req-${Date.now()}`,
      title: `Pengajuan Break Kontrak: ${slot.investorId}`,
      message: `${slot.investorName} (${slot.investorId}) mengajukan Break Kontrak (Penalti 10%). Menunggu Author Admin Finance / Admin Operation / Super User.`,
      type: 'WARNING',
      targetRole: 'ADMIN_FINANCE',
      timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
      read: false,
      category: 'APPROVAL'
    };
    setNotifications(prev => [invBreakReqNotif, staffBreakReqNotif, ...prev]);

    logAuditTrail('EDIT', 'Break Kontrak', slot.investorId, `Investor ${slot.investorName} (${slot.investorId}) mengajukan break kontrak (Penalti 10%: ${formatRupiah(penaltyAmount)}).`);

    return { 
      success: true, 
      message: 'Permohonan Break Kontrak telah dikirim. Menunggu Author dari Admin Finance, Admin Operation, atau Super User.' 
    };
  };

  const payBreakContractRefund = (slotId: string, transferRef: string) => {
    const slot = investorSlots.find(s => s.id === slotId);
    if (!slot) return;

    setInvestorSlots(prev => prev.map(s => {
      if (s.id === slotId) {
        return {
          ...s,
          status: 'BREAK_PAID',
          breakPaymentStatus: 'PAID',
          breakPaymentDate: SIMULATED_TODAY,
          breakPaymentRef: transferRef
        };
      }
      return s;
    }));

    // Individual notification for the receiving investor
    const invUser = users.find(u => u.investorId === slot.investorId || u.name === slot.investorName);
    const invRefundNotif: NotificationItem = {
      id: `notif-refund-inv-${Date.now()}`,
      title: `Pengembalian Modal Break Kontrak Telah Ditransfer`,
      message: `Admin Finance telah mentransfer dana pengembalian pokok 90% (${formatRupiah(slot.breakRefundAmount || 18000000)}) ke rekening Anda (${slot.bankName || 'Bank'} ${slot.accountNumber || ''} a.n ${slot.accountHolderName || slot.investorName}). No Ref Transfer: ${transferRef}.`,
      type: 'SUCCESS',
      targetRole: 'INVESTOR',
      targetUserId: invUser?.id,
      targetInvestorId: slot.investorId,
      category: 'INVESTOR_PORTFOLIO',
      timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
      read: false
    };

    // Staff notification
    const staffRefundNotif: NotificationItem = {
      id: `notif-refund-paid-${Date.now()}`,
      title: `Pengembalian Modal Break Kontrak Lunas: ${slot.investorId}`,
      message: `Admin Finance telah mentransfer pengembalian pokok 90% (${formatRupiah(slot.breakRefundAmount || 18000000)}) ke rekening investor ${slot.investorName} (${slot.investorId}). No Ref: ${transferRef}. Jurnal penyesuaian terbentuk otomatis.`,
      type: 'SUCCESS',
      targetRole: 'ADMIN_FINANCE',
      timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
      read: false
    };
    setNotifications(prev => [invRefundNotif, staffRefundNotif, ...prev]);

    logAuditTrail('AUTHORIZE', 'Break Kontrak', slot.investorId, `Admin Finance membayar transfer pengembalian dana break kontrak investor ${slot.investorName} (${formatRupiah(slot.breakRefundAmount || 18000000)}) (Ref: ${transferRef})`);
  };

  const breakContractEarly = (slotId: string, penaltyPct: number = 10): { penaltyAmount: number; refundedPrincipal: number } => {
    const slot = investorSlots.find(s => s.id === slotId);
    if (!slot) return { penaltyAmount: 0, refundedPrincipal: 0 };

    const penaltyAmount = (slot.totalInvestment * penaltyPct) / 100;
    const refundedPrincipal = slot.totalInvestment - penaltyAmount;

    setInvestorSlots(prev => prev.map(s => {
      if (s.id === slotId) {
        return {
          ...s,
          status: 'BREAK_EARLY',
          breakDate: SIMULATED_TODAY,
          earlyExitPenaltyPct: penaltyPct,
          penaltyDeduction: penaltyAmount,
          refundedPrincipal
        };
      }
      return s;
    }));

    logAuditTrail('EDIT', 'Investor Slot', slot.contractNumber || slotId, `Investor ${slot.investorName} memutuskan break kontrak dini (Penalti 10%: ${formatRupiah(penaltyAmount)}, Pengembalian: ${formatRupiah(refundedPrincipal)})`);

    return { penaltyAmount, refundedPrincipal };
  };

  const payAgentIncentive = (slotId: string, transferRef: string = 'TRF/AGENT/INSENTIF/001') => {
    setInvestorSlots(prev => prev.map(s => {
      if (s.id === slotId) {
        return {
          ...s,
          agentIncentiveStatus: 'PAID',
          agentIncentiveAgingDays: 0,
          agentIncentivePaidDate: SIMULATED_TODAY
        };
      }
      return s;
    }));

    const slot = investorSlots.find(s => s.id === slotId);
    if (slot) {
      logAuditTrail('AUTHORIZE', 'Insentif Agent', slot.agentName || slotId, `Admin Finance membayar insentif agent ${slot.agentName} sebesar ${formatRupiah(slot.agentIncentiveAmount || 0)} (Ref: ${transferRef})`);

      const notif: NotificationItem = {
        id: `notif-agent-paid-${Date.now()}`,
        title: 'Insentif Agent Broker Telah Dibayar',
        message: `Insentif agent ${slot.agentName} sebesar ${formatRupiah(slot.agentIncentiveAmount || 0)} telah dibayar lunas oleh ${currentUser?.name}. Jurnal beban insentif terbentuk.`,
        type: 'SUCCESS',
        targetRole: 'ADMIN_FINANCE',
        timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
        read: false
      };
      setNotifications(prev => [notif, ...prev]);
    }
  };

  // Authorize investor slot with Agent, % rate, and Nature Accounts
  const approveSlotWithAgentAndAccounts = (
    authId: string, 
    agentId: string, 
    incentivePct: number, 
    bankAccountId: string, 
    liabilityAccountId: string
  ) => {
    const auth = pendingAuthorizations.find(a => a.id === authId);
    if (!auth) return;

    const slotData = auth.proposedData;
    const agent = agents.find(ag => ag.id === agentId);
    const nominal = slotData.totalInvestment || (slotData.slotCount * 20000000);
    const incentiveAmount = Math.round((nominal * incentivePct) / 100);

    const newSlot: InvestorSlot = {
      id: `slot-${Date.now()}`,
      investorId: slotData.investorId,
      investorName: slotData.investorName,
      slotCount: slotData.slotCount,
      investmentPerSlot: 20000000,
      totalInvestment: nominal,
      contractStartDate: SIMULATED_TODAY,
      contractDurationMonths: 4,
      contractEndDate: '2027-02-28',
      monthsElapsed: 1,
      monthlyTripQuota: 3,
      profitPerTripPerSlot: 1200000,
      totalTripsCompleted: 0,
      totalProfitReceived: 0,
      status: 'ACTIVE',
      earlyExitPenaltyPct: 10,
      agentId: agent?.id,
      agentName: agent?.name,
      agentIncentivePct: incentivePct,
      agentIncentiveAmount: incentiveAmount,
      agentIncentiveStatus: 'UNPAID',
      agentIncentiveAgingDays: 1,
      bankAccountId: bankAccountId || 'coa-102',
      liabilityAccountId: liabilityAccountId || 'coa-201',
      contractNumber: `KONTRAK/AAN-SLOT/${new Date().getFullYear()}/${new Date().getMonth() + 1}/${Math.floor(100 + Math.random() * 900)}`,
      contractGeneratedAt: SIMULATED_TODAY
    };

    setInvestorSlots(prev => [newSlot, ...prev]);

    if (agent) {
      setAgents(prev => prev.map(ag => {
        if (ag.id === agent.id) {
          return {
            ...ag,
            totalSlotsReferred: ag.totalSlotsReferred + slotData.slotCount,
            totalIncentiveEarned: ag.totalIncentiveEarned + incentiveAmount
          };
        }
        return ag;
      }));
    }

    const nowStr = `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`;
    setPendingAuthorizations(prev => prev.map(a => {
      if (a.id === authId) {
        return {
          ...a,
          status: 'APPROVED',
          resolvedById: currentUser?.id,
          resolvedByName: currentUser?.name,
          resolvedByRole: currentUser?.role,
          resolvedAt: nowStr
        };
      }
      return a;
    }));

    // Notification to Admin Finance for agent incentive payment (Staff only)
    const incentiveNotif: NotificationItem = {
      id: `notif-inc-pay-${Date.now()}`,
      title: 'Segera Bayar Insentif Agent Broker',
      message: `Slot kemitraan ${newSlot.investorName} telah disetujui. Harap Admin Finance segera bayar komisi insentif agent ${agent?.name || 'Agent'} sebesar ${formatRupiah(incentiveAmount)} (${incentivePct}%).`,
      type: 'WARNING',
      targetRole: 'ADMIN_FINANCE',
      timestamp: nowStr,
      read: false
    };

    // Notification specifically for the approved investor
    const invUser = users.find(u => u.investorId === newSlot.investorId || u.name === newSlot.investorName);
    const invSlotApprovedNotif: NotificationItem = {
      id: `notif-slot-inv-approved-${Date.now()}`,
      title: `Slot Kemitraan Anda Telah Disetujui!`,
      message: `Selamat, pengajuan ${newSlot.slotCount} slot kemitraan titip jual pinang Anda (${newSlot.investorId}) senilai ${formatRupiah(nominal)} telah resmi di-author oleh manajemen (${currentUser?.name}). Kontrak kemitraan elektronik Anda telah aktif.`,
      type: 'SUCCESS',
      targetRole: 'INVESTOR',
      targetUserId: invUser?.id,
      targetInvestorId: newSlot.investorId,
      category: 'INVESTOR_PORTFOLIO',
      timestamp: nowStr,
      read: false
    };

    // Staff notification
    const staffSlotAppNotif: NotificationItem = {
      id: `notif-slot-app-${Date.now()}`,
      title: `Slot Kemitraan Disetujui: ${newSlot.investorName}`,
      message: `Pengajuan ${newSlot.slotCount} slot senilai ${formatRupiah(nominal)} (${newSlot.investorId}) telah di-author oleh ${currentUser?.name}. Jurnal penerimaan modal slot telah terbentuk.`,
      type: 'SUCCESS',
      targetRole: 'ADMIN_FINANCE',
      timestamp: nowStr,
      read: false
    };

    setNotifications(prev => [incentiveNotif, invSlotApprovedNotif, staffSlotAppNotif, ...prev]);
    logAuditTrail('AUTHORIZE', 'Investor Slot', newSlot.contractNumber || newSlot.id, `Author slot investor ${newSlot.investorName} (${formatRupiah(nominal)}) via Agent ${agent?.name} (Insentif ${incentivePct}% = ${formatRupiah(incentiveAmount)})`);
  };

  // Investor Bagi Hasil (Profit Sharing) Distribution (Rp 1.200.000 / slot)
  const distributeInvestorDividends = (slotIds: string[]) => {
    if (!slotIds || slotIds.length === 0) {
      return { success: false, count: 0, totalAmount: 0, message: 'Pilih minimal satu slot investor.' };
    }

    const dividendPerSlot = 1200000;
    const totalAmount = slotIds.length * dividendPerSlot;

    // Track slots and their owners
    const affectedSlots = investorSlots.filter(s => slotIds.includes(s.id));

    setInvestorSlots(prev => prev.map(slot => {
      if (slotIds.includes(slot.id)) {
        return {
          ...slot,
          totalProfitReceived: slot.totalProfitReceived + dividendPerSlot,
          totalTripsCompleted: slot.totalTripsCompleted + 1
        };
      }
      return slot;
    }));

    // Group affected slots by investorId to send strictly isolated individual notifications
    const investorGroupMap = new Map<string, { investorId: string; investorName: string; count: number }>();
    affectedSlots.forEach(slot => {
      const current = investorGroupMap.get(slot.investorId) || { investorId: slot.investorId, investorName: slot.investorName, count: 0 };
      current.count += 1;
      investorGroupMap.set(slot.investorId, current);
    });

    const individualInvNotifs: NotificationItem[] = [];
    investorGroupMap.forEach((grp, invId) => {
      const invUser = users.find(u => u.investorId === invId || u.name.toLowerCase() === grp.investorName.toLowerCase());
      const amount = grp.count * dividendPerSlot;
      individualInvNotifs.push({
        id: `notif-div-inv-${invId}-${Date.now()}`,
        title: `Bagi Hasil Trip Masuk ke Rekening Anda`,
        message: `Bagi hasil operasional trip pinang untuk ${grp.count} slot milik Anda (${grp.investorName} - ${invId}) sebesar ${formatRupiah(amount)} telah ditransfer ke rekening kemitraan Anda. Terima kasih atas kepercayaan Anda.`,
        type: 'SUCCESS',
        targetRole: 'INVESTOR',
        targetUserId: invUser?.id,
        targetInvestorId: invId,
        category: 'INVESTOR_PORTFOLIO',
        timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
        read: false
      });
    });

    const financeNotif: NotificationItem = {
      id: `notif-div-fin-${Date.now()}`,
      title: `Pembagian Bagi Hasil Kemitraan Selesai`,
      message: `Admin Finance telah memproses pembayaran bagi hasil kemitraan untuk ${slotIds.length} slot senilai total ${formatRupiah(totalAmount)} (Rp 1.200.000 / slot).`,
      type: 'SUCCESS',
      targetRole: 'ADMIN_FINANCE',
      timestamp: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`,
      read: false
    };

    setNotifications(prev => [...individualInvNotifs, financeNotif, ...prev]);
    logAuditTrail('AUTHORIZE', 'Bagi Hasil Investor', `${slotIds.length} Slot`, `Pembayaran bagi hasil kemitraan pinang untuk ${slotIds.length} slot total ${formatRupiah(totalAmount)}.`);

    return { 
      success: true, 
      count: slotIds.length, 
      totalAmount, 
      message: `Berhasil memproses bagi hasil untuk ${slotIds.length} slot senilai total ${formatRupiah(totalAmount)}.` 
    };
  };

  // Manual Journals
  const addManualJournal = (data: Omit<ManualJournalEntry, 'id' | 'voucherNumber' | 'createdByName' | 'createdAt'>) => {
    const seq = manualJournals.length + 1;
    const voucherNumber = `JV-202610-${seq.toString().padStart(4, '0')}`;
    const newEntry: ManualJournalEntry = {
      ...data,
      id: `jv-${Date.now()}`,
      voucherNumber,
      createdByName: currentUser?.name || 'Admin Finance',
      createdAt: `${SIMULATED_TODAY} ${new Date().toLocaleTimeString('id-ID')}`
    };

    setManualJournals(prev => [newEntry, ...prev]);
    logAuditTrail('CREATE', 'Jurnal Manual', voucherNumber, `Input jurnal manual ${voucherNumber}: Db ${data.debitAccountName} / Cr ${data.creditAccountName} nominal ${formatRupiah(data.amount)}`);
  };

  const deleteManualJournal = (id: string) => {
    const existing = manualJournals.find(j => j.id === id);
    if (!existing) return;
    setManualJournals(prev => prev.filter(j => j.id !== id));
    logAuditTrail('DELETE', 'Jurnal Manual', existing.voucherNumber, `Hapus jurnal manual ${existing.voucherNumber}`);
  };

  // ---------------- INVENTORY COMPUTATION ----------------
  // Strictly relates to all Purchases (+), all Sales (-), and latest real physical warehouse updates (conditionReports)
  const inventoryStocks: InventoryStock[] = useMemo(() => {
    return grades.map(g => {
      // Sum all purchased net weight for this grade (physical stock enters immediately upon purchase weighing)
      const gradePurchaseItems = purchases.flatMap(p => p.items.filter(item => item.gradeId === g.id));
      const purchasedKg = gradePurchaseItems.reduce((acc, it) => acc + (it.netWeightKg || 0), 0);
      const totalPurchaseSpendForGrade = gradePurchaseItems.reduce((acc, it) => acc + (it.subtotal || 0), 0);

      // Sum all sold weight for this grade
      const soldKg = sales.reduce((acc, s) => {
        const gradeSaleKg = s.items
          .filter(item => item.gradeId === g.id)
          .reduce((itemSum, it) => itemSum + (it.soldWeightKg || 0), 0);
        return acc + gradeSaleKg;
      }, 0);

      // Check latest daily physical warehouse condition report for this grade
      const latestGradeCondition = [...conditionReports]
        .filter(r => r.gradeId === g.id)
        .sort((a, b) => new Date(b.reportDate).getTime() - new Date(a.reportDate).getTime())[0];

      const rawRemainingBeforeShrink = Math.max(0, purchasedKg - soldKg);
      const shrinkageKg = latestGradeCondition && typeof latestGradeCondition.shrinkageKg === 'number'
        ? Math.min(rawRemainingBeforeShrink, Math.max(0, latestGradeCondition.shrinkageKg))
        : Math.round(purchasedKg * 0.05);

      const availableStockKg = Math.max(0, purchasedKg - soldKg - shrinkageKg);

      let readyStockKg = 0;
      let dryingStockKg = 0;
      let driedStockKg = 0;

      if (latestGradeCondition && typeof latestGradeCondition.readyToSellKg === 'number') {
        readyStockKg = Math.min(availableStockKg, Math.max(0, latestGradeCondition.readyToSellKg));
        driedStockKg = typeof latestGradeCondition.driedKg === 'number'
          ? Math.min(availableStockKg, Math.max(readyStockKg, latestGradeCondition.driedKg))
          : readyStockKg;
        dryingStockKg = Math.max(0, availableStockKg - readyStockKg);
      } else {
        dryingStockKg = Math.round(availableStockKg * 0.4);
        readyStockKg = Math.max(0, availableStockKg - dryingStockKg);
        driedStockKg = readyStockKg;
      }

      const averageCostPerKg = purchasedKg > 0
        ? Math.round(totalPurchaseSpendForGrade / purchasedKg)
        : g.benchmarkPricePerKg;
      const totalAssetValue = availableStockKg * averageCostPerKg;

      return {
        gradeId: g.id,
        gradeCode: g.code,
        gradeName: g.name,
        totalPurchasedKg: purchasedKg,
        shrinkageKg,
        totalSoldKg: soldKg,
        availableStockKg,
        driedStockKg,
        dryingStockKg,
        readyStockKg,
        averageCostPerKg,
        totalAssetValue,
        lastConditionUpdatedAt: latestGradeCondition ? (latestGradeCondition.updatedAt || latestGradeCondition.reportDate) : undefined
      };
    });
  }, [grades, purchases, sales, conditionReports]);

  const totalWarehouseKg = useMemo(() => {
    return inventoryStocks.reduce((acc, s) => acc + s.availableStockKg, 0);
  }, [inventoryStocks]);

  const warehouseCapacityKg = 100000; // 100 Ton kapasitas gudang Sentra Betara

  // ---------------- GENERAL LEDGER ENTRIES (DOUBLE-ENTRY ACCOUNTING) ----------------
  const generalLedgerEntries: GeneralLedgerEntry[] = useMemo(() => {
    const entries: GeneralLedgerEntry[] = [];

    // 0. Modal Disetor Awal Pendiri Perseroan PT AYAH AGRO NUSANTARA
    entries.push({
      id: 'gl-init-equity-db',
      date: '2026-10-01',
      accountCode: '1-1002',
      accountName: 'Kas Bank Operasional PT AYAH',
      mapping: 'Asset',
      referenceNo: 'AKTA-01/2026',
      description: 'Penyetoran modal saham awal pendiri PT AYAH AGRO NUSANTARA',
      debit: 50000000,
      credit: 0,
      period: '2026-10'
    });
    entries.push({
      id: 'gl-init-equity-cr',
      date: '2026-10-01',
      accountCode: '3-1001',
      accountName: 'Modal Investasi Kemitraan Slot',
      mapping: 'Equity',
      referenceNo: 'AKTA-01/2026',
      description: 'Modal ekuitas disetor awal pendiri perseroan',
      debit: 0,
      credit: 50000000,
      period: '2026-10'
    });

    // 1. Investor Slots received (Db Bank / Cr Kewajiban Jangka Pendek)
    investorSlots.filter(s => s.status === 'ACTIVE').forEach(slot => {
      entries.push({
        id: `gl-slot-db-${slot.id}`,
        date: slot.contractStartDate,
        accountCode: '1-1002',
        accountName: 'Kas Bank Operasional PT AYAH',
        mapping: 'Asset',
        referenceNo: slot.contractNumber || slot.id,
        description: `Penerimaan modal investasi kemitraan slot ${slot.investorName}`,
        debit: slot.totalInvestment,
        credit: 0,
        period: '2026-10'
      });
      entries.push({
        id: `gl-slot-cr-${slot.id}`,
        date: slot.contractStartDate,
        accountCode: '2-1001',
        accountName: 'Kewajiban Jangka Pendek (Kewajiban)',
        mapping: 'Liabilities',
        referenceNo: slot.contractNumber || slot.id,
        description: `Kewajiban titipan modal investor slot kemitraan`,
        debit: 0,
        credit: slot.totalInvestment,
        period: '2026-10'
      });
    });

    // 2. Agent Incentive Paid (Db Biaya Insentif / Cr Bank)
    investorSlots.filter(s => s.agentIncentiveStatus === 'PAID').forEach(slot => {
      const incAmount = slot.agentIncentiveAmount || 0;
      if (incAmount > 0) {
        entries.push({
          id: `gl-inc-db-${slot.id}`,
          date: slot.agentIncentivePaidDate || SIMULATED_TODAY,
          accountCode: '5-1002',
          accountName: 'Biaya Insentif (Biaya)',
          mapping: 'Expense',
          referenceNo: `INC-${slot.id}`,
          description: `Pembayaran komisi insentif referral agent ${slot.agentName || 'Broker'}`,
          debit: incAmount,
          credit: 0,
          period: '2026-10'
        });
        entries.push({
          id: `gl-inc-cr-${slot.id}`,
          date: slot.agentIncentivePaidDate || SIMULATED_TODAY,
          accountCode: '1-1002',
          accountName: 'Kas Bank Operasional PT AYAH',
          mapping: 'Asset',
          referenceNo: `INC-${slot.id}`,
          description: `Transfer komisi agent broker slot`,
          debit: 0,
          credit: incAmount,
          period: '2026-10'
        });
      }
    });

    // 3. Cash Advance Disbursement (Db Cash Advance / Cr Bank)
    cashAdvances.filter(ca => ca.status === 'DISBURSED' || ca.status === 'SETTLED').forEach(ca => {
      const nominal = ca.approvedAmount || ca.requestedAmount;
      entries.push({
        id: `gl-ca-db-${ca.id}`,
        date: ca.disbursedDate || ca.date,
        accountCode: '1-1001',
        accountName: 'Kas Operasional Lapangan (CA)',
        mapping: 'Asset',
        referenceNo: ca.caNumber,
        description: `Pencairan Cash Advance ${ca.purpose}`,
        debit: nominal,
        credit: 0,
        period: '2026-10'
      });
      entries.push({
        id: `gl-ca-cr-${ca.id}`,
        date: ca.disbursedDate || ca.date,
        accountCode: '1-1002',
        accountName: 'Kas Bank Operasional PT AYAH',
        mapping: 'Asset',
        referenceNo: ca.caNumber,
        description: `Transfer pencairan CA ke staf ${ca.staffName}`,
        debit: 0,
        credit: nominal,
        period: '2026-10'
      });
    });

    // 4. Purchases (Direct Transfer Paid OR Cash via CA)
    purchases.forEach(p => {
      if (p.paymentType === 'CASH') {
        // Purchase with CA: Db Persediaan Pinang / Cr Cash Advance
        entries.push({
          id: `gl-p-db-${p.id}`,
          date: p.date,
          accountCode: '1-1003',
          accountName: 'Persediaan Pinang di Gudang (Inventory)',
          mapping: 'Asset',
          referenceNo: p.purchaseNumber,
          description: `Pembelian pinang ${p.totalNetWeightKg}kg dari ${p.farmerName} via CA`,
          debit: p.totalPrice,
          credit: 0,
          period: '2026-10'
        });
        entries.push({
          id: `gl-p-cr-${p.id}`,
          date: p.date,
          accountCode: '1-1001',
          accountName: 'Kas Operasional Lapangan (CA)',
          mapping: 'Asset',
          referenceNo: p.purchaseNumber,
          description: `Penggunaan saldo CA untuk pembelian pinang`,
          debit: 0,
          credit: p.totalPrice,
          period: '2026-10'
        });
      } else if (p.paymentType === 'TRANSFER' && p.paymentStatus === 'LUNAS') {
        // Purchase Direct Transfer: Db Persediaan Pinang / Cr Bank
        entries.push({
          id: `gl-pt-db-${p.id}`,
          date: p.paidDate || p.date,
          accountCode: '1-1003',
          accountName: 'Persediaan Pinang di Gudang (Inventory)',
          mapping: 'Asset',
          referenceNo: p.purchaseNumber,
          description: `Pembelian pinang ${p.totalNetWeightKg}kg dari ${p.farmerName} via transfer bank`,
          debit: p.totalPrice,
          credit: 0,
          period: '2026-10'
        });
        entries.push({
          id: `gl-pt-cr-${p.id}`,
          date: p.paidDate || p.date,
          accountCode: '1-1002',
          accountName: 'Kas Bank Operasional PT AYAH',
          mapping: 'Asset',
          referenceNo: p.purchaseNumber,
          description: `Pembayaran transfer langsung ke petani ${p.farmerName}`,
          debit: 0,
          credit: p.totalPrice,
          period: '2026-10'
        });
      }
    });

    // 5. Sales (Db Piutang Pembelian / Cr Pendapatan Penjualan Pinang & HPP)
    sales.forEach(s => {
      // 5a. Pendapatan Penjualan Pinang
      entries.push({
        id: `gl-s-ar-db-${s.id}`,
        date: s.date,
        accountCode: '1-1004',
        accountName: 'Piutang Pembelian (Asset)',
        mapping: 'Asset',
        referenceNo: s.invoiceNumber,
        description: `Tagihan piutang penjualan ke ${s.buyerName}`,
        debit: s.totalGrossRevenue,
        credit: 0,
        period: s.date.slice(0, 7) || '2026-10'
      });
      entries.push({
        id: `gl-s-rev-cr-${s.id}`,
        date: s.date,
        accountCode: '4-1001',
        accountName: 'Pendapatan Penjualan Pinang Ekspor',
        mapping: 'Income',
        referenceNo: s.invoiceNumber,
        description: `Pendapatan penjualan pinang ${s.totalSoldWeightKg}kg ke ${s.buyerName}`,
        debit: 0,
        credit: s.totalGrossRevenue,
        period: s.date.slice(0, 7) || '2026-10'
      });

      // 5b. Harga Pokok Penjualan (HPP Pelepasan Persediaan Pinang)
      const cogsAmount = s.items.reduce((acc, it) => acc + (it.soldWeightKg * 14500), 0) || Math.round(s.totalGrossRevenue * 0.7838);
      entries.push({
        id: `gl-s-cogs-db-${s.id}`,
        date: s.date,
        accountCode: '5-1001',
        accountName: 'Beban Pokok Pembelian Pinang Petani',
        mapping: 'Expense',
        referenceNo: s.invoiceNumber,
        description: `HPP pelepasan persediaan pinang ${s.totalSoldWeightKg}kg`,
        debit: cogsAmount,
        credit: 0,
        period: s.date.slice(0, 7) || '2026-10'
      });
      entries.push({
        id: `gl-s-inv-cr-${s.id}`,
        date: s.date,
        accountCode: '1-1003',
        accountName: 'Persediaan Pinang di Gudang (Inventory)',
        mapping: 'Asset',
        referenceNo: s.invoiceNumber,
        description: `Pengurangan stok persediaan gudang terjual (${s.totalSoldWeightKg}kg)`,
        debit: 0,
        credit: cogsAmount,
        period: s.date.slice(0, 7) || '2026-10'
      });

      // 5c. Pelunasan Pembeli (Jika Lunas)
      if (s.paymentStatus === 'LUNAS') {
        entries.push({
          id: `gl-s-paid-db-${s.id}`,
          date: s.paidDate || s.date,
          accountCode: '1-1002',
          accountName: 'Kas Bank Operasional PT AYAH',
          mapping: 'Asset',
          referenceNo: s.invoiceNumber,
          description: `Penerimaan pelunasan piutang pembeli ${s.buyerName}`,
          debit: s.totalGrossRevenue,
          credit: 0,
          period: s.date.slice(0, 7) || '2026-10'
        });
        entries.push({
          id: `gl-s-paid-cr-${s.id}`,
          date: s.paidDate || s.date,
          accountCode: '1-1004',
          accountName: 'Piutang Pembelian (Asset)',
          mapping: 'Asset',
          referenceNo: s.invoiceNumber,
          description: `Pelunasan piutang invoice ${s.invoiceNumber}`,
          debit: 0,
          credit: s.totalGrossRevenue,
          period: s.date.slice(0, 7) || '2026-10'
        });
      }
    });

    // 6. Investor Bagi Hasil (Db Beban Bagi Hasil Kemitraan / Cr Bank)
    investorSlots.forEach(slot => {
      if (slot.totalProfitReceived > 0) {
        entries.push({
          id: `gl-div-db-${slot.id}`,
          date: SIMULATED_TODAY,
          accountCode: '5-1003',
          accountName: 'Beban Bagi Hasil Kemitraan (Biaya)',
          mapping: 'Expense',
          referenceNo: `DIV-${slot.id}`,
          description: `Pembagian bagi hasil kemitraan investor ${slot.investorName} (${slot.totalTripsCompleted} trip)`,
          debit: slot.totalProfitReceived,
          credit: 0,
          period: '2026-10'
        });
        entries.push({
          id: `gl-div-cr-${slot.id}`,
          date: SIMULATED_TODAY,
          accountCode: '1-1002',
          accountName: 'Kas Bank Operasional PT AYAH',
          mapping: 'Asset',
          referenceNo: `DIV-${slot.id}`,
          description: `Transfer bagi hasil trip pinang ke investor`,
          debit: 0,
          credit: slot.totalProfitReceived,
          period: '2026-10'
        });
      }
    });

    // 7. OPEX Transactions
    opexTransactions.forEach(op => {
      entries.push({
        id: `gl-op-db-${op.id}`,
        date: op.date,
        accountCode: '5-2001',
        accountName: 'Beban Operasional Lapangan (OPEX)',
        mapping: 'Expense',
        referenceNo: op.transactionNumber,
        description: `${op.category}: ${op.description}`,
        debit: op.amount,
        credit: 0,
        period: '2026-10'
      });
      entries.push({
        id: `gl-op-cr-${op.id}`,
        date: op.date,
        accountCode: op.paymentMethod === 'CASH' ? '1-1001' : '1-1002',
        accountName: op.paymentMethod === 'CASH' ? 'Kas Operasional Lapangan (CA)' : 'Kas Bank Operasional PT AYAH',
        mapping: 'Asset',
        referenceNo: op.transactionNumber,
        description: `Bayar beban operasional ${op.recipientName}`,
        debit: 0,
        credit: op.amount,
        period: '2026-10'
      });
    });

    // 8. Manual Journal Entries
    manualJournals.forEach(mj => {
      entries.push({
        id: `gl-mj-db-${mj.id}`,
        date: mj.date,
        accountCode: mj.debitAccountCode,
        accountName: mj.debitAccountName,
        mapping: mj.debitMapping,
        referenceNo: mj.voucherNumber,
        description: mj.description,
        debit: mj.amount,
        credit: 0,
        period: '2026-10'
      });
      entries.push({
        id: `gl-mj-cr-${mj.id}`,
        date: mj.date,
        accountCode: mj.creditAccountCode,
        accountName: mj.creditAccountName,
        mapping: mj.creditMapping,
        referenceNo: mj.voucherNumber,
        description: mj.description,
        debit: 0,
        credit: mj.amount,
        period: '2026-10'
      });
    });

    // 9. Break Contract Refund (Auto-Journal when breakPaymentStatus === 'PAID')
    // Db Kewajiban Jangka Pendek (kategori Kewajiban) 20jt
    // Cr Bank (kategori asset) 18jt
    // Cr Pendapatan Pinalty (kategori pendapatan) 2jt
    investorSlots.filter(s => s.breakPaymentStatus === 'PAID').forEach(slot => {
      const totalLiability = slot.totalInvestment || (slot.slotCount * 20000000);
      const refundAmt = slot.breakRefundAmount || (totalLiability * 0.9);
      const penaltyAmt = slot.penaltyDeduction || (totalLiability * 0.1);
      const refNo = slot.breakPaymentRef || `BRK-${slot.id}`;

      entries.push({
        id: `gl-brk-db-${slot.id}`,
        date: slot.breakPaymentDate || SIMULATED_TODAY,
        accountCode: '2-1001',
        accountName: 'Kewajiban Jangka Pendek (Kewajiban)',
        mapping: 'Liabilities',
        referenceNo: refNo,
        description: `Penghentian kewajiban modal slot investor ${slot.investorId} (${slot.investorName})`,
        debit: totalLiability,
        credit: 0,
        period: '2026-10'
      });
      entries.push({
        id: `gl-brk-cr-bank-${slot.id}`,
        date: slot.breakPaymentDate || SIMULATED_TODAY,
        accountCode: '1-1002',
        accountName: 'Kas Bank Operasional PT AYAH',
        mapping: 'Asset',
        referenceNo: refNo,
        description: `Transfer pengembalian 90% pokok break kontrak ke ${slot.investorName}`,
        debit: 0,
        credit: refundAmt,
        period: '2026-10'
      });
      entries.push({
        id: `gl-brk-cr-pen-${slot.id}`,
        date: slot.breakPaymentDate || SIMULATED_TODAY,
        accountCode: '4-2001',
        accountName: 'Pendapatan Pinalty (Pendapatan)',
        mapping: 'Income',
        referenceNo: refNo,
        description: `Pengakuan pendapatan penalti pemutusan kontrak 10% dari investor ${slot.investorId}`,
        debit: 0,
        credit: penaltyAmt,
        period: '2026-10'
      });
    });

    return entries;
  }, [investorSlots, cashAdvances, purchases, sales, opexTransactions, manualJournals]);

  const dismissAgingPopup = () => {
    setShowAgingPopup(false);
  };

  const resetAllData = () => {
    localStorage.removeItem('PINANGOPS_JAMBI_STORAGE_V2');
    setUsers(INITIAL_5_USERS);
    setCashAdvances(INITIAL_CASH_ADVANCES);
    setPurchases(INITIAL_PURCHASES);
    setSales(INITIAL_SALES);
    setFarmers(INITIAL_FARMERS);
    setBuyers(INITIAL_BUYERS);
    setGrades(INITIAL_GRADES);
    setAgents(INITIAL_AGENTS);
    setMasterInvestors(INITIAL_INVESTORS);
    setOrgMembers(INITIAL_ORG_MEMBERS);
    setInvestorSlots(INITIAL_INVESTOR_SLOTS);
    setOperationalTrips(INITIAL_OPERATIONAL_TRIPS);
    setCoaList(INITIAL_COA);
    setPeriods(INITIAL_ACCOUNTING_PERIODS);
    setOpexTransactions(INITIAL_OPEX_TRANSACTIONS);
    setManualJournals([]);
    setConditionReports(INITIAL_CONDITION_REPORTS);
    setDailyPriceReports(INITIAL_DAILY_PRICE_REPORTS);
    setPendingAuthorizations(INITIAL_PENDING_AUTHORIZATIONS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setNotifications([]);
    setCurrentUser(null);
  };

  const markAllNotificationsAsRead = useCallback((userId?: string, userRole?: string) => {
    setNotifications(prev => {
      const activeUser = users.find(u => u.id === userId) || currentUser;
      const hasUnread = prev.some(n => {
        if (n.read) return false;
        if (userRole === 'INVESTOR' && activeUser) {
          return isNotificationForUser(n, activeUser);
        }
        return true;
      });
      if (!hasUnread) return prev; // Avoid unnecessary re-renders
      return prev.map(n => {
        if (userRole === 'INVESTOR' && activeUser) {
          if (isNotificationForUser(n, activeUser)) {
            return n.read ? n : { ...n, read: true };
          }
          return n;
        }
        return n.read ? n : { ...n, read: true };
      });
    });
  }, [currentUser, users]);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        login,
        logout,
        users,
        addUser,
        editUser,
        deleteUser,
        changePassword,
        requestPasswordReset,
        approvePasswordReset,
        completePasswordReset,
        cashAdvances,
        purchases,
        sales,
        farmers,
        buyers,
        grades,
        agents,
        masterInvestors,
        addMasterInvestor,
        editMasterInvestor,
        deleteMasterInvestor,
        generateInvestorId,
        generateContractNumber,
        orgMembers,
        investorSlots,
        operationalTrips,
        coaList,
        periods,
        opexTransactions,
        manualJournals,
        addManualJournal,
        deleteManualJournal,
        conditionReports,
        dailyPriceReports,
        notifications,
        pendingAuthorizations,
        auditLogs,
        inventoryStocks,
        totalWarehouseKg,
        warehouseCapacityKg,
        activeView,
        setActiveView,
        generateNextCANumber,
        canRequestNewCA,
        requestCashAdvance,
        approveCashAdvance,
        rejectCashAdvance,
        disburseCashAdvance,
        settleCashAdvance,
        deleteCashAdvance,
        createPurchase,
        payPurchaseTransfer,
        editPurchase,
        deletePurchase,
        createSale,
        markSaleAsPaid,
        editSale,
        deleteSale,
        addFarmer,
        editFarmer,
        deleteFarmer,
        approveFarmer,
        addBuyer,
        editBuyer,
        deleteBuyer,
        approveBuyer,
        addGrade,
        editGrade,
        deleteGrade,
        addAgent,
        editAgent,
        deleteAgent,
        addOrgMember,
        editOrgMember,
        deleteOrgMember,
        addCOA,
        editCOA,
        deleteCOA,
        closePeriod,
        openPeriod,
        buySlot,
        breakContractEarly,
        requestBreakContract,
        payBreakContractRefund,
        payAgentIncentive,
        approveSlotWithAgentAndAccounts,
        distributeInvestorDividends,
        approveAuthorizationRequest,
        rejectAuthorizationRequest,
        addOpexTransaction,
        deleteOpexTransaction,
        addConditionReport,
        editConditionReport,
        deleteConditionReport,
        addDailyPriceReport,
        editDailyPriceReport,
        deleteDailyPriceReport,
        generalLedgerEntries,
        logAuditTrail,
        gdriveAccount: driveUserEmail || GDRIVE_ACCOUNT,
        driveUserEmail,
        driveFolderName: TARGET_DRIVE_FOLDER_NAME,
        driveFolderId,
        driveFolderUrl,
        driveFiles,
        isDriveConnected,
        isDriveSynced,
        driveSyncStatus,
        driveSyncError,
        driveAutoSaveEnabled,
        lastDriveSyncTime,
        isFirebaseConnected,
        firebaseSyncStatus,
        firebaseSyncError,
        firebaseDocCounts,
        lastFirebaseSyncTime,
        firebaseConsoleUrl: FIREBASE_CONSOLE_URL,
        syncToFirestoreNow,
        connectGoogleDrive,
        disconnectGoogleDrive,
        setDriveAutoSaveEnabled,
        syncGoogleDrive,
        restoreFromGoogleDriveCloud,
        deleteDriveCloudFile,
        downloadDriveBackup,
        restoreFromDriveJson,
        cleanseAllTransactions,
        calculateAgingDays,
        formatRupiah,
        showAgingPopup,
        setShowAgingPopup,
        dismissAgingPopup,
        markAllNotificationsAsRead,
        resetAllData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
