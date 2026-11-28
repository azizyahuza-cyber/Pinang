import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp
} from 'firebase/firestore';
import { User as FirebaseUser } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebaseClient';
import {
  PurchaseTransaction,
  SaleTransaction,
  CashAdvance,
  OpexTransaction,
  CommodityConditionReport,
  DailyPriceReport,
  AuditTrailLog
} from '../types';

export interface FirestoreSyncCounts {
  purchases: number;
  sales: number;
  cashAdvances: number;
  opexTransactions: number;
  conditionReports: number;
  dailyPriceReports: number;
  auditLogs: number;
}

const sanitizeId = (raw: string): string => {
  const cleaned = (raw || '').replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  return cleaned || `rec_${Date.now()}`;
};

const clampStr = (val: unknown, maxLen: number, fallback = ''): string => {
  const str = typeof val === 'string' ? val.trim() : String(val ?? fallback).trim();
  return (str || fallback).slice(0, maxLen);
};

const clampNum = (val: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): number => {
  const n = typeof val === 'number' && !Number.isNaN(val) ? val : Number(val) || 0;
  return Math.min(max, Math.max(min, n));
};

const syncUserProfileDocs = async (fbUser: FirebaseUser, role: string): Promise<void> => {
  const uid = sanitizeId(fbUser.uid);
  const publicPath = `users/${uid}/public/profile`;
  const privatePath = `users/${uid}/private/info`;

  const allowedRoles = ['SUPERUSER', 'ADMIN_OPERATION', 'ADMIN_FINANCE', 'INVESTOR'];
  const normalizedRole = allowedRoles.includes(role) ? role : 'ADMIN_OPERATION';
  const displayName = clampStr(fbUser.displayName || fbUser.email || 'Operator PT AYAH', 120, 'Operator');
  const email = clampStr(fbUser.email || 'azizyahuza@gmail.com', 160, 'azizyahuza@gmail.com');

  try {
    const pubRef = doc(db, 'users', uid, 'public', 'profile');
    const pubSnap = await getDoc(pubRef);
    if (!pubSnap.exists()) {
      await setDoc(pubRef, {
        ownerUid: uid,
        displayName,
        role: normalizedRole,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } else {
      await updateDoc(pubRef, {
        displayName,
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, publicPath);
  }

  try {
    const privRef = doc(db, 'users', uid, 'private', 'info');
    const privSnap = await getDoc(privRef);
    if (!privSnap.exists()) {
      await setDoc(privRef, {
        ownerUid: uid,
        email,
        lastSyncedAt: new Date().toISOString().slice(0, 64),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } else {
      await updateDoc(privRef, {
        email,
        lastSyncedAt: new Date().toISOString().slice(0, 64),
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, privatePath);
  }
};

async function syncCollectionRecords<T extends Record<string, any>>(
  collectionName: string,
  uid: string,
  items: T[],
  mapRecord: (item: T, recordId: string) => Record<string, any>,
  options: { allowUpdateAndDelete?: boolean } = { allowUpdateAndDelete: true }
): Promise<number> {
  const colRef = collection(db, collectionName);
  const q = query(colRef, where('ownerUid', '==', uid));

  let existingIds = new Set<string>();
  try {
    const snap = await getDocs(q);
    snap.forEach(d => existingIds.add(d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }

  const desiredIds = new Set<string>();

  for (const item of items) {
    const recordId = sanitizeId(item.id);
    desiredIds.add(recordId);
    const mapped = mapRecord(item, recordId);

    if (!existingIds.has(recordId)) {
      try {
        await setDoc(doc(db, collectionName, recordId), {
          ownerUid: uid,
          recordId,
          ...mapped,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `${collectionName}/${recordId}`);
      }
    } else if (options.allowUpdateAndDelete) {
      try {
        await updateDoc(doc(db, collectionName, recordId), {
          ...mapped,
          updatedAt: serverTimestamp()
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `${collectionName}/${recordId}`);
      }
    }
  }

  if (options.allowUpdateAndDelete) {
    for (const oldId of existingIds) {
      if (!desiredIds.has(oldId)) {
        try {
          await deleteDoc(doc(db, collectionName, oldId));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${oldId}`);
        }
      }
    }
  }

  return desiredIds.size;
}

export async function syncWorkspaceSnapshotToFirestore(
  fbUser: FirebaseUser,
  role: string,
  payload: {
    purchases: PurchaseTransaction[];
    sales: SaleTransaction[];
    cashAdvances: CashAdvance[];
    opexTransactions: OpexTransaction[];
    conditionReports: CommodityConditionReport[];
    dailyPriceReports: DailyPriceReport[];
    auditLogs: AuditTrailLog[];
  }
): Promise<FirestoreSyncCounts> {
  if (!fbUser.emailVerified) {
    throw new Error('Akun Google belum terverifikasi emailnya.');
  }

  const uid = sanitizeId(fbUser.uid);
  await syncUserProfileDocs(fbUser, role);

  const purchasesCount = await syncCollectionRecords(
    'purchases',
    uid,
    payload.purchases,
    (p) => {
      const firstItem = p.items?.[0];
      const avgPricePerKg =
        p.totalNetWeightKg > 0
          ? Math.round(p.totalPrice / p.totalNetWeightKg)
          : firstItem?.pricePerKg || 0;
      return {
        purchaseNumber: clampStr(p.purchaseNumber, 80, 'PO'),
        date: clampStr(p.date, 32, '2026-01-01'),
        farmerId: clampStr(p.farmerId, 128, 'farmer'),
        farmerName: clampStr(p.farmerName, 160, 'Petani'),
        gradeId: clampStr(firstItem?.gradeId || 'multi', 128, 'multi'),
        gradeName: clampStr(
          p.items?.length > 1
            ? `${firstItem?.gradeName || 'Multi'} (+${p.items.length - 1})`
            : firstItem?.gradeName || 'Pinang',
          120,
          'Pinang'
        ),
        weightKg: clampNum(p.totalNetWeightKg),
        pricePerKg: clampNum(avgPricePerKg),
        totalAmount: clampNum(p.totalPrice),
        paymentStatus: p.paymentStatus === 'LUNAS' ? 'PAID' : 'PENDING',
        notes: clampStr(p.notes || '', 500, ''),
        photoCount: clampNum(p.attachments?.length || 0, 0, 50),
        createdByName: clampStr(p.createdByName, 120, 'Operator')
      };
    }
  );

  const salesCount = await syncCollectionRecords(
    'sales',
    uid,
    payload.sales,
    (s) => {
      const firstItem = s.items?.[0];
      const avgPricePerKg =
        s.totalSoldWeightKg > 0
          ? Math.round(s.totalGrossRevenue / s.totalSoldWeightKg)
          : firstItem?.pricePerKg || 0;
      return {
        invoiceNumber: clampStr(s.invoiceNumber, 80, 'INV'),
        date: clampStr(s.date, 32, '2026-01-01'),
        buyerId: clampStr(s.buyerId, 128, 'buyer'),
        buyerName: clampStr(s.buyerName, 160, 'Pembeli'),
        gradeId: clampStr(firstItem?.gradeId || 'multi', 128, 'multi'),
        gradeName: clampStr(
          s.items?.length > 1
            ? `${firstItem?.gradeName || 'Multi'} (+${s.items.length - 1})`
            : firstItem?.gradeName || 'Pinang',
          120,
          'Pinang'
        ),
        weightKg: clampNum(s.totalSoldWeightKg),
        pricePerKg: clampNum(avgPricePerKg),
        totalAmount: clampNum(s.totalGrossRevenue),
        paymentStatus: s.paymentStatus === 'LUNAS' ? 'PAID' : 'PENDING',
        createdByName: clampStr(s.createdByName, 120, 'Operator')
      };
    }
  );

  const cashAdvancesCount = await syncCollectionRecords(
    'cashAdvances',
    uid,
    payload.cashAdvances,
    (ca) => ({
      caNumber: clampStr(ca.caNumber, 80, 'CA'),
      date: clampStr(ca.date, 32, '2026-01-01'),
      purpose: clampStr(ca.purpose, 300, 'Operasional'),
      requestedAmount: clampNum(ca.requestedAmount),
      approvedAmount: clampNum(ca.approvedAmount),
      remainingAmount: clampNum(ca.remainingAmount),
      status: (['PENDING', 'APPROVED', 'DISBURSED', 'SETTLED', 'REJECTED'].includes(ca.status)
        ? ca.status
        : 'PENDING'),
      targetRegion: clampStr(ca.targetRegion || '', 120, '')
    })
  );

  const opexCount = await syncCollectionRecords(
    'opexTransactions',
    uid,
    payload.opexTransactions,
    (op) => ({
      transactionNumber: clampStr(op.transactionNumber, 80, 'OPEX'),
      date: clampStr(op.date, 32, '2026-01-01'),
      category: clampStr(op.category, 120, 'Operasional'),
      description: clampStr(op.description || '', 400, ''),
      amount: clampNum(op.amount),
      createdByName: clampStr(op.createdByName, 120, 'Finance')
    })
  );

  const conditionCount = await syncCollectionRecords(
    'conditionReports',
    uid,
    payload.conditionReports,
    (cr) => ({
      reportDate: clampStr(cr.reportDate, 32, '2026-01-01'),
      gradeName: clampStr(cr.gradeName || cr.batchCode || 'Gudang Betara', 120, 'Gudang'),
      driedStockKg: clampNum(cr.driedKg ?? 0),
      readyToSellKg: clampNum(cr.readyToSellKg ?? 0),
      moisturePct: clampNum(cr.moisturePercent ?? 0, 0, 100),
      notes: clampStr(cr.notes || '', 500, ''),
      reportedByName: clampStr(cr.reportedByName, 120, 'Admin Operation')
    })
  );

  const dailyPriceCount = await syncCollectionRecords(
    'dailyPriceReports',
    uid,
    payload.dailyPriceReports,
    (dp) => ({
      reportDate: clampStr(dp.date, 32, '2026-01-01'),
      gradeName: clampStr(dp.gradeName, 120, 'Grade'),
      buyPricePerKg: clampNum(dp.buyPricePerKg),
      sellPricePerKg: clampNum(dp.sellPricePerKg),
      notes: clampStr(dp.notes || '', 400, ''),
      recordedByName: clampStr(dp.recordedByName, 120, 'Admin Operation')
    })
  );

  // Audit logs are append-only in Firestore (latest 100 logs)
  const auditCol = collection(db, 'auditLogs');
  const existingLogsSnap = await (async () => {
    try {
      return await getDocs(query(auditCol, where('ownerUid', '==', uid)));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'auditLogs');
    }
  })();
  const existingLogIds = new Set<string>();
  existingLogsSnap.forEach(d => existingLogIds.add(d.id));

  const recentLogs = payload.auditLogs.slice(0, 100);
  for (const log of recentLogs) {
    const recordId = sanitizeId(log.id);
    if (!existingLogIds.has(recordId)) {
      try {
        await setDoc(doc(db, 'auditLogs', recordId), {
          ownerUid: uid,
          recordId,
          timestamp: clampStr(log.timestamp, 64, new Date().toISOString()),
          userName: clampStr(log.userName, 120, 'System'),
          userRole: clampStr(log.userRole, 40, 'SUPERUSER'),
          actionType: clampStr(log.actionType, 40, 'CREATE'),
          module: clampStr(log.module, 80, 'System'),
          targetRef: clampStr(log.targetRef || '', 120, ''),
          details: clampStr(log.details, 500, 'Aktivitas sistem'),
          createdAt: serverTimestamp()
        });
        existingLogIds.add(recordId);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `auditLogs/${recordId}`);
      }
    }
  }

  return {
    purchases: purchasesCount,
    sales: salesCount,
    cashAdvances: cashAdvancesCount,
    opexTransactions: opexCount,
    conditionReports: conditionCount,
    dailyPriceReports: dailyPriceCount,
    auditLogs: existingLogIds.size
  };
}
