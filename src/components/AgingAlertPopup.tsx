import React from 'react';
import { useApp } from '../context/AppContext';
import { AlertTriangle, Clock, X, ArrowRight, ShieldAlert } from 'lucide-react';

export const AgingAlertPopup: React.FC = () => {
  const { 
    currentUser, 
    cashAdvances, 
    calculateAgingDays, 
    formatRupiah, 
    showAgingPopup, 
    dismissAgingPopup,
    setActiveView 
  } = useApp();

  if (!showAgingPopup || !currentUser) return null;

  // Only show popup for Superuser and Admin Finance as requested!
  if (currentUser.role !== 'SUPERUSER' && currentUser.role !== 'ADMIN_FINANCE') {
    return null;
  }

  // Find disbursed CAs older than 3 days that are not settled
  const overdueCAs = cashAdvances.filter(ca => {
    if (ca.status !== 'DISBURSED') return false;
    return calculateAgingDays(ca.disbursedDate) > 3;
  });

  if (overdueCAs.length === 0) return null;

  const handleNavigateToCA = () => {
    dismissAgingPopup();
    setActiveView('ca_settlement');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white border-2 border-rose-300 rounded-2xl max-w-lg w-full p-6 text-slate-800 shadow-2xl relative">
        <button
          onClick={dismissAgingPopup}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-3.5 mb-4 pb-3 border-b border-rose-100">
          <div className="w-11 h-11 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center flex-shrink-0 border border-rose-200">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                Peringatan Batas Waktu SLA
              </span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
              Cash Advance Melewati 3 Hari (Belum Disettle)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Pemberitahuan khusus untuk <b>{currentUser.role === 'SUPERUSER' ? 'Owner / Superuser' : 'Admin Finance'}</b>.
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-600 mb-3">
          Sesuai SOP Perusahaan, dana talangan operasional wajib diselesaikan (settle) maksimal 3 hari kerja sejak dicairkan. Berikut CA yang telah melebihi batas waktu:
        </p>

        {/* List of Overdue CAs */}
        <div className="space-y-2.5 max-h-56 overflow-y-auto mb-4 pr-1">
          {overdueCAs.map(ca => {
            const days = calculateAgingDays(ca.disbursedDate);
            return (
              <div 
                key={ca.id} 
                className="p-3 rounded-xl bg-rose-50/60 border border-rose-200 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-slate-900">{ca.caNumber}</span>
                  <span className="inline-flex items-center gap-1 font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full text-[11px] border border-rose-300">
                    <Clock className="w-3 h-3" />
                    {days} Hari Sejak Cair (Overdue)
                  </span>
                </div>

                <div className="flex justify-between text-slate-600 text-[11px]">
                  <span>Pemohon: <b>{ca.staffName}</b></span>
                  <span>Tgl Cair: {ca.disbursedDate}</span>
                </div>

                <div className="flex justify-between items-center pt-1 border-t border-rose-200/80 text-[11px]">
                  <span className="text-slate-500">Sisa Saldo Belum Settle:</span>
                  <span className="font-mono font-bold text-rose-700 text-xs">
                    {formatRupiah(ca.remainingAmount)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] text-slate-600 mb-4">
          💡 <b>Tindakan yang Disarankan:</b> Instruksikan Admin Operation untuk segera mengunggah nota pembelian dan menyetorkan sisa uang tunai ke kasir pusat Jambi.
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <button
            onClick={dismissAgingPopup}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
          >
            Tutup Peringatan
          </button>
          <button
            onClick={handleNavigateToCA}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
          >
            <span>Buka Modul CA & Settlement</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
