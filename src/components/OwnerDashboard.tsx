import React from 'react';
import { useApp, SIMULATED_TODAY } from '../context/AppContext';
import { 
  ShieldCheck, 
  Clock, 
  DollarSign, 
  Warehouse, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  ArrowUpRight, 
  FileSpreadsheet, 
  FileText,
  Users,
  ChevronRight,
  Send
} from 'lucide-react';
import { exportToExcel, exportToPdf } from '../utils/exportUtils';
import { InvestorDividendsWidget } from './InvestorDividendsWidget';

export const OwnerDashboard: React.FC = () => {
  const { 
    cashAdvances, 
    purchases, 
    sales, 
    farmers, 
    buyers, 
    approveCashAdvance, 
    rejectCashAdvance, 
    approveFarmer, 
    approveBuyer, 
    calculateAgingDays, 
    formatRupiah,
    setActiveView 
  } = useApp();

  // Financial aggregates
  const totalPurchaseSpent = purchases.reduce((sum, p) => sum + p.totalPrice, 0);
  const totalSalesRevenue = sales.reduce((sum, s) => sum + s.totalGrossRevenue, 0);
  const estimatedGrossMargin = totalSalesRevenue - totalPurchaseSpent;
  const marginPct = totalPurchaseSpent > 0 ? (estimatedGrossMargin / totalPurchaseSpent) * 100 : 0;

  // Active CAs
  const disbursedCAs = cashAdvances.filter(ca => ca.status === 'DISBURSED');
  const totalOutstandingCA = disbursedCAs.reduce((sum, ca) => sum + ca.remainingAmount, 0);
  const overdueCAs = disbursedCAs.filter(ca => calculateAgingDays(ca.disbursedDate) > 3);
  const pendingCAs = cashAdvances.filter(ca => ca.status === 'PENDING_APPROVAL');

  // Pending Partners
  const pendingFarmers = farmers.filter(f => f.status === 'PENDING_APPROVAL');
  const pendingBuyers = buyers.filter(b => b.status === 'PENDING_APPROVAL');

  // Export Executive Summary to Excel
  const handleExportSummaryExcel = () => {
    const summaryData = [
      { 'Indikator': 'Total Nilai Pembelian (Serap Petani)', 'Nilai': totalPurchaseSpent },
      { 'Indikator': 'Total Pendapatan Penjualan Ekspor', 'Nilai': totalSalesRevenue },
      { 'Indikator': 'Estimasi Laba Kotor Usaha', 'Nilai': estimatedGrossMargin },
      { 'Indikator': 'Persentase Margin (%)', 'Nilai': `${marginPct.toFixed(2)}%` },
      { 'Indikator': 'Total Kas Advance (CA) di Lapangan', 'Nilai': totalOutstandingCA },
      { 'Indikator': 'Jumlah CA Overdue (> 3 Hari)', 'Nilai': overdueCAs.length }
    ];
    exportToExcel(summaryData, `Executive_Summary_Owner_${SIMULATED_TODAY}`);
  };

  // Export Executive Summary to PDF
  const handleExportSummaryPdf = () => {
    const columns = ['Indikator Bisnis & Operasional', 'Nilai / Realisasi'];
    const rows = [
      ['Total Nilai Pembelian Serap Petani', formatRupiah(totalPurchaseSpent)],
      ['Total Pendapatan Penjualan Ekspor', formatRupiah(totalSalesRevenue)],
      ['Estimasi Laba Kotor Usaha', formatRupiah(estimatedGrossMargin)],
      ['Persentase Margin Keuntungan', `+${marginPct.toFixed(2)}%`],
      ['Total Saldo CA di Kasir Lapangan', formatRupiah(totalOutstandingCA)],
      ['Jumlah CA Overdue (> 3 Hari)', `${overdueCAs.length} Transaksi (Perlu Settle)`]
    ];
    exportToPdf(
      'Ringkasan Eksekutif Pemilik (Owner Dashboard)',
      'Konsolidasi Keuangan & Operasional Perkebunan Pinang Betara Jambi',
      columns,
      rows,
      `Executive_Summary_${SIMULATED_TODAY}`
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Superuser / Owner Portal
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Dashboard Kontrol & Pengambilan Keputusan Bisnis
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitoring aging piutang kas, otorisasi persetujuan CA, author rekanan, dan margin global Jambi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportSummaryExcel}
            className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Ekspor Ringkasan Excel</span>
          </button>
          <button
            onClick={handleExportSummaryPdf}
            className="px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <FileText className="w-4 h-4 text-slate-600" />
            <span>Cetak PDF</span>
          </button>
        </div>
      </div>

      {/* OVERDUE AGING BANNER IF ANY */}
      {overdueCAs.length > 0 && (
        <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-rose-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center flex-shrink-0 border border-rose-200">
              <AlertTriangle className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <span className="font-extrabold text-sm block">Peringatan Aging Cash Advance Overdue (&gt; 3 Hari)</span>
              <p className="text-xs text-rose-700 mt-0.5">
                Terdapat <b>{overdueCAs.length} Cash Advance</b> yang telah melewati batas 3 hari belum diselesaikan oleh tim lapangan.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveView('ca_settlement')}
            className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs whitespace-nowrap"
          >
            Periksa di Modul CA
          </button>
        </div>
      )}

      {/* 4 KPI METRIC CARDS (Clean White) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span>Outstanding CA Lapangan</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-slate-900 font-mono">
            {formatRupiah(totalOutstandingCA)}
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex justify-between">
            <span>{disbursedCAs.length} CA Aktif</span>
            <span className={overdueCAs.length > 0 ? "text-rose-600 font-bold" : "text-emerald-600"}>
              {overdueCAs.length} Overdue (&gt;3d)
            </span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span>Total Serap Pembelian</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Warehouse className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-slate-900 font-mono">
            {formatRupiah(totalPurchaseSpent)}
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex justify-between">
            <span>{purchases.length} Transaksi Serap</span>
            <span className="text-blue-600 font-semibold">Timbangan Sah</span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span>Penjualan Ekspor (Gross)</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-emerald-700 font-mono">
            {formatRupiah(totalSalesRevenue)}
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex justify-between">
            <span>Estimasi Margin:</span>
            <span className="text-emerald-700 font-bold flex items-center">
              <ArrowUpRight className="w-3 h-3" />+{marginPct.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span>Menunggu Approval Owner</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-slate-900 font-mono">
            {pendingCAs.length + pendingFarmers.length + pendingBuyers.length} <span className="text-xs font-normal text-slate-400">Item</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex justify-between">
            <span>{pendingCAs.length} CA</span>
            <span>{pendingFarmers.length + pendingBuyers.length} Rekanan</span>
          </div>
        </div>
      </div>

      {/* APPROVAL MATRIX CA QUEUE */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              Otorisasi Persetujuan Cash Advance (Owner Decision)
            </h3>
            <p className="text-xs text-slate-500">
              Persetujuan pencairan dana sebelum diproses transfer oleh Admin Finance.
            </p>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 bg-amber-50 text-amber-800 rounded-full border border-amber-200">
            {pendingCAs.length} Menunggu Keputusan
          </span>
        </div>

        {pendingCAs.length === 0 ? (
          <div className="py-6 text-center text-slate-400 text-xs">
            <CheckCircle2 className="w-7 h-7 text-emerald-500/50 mx-auto mb-1.5" />
            Semua pengajuan Cash Advance telah diproses. Tidak ada antrean approval pending.
          </div>
        ) : (
          <div className="space-y-3">
            {pendingCAs.map(ca => (
              <div 
                key={ca.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900 text-sm">{ca.caNumber}</span>
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">
                      PENDING APPROVAL
                    </span>
                  </div>
                  <p className="text-slate-700">
                    Pemohon: <b>{ca.staffName}</b> • Wilayah: <span className="text-slate-500">{ca.targetRegion}</span>
                  </p>
                  <p className="text-slate-600 italic">
                    "{ca.purpose}"
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Rekening: {ca.destinationBank} ({ca.destinationAccountNumber} a.n {ca.destinationAccountHolder})
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">Nominal Diajukan:</span>
                    <span className="text-base font-extrabold text-emerald-700 font-mono">
                      {formatRupiah(ca.requestedAmount)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => approveCashAdvance(ca.id)}
                      className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-xs flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button
                      onClick={() => {
                        const reason = prompt('Masukkan alasan penolakan CA:');
                        if (reason) rejectCashAdvance(ca.id, reason);
                      }}
                      className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-semibold"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* INVESTOR DIVIDENDS & AGENT INCENTIVE WIDGET */}
      <InvestorDividendsWidget />

      {/* AUTHOR REKANAN BARU (PETANI & PEMBELI) */}
      {(pendingFarmers.length > 0 || pendingBuyers.length > 0) && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              Otorisasi (Author) Rekanan Baru Ditambahkan Tim Lapangan
            </h3>
            <p className="text-xs text-slate-500">
              Admin Operation mendaftarkan petani/pembeli berikut; Superuser wajib meng-author agar dapat digunakan bertransaksi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {pendingFarmers.map(f => (
              <div key={f.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">{f.name} (Petani)</span>
                  <span className="text-[11px] text-slate-500">{f.village}, {f.district}</span>
                  <span className="text-[10px] text-amber-700 font-semibold block mt-0.5">Pending Author Superuser</span>
                </div>
                <button
                  onClick={() => approveFarmer(f.id)}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold shadow-xs flex items-center gap-1"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Author Petani
                </button>
              </div>
            ))}

            {pendingBuyers.map(b => (
              <div key={b.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">{b.name} (Pembeli)</span>
                  <span className="text-[11px] text-slate-500">{b.companyName} ({b.location})</span>
                  <span className="text-[10px] text-amber-700 font-semibold block mt-0.5">Pending Author Superuser</span>
                </div>
                <button
                  onClick={() => approveBuyer(b.id)}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-xs flex items-center gap-1"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Author Pembeli
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AGING REPORT MONITOR TABLE */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-600" />
              Monitoring Aging Umur Piutang Cash Advance Lapangan
            </h3>
            <p className="text-xs text-slate-500">
              SLA maksimal 3 hari sejak dicairkan. Warna otomatis: Hijau (1-2 hari), Kuning (3 hari), Merah (&gt;3 hari).
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="flex items-center gap-1 text-slate-600">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> 1-2 Hari (Normal)
            </span>
            <span className="flex items-center gap-1 text-slate-600">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> &gt;3 Hari (Overdue)
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Nomor CA</th>
                <th className="py-2.5 px-3">Pemohon</th>
                <th className="py-2.5 px-3">Tgl Cair</th>
                <th className="py-2.5 px-3">Umur Aging</th>
                <th className="py-2.5 px-3">Dana Dicairkan</th>
                <th className="py-2.5 px-3">Terpakai Beli</th>
                <th className="py-2.5 px-3">Sisa Belum Settle</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {disbursedCAs.map(ca => {
                const days = calculateAgingDays(ca.disbursedDate);
                const isOverdue = days > 3;

                return (
                  <tr key={ca.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">{ca.caNumber}</td>
                    <td className="py-3 px-3 font-medium text-slate-800">{ca.staffName}</td>
                    <td className="py-3 px-3 text-slate-500">{ca.disbursedDate}</td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isOverdue ? 'bg-rose-100 text-rose-800 border border-rose-300' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      }`}>
                        <Clock className="w-3 h-3" />
                        {days} Hari Sejak Cair
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono">{formatRupiah(ca.approvedAmount || ca.requestedAmount)}</td>
                    <td className="py-3 px-3 font-mono text-emerald-700 font-semibold">{formatRupiah(ca.realizedAmount)}</td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">{formatRupiah(ca.remainingAmount)}</td>
                    <td className="py-3 px-3">
                      {isOverdue ? (
                        <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                          Overdue SLA (&gt;3d)
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Dalam Batas Waktu
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
