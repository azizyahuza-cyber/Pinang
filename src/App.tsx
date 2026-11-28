/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { LoginPage } from './components/LoginPage';
import { AgingAlertPopup } from './components/AgingAlertPopup';
import { OwnerDashboard } from './components/OwnerDashboard';
import { RoleStaffDashboard } from './components/RoleStaffDashboard';
import { PurchasesModule } from './components/PurchasesModule';
import { SalesModule } from './components/SalesModule';
import { CashAdvanceModule } from './components/CashAdvanceModule';
import { InventoryModule } from './components/InventoryModule';
import { MasterDataModule } from './components/MasterDataModule';
import { FinancialReportModule } from './components/FinancialReportModule';
import { CloseOpenPeriodModule } from './components/CloseOpenPeriodModule';
import { InvestorDashboard } from './components/InvestorDashboard';
import { ArchitectureDocs } from './components/ArchitectureDocs';
import { InputTransactionModule } from './components/InputTransactionModule';
import { AuditTrailPage } from './components/AuditTrailPage';
import { OrgStructurePage } from './components/OrgStructurePage';
import { DailyReportModule } from './components/DailyReportModule';
import { GoogleSignInButton } from './components/GoogleSignInButton';
import { Cloud, AlertTriangle, X, CheckCircle2, ExternalLink } from 'lucide-react';

const AppContent: React.FC = () => {
  const {
    currentUser,
    activeView,
    isDriveConnected,
    isFirebaseConnected,
    driveAutoSaveEnabled,
    driveFolderName,
    gdriveAccount,
    firebaseConsoleUrl,
    connectGoogleDrive,
    syncGoogleDrive,
    restoreFromGoogleDriveCloud
  } = useApp();

  const [isPromptDismissed, setIsPromptDismissed] = useState(false);
  const [isConnectingDrive, setIsConnectingDrive] = useState(false);
  const [driveBannerError, setDriveBannerError] = useState<string | null>(null);
  const [driveBannerSuccess, setDriveBannerSuccess] = useState<string | null>(null);
  const [cloudConflictModalOpen, setCloudConflictModalOpen] = useState(false);
  const [isResolvingCloud, setIsResolvingCloud] = useState(false);

  // If no user is logged in, show manual Login Page first
  if (!currentUser) {
    return <LoginPage />;
  }

  const handleQuickDriveConnect = async () => {
    setIsConnectingDrive(true);
    setDriveBannerError(null);
    setDriveBannerSuccess(null);

    const res = await connectGoogleDrive();
    setIsConnectingDrive(false);

    if (!res.success) {
      setDriveBannerError(res.error || 'Gagal menghubungkan akun Google.');
      return;
    }

    if (res.hasExistingCloudData) {
      setCloudConflictModalOpen(true);
    } else {
      setDriveBannerSuccess(
        `Terhubung! Semua transaksi tersinkron ke Firebase Firestore & folder Google Drive "${driveFolderName}".`
      );
      setTimeout(() => setDriveBannerSuccess(null), 5000);
    }
  };

  const handleResolveCloudChoice = async (choice: 'RESTORE' | 'OVERWRITE') => {
    setIsResolvingCloud(true);
    const ok =
      choice === 'RESTORE'
        ? await restoreFromGoogleDriveCloud()
        : await syncGoogleDrive();
    setIsResolvingCloud(false);
    setCloudConflictModalOpen(false);

    if (ok) {
      setDriveBannerSuccess(
        choice === 'RESTORE'
          ? `Data dari folder "${driveFolderName}" dimuat & auto-save aktif.`
          : `Data lokal disimpan ke folder "${driveFolderName}" & auto-save aktif.`
      );
      setTimeout(() => setDriveBannerSuccess(null), 5000);
    } else {
      setDriveBannerError('Gagal menyelesaikan sinkronisasi dengan Google Drive.');
    }
  };

  const renderActiveView = () => {
    if (currentUser.role === 'INVESTOR') {
      return <InvestorDashboard />;
    }

    switch (activeView) {
      case 'dashboard':
        if (currentUser.role === 'SUPERUSER') {
          return <OwnerDashboard />;
        }
        return <RoleStaffDashboard />;

      case 'purchases':
        return <PurchasesModule />;

      case 'inventory':
        return <InventoryModule />;

      case 'sales':
        return <SalesModule />;

      case 'daily_report':
        return <DailyReportModule />;

      case 'ca_settlement':
        return <CashAdvanceModule />;

      case 'input_transaction':
      case 'opex':
        return <InputTransactionModule />;

      case 'master_data':
      case 'partners':
        return <MasterDataModule />;

      case 'org_structure':
        return <OrgStructurePage />;

      case 'financial_reports':
        return <FinancialReportModule />;

      case 'close_open_period':
        return <CloseOpenPeriodModule />;

      case 'investor':
        return <InvestorDashboard />;

      case 'audit_trail':
        return <AuditTrailPage />;

      case 'architecture':
        return <ArchitectureDocs />;

      default:
        return <OwnerDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* SLA Overdue Aging Popup for Superuser and Admin Finance */}
      <AgingAlertPopup />

      {/* Main Header */}
      <Header />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Session Cloud Sync Authorization Banner (Firebase Firestore + Google Drive) */}
        {(!isFirebaseConnected || !isDriveConnected || !driveAutoSaveEnabled) && !isPromptDismissed && (
          <div className="no-print bg-white border border-blue-200 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                <Cloud className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <p className="font-extrabold text-slate-900">
                  Aktifkan Sinkronisasi Firebase Firestore &amp; Google Drive ({gdriveAccount})
                </p>
                <p className="text-slate-600 mt-0.5">
                  Sign in dengan Google agar setiap transaksi <strong>Add, Edit, dan Delete</strong> tersimpan di <strong>Firebase Firestore</strong> dan folder Google Drive{' '}
                  <strong>&ldquo;{driveFolderName}&rdquo;</strong>.
                </p>
                {isFirebaseConnected && (
                  <p className="text-emerald-700 font-semibold mt-1 inline-flex items-center gap-1">
                    <span>Firebase Firestore aktif —</span>
                    <a
                      href={firebaseConsoleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline inline-flex items-center gap-0.5"
                    >
                      <span>Lihat di Firebase Console</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </p>
                )}
                {driveBannerError && (
                  <p className="text-rose-700 font-bold mt-1">{driveBannerError}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              {!isDriveConnected ? (
                <GoogleSignInButton
                  onClick={handleQuickDriveConnect}
                  loading={isConnectingDrive}
                  label="Sign in with Google"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setCloudConflictModalOpen(true)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl"
                >
                  Konfirmasi Sinkronisasi Folder
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsPromptDismissed(true)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
                title="Tutup sementara"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {driveBannerSuccess && (
          <div className="no-print bg-emerald-50 border border-emerald-300 rounded-xl px-4 py-2.5 text-xs font-bold text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{driveBannerSuccess}</span>
          </div>
        )}

        {renderActiveView()}
      </main>

      {/* Explicit Confirmation Modal when Cloud Data Already Exists in "PT AYAH Agro Nusantara" */}
      {cloudConflictModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-100 text-amber-700 rounded-xl shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-slate-900">
                  Database Ditemukan di Folder &ldquo;{driveFolderName}&rdquo;
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  File <strong>PT_AYAH_Agro_Nusantara_Database.json</strong> sudah ada di Google Drive. Pilih tindakan yang ingin dilakukan sebelum mengaktifkan auto-save:
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <button
                type="button"
                disabled={isResolvingCloud}
                onClick={() => handleResolveCloudChoice('RESTORE')}
                className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl disabled:opacity-50"
              >
                {isResolvingCloud ? 'Memproses...' : 'Muat Data dari Google Drive & Aktifkan Auto-Save'}
              </button>
              <button
                type="button"
                disabled={isResolvingCloud}
                onClick={() => handleResolveCloudChoice('OVERWRITE')}
                className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl disabled:opacity-50"
              >
                {isResolvingCloud ? 'Memproses...' : 'Simpan Data Saat Ini ke Google Drive & Aktifkan Auto-Save'}
              </button>
              <button
                type="button"
                disabled={isResolvingCloud}
                onClick={() => setCloudConflictModalOpen(false)}
                className="w-full py-2 px-4 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Minimal Clean Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-emerald-700">PT AYAH Agro Nusantara</span>
            <span>•</span>
            <span>Sistem Monitoring Operasional, Gudang &amp; Keuangan</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400 text-[11px]">
            <span>Status SLA CA: Maksimal 3 Hari</span>
            <span>•</span>
            <span>Cloud Sync: Firebase Firestore &amp; {driveFolderName}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}
