import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Users, 
  DollarSign, 
  CheckCircle2, 
  Send, 
  AlertCircle, 
  UserCheck, 
  Briefcase, 
  CreditCard,
  Building,
  CheckSquare,
  Square,
  AlertTriangle,
  Clock,
  ArrowRight
} from 'lucide-react';

export const InvestorDividendsWidget: React.FC = () => {
  const { 
    currentUser, 
    investorSlots, 
    distributeInvestorDividends, 
    payAgentIncentive,
    payBreakContractRefund,
    formatRupiah 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'BAGI_HASIL' | 'INSENTIF_AGENT' | 'REFUND_BREAK'>('BAGI_HASIL');
  const [selectedSlotIds, setSelectedSlotIds] = useState<string[]>([]);
  const [confirmPaymentModal, setConfirmPaymentModal] = useState(false);
  const [payingIncentiveSlotId, setPayingIncentiveSlotId] = useState<string | null>(null);
  const [transferRefIncentive, setTransferRefIncentive] = useState('TRF/BNI/AGENT/001');

  // Break contract refund payment state
  const [payingBreakSlotId, setPayingBreakSlotId] = useState<string | null>(null);
  const [transferRefBreak, setTransferRefBreak] = useState('TRF/BCA/REFUND/001');

  const [feedback, setFeedback] = useState<string | null>(null);

  const isFinanceOrSuper = currentUser?.role === 'ADMIN_FINANCE' || currentUser?.role === 'SUPERUSER';
  if (!isFinanceOrSuper) return null;

  // Active slots
  const activeSlots = investorSlots.filter(s => s.status === 'ACTIVE');
  // Slots with unpaid agent incentives
  const unpaidAgentSlots = investorSlots.filter(s => s.status === 'ACTIVE' && s.agentIncentiveStatus === 'UNPAID' && (s.agentIncentiveAmount || 0) > 0);
  // Slots with approved break waiting for finance transfer (max 7 days SLA)
  const unpaidBreakSlots = investorSlots.filter(s => s.status === 'BREAK_APPROVED' && s.breakPaymentStatus === 'UNPAID');

  // Toggle selection
  const handleToggleSelect = (slotId: string) => {
    setSelectedSlotIds(prev => 
      prev.includes(slotId) ? prev.filter(id => id !== slotId) : [...prev, slotId]
    );
  };

  const handleSelectAll = () => {
    if (selectedSlotIds.length === activeSlots.length) {
      setSelectedSlotIds([]);
    } else {
      setSelectedSlotIds(activeSlots.map(s => s.id));
    }
  };

  const totalSelectedAmount = selectedSlotIds.length * 1200000;

  const handleExecutePayment = () => {
    if (selectedSlotIds.length === 0) return;
    const res = distributeInvestorDividends(selectedSlotIds);
    setFeedback(`Berhasil mendistribusikan Bagi Hasil ke ${res.count} slot investor senilai ${formatRupiah(res.totalAmount)}. Jurnal otomatis telah terbentuk.`);
    setSelectedSlotIds([]);
    setConfirmPaymentModal(false);
    setTimeout(() => setFeedback(null), 6000);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-emerald-600" />
            <h3 className="text-sm font-extrabold text-slate-900">
              Penyaluran Bagi Hasil Investor (Rp 1.200.000 / Slot) & Insentif Broker
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Pilih satu, beberapa, atau semua investor untuk transfer bagi hasil trip penjualan, serta eksekusi komisi agent.
          </p>
        </div>

        {/* Tab toggle */}
        <div className="flex items-center p-1 bg-slate-100 rounded-xl text-xs font-bold">
          <button
            onClick={() => setActiveTab('BAGI_HASIL')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'BAGI_HASIL' 
                ? 'bg-white text-emerald-800 shadow-2xs' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bagi Hasil Slot ({activeSlots.length})
          </button>
          <button
            onClick={() => setActiveTab('INSENTIF_AGENT')}
            className={`px-3 py-1.5 rounded-lg transition-all relative ${
              activeTab === 'INSENTIF_AGENT' 
                ? 'bg-white text-blue-800 shadow-2xs' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Insentif Agent Broker</span>
            {unpaidAgentSlots.length > 0 && (
              <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                {unpaidAgentSlots.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('REFUND_BREAK')}
            className={`px-3 py-1.5 rounded-lg transition-all relative ${
              activeTab === 'REFUND_BREAK' 
                ? 'bg-white text-rose-800 shadow-2xs' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Pengembalian Break Kontrak</span>
            {unpaidBreakSlots.length > 0 && (
              <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-bold animate-pulse">
                {unpaidBreakSlots.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Daily reminder banner for unpaid break refund */}
      {unpaidBreakSlots.length > 0 && (
        <div className="p-3.5 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-start sm:items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 animate-bounce mt-0.5 sm:mt-0" />
            <div>
              <span className="font-extrabold block text-rose-900 text-sm">
                REMINDER HARIAN: {unpaidBreakSlots.length} Pembayaran Pengembalian Break Kontrak Belum Ditransfer!
              </span>
              <span className="text-[11px] text-rose-800">
                Batas waktu transfer pengembalian dana 90% (Rp 18.000.000 / slot) maksimal 7 hari kerja sejak di-author.
              </span>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('REFUND_BREAK')}
            className="px-3.5 py-1.5 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 self-end sm:self-auto shadow-xs whitespace-nowrap"
          >
            <span>Lihat Antrean ({unpaidBreakSlots.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {feedback && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* TAB 1: BAGI HASIL MULTI-SELECT */}
      {activeTab === 'BAGI_HASIL' && (
        <div className="space-y-3">
          {/* Action & selection bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleSelectAll}
                className="flex items-center gap-1.5 font-bold text-slate-700 hover:text-slate-900 px-2 py-1 bg-white rounded-lg border border-slate-200"
              >
                {selectedSlotIds.length === activeSlots.length && activeSlots.length > 0 ? (
                  <CheckSquare className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400" />
                )}
                <span>Pilih Semua ({activeSlots.length})</span>
              </button>
              <span className="text-slate-600">
                Terpilih: <b>{selectedSlotIds.length} Slot</b> | Total Payout: <b className="text-emerald-700 font-mono text-sm">{formatRupiah(totalSelectedAmount)}</b>
              </span>
            </div>

            <button
              disabled={selectedSlotIds.length === 0}
              onClick={() => setConfirmPaymentModal(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl font-bold shadow-xs flex items-center gap-1.5 transition-all self-end sm:self-auto"
            >
              <Send className="w-4 h-4" />
              <span>Eksekusi Payment Bagi Hasil</span>
            </button>
          </div>

          {/* Table of active slots */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3 w-10 text-center">Pilih</th>
                  <th className="py-2.5 px-3">Nama Investor</th>
                  <th className="py-2.5 px-3">No. Kontrak Slot</th>
                  <th className="py-2.5 px-3 text-center">Jumlah Slot</th>
                  <th className="py-2.5 px-3 text-right">Modal Masuk</th>
                  <th className="py-2.5 px-3 text-right">Bagi Hasil / Slot</th>
                  <th className="py-2.5 px-3 text-center">Realisasi Trip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {activeSlots.map(slot => {
                  const isChecked = selectedSlotIds.includes(slot.id);
                  return (
                    <tr 
                      key={slot.id} 
                      onClick={() => handleToggleSelect(slot.id)}
                      className={`cursor-pointer transition-colors ${isChecked ? 'bg-emerald-50/70' : 'hover:bg-slate-50'}`}
                    >
                      <td className="py-2.5 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleSelect(slot.id)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-extrabold text-slate-900 block">{slot.investorName}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{slot.investorId}</span>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-semibold text-slate-700">
                        {slot.contractNumber}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-slate-900">
                        {slot.slotCount} Slot
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-800">
                        {formatRupiah(slot.totalInvestment)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-extrabold text-emerald-700">
                        Rp 1.200.000
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 font-bold text-[10px] border border-blue-200">
                          {slot.totalTripsCompleted} / {slot.monthlyTripQuota} Trip
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {activeSlots.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Belum ada slot investor aktif yang terdaftar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: INSENTIF AGENT BROKER */}
      {activeTab === 'INSENTIF_AGENT' && (
        <div className="space-y-3">
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Nama Agent Broker</th>
                  <th className="py-2.5 px-3">Investor yang Direkrut</th>
                  <th className="py-2.5 px-3 text-center">Rate Insentif</th>
                  <th className="py-2.5 px-3 text-right">Nominal Komisi</th>
                  <th className="py-2.5 px-3 text-center">Status Pembayaran</th>
                  <th className="py-2.5 px-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {investorSlots.filter(s => (s.agentIncentiveAmount || 0) > 0).map(slot => (
                  <tr key={slot.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3">
                      <span className="font-extrabold text-slate-900 block">{slot.agentName || 'Agent Mandiri'}</span>
                      <span className="text-[10px] text-slate-400 font-mono">ID: {slot.agentId || '-'}</span>
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">
                      {slot.investorName} ({slot.slotCount} Slot)
                    </td>
                    <td className="py-2.5 px-3 text-center font-bold text-blue-700">
                      {slot.agentIncentivePct || 3}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-extrabold text-slate-900">
                      {formatRupiah(slot.agentIncentiveAmount || 0)}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {slot.agentIncentiveStatus === 'PAID' ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold text-[10px]">
                          ✓ Sudah Dibayar
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 font-bold text-[10px]">
                          Menunggu Pembayaran
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {slot.agentIncentiveStatus === 'UNPAID' ? (
                        <button
                          onClick={() => setPayingIncentiveSlotId(slot.id)}
                          className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-2xs flex items-center gap-1 mx-auto"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Sudah Dibayar</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">Tuntas</span>
                      )}
                    </td>
                  </tr>
                ))}
                {investorSlots.filter(s => (s.agentIncentiveAmount || 0) > 0).length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      Tidak ada catatan komisi insentif agent broker.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: PENGEMBALIAN BREAK KONTRAK */}
      {activeTab === 'REFUND_BREAK' && (
        <div className="space-y-3">
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">ID & Nama Investor</th>
                  <th className="py-2.5 px-3">No. Kontrak</th>
                  <th className="py-2.5 px-3">Rekening Pencairan</th>
                  <th className="py-2.5 px-3 text-right">Pokok Investasi</th>
                  <th className="py-2.5 px-3 text-right text-rose-700">Pinalty (10%)</th>
                  <th className="py-2.5 px-3 text-right text-emerald-700">Dana Cair (90%)</th>
                  <th className="py-2.5 px-3 text-center">Status & SLA</th>
                  <th className="py-2.5 px-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {investorSlots.filter(s => 
                  ['BREAK_PENDING', 'BREAK_APPROVED', 'BREAK_PAID', 'BREAK_EARLY'].includes(s.status) || 
                  s.breakPaymentStatus === 'UNPAID' || 
                  s.breakPaymentStatus === 'PAID'
                ).map(slot => {
                  const totalLiability = slot.totalInvestment || (slot.slotCount * 20000000);
                  const penaltyAmt = slot.penaltyDeduction || (totalLiability * 0.1);
                  const refundAmt = slot.breakRefundAmount || (totalLiability - penaltyAmt);

                  return (
                    <tr key={slot.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3">
                        <span className="font-extrabold text-slate-900 block">{slot.investorName}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{slot.investorId}</span>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-semibold text-slate-700">
                        {slot.contractNumber || '-'}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-semibold text-slate-900 block">{slot.bankName || 'Bank Mandiri'}</span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {slot.accountNumber || '-'} a/n {slot.accountHolderName || slot.investorName}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-800">
                        {formatRupiah(totalLiability)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-600">
                        -{formatRupiah(penaltyAmt)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-extrabold text-emerald-700">
                        {formatRupiah(refundAmt)}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        {slot.breakPaymentStatus === 'PAID' ? (
                          <div>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold text-[10px] inline-block">
                              ✓ Sudah Ditransfer
                            </span>
                            <span className="block text-[10px] text-slate-400 font-mono mt-0.5">
                              {slot.breakPaymentRef || '-'}
                            </span>
                          </div>
                        ) : slot.status === 'BREAK_APPROVED' ? (
                          <div>
                            <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-300 font-bold text-[10px] inline-block">
                              Belum Ditransfer
                            </span>
                            <span className="block text-[10px] text-rose-600 font-semibold mt-0.5">
                              Maks. 7 Hari Kerja
                            </span>
                          </div>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 font-bold text-[10px] inline-block">
                            Menunggu Author
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        {slot.status === 'BREAK_APPROVED' && slot.breakPaymentStatus === 'UNPAID' ? (
                          <button
                            onClick={() => {
                              setPayingBreakSlotId(slot.id);
                              setTransferRefBreak(`TRF/BCA/REFUND/${Date.now().toString().slice(-4)}`);
                            }}
                            className="px-3 py-1.5 bg-rose-700 hover:bg-rose-800 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1 mx-auto"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Transfer Pokok (90%)</span>
                          </button>
                        ) : slot.breakPaymentStatus === 'PAID' ? (
                          <span className="text-[11px] text-emerald-700 font-bold">Lunas</span>
                        ) : (
                          <span className="text-[11px] text-slate-400">Pending Author</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {investorSlots.filter(s => 
                  ['BREAK_PENDING', 'BREAK_APPROVED', 'BREAK_PAID', 'BREAK_EARLY'].includes(s.status) || 
                  s.breakPaymentStatus === 'UNPAID' || 
                  s.breakPaymentStatus === 'PAID'
                ).length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      Tidak ada permohonan atau riwayat pengembalian modal break kontrak.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CONFIRM PAYMENT BAGI HASIL MODAL */}
      {confirmPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
          <div className="bg-white border border-emerald-200 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center gap-2.5 text-emerald-800">
              <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-200">
                <Send className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">Eksekusi Penyaluran Bagi Hasil</h3>
                <p className="text-[11px] text-slate-500 font-mono">Bagi Hasil Kemitraan Pinang</p>
              </div>
            </div>

            <p className="text-slate-700">
              Anda akan menyalurkan bagi hasil ke <strong>{selectedSlotIds.length} slot investor</strong> dengan total nilai <strong>{formatRupiah(totalSelectedAmount)}</strong>.
            </p>

            <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-200 space-y-1 text-[11px] text-emerald-950">
              <span className="font-bold block">Otomasi Sistem:</span>
              <p>1. Membentuk Jurnal: <b>Db Beban Bagi Hasil Kemitraan (5-1003) / Cr Kas Bank Operasional (1-1002)</b>.</p>
              <p>2. Mengirimkan notifikasi broadcast ke seluruh akun dan notifikasi khusus ke investor terpilih.</p>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setConfirmPaymentModal(false)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={handleExecutePayment}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-xs flex items-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Konfirmasi Payment</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM PAY AGENT INCENTIVE MODAL */}
      {payingIncentiveSlotId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
          <div className="bg-white border border-blue-200 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center gap-2.5 text-blue-800">
              <div className="p-2 bg-blue-50 rounded-xl border border-blue-200">
                <CreditCard className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">Pembayaran Komisi Agent Broker</h3>
                <p className="text-[11px] text-slate-500 font-mono">Realisasi Insentif</p>
              </div>
            </div>

            <p className="text-slate-700">
              Konfirmasi bahwa transfer komisi insentif broker telah diproses melalui bank.
            </p>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                No. Bukti Transfer Bank (Ref) *
              </label>
              <input
                type="text"
                required
                value={transferRefIncentive}
                onChange={(e) => setTransferRefIncentive(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-mono text-slate-900 font-bold text-xs"
              />
            </div>

            <div className="bg-blue-50/70 p-2.5 rounded-xl border border-blue-200 text-[11px] text-blue-950">
              <span className="font-bold block">Otomasi Akuntansi:</span>
              <p>Membentuk Jurnal Otomatis: <b>Db Biaya Insentif (5-1002) / Cr Kas Bank Operasional (1-1002)</b>.</p>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setPayingIncentiveSlotId(null)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  payAgentIncentive(payingIncentiveSlotId, transferRefIncentive);
                  setFeedback(`Komisi insentif broker berhasil ditandai Lunas! Jurnal biaya insentif telah terbentuk.`);
                  setPayingIncentiveSlotId(null);
                  setTimeout(() => setFeedback(null), 6000);
                }}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-xs flex items-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Konfirmasi Lunas</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM PAY BREAK CONTRACT REFUND MODAL */}
      {payingBreakSlotId && (() => {
        const targetSlot = investorSlots.find(s => s.id === payingBreakSlotId);
        const totalLiability = targetSlot ? (targetSlot.totalInvestment || (targetSlot.slotCount * 20000000)) : 20000000;
        const penaltyAmt = targetSlot?.penaltyDeduction || (totalLiability * 0.1);
        const refundAmt = targetSlot?.breakRefundAmount || (totalLiability - penaltyAmt);

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
            <div className="bg-white border border-rose-200 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4 text-xs">
              <div className="flex items-center gap-2.5 text-rose-800">
                <div className="p-2 bg-rose-50 rounded-xl border border-rose-200">
                  <CreditCard className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">Transfer Pengembalian Break Kontrak</h3>
                  <p className="text-[11px] text-slate-500 font-mono">Batas Waktu Maks. 7 Hari Kerja</p>
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">ID & Nama Investor:</span>
                  <span className="font-extrabold text-slate-900">{targetSlot?.investorName} ({targetSlot?.investorId})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Rekening Tujuan:</span>
                  <span className="font-bold text-slate-900 font-mono">
                    {targetSlot?.bankName || 'Bank Mandiri'} - {targetSlot?.accountNumber || '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Atas Nama:</span>
                  <span className="font-semibold text-slate-900">{targetSlot?.accountHolderName || targetSlot?.investorName}</span>
                </div>
                <div className="border-t border-slate-200 pt-1.5 flex justify-between">
                  <span className="text-slate-500">Pokok Investasi:</span>
                  <span className="font-bold text-slate-800 font-mono">{formatRupiah(totalLiability)}</span>
                </div>
                <div className="flex justify-between text-rose-600">
                  <span>Potongan Penalti (10%):</span>
                  <span className="font-bold font-mono">-{formatRupiah(penaltyAmt)}</span>
                </div>
                <div className="border-t border-slate-200 pt-1.5 flex justify-between text-emerald-800 text-sm font-extrabold">
                  <span>Dana Cair Transfer (90%):</span>
                  <span className="font-mono">{formatRupiah(refundAmt)}</span>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  No. Bukti Referensi Transfer Bank *
                </label>
                <input
                  type="text"
                  required
                  value={transferRefBreak}
                  onChange={(e) => setTransferRefBreak(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-mono text-slate-900 font-bold text-xs"
                />
              </div>

              <div className="bg-rose-50/70 p-3 rounded-xl border border-rose-200 space-y-1 text-[11px] text-rose-950">
                <span className="font-extrabold block">Otomasi Akuntansi (Double-Entry General Ledger):</span>
                <p>1. <b>Db Kewajiban Jangka Pendek (2-1001)</b> : {formatRupiah(totalLiability)} (Kewajiban)</p>
                <p>2. <b>Cr Kas Bank Operasional (1-1002)</b> : {formatRupiah(refundAmt)} (Asset)</p>
                <p>3. <b>Cr Pendapatan Pinalty (4-2001)</b> : {formatRupiah(penaltyAmt)} (Pendapatan)</p>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  onClick={() => setPayingBreakSlotId(null)}
                  className="px-3.5 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-lg"
                >
                  Batal
                </button>
                <button
                  onClick={() => {
                    payBreakContractRefund(payingBreakSlotId, transferRefBreak);
                    setFeedback(`Pengembalian modal break kontrak investor ${targetSlot?.investorName} (${formatRupiah(refundAmt)}) berhasil diproses! Jurnal otomatis telah diposting.`);
                    setPayingBreakSlotId(null);
                    setTimeout(() => setFeedback(null), 6000);
                  }}
                  className="px-4 py-1.5 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-lg shadow-xs flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Konfirmasi Pembayaran Pengembalian</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
