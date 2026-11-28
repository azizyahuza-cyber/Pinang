import React, { useState } from 'react';
import { useApp, SIMULATED_TODAY } from '../context/AppContext';
import { 
  CheckCircle2, 
  AlertTriangle, 
  Scale, 
  Sun, 
  Truck, 
  TrendingUp, 
  ShieldCheck, 
  Plus, 
  X,
  FileCheck,
  BadgeAlert,
  Clock,
  Info
} from 'lucide-react';
import { ReportHeader } from './ReportHeader';
import { ElectronicContractModal } from './ElectronicContractModal';

export const InvestorDashboard: React.FC = () => {
  const { 
    currentUser, 
    investorSlots, 
    operationalTrips, 
    buySlot, 
    requestBreakContract,
    formatRupiah 
  } = useApp();

  const isInvestorRole = currentUser?.role === 'INVESTOR';
  const myInvestorId = currentUser?.investorId || 'INV-9012-0001-001';

  // Selected investor slot (if superuser, can switch between investors)
  const [selectedInvId, setSelectedInvId] = useState(myInvestorId);
  const activeSlot = investorSlots.find(s => s.investorId === (isInvestorRole ? myInvestorId : selectedInvId)) || investorSlots[0];

  // Modals
  const [showBuySlotModal, setShowBuySlotModal] = useState(false);
  const [newSlotsToBuy, setNewSlotsToBuy] = useState(1);
  const [showContractModal, setShowContractModal] = useState(false);

  // Break Contract Modal & State
  const [showBreakModal, setShowBreakModal] = useState(false);
  const [breakFeedback, setBreakFeedback] = useState<string | null>(null);

  // Operational trips (default October 2026, strictly max 3 trips displayed per rule)
  const currentMonthTrips = operationalTrips
    .filter(t => t.periodMonth === '2026-10')
    .slice(0, 3); // STRICT RULE: Only 3 trips per month displayed

  // Calculations for this slot
  const slotCount = activeSlot ? activeSlot.slotCount : 1;
  const totalInvested = slotCount * 20_000_000;
  const monthlyProfitQuota = slotCount * 3_600_000; // 3 trip x 1.2jt per slot
  const profitPerTrip = slotCount * 1_200_000;
  const totalContractTrips = 12; // 4 months x 3 trips
  const tripsCompleted = activeSlot ? activeSlot.totalTripsCompleted : 0;
  const remainingTrips = Math.max(0, totalContractTrips - tripsCompleted);
  const totalProfitEarned = tripsCompleted * profitPerTrip;

  const handleBuySlotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    buySlot(
      activeSlot ? activeSlot.investorId : myInvestorId, 
      activeSlot ? activeSlot.investorName : (currentUser?.name || 'Investor'), 
      newSlotsToBuy
    );
    setShowBuySlotModal(false);
  };

  const handleExecuteBreak = () => {
    if (!activeSlot) return;
    const res = requestBreakContract(activeSlot.id, 'Pengajuan Break Kontrak Dini oleh Investor');
    if (res.success) {
      setBreakFeedback(res.message);
    }
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'ACTIVE':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">Aktif</span>;
      case 'BREAK_PENDING':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">Menunggu Author Break Kontrak</span>;
      case 'BREAK_APPROVED':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-900 border border-blue-300">Break Disetujui (Menunggu Transfer Finance Maks. 7 Hari Kerja)</span>;
      case 'BREAK_PAID':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-900 border border-purple-300">Break Selesai (Dana Dikembalikan)</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-800">{status || 'Aktif'}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Official Top Report Header */}
      <ReportHeader 
        documentTitle="PORTOFOLIO KEMITRAAN SLOT & MONITORING TRIP OPERASIONAL"
        documentSubtitle="Program Kemitraan Pinang Betara: Rp 20jt/Slot • Kontrak 4 Bulan • Kuota 3 Trip/Bulan @ Rp 1.2jt"
        referenceNumber={`SLOT-${activeSlot ? activeSlot.investorId : 'INV-001'}`}
        date="23 Oktober 2026"
      />

      {/* Break Contract Alert Notice if break is pending or approved */}
      {activeSlot?.status === 'BREAK_PENDING' && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 flex items-start gap-3 text-xs shadow-xs">
          <Clock className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-extrabold text-sm block text-amber-900">
              Permohonan Break Kontrak Sedang Dalam Proses Otorisasi (Author)
            </span>
            <p>
              Permohonan pemutusan dini (10% penalti) untuk slot kemitraan ini telah terkirim ke antrean Direksi dan Manajemen. Memerlukan persetujuan salah satu dari <strong>Admin Finance</strong>, <strong>Admin Operation</strong>, atau <strong>Super User</strong>.
            </p>
          </div>
        </div>
      )}

      {activeSlot?.status === 'BREAK_APPROVED' && (
        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-300 text-blue-950 flex items-start gap-3 text-xs shadow-xs">
          <Clock className="w-5 h-5 text-blue-700 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-extrabold text-sm block text-blue-900">
              Break Kontrak Disetujui: Menunggu Pembayaran Transfer Pengembalian Dana
            </span>
            <p>
              Break kontrak telah di-author resmi oleh Direksi. Admin Finance sedang memproses transfer pengembalian modal 90% (<strong>{formatRupiah(activeSlot.totalInvestment * 0.9)}</strong>) ke rekening Anda dalam batas waktu maksimal <strong>7 hari kerja</strong>.
            </p>
          </div>
        </div>
      )}

      {activeSlot?.status === 'BREAK_PAID' && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 flex items-start gap-3 text-xs shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-extrabold text-sm block text-emerald-900">
              Pengembalian Dana Break Kontrak Telah Lunas Ditransfer
            </span>
            <p>
              Dana pengembalian pokok 90% sebesar <strong>{formatRupiah(activeSlot.totalInvestment * 0.9)}</strong> telah sukses ditransfer ke rekening bank terdaftar Anda pada {activeSlot.breakPaymentDate || SIMULATED_TODAY} (Ref: {activeSlot.breakPaymentRef || 'TRF/REFUND'}). Terima kasih atas kemitraan Anda.
            </p>
          </div>
        </div>
      )}

      {/* Investor Profile & Slot Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-300">
              {isInvestorRole ? 'Akun Investor Terverifikasi' : 'Monitoring Multi-Investor'}
            </span>
            <span className="text-xs font-bold text-slate-700 font-mono">
              ID: {activeSlot ? activeSlot.investorId : myInvestorId}
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            {activeSlot ? activeSlot.investorName : (currentUser?.name || 'Investor')} {activeSlot ? `(${slotCount} Slot Kemitraan)` : ''}
          </h2>
          <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
            <span>Kontrak: <b>{activeSlot?.contractStartDate || '-'} s/d {activeSlot?.contractEndDate || '-'}</b></span>
            <span>•</span>
            <span className="flex items-center gap-1">Status: {getStatusBadge(activeSlot?.status)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isInvestorRole && (
            <select
              value={selectedInvId}
              onChange={(e) => setSelectedInvId(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
            >
              {investorSlots.map(s => (
                <option key={s.id} value={s.investorId}>{s.investorName} ({s.slotCount} Slot) - {s.investorId}</option>
              ))}
            </select>
          )}

          {/* Tombol Lihat Kontrak Elektronik (3 TTD Resmi) */}
          {activeSlot && (
            <button
              onClick={() => setShowContractModal(true)}
              className="px-3.5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all"
              title="Lihat dan Cetak Surat Perjanjian Kontrak Elektronik Resmi (3 TTD Pejabat)"
            >
              <FileCheck className="w-4 h-4 text-emerald-300" />
              <span>Lihat Kontrak Elektronik</span>
            </button>
          )}

          {/* Tombol Beli Slot Online */}
          <button
            onClick={() => setShowBuySlotModal(true)}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>+ Beli Slot Online</span>
          </button>

          {/* Tombol Break Kontrak */}
          {activeSlot && activeSlot.status === 'ACTIVE' && (
            <button
              onClick={() => {
                setBreakFeedback(null);
                setShowBreakModal(true);
              }}
              className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span>Break Kontrak</span>
            </button>
          )}
        </div>
      </div>

      {/* If No Slots are Active */}
      {!activeSlot ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4 shadow-xs">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-base font-extrabold text-slate-900">
              Belum Ada Slot Kemitraan Aktif
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Daftarkan diri Anda untuk ikut serta dalam permodalan komoditas pinang Betara Jambi. 1 Slot senilai Rp 20.000.000 dengan kontrak 4 bulan dan pembagian hasil Rp 1.200.000 / trip (Maks. 3 trip/bulan).
            </p>
          </div>
          <button
            onClick={() => setShowBuySlotModal(true)}
            className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Ajukan Pembelian Slot Sekarang</span>
          </button>
        </div>
      ) : (
        <>
          {/* 4 STAT CARDS BASED ON RULE (20JT/SLOT, 4 BULAN, 3 TRIP/BULAN @ 1.2JT) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Total Nilai Investasi Slot */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
              <span className="text-xs text-slate-500 block mb-1">Total Nilai Investasi ({slotCount} Slot)</span>
              <div className="text-2xl font-extrabold font-mono text-slate-900">
                {formatRupiah(totalInvested)}
              </div>
              <div className="mt-2 text-[11px] text-slate-500 flex justify-between items-center">
                <span>Nilai: Rp 20.000.000 / Slot</span>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              </div>
            </div>

            {/* Card 2: Kuota Bulanan (Maks 3 Trip / Bulan) */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
              <span className="text-xs text-slate-500 block mb-1">Kuota Per Bulan (Maks. 3 Trip)</span>
              <div className="text-2xl font-extrabold font-mono text-blue-700">
                3 Trip <span className="text-xs font-normal text-slate-500">/ Bulan</span>
              </div>
              <div className="mt-2 text-[11px] text-slate-500 flex justify-between items-center">
                <span>Bagi Hasil Bulanan:</span>
                <span className="font-bold text-blue-700">{formatRupiah(monthlyProfitQuota)}</span>
              </div>
            </div>

            {/* Card 3: Bagi Hasil Per Trip */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
              <span className="text-xs text-slate-500 block mb-1">Bagi Hasil Per Trip</span>
              <div className="text-2xl font-extrabold font-mono text-emerald-700">
                {formatRupiah(profitPerTrip)}
              </div>
              <div className="mt-2 text-[11px] text-slate-500 flex justify-between items-center">
                <span>Total 4 Bulan (12 Trip):</span>
                <span className="font-bold text-emerald-700">{formatRupiah(slotCount * 14_400_000)}</span>
              </div>
            </div>

            {/* Card 4: Total Dividen Diterima Berjalan */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
              <span className="text-xs text-slate-500 block mb-1">Bagi Hasil Diterima (Realisasi)</span>
              <div className="text-2xl font-extrabold font-mono text-purple-700">
                {formatRupiah(totalProfitEarned)}
              </div>
              <div className="mt-2 text-[11px] text-slate-500 flex justify-between items-center">
                <span>Progress Trip Kontrak:</span>
                <span className="font-bold text-purple-800">{tripsCompleted} dari {totalContractTrips} Trip</span>
              </div>
            </div>
          </div>

          {/* OPERATIONAL TRIPS MONITORING (ONLY 3 TRIPS PER MONTH DISPLAYED) */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <Truck className="w-4 h-4 text-emerald-700" />
                  <span>Monitoring Realisasi Kuota 3 Trip Bulan Ini (Oktober 2026)</span>
                </h3>
                <p className="text-slate-500 text-xs">
                  Sesuai aturan kemitraan, kuota maksimal 3 trip operasional per bulan kalender.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-bold text-[10px]">
                {currentMonthTrips.length} dari 3 Trip Berjalan
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {currentMonthTrips.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  Belum ada aktivitas trip operasional pada periode ini.
                </div>
              ) : (
                currentMonthTrips.map((trip) => (
                  <div key={trip.id} className="p-4 sm:p-5 space-y-3 hover:bg-slate-50/50 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-mono font-bold text-xs">
                          {trip.tripCode}
                        </span>
                        <span className="font-bold text-slate-900 text-sm">Trip #{trip.tripNumberInMonth}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          trip.status === 'SELESAI' ? 'bg-emerald-100 text-emerald-800' :
                          trip.status === 'PENJUALAN' ? 'bg-blue-100 text-blue-800' :
                          trip.status === 'PENGOLAHAN' ? 'bg-amber-100 text-amber-800' :
                          'bg-slate-100 text-slate-800'
                        }`}>
                          Tahap: {trip.status}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="text-slate-400 text-[10px] block">Imbal Bagi Hasil Trip:</span>
                        <span className="font-mono font-extrabold text-emerald-700 text-sm">{formatRupiah(profitPerTrip)}</span>
                      </div>
                    </div>

                    {/* 3 Step Progress Bar */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
                      {/* Step 1: Pembelian */}
                      <div className={`p-3 rounded-xl border ${
                        trip.purchaseStage.status === 'COMPLETED' ? 'bg-emerald-50/70 border-emerald-200' : 'bg-slate-50 border-slate-200'
                      }`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-slate-900 flex items-center gap-1">
                            <Scale className="w-3.5 h-3.5 text-emerald-700" /> 1. Pembelian Pinang
                          </span>
                          <span className="text-[10px] font-bold text-emerald-700">{trip.purchaseStage.status}</span>
                        </div>
                        <p className="text-[11px] text-slate-600">Volume: <strong>{trip.purchaseStage.volumeKg} kg</strong></p>
                        <p className="text-[10px] text-slate-400 truncate">{trip.purchaseStage.farmerNames.join(', ')}</p>
                      </div>

                      {/* Step 2: Pengolahan & Jemur SLA */}
                      <div className={`p-3 rounded-xl border ${
                        trip.processingStage.status === 'IN_PROGRESS' || trip.processingStage.status === 'COMPLETED'
                          ? 'bg-amber-50/70 border-amber-200' 
                          : 'bg-slate-50 border-slate-200'
                      }`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-slate-900 flex items-center gap-1">
                            <Sun className="w-3.5 h-3.5 text-amber-600" /> 2. Jemur SLA (7 Hari)
                          </span>
                          <span className="text-[10px] font-bold text-amber-800">Hari ke-{trip.processingStage.dryingDay}/7</span>
                        </div>
                        <p className="text-[11px] text-slate-600">Kadar Air: <strong>{trip.processingStage.moisturePct}% (Target ≤13%)</strong></p>
                        <p className="text-[10px] text-slate-400 truncate">{trip.processingStage.location}</p>
                      </div>

                      {/* Step 3: Penjualan & Bagi Hasil */}
                      <div className={`p-3 rounded-xl border ${
                        trip.salesStage.status === 'COMPLETED' ? 'bg-blue-50/70 border-blue-200' : 'bg-slate-50 border-slate-200'
                      }`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-slate-900 flex items-center gap-1">
                            <TrendingUp className="w-3.5 h-3.5 text-blue-700" /> 3. Penjualan & Dividen
                          </span>
                          <span className="text-[10px] font-bold text-blue-700">{trip.salesStage.status}</span>
                        </div>
                        <p className="text-[11px] text-slate-600">Buyer: <strong>{trip.salesStage.buyerName || 'Dalam Proses'}</strong></p>
                        <p className="text-[10px] text-emerald-700 font-bold">
                          {trip.salesStage.dividendDistributed ? '✓ Dividen Ditransfer' : 'Menunggu Pelunasan Buyer'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {/* MODAL BELI SLOT ONLINE (SCROLLABLE & RESPONSIVE SCREEN - AGENT SELECTION REMOVED FOR INVESTOR) */}
      {showBuySlotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl text-xs space-y-4 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800">
                  <Plus className="w-5 h-5" />
                </span>
                <h3 className="text-base font-extrabold text-slate-900">
                  Pengajuan Pembelian Slot Kemitraan Online
                </h3>
              </div>
              <button onClick={() => setShowBuySlotModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBuySlotSubmit} className="space-y-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Nama Lengkap Investor (Sesuai Akun)
                </label>
                <input
                  type="text"
                  disabled
                  value={activeSlot ? activeSlot.investorName : (currentUser?.name || '')}
                  className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-800 font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  ID Investor
                </label>
                <input
                  type="text"
                  disabled
                  value={activeSlot ? activeSlot.investorId : myInvestorId}
                  className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-800 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Jumlah Slot Kemitraan yang Diajukan:
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={newSlotsToBuy}
                    onChange={(e) => setNewSlotsToBuy(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-24 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold font-mono text-center text-sm"
                  />
                  <span className="text-slate-500 font-medium">Slot (@ Rp 20.000.000 per slot)</span>
                </div>
              </div>

              {/* Ringkasan Biaya */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 font-sans">
                <div className="flex justify-between font-extrabold text-slate-900 text-sm">
                  <span>Total Nilai Investasi ({newSlotsToBuy} Slot):</span>
                  <span className="font-mono text-emerald-700">{formatRupiah(newSlotsToBuy * 20_000_000)}</span>
                </div>
                <div className="flex justify-between text-slate-600 text-[11px]">
                  <span>Tenor Kontrak:</span>
                  <span className="font-bold">4 Bulan Penuh</span>
                </div>
                <div className="flex justify-between text-slate-600 text-[11px]">
                  <span>Estimasi Bagi Hasil Bulanan (Maks. 3 Trip):</span>
                  <span className="font-mono font-bold text-blue-700">{formatRupiah(newSlotsToBuy * 3_600_000)} / bulan</span>
                </div>
              </div>

              {/* Notice of Dual Authorization */}
              <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-amber-900 space-y-1 text-[11px]">
                <strong className="block flex items-center gap-1 font-bold">
                  <BadgeAlert className="w-3.5 h-3.5 text-amber-700" />
                  Alur Persetujuan & Legalitas:
                </strong>
                <p>
                  Pengajuan ini wajib di-author (disetujui) oleh <strong>Super User</strong> atau <strong>Admin Finance</strong>. Setelah disetujui, Surat Perjanjian Kontrak Elektronik resmi berkop PT AYAH AGRO NUSANTARA dengan 3 tanda tangan pejabat perseroan akan otomatis terbit.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowBuySlotModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Kirim Pengajuan Beli Slot</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL BREAK KONTRAK (STRICT 10% PENALTY, AUTHOR REQUIRED BY FIN/OP/SUPER) */}
      {showBreakModal && activeSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl text-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-rose-700">
                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                <h3 className="text-base font-extrabold text-slate-900">
                  Break Kontrak Kemitraan (Penalti 10%)
                </h3>
              </div>
              <button onClick={() => setShowBreakModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 text-rose-950 space-y-2">
              <span className="font-extrabold block text-xs">Ketentuan Resmi Pengakhiran Lebih Awal (Break):</span>
              <ul className="list-disc pl-4 space-y-1 text-[11px] leading-relaxed">
                <li>
                  Dikenakan potongan penalti pemutusan sebesar <strong>10% dari modal investasi ({formatRupiah(activeSlot.totalInvestment * 0.10)})</strong>.
                </li>
                <li>
                  Pengajuan ini wajib di-author oleh <strong>Admin Finance</strong>, <strong>Admin Operation</strong>, atau <strong>Super User</strong>.
                </li>
                <li>
                  Setelah salah satu pihak meng-author, seluruh user akan menerima notifikasi resmi bahwa investor ID <strong>{activeSlot.investorId}</strong> telah melakukan break kontrak.
                </li>
                <li>
                  Admin Finance akan memproses transfer pengembalian dana 90% (<strong>{formatRupiah(activeSlot.totalInvestment * 0.90)}</strong>) dalam waktu maksimal <strong>7 hari kerja</strong>.
                </li>
              </ul>
            </div>

            {/* Rincian Angka */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">ID & Nama Investor:</span>
                <span className="font-bold text-slate-900">{activeSlot.investorId} - {activeSlot.investorName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Modal Disetor ({activeSlot.slotCount} Slot):</span>
                <span className="font-mono font-bold text-slate-900">{formatRupiah(activeSlot.totalInvestment)}</span>
              </div>
              <div className="flex justify-between text-rose-700">
                <span>Potongan Denda Penalti (10%):</span>
                <span className="font-mono font-bold">-{formatRupiah(activeSlot.totalInvestment * 0.10)}</span>
              </div>
              <div className="flex justify-between font-extrabold text-sm text-emerald-800 pt-2 border-t border-slate-200">
                <span>Pengembalian Dana Pokok (90%):</span>
                <span className="font-mono">{formatRupiah(activeSlot.totalInvestment * 0.90)}</span>
              </div>
            </div>

            {breakFeedback && (
              <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-900 space-y-1">
                <span className="font-bold block flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Pengajuan Break Kontrak Berhasil Dikirim!
                </span>
                <p>{breakFeedback}</p>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowBreakModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold"
              >
                {breakFeedback ? 'Selesai' : 'Batal'}
              </button>
              {!breakFeedback && (
                <button
                  type="button"
                  onClick={handleExecuteBreak}
                  className="px-5 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-xs"
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>Konfirmasi Pengajuan Break (Penalti 10%)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ELECTRONIC LEGAL CONTRACT MODAL */}
      {showContractModal && activeSlot && (
        <ElectronicContractModal
          slot={activeSlot}
          onClose={() => setShowContractModal(false)}
        />
      )}

    </div>
  );
};
