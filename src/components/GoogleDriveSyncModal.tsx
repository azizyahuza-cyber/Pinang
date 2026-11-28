import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Cloud,
  RefreshCw,
  Download,
  Upload,
  CheckCircle2,
  FolderCheck,
  X,
  Clock,
  AlertCircle,
  Trash2,
  FileJson,
  ExternalLink,
  LogOut,
  AlertTriangle,
  Database
} from 'lucide-react';
import { GoogleSignInButton } from './GoogleSignInButton';

interface GoogleDriveSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ConfirmActionState =
  | { type: 'OVERWRITE_SYNC' }
  | { type: 'RESTORE_CLOUD' }
  | { type: 'DELETE_FILE'; fileId: string; fileName: string }
  | null;

export const GoogleDriveSyncModal: React.FC<GoogleDriveSyncModalProps> = ({ isOpen, onClose }) => {
  const {
    gdriveAccount,
    driveUserEmail,
    driveFolderName,
    driveFolderUrl,
    driveFiles,
    isDriveConnected,
    driveSyncStatus,
    driveSyncError,
    driveAutoSaveEnabled,
    lastDriveSyncTime,
    isFirebaseConnected,
    firebaseSyncStatus,
    firebaseSyncError,
    firebaseDocCounts,
    lastFirebaseSyncTime,
    firebaseConsoleUrl,
    syncToFirestoreNow,
    connectGoogleDrive,
    disconnectGoogleDrive,
    setDriveAutoSaveEnabled,
    syncGoogleDrive,
    restoreFromGoogleDriveCloud,
    deleteDriveCloudFile,
    downloadDriveBackup,
    restoreFromDriveJson,
    purchases,
    sales,
    cashAdvances,
    farmers,
    agents
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [existingCloudPrompt, setExistingCloudPrompt] = useState(false);
  const [confirmAction, setConfirmAction] = useState<ConfirmActionState>(null);

  if (!isOpen) return null;

  const showFeedback = (type: 'success' | 'error', text: string) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg(null), 5000);
  };

  const handleGoogleSignIn = async () => {
    setIsConnecting(true);
    setFeedbackMsg(null);
    const res = await connectGoogleDrive();
    setIsConnecting(false);

    if (!res.success) {
      showFeedback('error', res.error || 'Gagal menghubungkan akun Google.');
      return;
    }

    if (res.hasExistingCloudData) {
      setExistingCloudPrompt(true);
    } else {
      showFeedback(
        'success',
        `Terhubung! Data tersinkron ke Firebase Firestore dan folder Google Drive "${driveFolderName}".`
      );
    }
  };

  const handleSyncFirestore = async () => {
    setIsWorking(true);
    const ok = await syncToFirestoreNow();
    setIsWorking(false);
    if (ok) {
      showFeedback('success', 'Seluruh data berhasil disinkronkan ke Firebase Firestore.');
    } else {
      showFeedback('error', 'Gagal menyinkronkan data ke Firebase Firestore.');
    }
  };

  const handleConfirmChoice = async () => {
    if (!confirmAction) return;
    setIsWorking(true);

    if (confirmAction.type === 'OVERWRITE_SYNC') {
      const ok = await syncGoogleDrive();
      setConfirmAction(null);
      setExistingCloudPrompt(false);
      setIsWorking(false);
      if (ok) {
        showFeedback(
          'success',
          `Data berhasil disimpan ke folder "${driveFolderName}" di Google Drive.`
        );
      } else {
        showFeedback('error', 'Gagal menyinkronkan data ke Google Drive.');
      }
      return;
    }

    if (confirmAction.type === 'RESTORE_CLOUD') {
      const ok = await restoreFromGoogleDriveCloud();
      setConfirmAction(null);
      setExistingCloudPrompt(false);
      setIsWorking(false);
      if (ok) {
        showFeedback(
          'success',
          `Data terbaru dari folder "${driveFolderName}" berhasil dimuat & Auto-Save aktif.`
        );
      } else {
        showFeedback('error', 'Gagal memuat data dari Google Drive.');
      }
      return;
    }

    if (confirmAction.type === 'DELETE_FILE') {
      const targetName = confirmAction.fileName;
      const ok = await deleteDriveCloudFile(confirmAction.fileId);
      setConfirmAction(null);
      setIsWorking(false);
      if (ok) {
        showFeedback('success', `File "${targetName}" berhasil dihapus dari Google Drive.`);
      } else {
        showFeedback('error', `Gagal menghapus file "${targetName}".`);
      }
    }
  };

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        const ok = restoreFromDriveJson(json);
        if (ok) {
          showFeedback('success', 'Database berhasil dipulihkan dari file JSON backup.');
        } else {
          showFeedback('error', 'Format file backup JSON tidak valid.');
        }
      } catch {
        showFeedback('error', 'Gagal membaca file JSON backup.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const formatFileSize = (size?: string) => {
    if (!size) return '-';
    const bytes = Number(size);
    if (Number.isNaN(bytes)) return '-';
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl border border-blue-200">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Cloud Database — Firebase Firestore &amp; Google Drive
              </h2>
              <p className="text-xs text-slate-500">
                Penyimpanan permanen &amp; real-time ke Firestore serta folder Google Drive &ldquo;{driveFolderName}&rdquo;
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback / Error Alert */}
        {(feedbackMsg || driveSyncError || firebaseSyncError) && (
          <div
            className={`p-3 rounded-xl text-xs flex items-center gap-2 font-bold border ${
              feedbackMsg?.type === 'error' || (!feedbackMsg && (driveSyncError || firebaseSyncError))
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-emerald-50 border-emerald-300 text-emerald-900'
            }`}
          >
            {feedbackMsg?.type === 'error' || (!feedbackMsg && (driveSyncError || firebaseSyncError)) ? (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
            <span>{feedbackMsg?.text || driveSyncError || firebaseSyncError}</span>
          </div>
        )}

        {/* Existing Cloud Data Decision Banner */}
        {isDriveConnected && existingCloudPrompt && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-extrabold text-amber-950">
                  File Database Ditemukan di Folder &ldquo;{driveFolderName}&rdquo;
                </p>
                <p className="text-amber-900 leading-relaxed">
                  Pilih tindakan sebelum mengaktifkan auto-save ke Google Drive:
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction({ type: 'RESTORE_CLOUD' })}
                className="py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition-colors"
              >
                Muat Data dari Google Drive
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction({ type: 'OVERWRITE_SYNC' })}
                className="py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors"
              >
                Simpan Data Saat Ini ke Drive
              </button>
            </div>
          </div>
        )}

        {/* Sign-in Prompt when neither Firebase nor Drive is signed in */}
        {(!isFirebaseConnected || !isDriveConnected) && (
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col items-center text-center space-y-3 text-xs">
            <p className="text-slate-700 leading-relaxed max-w-lg">
              Klik <strong>Sign in with Google</strong> dengan akun <strong>{gdriveAccount}</strong> (dan centang izin akses Google Drive pada popup) untuk mengaktifkan penyimpanan real-time di <strong>Firebase Firestore</strong> serta membuat folder <strong>&ldquo;{driveFolderName}&rdquo;</strong> di Google Drive.
            </p>
            <GoogleSignInButton
              onClick={handleGoogleSignIn}
              loading={isConnecting}
              label="Sign in with Google"
            />
          </div>
        )}

        {/* FIREBASE FIRESTORE PANEL */}
        <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 space-y-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-amber-600" />
              <span className="font-extrabold text-slate-900">1. Database Firebase Firestore</span>
            </div>
            {isFirebaseConnected ? (
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-[10px]">
                {firebaseSyncStatus === 'SYNCING'
                  ? 'Menyinkronkan...'
                  : firebaseSyncStatus === 'SAVED'
                  ? 'Tersimpan di Firestore'
                  : firebaseSyncStatus === 'ERROR'
                  ? 'Perlu Periksa Izin'
                  : 'Terhubung'}
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-300 font-bold text-[10px]">
                Menunggu Sign-In Google
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-700">
            <div>
              Terakhir sinkron: <span className="font-mono font-semibold">{lastFirebaseSyncTime}</span>
            </div>
            <div className="sm:text-right">
              <a
                href={firebaseConsoleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-amber-800 hover:text-amber-950 underline"
              >
                <span>Lihat Data di Firebase Console</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {firebaseDocCounts && (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center pt-1">
              <div className="bg-white p-1.5 rounded-lg border border-amber-200">
                <span className="block text-[10px] text-slate-400">Pembelian</span>
                <span className="font-mono font-bold text-slate-800">{firebaseDocCounts.purchases}</span>
              </div>
              <div className="bg-white p-1.5 rounded-lg border border-amber-200">
                <span className="block text-[10px] text-slate-400">Penjualan</span>
                <span className="font-mono font-bold text-slate-800">{firebaseDocCounts.sales}</span>
              </div>
              <div className="bg-white p-1.5 rounded-lg border border-amber-200">
                <span className="block text-[10px] text-slate-400">CA</span>
                <span className="font-mono font-bold text-slate-800">{firebaseDocCounts.cashAdvances}</span>
              </div>
              <div className="bg-white p-1.5 rounded-lg border border-amber-200">
                <span className="block text-[10px] text-slate-400">OPEX</span>
                <span className="font-mono font-bold text-slate-800">{firebaseDocCounts.opexTransactions}</span>
              </div>
              <div className="bg-white p-1.5 rounded-lg border border-amber-200">
                <span className="block text-[10px] text-slate-400">Fisik Gudang</span>
                <span className="font-mono font-bold text-slate-800">{firebaseDocCounts.conditionReports}</span>
              </div>
              <div className="bg-white p-1.5 rounded-lg border border-amber-200">
                <span className="block text-[10px] text-slate-400">Daily Report</span>
                <span className="font-mono font-bold text-slate-800">{firebaseDocCounts.dailyPriceReports}</span>
              </div>
            </div>
          )}

          {isFirebaseConnected && (
            <div className="pt-1">
              <button
                type="button"
                onClick={handleSyncFirestore}
                disabled={isWorking || firebaseSyncStatus === 'SYNCING'}
                className="w-full py-2 px-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${firebaseSyncStatus === 'SYNCING' ? 'animate-spin' : ''}`} />
                <span>Sinkronkan ke Firebase Firestore Sekarang</span>
              </button>
            </div>
          )}
        </div>

        {/* GOOGLE DRIVE PANEL */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cloud className="w-4 h-4 text-blue-600" />
              <span className="font-extrabold text-slate-900">2. Google Drive Folder ({driveFolderName})</span>
            </div>
            {isDriveConnected ? (
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-[10px] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                <span>
                  {driveSyncStatus === 'SYNCING'
                    ? 'Menyimpan...'
                    : driveSyncStatus === 'ERROR'
                    ? 'Error Sinkronisasi'
                    : 'Terhubung'}
                </span>
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 font-bold text-[10px]">
                Belum Sign-In Drive
              </span>
            )}
          </div>

          {isDriveConnected && (
            <>
              <div className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-lg border border-slate-200">
                <div className="flex items-center gap-2 font-mono font-bold text-slate-900 text-xs sm:text-sm truncate">
                  <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-sans font-black text-xs shrink-0">
                    G
                  </div>
                  <span className="truncate">{driveUserEmail || gdriveAccount}</span>
                </div>
                <button
                  type="button"
                  onClick={disconnectGoogleDrive}
                  className="px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 rounded-lg border border-rose-200 flex items-center gap-1 shrink-0"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Logout Google</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5 text-[11px] text-slate-600">
                <div className="flex items-center gap-1.5">
                  <FolderCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="font-semibold text-slate-800 truncate">
                    Folder: {driveFolderName}
                  </span>
                  {driveFolderUrl && (
                    <a
                      href={driveFolderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 shrink-0 inline-flex items-center gap-0.5 font-bold underline"
                      title="Buka folder di Google Drive"
                    >
                      <span>Buka Folder</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-1 sm:justify-end font-mono">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Terakhir: {lastDriveSyncTime}</span>
                </div>
              </div>

              {/* Auto-save toggle */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <div>
                  <p className="font-bold text-slate-800 text-xs">
                    Auto-Save Add / Edit / Delete ke Google Drive
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Simpan otomatis setiap perubahan transaksi
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (driveAutoSaveEnabled) {
                      setDriveAutoSaveEnabled(false);
                    } else if (driveFiles.some(f => f.name === 'PT_AYAH_Agro_Nusantara_Database.json')) {
                      setConfirmAction({ type: 'OVERWRITE_SYNC' });
                    } else {
                      setDriveAutoSaveEnabled(true);
                    }
                  }}
                  className={`px-3 py-1 rounded-full font-bold text-[11px] border transition-colors ${
                    driveAutoSaveEnabled
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {driveAutoSaveEnabled ? 'Aktif' : 'Nonaktif'}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Cloud Files List in "PT AYAH Agro Nusantara" */}
        {isDriveConnected && (
          <div className="p-3.5 rounded-xl border border-slate-200 bg-white text-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-slate-800">
                File Tersimpan di Folder &ldquo;{driveFolderName}&rdquo;
              </span>
              <span className="text-[11px] text-slate-500 font-mono">
                {driveFiles.length} file
              </span>
            </div>

            {driveFiles.length === 0 ? (
              <p className="text-[11px] text-slate-400 italic py-2">
                Belum ada file di folder ini.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-100 rounded-lg">
                {driveFiles.map((file) => (
                  <div key={file.id} className="flex items-center justify-between gap-2 p-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileJson className="w-4 h-4 text-blue-600 shrink-0" />
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 truncate">{file.name}</p>
                        <p className="text-[10px] text-slate-400">
                          {formatFileSize(file.size)}
                          {file.modifiedTime
                            ? ` • Diubah ${new Date(file.modifiedTime).toLocaleString('id-ID')}`
                            : ''}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmAction({
                          type: 'DELETE_FILE',
                          fileId: file.id,
                          fileName: file.name
                        })
                      }
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors shrink-0"
                      title={`Hapus file ${file.name} dari Google Drive`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Snapshot Summary */}
        <div className="p-3.5 rounded-xl border border-blue-100 bg-blue-50/40 text-xs space-y-2">
          <span className="font-extrabold text-blue-950 block">
            Ringkasan Data Operasional Aktif:
          </span>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-white p-2 rounded-lg border border-blue-200">
              <span className="text-slate-400 block text-[10px]">Transaksi</span>
              <span className="font-mono font-bold text-slate-900 text-xs">
                {purchases.length} Beli / {sales.length} Jual
              </span>
            </div>
            <div className="bg-white p-2 rounded-lg border border-blue-200">
              <span className="text-slate-400 block text-[10px]">Cash Advance</span>
              <span className="font-mono font-bold text-slate-900 text-xs">
                {cashAdvances.length} Pengajuan
              </span>
            </div>
            <div className="bg-white p-2 rounded-lg border border-blue-200">
              <span className="text-slate-400 block text-[10px]">Mitra &amp; Master</span>
              <span className="font-mono font-bold text-slate-900 text-xs">
                {farmers.length} Tani / {agents.length} Agent
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2 pt-1 text-xs">
          {isDriveConnected && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction({ type: 'OVERWRITE_SYNC' })}
                disabled={isWorking || driveSyncStatus === 'SYNCING'}
                className="py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-xs transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${driveSyncStatus === 'SYNCING' ? 'animate-spin' : ''}`} />
                <span>Simpan ke Google Drive</span>
              </button>

              <button
                type="button"
                onClick={() => setConfirmAction({ type: 'RESTORE_CLOUD' })}
                disabled={isWorking || driveSyncStatus === 'SYNCING'}
                className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-xs transition-colors disabled:opacity-50"
              >
                <Cloud className="w-4 h-4" />
                <span>Muat dari Google Drive</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={downloadDriveBackup}
              className="py-2 px-3 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Unduh Backup JSON</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="py-2 px-3 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-slate-500" />
              <span>Restore File Lokal</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleLocalFileChange}
              accept=".json"
              className="hidden"
            />
          </div>
        </div>
      </div>

      {/* EXPLICIT CONFIRMATION DIALOG FOR MUTATING / DESTRUCTIVE DRIVE ACTIONS */}
      {confirmAction && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  confirmAction.type === 'DELETE_FILE'
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-slate-900">
                  {confirmAction.type === 'OVERWRITE_SYNC'
                    ? 'Konfirmasi Simpan & Perbarui Google Drive'
                    : confirmAction.type === 'RESTORE_CLOUD'
                    ? 'Konfirmasi Muat Data dari Google Drive'
                    : `Hapus File "${confirmAction.fileName}"?`}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {confirmAction.type === 'OVERWRITE_SYNC'
                    ? `Tindakan ini akan memperbarui file "PT_AYAH_Agro_Nusantara_Database.json" dan "PT_AYAH_Agro_Nusantara_Transaction_Log.json" di folder Google Drive "${driveFolderName}" dengan data transaksi saat ini.`
                    : confirmAction.type === 'RESTORE_CLOUD'
                    ? `Tindakan ini akan mengganti seluruh data transaksi lokal saat ini dengan data terbaru dari folder Google Drive "${driveFolderName}".`
                    : `File "${confirmAction.fileName}" akan dihapus dari folder Google Drive "${driveFolderName}". Tindakan ini tidak dapat dibatalkan.`}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 text-xs">
              <button
                type="button"
                disabled={isWorking}
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isWorking}
                onClick={handleConfirmChoice}
                className={`px-4 py-2 text-white font-bold rounded-xl shadow-xs disabled:opacity-50 ${
                  confirmAction.type === 'DELETE_FILE'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isWorking
                  ? 'Memproses...'
                  : confirmAction.type === 'DELETE_FILE'
                  ? 'Ya, Hapus File'
                  : 'Ya, Konfirmasi & Lanjutkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
