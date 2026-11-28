import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CommodityConditionReport } from '../types';
import { 
  Wallet, 
  AlertTriangle, 
  Plus, 
  Send, 
  Building,
  Check,
  Sun,
  Droplets,
  Camera,
  Receipt,
  RotateCw,
  MapPin,
  Edit3,
  BarChart3,
  PackageCheck
} from 'lucide-react';
import { PinangConditionReportModal } from './PinangConditionReportModal';
import { InvestorDividendsWidget } from './InvestorDividendsWidget';

export const RoleStaffDashboard: React.FC = () => {
  const { 
    currentUser, 
    cashAdvances, 
    purchases, 
    disburseCashAdvance, 
    calculateAgingDays, 
    formatRupiah, 
    setActiveView,
    conditionReports,
    opexTransactions
  } = useApp();

  const isFinance = currentUser?.role === 'ADMIN_FINANCE';
  const isOperation = currentUser?.role === 'ADMIN_OPERATION';

  // Condition report modal state for Admin Operation
  const [isConditionModalOpen, setIsConditionModalOpen] = useState(false);
  const [editingConditionReport, setEditingConditionReport] = useState<CommodityConditionReport | null>(null);

  // Overdue CAs
  const overdueCAs = cashAdvances.filter(ca => ca.status === 'DISBURSED' && calculateAgingDays(ca.disbursedDate) > 3);
  const activeDisbursedCA = cashAdvances.find(ca => ca.status === 'DISBURSED' && ca.remainingAmount > 0);
  const approvedForFinance = cashAdvances.filter(ca => ca.status === 'APPROVED');

  // Disbursement modal
  const [financeModalCa, setFinanceModalCa] = useState<any>(null);
  const [transferRef, setTransferRef] = useState('TRF/REAL/261013/0019');

  const sortedConditionReports = [...conditionReports].sort(
    (a, b) => new Date(b.reportDate).getTime() - new Date(a.reportDate).getTime()
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
              isFinance ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-blue-50 text-blue-700 border-blue-200'
            }`}>
              {isFinance ? 'Admin Finance Portal' : 'Admin Operation Lapangan'}
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Selamat Datang, {currentUser?.name}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isFinance 
              ? 'Tanggung Jawab: Transfer real money permohonan CA, pemantauan aging kas, dan rekonsiliasi transfer bank.'
              : 'Tanggung Jawab: Pembelian & penjualan pinang, update real fisik gudang harian (kering & siap jual), daily report harga, dan CA.'}
          </p>
        </div>

        {/* Quick actions */}
        <div className="flex flex-wrap items-center gap-2">
          {isOperation && (
            <>
              <button
                onClick={() => {
                  setEditingConditionReport(null);
                  setIsConditionModalOpen(true);
                }}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all"
              >
                <Camera className="w-4 h-4" />
                <span>Update Kondisi Gudang</span>
              </button>
              <button
                onClick={() => setActiveView('daily_report')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all"
              >
                <BarChart3 className="w-4 h-4" />
                <span>Daily Report Harga</span>
              </button>
              <button
                onClick={() => setActiveView('purchases')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Input Pembelian Petani</span>
              </button>
              <button
                onClick={() => setActiveView('ca_settlement')}
                className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
              >
                <Wallet className="w-4 h-4 text-emerald-600" />
                <span>Modul CA & Settlement</span>
              </button>
            </>
          )}

          {isFinance && (
            <>
              <button
                onClick={() => setActiveView('opex')}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all"
              >
                <Receipt className="w-4 h-4" />
                <span>Catat & Kelola OPEX</span>
              </button>
              <button
                onClick={() => setActiveView('ca_settlement')}
                className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
              >
                <Send className="w-4 h-4 text-purple-600" />
                <span>Lihat Antrean Transfer Real Money</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* ADMIN OPERATION: AGING OVERDUE ALERT BANNER */}
      {isOperation && overdueCAs.length > 0 && (
        <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-rose-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center flex-shrink-0 border border-rose-200">
              <AlertTriangle className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <span className="font-extrabold text-sm block">PERHATIAN: Ada Cash Advance Melebihi Batas 3 Hari!</span>
              <p className="text-xs text-rose-700 mt-0.5">
                CA <b>{overdueCAs.map(c => c.caNumber).join(', ')}</b> belum dilakukan settlement ({overdueCAs[0] ? calculateAgingDays(overdueCAs[0].disbursedDate) : 4} hari sejak pencairan). Segera lakukan settlement dan unggah nota timbangan!
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveView('ca_settlement')}
            className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs whitespace-nowrap"
          >
            Settle Sekarang
          </button>
        </div>
      )}

      {/* FINANCE: WAITING DISBURSEMENT QUEUE */}
      {isFinance && approvedForFinance.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Send className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-sm text-blue-900">
                Antrean Transfer Real Money (Disetujui Superuser)
              </h3>
            </div>
            <span className="text-xs font-bold px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full border border-blue-200">
              {approvedForFinance.length} Menunggu Transfer
            </span>
          </div>

          <div className="space-y-2">
            {approvedForFinance.map(ca => (
              <div key={ca.id} className="p-3 bg-white border border-blue-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-mono font-bold text-slate-900 text-sm block">{ca.caNumber}</span>
                  <p className="text-slate-600 mt-0.5">
                    Tujuan: <b>{ca.destinationBank}</b> ({ca.destinationAccountNumber} a.n {ca.destinationAccountHolder})
                  </p>
                  <p className="text-[11px] text-slate-400">Pemohon: {ca.staffName} • {ca.purpose}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-extrabold text-emerald-700 text-sm">
                    {formatRupiah(ca.approvedAmount || ca.requestedAmount)}
                  </span>
                  <button
                    onClick={() => setFinanceModalCa(ca)}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-xs flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" /> Transfer Real Money
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FINANCE: INVESTOR DIVIDENDS & AGENT INCENTIVE WIDGET */}
      {isFinance && (
        <InvestorDividendsWidget />
      )}

      {/* 3 STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-xs text-slate-500 block mb-1">
            {isOperation ? 'Sisa Saldo Kas di Tangan' : 'Total CA Aktif Lapangan'}
          </span>
          <div className="text-xl font-extrabold font-mono text-slate-900">
            {isOperation 
              ? formatRupiah(activeDisbursedCA ? activeDisbursedCA.remainingAmount : 0)
              : formatRupiah(cashAdvances.filter(c => c.status === 'DISBURSED').reduce((s, c) => s + c.remainingAmount, 0))}
          </div>
          <div className="mt-2 text-[11px] text-slate-500">
            {isOperation 
              ? (activeDisbursedCA ? `Nomor: ${activeDisbursedCA.caNumber}` : 'Tidak ada CA aktif')
              : `${cashAdvances.filter(c => c.status === 'DISBURSED').length} CA aktif berjalan`}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-xs text-slate-500 block mb-1">Total Pembelian Pinang Tercatat</span>
          <div className="text-xl font-extrabold font-mono text-emerald-700">
            {purchases.reduce((s, p) => s + (p.totalNetWeightKg || 0), 0).toLocaleString('id-ID')} <span className="text-xs font-normal text-slate-500">kg</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500">
            Nilai: {formatRupiah(purchases.reduce((s, p) => s + p.totalPrice, 0))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-xs text-slate-500 block mb-1">Status Batas Pengajuan CA</span>
          <div className="text-xl font-extrabold font-mono text-slate-900">
            {cashAdvances.filter(c => c.status !== 'SETTLED' && c.status !== 'REJECTED').length} / 2 <span className="text-xs font-normal text-slate-500">Aktif</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500">
            Maksimal 2 CA sebelum wajib settle
          </div>
        </div>
      </div>

      {/* RECENT PURCHASES TABLE */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Aktivitas Transaksi Pembelian Terbaru
            </h3>
            <p className="text-xs text-slate-500">
              Pencatatan timbangan petani dengan lampiran nota, foto pinang & bukti pembayaran.
            </p>
          </div>
          <button
            onClick={() => setActiveView('purchases')}
            className="text-xs text-emerald-700 hover:text-emerald-800 font-bold"
          >
            Lihat Semua →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">No. Trx</th>
                <th className="py-2.5 px-3">Petani</th>
                <th className="py-2.5 px-3">Grade Pinang</th>
                <th className="py-2.5 px-3">Netto (kg)</th>
                <th className="py-2.5 px-3">Total Bayar</th>
                <th className="py-2.5 px-3">Metode</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {purchases.slice(0, 4).map(p => {
                const gradeLabel = p.items && p.items.length > 0 
                  ? p.items.map(it => it.gradeName || it.gradeCode).join(', ') 
                  : 'Multi-Grade';
                const totalKg = p.totalNetWeightKg || 0;

                return (
                  <tr key={p.id}>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{p.purchaseNumber}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{p.farmerName}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-700">{gradeLabel}</td>
                    <td className="py-2.5 px-3 font-mono font-bold">{totalKg.toLocaleString('id-ID')} kg</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">{formatRupiah(p.totalPrice)}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.paymentType === 'CASH' ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-blue-50 text-blue-800 border border-blue-200'}`}>
                        {p.paymentType}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADMIN OPERATION: REAL-TIME WAREHOUSE CONDITION & HISTORY */}
      {isOperation && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900">
                  Laporan Real Fisik Gudang (Sudah Kering, Siap Jual & Riwayat Harian)
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Update harian posisi gudang pasca pembelian & penjualan: stok kering, siap jual, sedang jemur, susut, dan kadar air.
              </p>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                onClick={() => setActiveView('inventory')}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
              >
                Lihat Riwayat Lengkap →
              </button>
              <button
                onClick={() => {
                  setEditingConditionReport(null);
                  setIsConditionModalOpen(true);
                }}
                className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
              >
                <Camera className="w-4 h-4" />
                <span>+ Input Update Harian</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sortedConditionReports.slice(0, 4).map((rep) => (
              <div 
                key={rep.id} 
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 transition-colors space-y-3 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono font-bold text-slate-900 text-sm">{rep.gradeName || rep.batchCode}</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] border border-amber-200">
                        Hari ke-{rep.dryingDay}/7
                      </span>
                      {rep.relatedSaleRef && (
                        <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 font-mono font-bold text-[10px] border border-indigo-200">
                          Pasca Jual: {rep.relatedSaleRef}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{rep.physicalLocation}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-slate-500 font-mono font-bold whitespace-nowrap">
                      {rep.reportDate}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingConditionReport(rep);
                        setIsConditionModalOpen(true);
                      }}
                      className="px-2 py-1 bg-white hover:bg-amber-100 text-slate-700 hover:text-amber-900 border border-slate-200 rounded-lg text-[10px] font-bold flex items-center gap-1"
                      title="Edit kondisi gudang"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>

                {/* Warehouse Stock Quantities Breakdown */}
                <div className="grid grid-cols-4 gap-1.5 bg-white p-2 rounded-lg border border-slate-200 text-center">
                  <div>
                    <span className="text-[9px] text-slate-400 uppercase block">Sudah Kering</span>
                    <span className="font-mono font-extrabold text-emerald-700 text-xs">{(rep.driedKg ?? 0).toLocaleString('id-ID')} kg</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 uppercase block">Siap Jual</span>
                    <span className="font-mono font-extrabold text-blue-700 text-xs">{(rep.readyToSellKg ?? 0).toLocaleString('id-ID')} kg</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 uppercase block">Jemur</span>
                    <span className="font-mono font-bold text-amber-700 text-xs">{(rep.dryingKg ?? 0).toLocaleString('id-ID')} kg</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 uppercase block">Susut</span>
                    <span className="font-mono font-bold text-slate-500 text-xs">{(rep.shrinkageKg ?? 0).toLocaleString('id-ID')} kg</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <img 
                    src={rep.photoUrl} 
                    alt="Kondisi Pinang" 
                    className="w-16 h-16 rounded-lg object-cover border border-slate-200 shadow-2xs flex-shrink-0" 
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="font-bold text-blue-700 flex items-center gap-1">
                        <Droplets className="w-3.5 h-3.5 text-blue-500" />
                        Kadar Air: {rep.moisturePercent}%
                      </span>
                      <span className="font-bold text-amber-700 flex items-center gap-1">
                        <Sun className="w-3.5 h-3.5 text-amber-500" />
                        {rep.weather.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 line-clamp-2">
                      {rep.qualityCondition}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px] text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <RotateCw className="w-3 h-3 text-emerald-600" />
                    <span className="line-clamp-1">{rep.turnoverStatus}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 whitespace-nowrap">
                    {rep.updatedByName || rep.reportedByName}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADMIN FINANCE: OPEX MONITORING SUMMARY CARD */}
      {isFinance && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-purple-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Beban Biaya Operasional (OPEX Non-Trading)
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Pencatatan karung goni 50kg, upah buruh jemur/kupas, armada truk Pelabuhan Talang Duku, dan sewa fasilitas.
              </p>
            </div>
            <button
              onClick={() => setActiveView('opex')}
              className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1"
            >
              <span>Buka Modul OPEX Lengkap →</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2 px-3">No. Trx</th>
                  <th className="py-2 px-3">Kategori Beban</th>
                  <th className="py-2 px-3">Peruntukan</th>
                  <th className="py-2 px-3">Sumber Modal Investor</th>
                  <th className="py-2 px-3">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {opexTransactions.slice(0, 3).map((opx) => (
                  <tr key={opx.id}>
                    <td className="py-2 px-3 font-mono font-bold text-slate-900">{opx.transactionNumber}</td>
                    <td className="py-2 px-3">
                      <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-bold text-[10px]">
                        {opx.category.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-slate-800">{opx.description}</td>
                    <td className="py-2 px-3 font-semibold text-emerald-800">{opx.investorSourceName}</td>
                    <td className="py-2 px-3 font-mono font-bold text-rose-600">
                      -{formatRupiah(opx.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FINANCE DISBURSE MODAL */}
      {financeModalCa && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-5 text-slate-800 shadow-2xl">
            <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-100">
              <Building className="w-5 h-5 text-blue-600" />
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Transfer Real Money (Admin Finance)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Eksekusi pencairan dana ke rekening tujuan kasir lapangan.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1.5 mb-3">
              <div className="flex justify-between">
                <span className="text-slate-500">Nomor CA:</span>
                <span className="font-mono font-bold text-slate-900">{financeModalCa.caNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Nominal:</span>
                <span className="font-mono font-bold text-emerald-700 text-sm">{formatRupiah(financeModalCa.approvedAmount || financeModalCa.requestedAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Bank & Rekening:</span>
                <span className="font-medium text-slate-800">{financeModalCa.destinationBank} - {financeModalCa.destinationAccountNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Atas Nama:</span>
                <span className="font-bold text-slate-900">{financeModalCa.destinationAccountHolder}</span>
              </div>
            </div>

            <div className="mb-4 text-xs">
              <label className="block font-semibold text-slate-700 mb-1">
                Nomor Referensi Transfer Bank (Real Money Reference) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={transferRef}
                onChange={(e) => setTransferRef(e.target.value)}
                placeholder="Contoh: TRF/BCA/261023/8891"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-mono text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                Nomor referensi bukti transfer resmi dari perbankan perusahaan ke rekening kasir.
              </p>
            </div>

            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => setFinanceModalCa(null)}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 font-semibold"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  disburseCashAdvance(financeModalCa.id, transferRef);
                  setFinanceModalCa(null);
                }}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold flex items-center gap-1 shadow-xs"
              >
                <Check className="w-4 h-4" />
                Konfirmasi Transfer Berhasil
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pinang Condition Report Modal (Create / Edit) */}
      <PinangConditionReportModal 
        isOpen={isConditionModalOpen} 
        onClose={() => {
          setIsConditionModalOpen(false);
          setEditingConditionReport(null);
        }} 
        editingReport={editingConditionReport}
      />
    </div>
  );
};
