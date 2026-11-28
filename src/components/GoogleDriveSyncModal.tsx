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
  Database,
  ShieldCheck,
  HardDrive,
  Clock
} from 'lucide-react';

interface GoogleDriveSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GoogleDriveSyncModal: React.FC<GoogleDriveSyncModalProps> = ({ isOpen, onClose }) => {
  const { 
    gdriveAccount, 
    isDriveSynced, 
    lastDriveSyncTime, 
    syncGoogleDrive, 
    downloadDriveBackup, 
    restoreFromDriveJson,
    purchases,
    sales,
    cashAdvances,
    investorSlots,
    farmers,
    buyers,
    agents
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncSuccessMsg, setSyncSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleManualSync = () => {
    setSyncing(true);
    setTimeout(() => {
      syncGoogleDrive();
      setSyncing(false);
      setSyncSuccessMsg('Database berhasil disinkronkan ke Google Drive!');
      setTimeout(() => setSyncSuccessMsg(''), 4000);
    }, 800);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        const ok = restoreFromDriveJson(json);
        if (ok) {
          setSyncSuccessMsg('Database berhasil dipulihkan dari file backup Google Drive!');
          setTimeout(() => setSyncSuccessMsg(''), 4000);
        } else {
          alert('Format file backup tidak valid.');
        }
      } catch (err) {
        alert('Gagal membaca file JSON backup.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl border border-blue-200">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Integrasi & Sinkronisasi Google Drive
              </h2>
              <p className="text-xs text-slate-500">
                Penyimpanan Data & Cloud Backup Permanen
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

        {/* Account Info Card */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 font-bold uppercase text-[10px]">Akun Google Drive Terhubung:</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-[10px] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
              <span>Terhubung & Aktif</span>
            </span>
          </div>

          <div className="flex items-center gap-2 bg-white p-2.5 rounded-lg border border-slate-200 font-mono font-bold text-slate-900 text-sm">
            <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-sans font-black text-xs">
              G
            </div>
            <span>{gdriveAccount}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-slate-600">
            <div className="flex items-center gap-1">
              <FolderCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Folder: /PT_AYAH_Agro_Nusantara/</span>
            </div>
            <div className="flex items-center gap-1 text-right justify-end font-mono">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Sinkron Terakhir: {lastDriveSyncTime}</span>
            </div>
          </div>
        </div>

        {/* Snapshot Summary */}
        <div className="p-3.5 rounded-xl border border-blue-100 bg-blue-50/40 text-xs space-y-2">
          <span className="font-extrabold text-blue-950 block">
            Ringkasan Database Siap Sinkron:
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
              <span className="text-slate-400 block text-[10px]">Mitra & Master</span>
              <span className="font-mono font-bold text-slate-900 text-xs">
                {farmers.length} Tani / {agents.length} Agent
              </span>
            </div>
          </div>
        </div>

        {/* Success Alert */}
        {syncSuccessMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-900 text-xs flex items-center gap-2 font-bold animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{syncSuccessMsg}</span>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-2 pt-1 text-xs">
          <button
            onClick={handleManualSync}
            disabled={syncing}
            className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-xs transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Sedang Mensinkronkan...' : 'Sinkronkan Database ke Google Drive Sekarang'}</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={downloadDriveBackup}
              className="py-2 px-3 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Unduh Backup JSON</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="py-2 px-3 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-slate-500" />
              <span>Restore dari File</span>
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept=".json" 
              className="hidden" 
            />
          </div>
        </div>

        <div className="text-[11px] text-slate-400 text-center border-t border-slate-100 pt-3">
          Sistem otomatis menyimpan setiap penambahan/perubahan transaksi ke memori persisten browser dan folder backup Google Drive <strong>{gdriveAccount}</strong>.
        </div>

      </div>
    </div>
  );
};
