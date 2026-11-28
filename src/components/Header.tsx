import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Building2, 
  Truck, 
  TrendingUp, 
  Wallet, 
  Database, 
  LogOut, 
  SunMedium,
  Receipt,
  Boxes,
  FileSpreadsheet,
  LockKeyhole,
  Layers,
  Sparkles,
  Bell,
  Cloud,
  History,
  Users2,
  KeyRound,
  Lock,
  CheckCircle2,
  AlertCircle,
  X,
  BarChart3
} from 'lucide-react';
import { AuthorizationBellModal } from './AuthorizationBellModal';
import { GoogleDriveSyncModal } from './GoogleDriveSyncModal';
import { isNotificationForUser } from '../utils/notificationFilter';

export const Header: React.FC = () => {
  const { 
    currentUser, 
    logout, 
    activeView, 
    setActiveView,
    cashAdvances,
    pendingAuthorizations,
    notifications,
    changePassword,
    gdriveAccount,
    isDriveSynced,
    calculateAgingDays,
    cleanseAllTransactions,
    markAllNotificationsAsRead
  } = useApp();

  const [isBellModalOpen, setIsBellModalOpen] = useState(false);
  const [hasOpenedBell, setHasOpenedBell] = useState(false);
  const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);
  const [isCleansingModalOpen, setIsCleansingModalOpen] = useState(false);
  const [cleansingFeedback, setCleansingFeedback] = useState(false);

  // Change Password Modal State
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  if (!currentUser) return null;

  const isSuper = currentUser.role === 'SUPERUSER';
  const isOp = currentUser.role === 'ADMIN_OPERATION';
  const isFin = currentUser.role === 'ADMIN_FINANCE';
  const isInv = currentUser.role === 'INVESTOR';

  // Count pending notifications strictly isolated for this individual investor:
  // No agent fee, no other investors' actions, individual account only.
  const investorNotifications = notifications.filter(n => isNotificationForUser(n, currentUser));

  const rawPendingCount = isInv
    ? investorNotifications.filter(n => !n.read).length
    : pendingAuthorizations.filter(a => {
        if (a.status !== 'PENDING') return false;
        return isSuper || a.allowedApproverRoles.includes(currentUser.role);
      }).length;

  // Once user opens the bell, badge count is cleared / no longer displayed
  const pendingAuthorCount = hasOpenedBell ? 0 : rawPendingCount;

  const handleOpenBellModal = () => {
    setIsBellModalOpen(true);
    setHasOpenedBell(true);
    markAllNotificationsAsRead(currentUser.id, currentUser.role);
  };

  const overdueCount = cashAdvances.filter(ca => ca.status === 'DISBURSED' && calculateAgingDays(ca.disbursedDate) > 3).length;

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'SUPERUSER':
        return { label: 'Super User / Direktur', style: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
      case 'ADMIN_OPERATION':
        return { label: 'Admin Operational', style: 'bg-blue-100 text-blue-800 border-blue-300' };
      case 'ADMIN_FINANCE':
        return { label: 'Admin Finance', style: 'bg-purple-100 text-purple-800 border-purple-300' };
      case 'INVESTOR':
        return { label: 'Investor Kemitraan Slot', style: 'bg-amber-100 text-amber-800 border-amber-300' };
      default:
        return { label: role, style: 'bg-gray-100 text-gray-800 border-gray-300' };
    }
  };

  const badge = getRoleBadge(currentUser.role);

  return (
    <>
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        {/* Top Sub-bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold text-[11px]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>SENTRA BETARA, TANJUNG JABUNG BARAT - JAMBI</span>
            </div>
            
            {/* Google Drive Status Link */}
            <button
              onClick={() => setIsDriveModalOpen(true)}
              className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 font-semibold text-[11px] transition-colors"
              title="Klik untuk membuka sinkronisasi dan backup database Google Drive"
            >
              <Cloud className="w-3.5 h-3.5 text-blue-600" />
              <span>G-Drive: {gdriveAccount}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            </button>

            {/* Cleansing / Reset Transaksi Button */}
            {!isInv && (
              <button
                onClick={() => setIsCleansingModalOpen(true)}
                className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 font-bold text-[11px] transition-colors"
                title="Cleansing seluruh transaksi untuk uji coba trial end-to-end"
              >
                <Sparkles className="w-3 h-3 text-rose-600" />
                <span>Cleansing Transaksi (Trial)</span>
              </button>
            )}
          </div>

          {/* User profile, Notification Bell & Logout */}
          <div className="flex items-center gap-3 ml-auto">
            
            {/* NOTIFICATION BELL WITH BADGE COUNTER */}
            <button
              onClick={handleOpenBellModal}
              className="relative p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition-colors"
              title={`Pusat Otorisasi: ${pendingAuthorCount} permintaan menunggu persetujuan`}
            >
              <Bell className="w-4 h-4" />
              {pendingAuthorCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center animate-bounce shadow-xs">
                  {pendingAuthorCount}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2">
              <span className="text-slate-500 text-xs hidden sm:inline">
                Login:
              </span>
              <span className="font-extrabold text-slate-900 text-xs">
                {currentUser.name}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.style}`}>
                {badge.label}
              </span>
            </div>

            {/* Change Password Button */}
            <button
              onClick={() => {
                setIsChangePasswordModalOpen(true);
                setOldPassword('');
                setNewPassword('');
                setConfirmPassword('');
                setPasswordError(null);
                setPasswordSuccess(null);
              }}
              className="flex items-center gap-1.5 text-slate-600 hover:text-emerald-700 bg-slate-50 hover:bg-emerald-50 px-2 py-1 rounded-lg border border-slate-200 hover:border-emerald-200 transition-colors text-xs font-semibold"
              title="Ubah kata sandi akun Anda"
            >
              <KeyRound className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden md:inline">Ubah Password</span>
            </button>

            <button
              onClick={logout}
              className="flex items-center gap-1 text-slate-600 hover:text-rose-600 bg-slate-50 hover:bg-rose-50 px-2.5 py-1 rounded-lg border border-slate-200 hover:border-rose-200 transition-colors text-xs font-semibold"
              title="Keluar dari akun dan kembali ke halaman login"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Main Nav Bar with Official Logo */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Brand identity with Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveView(isInv ? 'investor' : 'dashboard')}>
            <img 
              src="/assets/aistudio/PT_AYAH_Agro_Nusantara_Logo_13d82d9a.png" 
              alt="PT AYAH Agro Nusantara Logo" 
              className="h-10 sm:h-11 w-auto object-contain"
            />
            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900 leading-tight tracking-tight">
                PT AYAH AGRO NUSANTARA
              </h1>
              <p className="text-[11px] text-emerald-800 font-semibold">
                Sistem Operasional, Gudang & Laporan Keuangan Terpadu
              </p>
            </div>
          </div>

          {/* Dynamic Navigation Tabs */}
          <nav className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none text-xs">
            {/* Main Dashboard (Non-Investor) */}
            {!isInv && (
              <button
                onClick={() => setActiveView('dashboard')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  activeView === 'dashboard'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Dashboard</span>
              </button>
            )}

            {/* Menu Pembelian Pinang (Op & Super) */}
            {(isSuper || isOp) && (
              <button
                onClick={() => setActiveView('purchases')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  activeView === 'purchases'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Truck className="w-4 h-4" />
                <span>Pembelian Pinang</span>
              </button>
            )}

            {/* Menu Inventory / Gudang (Op & Super) */}
            {(isSuper || isOp) && (
              <button
                onClick={() => setActiveView('inventory')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  activeView === 'inventory'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Boxes className="w-4 h-4" />
                <span>Inventory & Gudang</span>
              </button>
            )}

            {/* Menu Penjualan Pinang (Op & Super) */}
            {(isSuper || isOp) && (
              <button
                onClick={() => setActiveView('sales')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  activeView === 'sales'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                <span>Penjualan Pinang</span>
              </button>
            )}

            {/* Menu Daily Report Harga Beli & Jual (Op & Super) */}
            {(isSuper || isOp) && (
              <button
                onClick={() => setActiveView('daily_report')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  activeView === 'daily_report'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Daily Report</span>
              </button>
            )}

            {/* Menu Cash Advance & Settlement (Op, Fin & Super) */}
            {!isInv && (
              <button
                onClick={() => setActiveView('ca_settlement')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  activeView === 'ca_settlement'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Wallet className="w-4 h-4" />
                <span>Cash Advance</span>
                {overdueCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-700 border border-rose-300 text-[10px] font-bold">
                    {overdueCount} Overdue
                  </span>
                )}
              </button>
            )}

            {/* Menu Input Transaction (OPEX & Jurnal Manual) - Finance & Super */}
            {(isSuper || isFin) && (
              <button
                onClick={() => setActiveView('input_transaction')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  activeView === 'input_transaction' || activeView === 'opex'
                    ? 'bg-purple-700 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-purple-50 hover:text-purple-700'
                }`}
              >
                <Receipt className="w-4 h-4" />
                <span>Input Transaction</span>
              </button>
            )}

            {/* Menu Master Data (Petani, Pembeli, Agent, Grade, User, COA) */}
            {!isInv && (
              <button
                onClick={() => setActiveView('master_data')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  activeView === 'master_data'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Database className="w-4 h-4" />
                <span>Master Data</span>
              </button>
            )}

            {/* Menu Struktur Organisasi */}
            {!isInv && (
              <button
                onClick={() => setActiveView('org_structure')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  activeView === 'org_structure'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Users2 className="w-4 h-4" />
                <span>Struktur Organisasi</span>
              </button>
            )}

            {/* Menu Financial Report (Finance & Super) */}
            {(isSuper || isFin) && (
              <button
                onClick={() => setActiveView('financial_reports')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  activeView === 'financial_reports'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Financial Report</span>
              </button>
            )}

            {/* Menu Close & Open Period (Finance & Super) */}
            {(isSuper || isFin) && (
              <button
                onClick={() => setActiveView('close_open_period')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  activeView === 'close_open_period'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-amber-50 hover:text-amber-700'
                }`}
              >
                <LockKeyhole className="w-4 h-4" />
                <span>Close / Open Period</span>
              </button>
            )}

            {/* Menu Investor Portofolio Slot (Investor & Super) */}
            {(isSuper || isInv) && (
              <button
                onClick={() => setActiveView('investor')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  activeView === 'investor'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-amber-50 hover:text-amber-700'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Portofolio Trip Investor</span>
              </button>
            )}

            {/* Menu Audit Trail (Khusus Super User) */}
            {isSuper && (
              <button
                onClick={() => setActiveView('audit_trail')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  activeView === 'audit_trail'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <History className="w-4 h-4 text-emerald-400" />
                <span>Audit Trail</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* MODAL AUTHORIZATION BELL */}
      <AuthorizationBellModal
        isOpen={isBellModalOpen}
        onClose={() => setIsBellModalOpen(false)}
      />

      {/* MODAL GOOGLE DRIVE SYNC */}
      <GoogleDriveSyncModal
        isOpen={isDriveModalOpen}
        onClose={() => setIsDriveModalOpen(false)}
      />

      {/* MODAL CLEANSING TRANSAKSI TRIAL */}
      {isCleansingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-700">
              <div className="p-2.5 bg-rose-100 rounded-xl">
                <Sparkles className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Cleansing Data Transaksi
                </h3>
                <p className="text-xs text-rose-700 font-semibold">
                  Persiapan Uji Coba Trial End-to-End
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <p className="font-semibold text-slate-800">
                Aksi ini akan membersihkan seluruh data transaksi operasional:
              </p>
              <ul className="list-disc pl-4 space-y-1 text-slate-600">
                <li>Transaksi Pembelian Pinang (di-reset menjadi 0)</li>
                <li>Invoice Penjualan Pinang (di-reset menjadi 0)</li>
                <li>Pengajuan & Settlement Cash Advance (di-reset menjadi 0)</li>
                <li>Transaksi Beban OPEX & Jurnal Manual (di-reset menjadi 0)</li>
                <li>Pengajuan Slot Investor Aktif (di-reset untuk pengujian baru)</li>
              </ul>
              <div className="mt-2 pt-2 border-t border-slate-200 text-emerald-800 font-medium">
                ✓ <strong>Master Data AMAN:</strong> Petani, Pembeli, Agent Broker, Grade, Struktur Organisasi, Chart of Accounts, dan Periode 2025-2036 tetap dipertahankan utuh.
              </div>
              <div className="text-blue-800 font-medium">
                ☁ Snapshot database otomatis tersimpan & dicadangkan ke Google Drive (<strong>{gdriveAccount}</strong>).
              </div>
            </div>

            {cleansingFeedback ? (
              <div className="p-3 bg-emerald-100 text-emerald-900 rounded-xl text-center font-bold text-xs">
                Transaksi berhasil dibersihkan! Sistem siap untuk uji coba dari nol.
              </div>
            ) : (
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCleansingModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 font-bold rounded-lg hover:bg-slate-50 text-xs"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    cleanseAllTransactions();
                    setCleansingFeedback(true);
                    setTimeout(() => {
                      setCleansingFeedback(false);
                      setIsCleansingModalOpen(false);
                    }, 1800);
                  }}
                  className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white font-extrabold rounded-lg text-xs shadow-xs"
                >
                  Ya, Bersihkan Transaksi Sekarang
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL UBAH PASSWORD */}
      {isChangePasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5 text-slate-900">
                <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">
                    Ubah Kata Sandi (Change Password)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Akun: <strong>{currentUser.name}</strong> ({currentUser.email})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsChangePasswordModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {passwordSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span>{passwordSuccess}</span>
              </div>
            ) : (
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  setPasswordError(null);
                  if (newPassword.length < 6) {
                    setPasswordError('Kata sandi baru minimal 6 karakter.');
                    return;
                  }
                  if (newPassword !== confirmPassword) {
                    setPasswordError('Konfirmasi kata sandi tidak sesuai.');
                    return;
                  }

                  const res = changePassword(currentUser.id, oldPassword, newPassword);
                  if (res.success) {
                    setPasswordSuccess(res.message);
                    setTimeout(() => {
                      setIsChangePasswordModalOpen(false);
                      setPasswordSuccess(null);
                    }, 2000);
                  } else {
                    setPasswordError(res.message);
                  }
                }} 
                className="space-y-3.5 text-xs"
              >
                {passwordError && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                    <span>{passwordError}</span>
                  </div>
                )}

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Kata Sandi Saat Ini / Standar *
                  </label>
                  <input
                    type="password"
                    required
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="Masukkan kata sandi saat ini (default: password123)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Kata Sandi Baru * (Min. 6 Karakter)
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Masukkan kata sandi baru"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Konfirmasi Kata Sandi Baru *
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ketik ulang kata sandi baru"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsChangePasswordModalOpen(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Perbarui Kata Sandi</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
