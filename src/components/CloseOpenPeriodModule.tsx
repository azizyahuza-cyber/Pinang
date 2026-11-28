import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { 
  LockKeyhole, 
  Lock, 
  Unlock, 
  CheckCircle2, 
  AlertTriangle, 
  Calendar, 
  TrendingUp, 
  ArrowRight,
  ShieldAlert,
  Clock,
  Filter
} from 'lucide-react';
import { ReportHeader } from './ReportHeader';
import { Pagination } from './Pagination';

export const CloseOpenPeriodModule: React.FC = () => {
  const { 
    periods, 
    closePeriod, 
    openPeriod, 
    currentUser, 
    formatRupiah 
  } = useApp();

  // Year Selection covering 2025 through 2036
  const availableYears = Array.from({ length: 12 }, (_, i) => 2025 + i);
  const [selectedYear, setSelectedYear] = useState<number>(2026);

  const [selectedPeriodToClose, setSelectedPeriodToClose] = useState<string | null>(null);
  const [selectedPeriodToOpen, setSelectedPeriodToOpen] = useState<string | null>(null);

  // Pagination for months
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 12;

  const isSuper = currentUser?.role === 'SUPERUSER';
  const isFinance = currentUser?.role === 'ADMIN_FINANCE';
  const canManage = isSuper || isFinance;

  // Filter periods by selected year
  const filteredPeriods = useMemo(() => {
    return periods.filter(p => p.year === selectedYear);
  }, [periods, selectedYear]);

  // Statistics for the selected year
  const closedCount = filteredPeriods.filter(p => p.status === 'CLOSED').length;
  const openCount = filteredPeriods.filter(p => p.status === 'OPEN').length;

  return (
    <div className="space-y-6">
      {/* Official Header */}
      <ReportHeader 
        documentTitle="MODUL TUTUP BUKU & KUNCI PERIODE (CLOSE AND OPEN PERIOD)"
        documentSubtitle={`Penguncian Transaksi Berjalan & Perhitungan Laba Ditahan Multi-Tahun (2025 s.d. 2036) • Tahun Terpilih: ${selectedYear}`}
        referenceNumber={`PRD-LOCK-${selectedYear}-AAN`}
        date="23 Oktober 2026"
      />

      {/* Info Card */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-amber-900 text-xs">
        <LockKeyhole className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-extrabold text-sm block">
            Aturan Tutup Buku Multi-Tahun (2025 s.d. 2036):
          </span>
          <p className="text-amber-800 leading-relaxed">
            1. <b>Kunci Transaksi</b>: Saat periode di-tutup (CLOSED), seluruh transaksi pembelian pinang, penjualan, dan beban pada periode tersebut otomatis dikunci (LOCKED) untuk mencegah perubahan angka historis.
          </p>
          <p className="text-amber-800 leading-relaxed">
            2. <b>Fleksibilitas Jangka Panjang</b>: Anda dapat beralih tahun buku mulai dari <b>2025 hingga 2036</b> untuk melakukan penutupan buku berkala atau membuka kembali (open) periode yang membutuhkan penyesuaian audit.
          </p>
        </div>
      </div>

      {/* YEAR SELECTOR TABS (2025 S.D. 2036) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <span className="font-extrabold text-slate-900 text-xs flex items-center gap-2 uppercase tracking-wide">
            <Calendar className="w-4 h-4 text-emerald-700" />
            <span>Pilih Tahun Buku Akuntansi (Tahun 2025 s.d. 2036):</span>
          </span>
          <span className="text-[11px] font-semibold text-slate-500">
            Status Tahun {selectedYear}: <strong className="text-emerald-700">{closedCount} Bulan Ditutup</strong> / <strong className="text-blue-700">{openCount} Bulan Terbuka</strong>
          </span>
        </div>

        {/* Year Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {availableYears.map(yr => (
            <button
              key={yr}
              onClick={() => {
                setSelectedYear(yr);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-xl font-mono font-bold text-xs transition-all whitespace-nowrap ${
                selectedYear === yr
                  ? 'bg-emerald-700 text-white shadow-xs scale-105'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Tahun {yr}
            </button>
          ))}
        </div>
      </div>

      {/* Periods Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-extrabold text-slate-900">
              Daftar 12 Bulan Periode Akuntansi Tahun {selectedYear}
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            Wewenang Otoritas: Admin Finance & Super User
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Nama Periode</th>
                <th className="py-3 px-3">Rentang Tanggal</th>
                <th className="py-3 px-3">Status Periode</th>
                <th className="py-3 px-3 text-right">Laba/Rugi Bersih</th>
                <th className="py-3 px-3 text-right">Retained Earnings Masuk TB</th>
                <th className="py-3 px-4 text-center">Aksi Tutup / Buka</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredPeriods.map(period => (
                <tr key={period.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4">
                    <span className="font-extrabold text-slate-900 block text-sm">{period.periodName}</span>
                    <span className="text-[10px] text-slate-400 font-mono">Kode: {period.periodKey}</span>
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-600">
                    {period.startDate} s/d {period.endDate}
                  </td>
                  <td className="py-3 px-3">
                    {period.status === 'CLOSED' ? (
                      <div>
                        <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200 font-bold text-[10px] flex items-center gap-1 w-max">
                          <Lock className="w-3 h-3 text-rose-600" /> CLOSED / TERKUNCI
                        </span>
                        {period.closedAt && (
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            Ditutup: {period.closedAt} ({period.closedByName})
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[10px] flex items-center gap-1 w-max">
                        <Unlock className="w-3 h-3 text-emerald-600" /> OPEN (DAPAT DIINPUT)
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                    {period.netProfitCalculated > 0 ? (
                      <span className="text-emerald-700">+{formatRupiah(period.netProfitCalculated)}</span>
                    ) : (
                      <span>{formatRupiah(period.netProfitCalculated)}</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-extrabold text-purple-700">
                    {formatRupiah(period.retainedEarningsCalculated)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {canManage && (
                      <div>
                        {period.status === 'OPEN' ? (
                          <button
                            onClick={() => setSelectedPeriodToClose(period.id)}
                            className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold shadow-2xs flex items-center gap-1 mx-auto transition-all"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            <span>Tutup Buku (Close)</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => setSelectedPeriodToOpen(period.id)}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-xl font-bold flex items-center gap-1 mx-auto transition-all"
                          >
                            <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Buka Kembali (Open)</span>
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal Close Period */}
      {selectedPeriodToClose && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-5 shadow-2xl text-xs space-y-4">
            <div className="flex items-center gap-2.5 text-rose-700 border-b border-slate-100 pb-3">
              <ShieldAlert className="w-6 h-6 flex-shrink-0" />
              <div>
                <h4 className="font-extrabold text-sm text-slate-900">
                  Konfirmasi Tutup Buku Periode?
                </h4>
                <p className="text-[11px] text-slate-500">
                  Tindakan ini akan mengunci seluruh transaksi pada periode tersebut.
                </p>
              </div>
            </div>

            <p className="text-slate-600 leading-relaxed">
              Sistem akan menghitung laba rugi bersih secara otomatis dan mengkreditkannya ke akun <b>Laba Ditahan (Retained Earnings, COA 3-3002)</b> pada Trial Balance & Neraca.
            </p>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedPeriodToClose(null)}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  closePeriod(selectedPeriodToClose);
                  setSelectedPeriodToClose(null);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold flex items-center gap-1"
              >
                <Lock className="w-4 h-4" />
                <span>Ya, Kunci & Tutup Buku</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal Open Period */}
      {selectedPeriodToOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-5 shadow-2xl text-xs space-y-4">
            <div className="flex items-center gap-2.5 text-blue-700 border-b border-slate-100 pb-3">
              <Unlock className="w-6 h-6 flex-shrink-0" />
              <div>
                <h4 className="font-extrabold text-sm text-slate-900">
                  Buka Kembali Periode Akuntansi?
                </h4>
                <p className="text-[11px] text-slate-500">
                  Transaksi akan dapat diedit kembali oleh tim operasional.
                </p>
              </div>
            </div>

            <p className="text-slate-600 leading-relaxed">
              Retained Earnings atas periode ini akan di-reversal dari Trial Balance hingga periode kembali ditutup.
            </p>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedPeriodToOpen(null)}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  openPeriod(selectedPeriodToOpen);
                  setSelectedPeriodToOpen(null);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center gap-1"
              >
                <Unlock className="w-4 h-4" />
                <span>Buka Periode</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
