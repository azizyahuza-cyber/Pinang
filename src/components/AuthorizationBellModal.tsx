import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Bell, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  UserCheck, 
  AlertTriangle,
  X,
  ShieldAlert,
  ChevronRight,
  Filter,
  Search,
  ExternalLink,
  Layers,
  Sparkles,
  CheckCheck,
  ShieldCheck,
  FileText,
  DollarSign,
  ArrowRight,
  Wallet,
  LockKeyhole,
  Building2,
  User,
  Scale
} from 'lucide-react';
import { PendingAuthorization, NotificationItem } from '../types';
import { isNotificationForUser } from '../utils/notificationFilter';

interface AuthorizationBellModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthorizationBellModal: React.FC<AuthorizationBellModalProps> = ({ isOpen, onClose }) => {
  const { 
    currentUser, 
    pendingAuthorizations, 
    approveAuthorizationRequest, 
    rejectAuthorizationRequest,
    approveSlotWithAgentAndAccounts,
    agents,
    coaList,
    notifications,
    formatRupiah
  } = useApp();

  const [activeTab, setActiveTab] = useState<'PENDING' | 'HISTORY'>('PENDING');

  // Dedicated Author & Review Window State (Windows Baru saat melakukan author)
  const [activeAuthorModal, setActiveAuthorModal] = useState<PendingAuthorization | null>(null);
  const [authorNotes, setAuthorNotes] = useState<string>('');
  
  // Rejection State in Author Window
  const [isRejectingInModal, setIsRejectingInModal] = useState(false);
  const [rejectReason, setRejectReason] = useState<string>('');

  // Facebook-style "Lihat Semua Riwayat" expanded modal
  const [isFullHistoryOpen, setIsFullHistoryOpen] = useState(false);
  const [historySearch, setHistorySearch] = useState('');
  const [historyCategoryFilter, setHistoryCategoryFilter] = useState<string>('ALL');

  // Slot Authoring Config States
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
  const [ratePercent, setRatePercent] = useState<string>('3');
  const [dbAccountId, setDbAccountId] = useState<string>('');
  const [crAccountId, setCrAccountId] = useState<string>('');

  // Dedicated View for Investor Notification Detail
  const [selectedInvestorNotif, setSelectedInvestorNotif] = useState<NotificationItem | null>(null);

  const isSuper = currentUser?.role === 'SUPERUSER';
  const isInvestor = currentUser?.role === 'INVESTOR';
  const role = currentUser?.role;

  // 1. STRICT INVESTOR INDIVIDUAL ISOLATION:
  // Investor hanya melihat notifikasi aktivitas untuk akun dirinya sendiri secara individual.
  // Tidak ada kebocoran info investor lain maupun insentif/agent broker.
  const investorFilteredNotifications = useMemo(() => {
    if (!currentUser) return [];
    return notifications.filter(n => isNotificationForUser(n, currentUser));
  }, [notifications, currentUser]);

  // Internal team authorizations (Superuser, Finance, Operation)
  const internalAuthorizations = useMemo(() => {
    if (!role) return [];
    return pendingAuthorizations.filter(a => {
      if (activeTab === 'PENDING') {
        if (a.status !== 'PENDING') return false;
        return isSuper || a.allowedApproverRoles.includes(role);
      } else {
        return a.status !== 'PENDING';
      }
    });
  }, [pendingAuthorizations, activeTab, isSuper, role]);

  // Primary list: If investor -> show their private notifications. If internal -> show authorizations.
  const allCurrentItems = isInvestor ? investorFilteredNotifications : internalAuthorizations;
  
  // Requirement: "histrory approval atau notifikasi yang dimunculkan hanya maksimal 5 saja, sisanya ada dapat dilihat atau muncul lihat semua history, seperti notifikasi facebook, yang akan muncul windows baru."
  const previewItems = allCurrentItems.slice(0, 5);
  const totalItemCount = allCurrentItems.length;

  if (!isOpen || !currentUser) return null;

  // OPEN DEDICATED NEW AUTHOR WINDOW
  const openAuthorWindow = (auth: PendingAuthorization) => {
    setActiveAuthorModal(auth);
    setIsRejectingInModal(false);
    setRejectReason('');
    setAuthorNotes('');

    if (auth.actionType === 'INVESTOR_SLOT') {
      const defaultDb = coaList.find(c => c.accountCode === '1-1002' || c.mapping === 'Asset')?.id || coaList[0]?.id || '';
      const defaultCr = coaList.find(c => c.accountCode === '2-1001' || c.mapping === 'Liabilities')?.id || coaList[1]?.id || '';
      setSelectedAgentId(agents[0]?.id || '');
      setRatePercent('3');
      setDbAccountId(defaultDb);
      setCrAccountId(defaultCr);
    }
  };

  // CONFIRM APPROVE FROM AUTHOR WINDOW
  const handleConfirmApproval = () => {
    if (!activeAuthorModal) return;

    if (activeAuthorModal.actionType === 'INVESTOR_SLOT') {
      if (!selectedAgentId) {
        alert('Wajib memilih Agent Broker yang mereferensikan.');
        return;
      }
      const rateNum = parseFloat(ratePercent);
      if (!rateNum || rateNum < 0) {
        alert('Masukkan persentase rate insentif agent yang valid (misal: 3%).');
        return;
      }
      if (!dbAccountId || !crAccountId) {
        alert('Wajib memilih Nature Account untuk Debet (Bank) dan Kredit (Kewajiban).');
        return;
      }

      approveSlotWithAgentAndAccounts(
        activeAuthorModal.id,
        selectedAgentId,
        rateNum,
        dbAccountId,
        crAccountId
      );
      setActiveAuthorModal(null);
      return;
    }

    // Standard authorization execution
    approveAuthorizationRequest(activeAuthorModal.id);
    setActiveAuthorModal(null);
  };

  // CONFIRM REJECT FROM AUTHOR WINDOW
  const handleConfirmReject = () => {
    if (!activeAuthorModal) return;
    if (!rejectReason.trim()) {
      alert('Harap tuliskan alasan penolakan secara jelas.');
      return;
    }
    rejectAuthorizationRequest(activeAuthorModal.id, rejectReason);
    setActiveAuthorModal(null);
    setIsRejectingInModal(false);
    setRejectReason('');
  };

  return (
    <>
      {/* ---------------- MAIN NOTIFICATION BELL POPOVER / WINDOW ---------------- */}
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-3 sm:p-4">
        <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
          
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl border ${isInvestor ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  {isInvestor ? 'Pusat Notifikasi Kemitraan Investor' : 'Pusat Otorisasi & Notifikasi Persetujuan'}
                </h2>
                <p className="text-xs text-slate-500">
                  Pengguna: <span className="font-bold text-slate-800">{currentUser.name} ({currentUser.role})</span>
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tabs for non-investors */}
          {!isInvestor ? (
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 text-xs">
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('PENDING')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-colors flex items-center gap-1.5 ${
                    activeTab === 'PENDING'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span>Menunggu Author</span>
                  <span className="px-1.5 py-0.2 rounded-full bg-white/30 text-white text-[10px]">
                    {pendingAuthorizations.filter(a => a.status === 'PENDING').length}
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab('HISTORY')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-colors flex items-center gap-1.5 ${
                    activeTab === 'HISTORY'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span>Riwayat Selesai</span>
                  <span className="px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700 text-[10px]">
                    {pendingAuthorizations.filter(a => a.status !== 'PENDING').length}
                  </span>
                </button>
              </div>
              <span className="text-[11px] text-slate-400 hidden sm:inline">
                *Klik item untuk membuka Windows Lembar Author
              </span>
            </div>
          ) : (
            <div className="p-2.5 bg-amber-50/70 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-700 flex-shrink-0" />
              <span>Notifikasi khusus hak akses portofolio kemitraan Anda (Aktivitas internal staf disembunyikan).</span>
            </div>
          )}

          {/* Content List: MAXIMUM 5 ITEMS */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {/* RENDER FOR INVESTOR */}
            {isInvestor && (
              <div className="space-y-2.5">
                {(previewItems as NotificationItem[]).map((n) => (
                  <div 
                    key={n.id}
                    onClick={() => setSelectedInvestorNotif(n)}
                    className="p-3.5 rounded-xl border border-slate-200 bg-white hover:bg-amber-50/30 hover:border-amber-300 cursor-pointer transition-all text-xs space-y-1.5 shadow-2xs"
                    title="Klik untuk membuka detail lengkap notifikasi"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                        {n.title}
                      </span>
                      <span className="text-[10px] text-slate-400">{n.timestamp}</span>
                    </div>
                    <p className="text-slate-600 leading-relaxed text-[11px] line-clamp-2">
                      {n.message}
                    </p>
                    {n.authorInfo && (
                      <div className="text-[10px] text-emerald-700 font-semibold pt-1">
                        ✓ {n.authorInfo}
                      </div>
                    )}
                  </div>
                ))}

                {previewItems.length === 0 && (
                  <div className="text-center py-8 bg-slate-50 rounded-xl border border-slate-200 text-slate-400">
                    <Bell className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
                    <p className="font-bold text-slate-600">Belum Ada Notifikasi Baru</p>
                    <p className="text-xs">Informasi pembagian hasil dan perkembangan trip akan masuk ke sini.</p>
                  </div>
                )}
              </div>
            )}

            {/* RENDER FOR INTERNAL ROLES (AUTHORIZATIONS) */}
            {!isInvestor && (previewItems as PendingAuthorization[]).map(auth => {
              const isPending = auth.status === 'PENDING';
              const isApproved = auth.status === 'APPROVED';
              const isRejected = auth.status === 'REJECTED';

              return (
                <div 
                  key={auth.id}
                  onClick={() => openAuthorWindow(auth)}
                  className={`p-3.5 rounded-xl border text-xs space-y-2.5 transition-all cursor-pointer hover:shadow-md ${
                    isPending 
                      ? 'border-amber-300 bg-amber-50/50 hover:border-emerald-500 shadow-xs' 
                      : isApproved
                        ? 'border-emerald-200 bg-emerald-50/30 hover:border-emerald-400'
                        : 'border-rose-200 bg-rose-50/30 hover:border-rose-400'
                  }`}
                  title="Klik untuk membuka Windows Baru Lembar Author & Review"
                >
                  {/* Header row */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[10px] px-2 py-0.5 rounded bg-white border text-slate-700">
                          {auth.authNumber}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                          auth.actionType === 'DELETE' 
                            ? 'bg-rose-100 text-rose-800' 
                            : auth.actionType === 'EDIT'
                              ? 'bg-blue-100 text-blue-800'
                              : auth.actionType === 'PASSWORD_RESET'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {auth.actionType} {auth.entityType}
                        </span>
                      </div>
                      <h3 className="font-extrabold text-slate-900 text-xs sm:text-sm mt-1">
                        {auth.title}
                      </h3>
                    </div>

                    {/* Status Badge */}
                    <div>
                      {isPending && (
                        <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300 font-extrabold text-[10px] flex items-center gap-1 shadow-2xs">
                          <Clock className="w-3 h-3 text-amber-600 animate-spin" />
                          <span>Menunggu Author</span>
                        </span>
                      )}
                      {isApproved && (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-extrabold text-[10px] flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Disetujui</span>
                        </span>
                      )}
                      {isRejected && (
                        <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-300 font-extrabold text-[10px] flex items-center gap-1">
                          <XCircle className="w-3 h-3 text-rose-600" />
                          <span>Ditolak</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-slate-700 bg-white/80 p-2.5 rounded-lg border border-slate-200 text-[11px] leading-relaxed line-clamp-3">
                    {auth.description}
                  </p>

                  {/* Meta details */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 pt-0.5">
                    <div>
                      Diajukan oleh: <strong className="text-slate-800">{auth.requestedByName} ({auth.requestedByRole})</strong> • {auth.requestedAt}
                    </div>
                    <div>
                      Wewenang: <span className="font-mono text-slate-700">{auth.allowedApproverRoles.join(' / ')}</span>
                    </div>
                  </div>

                  {/* If resolved */}
                  {auth.resolvedByName && (
                    <div className="bg-white p-2 rounded-lg border border-slate-200 text-[10px] flex items-center justify-between text-slate-600">
                      <span className="font-semibold text-emerald-800">
                        ✓ Sudah di-author oleh: <strong>{auth.resolvedByName} ({auth.resolvedByRole})</strong>
                      </span>
                      <span className="text-slate-400">{auth.resolvedAt}</span>
                    </div>
                  )}

                  {/* Action row */}
                  <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/60">
                    <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                      <ExternalLink className="w-3 h-3" />
                      <span>Buka Windows Author</span>
                    </span>
                    {isPending ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openAuthorWindow(auth);
                        }}
                        className="px-3 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold text-[11px] shadow-xs flex items-center gap-1"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Author / Buka Lembar Persetujuan</span>
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400">Lihat Riwayat Lengkap →</span>
                    )}
                  </div>
                </div>
              );
            })}

            {!isInvestor && previewItems.length === 0 && (
              <div className="text-center py-8 bg-slate-50 rounded-xl border border-slate-200 text-slate-400 space-y-1">
                <CheckCircle2 className="w-8 h-8 text-slate-300 mx-auto mb-1" />
                <p className="font-bold text-sm text-slate-600">
                  {activeTab === 'PENDING' ? 'Tidak Ada Permintaan yang Menunggu Author' : 'Belum Ada Riwayat Otorisasi'}
                </p>
                <p className="text-xs">
                  {activeTab === 'PENDING' ? 'Semua pengajuan dan perubahan telah disetujui.' : 'Riwayat persetujuan akan tampil di sini.'}
                </p>
              </div>
            )}
          </div>

          {/* FACEBOOK-STYLE "LIHAT SEMUA HISTORY" FOOTER BUTTON */}
          <div className="border-t border-slate-100 pt-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
            <span className="text-[11px] text-slate-500">
              Menampilkan {previewItems.length} dari total {totalItemCount} data riwayat
            </span>

            <button
              onClick={() => setIsFullHistoryOpen(true)}
              className="w-full sm:w-auto px-4 py-2 bg-slate-100 hover:bg-emerald-50 text-slate-800 hover:text-emerald-800 rounded-xl font-bold flex items-center justify-center gap-2 border border-slate-200 hover:border-emerald-300 transition-all shadow-2xs"
            >
              <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
              <span>Lihat Semua Riwayat Notifikasi ({totalItemCount})</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* WINDOWS BARU: DEDICATED AUTHOR & REVIEW MODAL WINDOW                      */}
      {/* (Muncul saat user klik 'Author / Setujui' atau klik kartu notifikasi)       */}
      {/* ========================================================================= */}
      {activeAuthorModal && (
        <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/65 backdrop-blur-xs p-3 sm:p-5 animate-in fade-in duration-150">
          <div className="bg-white border-2 border-emerald-500/40 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
            
            {/* Header Windows Baru Author */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-2xl">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-black text-slate-900">
                      Lembar Review & Otorisasi Transaksi
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[10px] font-black uppercase">
                      Windows Baru
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Otorisasi Resmi PT AYAH AGRO NUSANTARA • No. Ref: <strong className="font-mono text-slate-700">{activeAuthorModal.authNumber}</strong>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveAuthorModal(null)}
                className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body Content */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs">
              
              {/* Status & Submitter Banner */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Status Pengajuan:</span>
                  <div className="mt-1">
                    {activeAuthorModal.status === 'PENDING' ? (
                      <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-extrabold text-[11px] inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-600 animate-spin" />
                        <span>Menunggu Author Anda</span>
                      </span>
                    ) : activeAuthorModal.status === 'APPROVED' ? (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 font-extrabold text-[11px] inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Telah Disetujui (Approved)</span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-900 border border-rose-300 font-extrabold text-[11px] inline-flex items-center gap-1.5">
                        <XCircle className="w-3.5 h-3.5 text-rose-600" />
                        <span>Ditolak (Rejected)</span>
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Diajukan Oleh:</span>
                  <p className="font-extrabold text-slate-800 mt-1">
                    {activeAuthorModal.requestedByName} <span className="text-slate-500 font-normal">({activeAuthorModal.requestedByRole})</span>
                  </p>
                  <span className="text-[10px] text-slate-400 block">{activeAuthorModal.requestedAt}</span>
                </div>
              </div>

              {/* Main Subject Box */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-extrabold uppercase text-[10px] border border-emerald-200">
                    {activeAuthorModal.actionType} • {activeAuthorModal.entityType}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    ID: {activeAuthorModal.entityId}
                  </span>
                </div>
                <h4 className="font-extrabold text-slate-900 text-sm">
                  {activeAuthorModal.title}
                </h4>
                <p className="text-slate-600 leading-relaxed text-[11px] bg-slate-50/80 p-3 rounded-xl border border-slate-100">
                  {activeAuthorModal.description}
                </p>
              </div>

              {/* ---------------- A. KHUSUS: AUTHOR INVESTOR SLOT ONLINE ---------------- */}
              {activeAuthorModal.actionType === 'INVESTOR_SLOT' && (
                <div className="p-4 bg-emerald-50/90 border-2 border-emerald-300 rounded-2xl space-y-3.5">
                  <div className="flex items-center gap-2 border-b border-emerald-200 pb-2">
                    <Building2 className="w-4 h-4 text-emerald-800" />
                    <h5 className="font-extrabold text-emerald-950 text-xs uppercase">
                      Konfigurasi Otorisasi Slot & Nature Accounts (Wajib)
                    </h5>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Pilih Agent Broker */}
                    <div>
                      <label className="font-extrabold text-slate-800 block mb-1">
                        Pilih Agent Broker (Wajib):
                      </label>
                      <select
                        value={selectedAgentId}
                        onChange={(e) => setSelectedAgentId(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 text-xs focus:ring-2 focus:ring-emerald-500"
                        required
                        disabled={activeAuthorModal.status !== 'PENDING'}
                      >
                        <option value="">-- Pilih Agent Broker --</option>
                        {agents.map(ag => (
                          <option key={ag.id} value={ag.id}>
                            {ag.name} ({ag.bankAccounts[0]?.bankName || 'Bank'} - {ag.bankAccounts[0]?.accountNumber || '-'})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Ketik % Rate Insentif */}
                    <div>
                      <label className="font-extrabold text-slate-800 block mb-1">
                        Rate Insentif Referral Agent (%):
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="20"
                          value={ratePercent}
                          onChange={(e) => setRatePercent(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-black text-slate-900 text-xs focus:ring-2 focus:ring-emerald-500"
                          required
                          disabled={activeAuthorModal.status !== 'PENDING'}
                        />
                        <span className="absolute right-3 top-2 text-slate-400 font-bold">%</span>
                      </div>
                    </div>
                  </div>

                  {/* Nature Accounts Selections */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="font-extrabold text-emerald-900 block mb-1">
                        Nature Account DEBET (Kategori Asset):
                      </label>
                      <select
                        value={dbAccountId}
                        onChange={(e) => setDbAccountId(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl font-bold text-slate-900 text-xs"
                        required
                        disabled={activeAuthorModal.status !== 'PENDING'}
                      >
                        {coaList.filter(c => c.mapping === 'Asset').map(c => (
                          <option key={`db-${c.id}`} value={c.id}>
                            [{c.accountCode}] {c.accountName} (Asset)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="font-extrabold text-blue-900 block mb-1">
                        Nature Account KREDIT (Kategori Kewajiban):
                      </label>
                      <select
                        value={crAccountId}
                        onChange={(e) => setCrAccountId(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-blue-300 rounded-xl font-bold text-slate-900 text-xs"
                        required
                        disabled={activeAuthorModal.status !== 'PENDING'}
                      >
                        {coaList.filter(c => c.mapping === 'Liabilities').map(c => (
                          <option key={`cr-${c.id}`} value={c.id}>
                            [{c.accountCode}] {c.accountName} (Kewajiban)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Jurnal Otomatis Info Box */}
                  <div className="p-3 bg-white rounded-xl border border-emerald-200 text-[11px] text-slate-700 space-y-1 shadow-2xs">
                    <span className="font-extrabold text-slate-900 block">Jurnal Otomatis yang Terbentuk saat Di-author:</span>
                    <p className="font-mono text-emerald-800 font-bold">
                      Db {coaList.find(c => c.id === dbAccountId)?.accountName || 'Bank (Asset)'} : {formatRupiah((activeAuthorModal.proposedData?.slotCount || 1) * 20000000)}
                    </p>
                    <p className="font-mono text-blue-800 font-bold pl-4">
                      Cr {coaList.find(c => c.id === crAccountId)?.accountName || 'Kewajiban Jangka Pendek (Kewajiban)'} : {formatRupiah((activeAuthorModal.proposedData?.slotCount || 1) * 20000000)}
                    </p>
                    <div className="pt-1.5 border-t border-slate-100 text-purple-900 font-semibold flex justify-between items-center">
                      <span>Estimasi Beban Komisi Agent ({ratePercent}%):</span>
                      <span className="font-black text-purple-900">
                        {formatRupiah((((activeAuthorModal.proposedData?.slotCount || 1) * 20000000) * (parseFloat(ratePercent) || 3)) / 100)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* ---------------- B. KHUSUS: AUTHOR BREAK KONTRAK ---------------- */}
              {activeAuthorModal.actionType === 'BREAK_KONTRAK' && (
                <div className="p-4 bg-amber-50/90 border-2 border-amber-300 rounded-2xl space-y-3">
                  <div className="flex items-center gap-2 border-b border-amber-200 pb-2">
                    <Scale className="w-4 h-4 text-amber-800" />
                    <h5 className="font-extrabold text-amber-950 text-xs uppercase">
                      Rincian Break Kontrak (Penalti 10% & Pengembalian Pokok 90%)
                    </h5>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="p-2.5 bg-white rounded-xl border border-amber-200">
                      <span className="text-[10px] text-slate-500 font-semibold block">Pokok Investasi:</span>
                      <span className="font-mono font-extrabold text-slate-900 text-xs">{formatRupiah(20000000)}</span>
                    </div>
                    <div className="p-2.5 bg-white rounded-xl border border-rose-200">
                      <span className="text-[10px] text-rose-600 font-semibold block">Penalti 10% (Masuk Pendapatan):</span>
                      <span className="font-mono font-extrabold text-rose-700 text-xs">-{formatRupiah(2000000)}</span>
                    </div>
                    <div className="p-2.5 bg-white rounded-xl border border-emerald-200">
                      <span className="text-[10px] text-emerald-700 font-semibold block">Pengembalian Pokok 90%:</span>
                      <span className="font-mono font-extrabold text-emerald-800 text-xs">{formatRupiah(18000000)}</span>
                    </div>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-[11px] text-slate-700 space-y-0.5">
                    <span className="font-bold text-slate-800 block">Jurnal Otomatis yang Terbentuk saat Pelunasan:</span>
                    <p className="font-mono text-blue-900">Db 2-1001 Kewajiban Jangka Pendek : {formatRupiah(20000000)}</p>
                    <p className="font-mono text-slate-800 pl-4">Cr 1-1002 Kas Bank Operasional : {formatRupiah(18000000)}</p>
                    <p className="font-mono text-emerald-800 pl-4">Cr 4-2001 Pendapatan Pinalty : {formatRupiah(2000000)}</p>
                  </div>
                </div>
              )}

              {/* ---------------- C. KHUSUS: CASH ADVANCE ---------------- */}
              {activeAuthorModal.actionType === 'CASH_ADVANCE' && (
                <div className="p-4 bg-blue-50/90 border-2 border-blue-200 rounded-2xl space-y-2.5">
                  <div className="flex items-center gap-2 border-b border-blue-200 pb-2">
                    <Wallet className="w-4 h-4 text-blue-800" />
                    <h5 className="font-extrabold text-blue-950 text-xs uppercase">
                      Rincian Transfer Cash Advance Lapangan
                    </h5>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-500 font-semibold">Nominal Pengajuan:</span>
                      <p className="font-mono font-black text-blue-900 text-sm">
                        {formatRupiah(activeAuthorModal.proposedData?.requestedAmount || 0)}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500 font-semibold">Target Wilayah / Sentra:</span>
                      <p className="font-bold text-slate-800">{activeAuthorModal.proposedData?.targetRegion || 'Sentra Betara, Jambi'}</p>
                    </div>
                    <div className="col-span-2 pt-1 border-t border-blue-100">
                      <span className="text-slate-500 font-semibold">Rekening Penerima:</span>
                      <p className="font-bold text-slate-800">
                        {activeAuthorModal.proposedData?.destinationBank} - {activeAuthorModal.proposedData?.destinationAccountNumber} a/n {activeAuthorModal.proposedData?.destinationAccountHolder}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* ---------------- D. KHUSUS: PASSWORD RESET ---------------- */}
              {activeAuthorModal.actionType === 'PASSWORD_RESET' && (
                <div className="p-4 bg-purple-50/90 border-2 border-purple-200 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 border-b border-purple-200 pb-2">
                    <LockKeyhole className="w-4 h-4 text-purple-800" />
                    <h5 className="font-extrabold text-purple-950 text-xs uppercase">
                      Permohonan Reset Kata Sandi Pengguna
                    </h5>
                  </div>
                  <p className="text-slate-700 leading-relaxed text-[11px]">
                    Setelah di-author oleh Super User, pengguna akan menerima status persetujuan dan diminta membuat kata sandi baru (minimal 6 karakter) pada halaman login.
                  </p>
                </div>
              )}

              {/* Authorizer Notes Input (Opsional) */}
              {activeAuthorModal.status === 'PENDING' && (
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">
                    Catatan Otorisasi (Opsional):
                  </label>
                  <input
                    type="text"
                    value={authorNotes}
                    onChange={(e) => setAuthorNotes(e.target.value)}
                    placeholder="Contoh: Dokumen fisik valid, transaksi disetujui sesuai SLA"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}

              {/* If Reject Mode is triggered */}
              {isRejectingInModal && (
                <div className="p-4 bg-rose-50 border-2 border-rose-300 rounded-2xl space-y-2 animate-fadeIn">
                  <span className="font-extrabold text-rose-900 block text-xs">
                    Wajib Masukkan Alasan Penolakan:
                  </span>
                  <input
                    type="text"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Contoh: Nota timbangan buram / rekening tujuan tidak valid"
                    className="w-full px-3 py-2 bg-white border border-rose-300 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                    autoFocus
                  />
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsRejectingInModal(false)}
                      className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-slate-600 font-bold text-xs"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmReject}
                      className="px-3.5 py-1 bg-rose-700 hover:bg-rose-800 text-white rounded-lg font-bold text-xs shadow-xs"
                    >
                      Konfirmasi Tolak Pengajuan
                    </button>
                  </div>
                </div>
              )}

              {/* Resolution history if resolved */}
              {activeAuthorModal.resolvedByName && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] space-y-1">
                  <div className="flex items-center justify-between font-bold text-slate-800">
                    <span>Penyelesaian Otorisasi:</span>
                    <span className="text-slate-400">{activeAuthorModal.resolvedAt}</span>
                  </div>
                  <p className="text-slate-600">
                    Diselesaikan oleh: <strong>{activeAuthorModal.resolvedByName} ({activeAuthorModal.resolvedByRole})</strong>
                  </p>
                  {activeAuthorModal.rejectionReason && (
                    <p className="text-rose-700 font-medium">
                      Alasan Penolakan: {activeAuthorModal.rejectionReason}
                    </p>
                  )}
                </div>
              )}

            </div>

            {/* Footer Action Buttons in Author Window */}
            <div className="border-t border-slate-100 pt-3 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveAuthorModal(null)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl font-bold text-slate-700 text-xs transition-colors"
              >
                Tutup Jendela
              </button>

              {activeAuthorModal.status === 'PENDING' && !isRejectingInModal && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsRejectingInModal(true)}
                    className="px-3.5 py-2 border border-rose-300 bg-white hover:bg-rose-50 text-rose-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
                  >
                    <XCircle className="w-4 h-4 text-rose-600" />
                    <span>Tolak Pengajuan</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleConfirmApproval}
                    className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-2 transition-all hover:scale-102"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Konfirmasi Author & Setujui Sekarang</span>
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* WINDOWS BARU: MODAL DETAIL NOTIFIKASI INVESTOR (PRIVATE)                  */}
      {/* ========================================================================= */}
      {selectedInvestorNotif && (
        <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white border border-amber-200 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-100 text-amber-800 rounded-xl">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-black text-slate-900 text-sm">
                    Detail Notifikasi Kemitraan
                  </h4>
                  <span className="text-[10px] text-slate-400">{selectedInvestorNotif.timestamp}</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedInvestorNotif(null)}
                className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <h5 className="font-extrabold text-slate-900 text-sm">
                {selectedInvestorNotif.title}
              </h5>
              <p className="text-slate-700 leading-relaxed bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                {selectedInvestorNotif.message}
              </p>
              {selectedInvestorNotif.authorInfo && (
                <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 font-bold text-[11px] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{selectedInvestorNotif.authorInfo}</span>
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 pt-3 flex justify-end">
              <button
                onClick={() => setSelectedInvestorNotif(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* WINDOW / MODAL PENUH RIWAYAT NOTIFIKASI (FACEBOOK-STYLE)                  */}
      {/* ========================================================================= */}
      {isFullHistoryOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 backdrop-blur-xs p-3 sm:p-6">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-3xl w-full p-6 shadow-2xl space-y-4 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-2xl">
                  <Bell className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900">
                    Pusat Riwayat Seluruh Notifikasi & Otorisasi
                  </h3>
                  <p className="text-xs text-slate-500">
                    Menampilkan arsip lengkap riwayat untuk akun <strong>{currentUser.name}</strong> ({currentUser.role})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsFullHistoryOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search Bar & Category Filter */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200 text-xs">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Cari judul, kata kunci notifikasi, nama staf, nomor transaksi..."
                  className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  onClick={() => setHistoryCategoryFilter('ALL')}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                    historyCategoryFilter === 'ALL'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  Semua ({totalItemCount})
                </button>
                <button
                  onClick={() => setHistoryCategoryFilter('UNREAD')}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                    historyCategoryFilter === 'UNREAD'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  Belum Selesai / Pending
                </button>
              </div>
            </div>

            {/* Full List */}
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 text-xs">
              {allCurrentItems
                .filter((item: any) => {
                  if (historySearch.trim()) {
                    const q = historySearch.toLowerCase();
                    const text = `${item.title || ''} ${item.description || ''} ${item.message || ''} ${item.requestedByName || ''}`.toLowerCase();
                    if (!text.includes(q)) return false;
                  }
                  if (historyCategoryFilter === 'UNREAD') {
                    if (isInvestor) return !item.read;
                    return item.status === 'PENDING';
                  }
                  return true;
                })
                .map((item: any, idx) => (
                  <div
                    key={item.id || idx}
                    onClick={() => {
                      if (isInvestor) {
                        setSelectedInvestorNotif(item);
                      } else {
                        openAuthorWindow(item);
                      }
                    }}
                    className="p-3.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer hover:border-emerald-400 transition-all space-y-1.5 shadow-2xs"
                    title="Klik untuk membuka Windows Baru Review & Author"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {item.authNumber && (
                          <span className="font-mono font-bold text-[10px] px-2 py-0.5 rounded bg-slate-100 border text-slate-700">
                            {item.authNumber}
                          </span>
                        )}
                        <span className="font-extrabold text-slate-900 text-xs">
                          {item.title}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">
                        {item.timestamp || item.requestedAt}
                      </span>
                    </div>

                    <p className="text-slate-600 text-[11px] leading-relaxed line-clamp-2">
                      {item.description || item.message}
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-100">
                      <span>
                        {item.requestedByName ? `Pengaju: ${item.requestedByName} (${item.requestedByRole})` : 'Pemberitahuan Sistem'}
                      </span>
                      <div className="flex items-center gap-2">
                        {item.authorInfo ? (
                          <span className="text-emerald-700 font-bold">✓ {item.authorInfo}</span>
                        ) : item.status ? (
                          <span className={`font-bold uppercase ${
                            item.status === 'PENDING' ? 'text-amber-600' : item.status === 'APPROVED' ? 'text-emerald-700' : 'text-rose-600'
                          }`}>
                            Status: {item.status}
                          </span>
                        ) : (
                          <span className="text-slate-400">Tercatat</span>
                        )}
                        <span className="text-emerald-700 font-bold flex items-center gap-0.5">
                          <span>Buka</span>
                          <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            {/* Footer */}
            <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-xs">
              <span className="text-slate-400 text-[11px]">
                Arsip audit trail notifikasi dan otorisasi PT AYAH Agro Nusantara
              </span>
              <button
                onClick={() => setIsFullHistoryOpen(false)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-xs transition-all"
              >
                Tutup Jendela Riwayat
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
