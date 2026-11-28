import React, { useState } from 'react';
import { useApp, SIMULATED_TODAY } from '../context/AppContext';
import { 
  Wallet, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertTriangle, 
  FileSpreadsheet, 
  FileText, 
  Send, 
  ArrowRight,
  Upload, 
  Trash2, 
  Paperclip,
  Check,
  Building,
  CreditCard,
  User,
  ShieldCheck,
  Eye,
  Printer,
  X
} from 'lucide-react';
import { CashAdvance, Attachment } from '../types';
import { exportToExcel, exportToPdf } from '../utils/exportUtils';
import { Pagination } from './Pagination';
import { ReportHeader } from './ReportHeader';

export const CashAdvanceModule: React.FC = () => {
  const { 
    currentUser, 
    cashAdvances, 
    canRequestNewCA, 
    generateNextCANumber, 
    requestCashAdvance, 
    approveCashAdvance, 
    rejectCashAdvance, 
    disburseCashAdvance, 
    settleCashAdvance, 
    deleteCashAdvance,
    calculateAgingDays, 
    formatRupiah
  } = useApp();

  const [activeTab, setActiveTab] = useState<'list' | 'request' | 'settlement'>('list');

  // Request CA Form States
  const [reqDate, setReqDate] = useState(SIMULATED_TODAY);
  const [purpose, setPurpose] = useState('Talangan tunai serap pinang basah panen raya 5 ton di kelompok tani Betara.');
  const [amount, setAmount] = useState('30000000');
  const [destBank, setDestBank] = useState('Bank BRI');
  const [destAccountNo, setDestAccountNo] = useState('0039-01-004819-50-8');
  const [destAccountHolder, setDestAccountHolder] = useState('Rudi Hartono (Kasir Lapangan)');
  const [notes, setNotes] = useState('Untuk pembayaran langsung ke petani tunai di kebun Serdang Jaya.');
  const [targetRegion, setTargetRegion] = useState('Kecamatan Betara, Tanjung Jabung Barat');

  // Detail Modal & Pagination States
  const [selectedCaForDetail, setSelectedCaForDetail] = useState<CashAdvance | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Finance Disbursement States
  const [financeModalCa, setFinanceModalCa] = useState<CashAdvance | null>(null);
  const [financeRef, setFinanceRef] = useState('TRF/REAL/261013/0089');

  // Settlement Form States
  const [selectedCaIdForSettle, setSelectedCaIdForSettle] = useState<string>('');
  const [returnedCash, setReturnedCash] = useState<string>('0');
  const [settleNotes, setSettleNotes] = useState('Sisa dana tunai telah diserahkan dan ditransfer kembali ke kasir pusat.');
  const [settleAttachments, setSettleAttachments] = useState<Attachment[]>([
    {
      id: 'att-set-1',
      name: 'nota_pembelian_lengkap_betara.pdf',
      fileType: 'PDF',
      url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80',
      sizeKb: 1240,
      uploadedAt: '13/10/2026 14:00'
    },
    {
      id: 'att-set-2',
      name: 'bukti_transfer_sisa_dana_ke_kantor.jpg',
      fileType: 'JPG',
      url: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800&auto=format&fit=crop&q=80',
      sizeKb: 650,
      uploadedAt: '13/10/2026 14:05'
    }
  ]);
  const [newAttName, setNewAttName] = useState('');
  const [newAttType, setNewAttType] = useState<'PDF' | 'JPG' | 'JPEG' | 'PNG' | 'TIF'>('JPG');

  // Superuser Action States
  const [rejectModalCa, setRejectModalCa] = useState<CashAdvance | null>(null);
  const [rejectionReason, setRejectionReason] = useState('Perlu penyesuaian anggaran serap panen.');

  const checkCA = canRequestNewCA();
  const nextGeneratedCANumber = generateNextCANumber(reqDate);

  // Handle Request CA Submit
  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      alert('Nominal harus lebih dari 0.');
      return;
    }

    const res = requestCashAdvance({
      date: reqDate,
      purpose,
      requestedAmount: numAmount,
      destinationBank: destBank,
      destinationAccountNumber: destAccountNo,
      destinationAccountHolder: destAccountHolder,
      notes,
      targetRegion
    });

    if (res.success) {
      alert(res.message);
      setActiveTab('list');
    } else {
      alert(res.message);
    }
  };

  // Add Dynamic Attachment
  const handleAddAttachment = () => {
    if (!newAttName.trim()) {
      alert('Harap isi nama file dokumen pendukung.');
      return;
    }
    const newAtt: Attachment = {
      id: `att-${Date.now()}`,
      name: newAttName.endsWith(`.${newAttType.toLowerCase()}`) ? newAttName : `${newAttName}.${newAttType.toLowerCase()}`,
      fileType: newAttType,
      url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80',
      sizeKb: Math.floor(Math.random() * 800) + 400,
      uploadedAt: new Date().toLocaleDateString('id-ID')
    };
    setSettleAttachments(prev => [...prev, newAtt]);
    setNewAttName('');
  };

  const handleRemoveAttachment = (id: string) => {
    setSettleAttachments(prev => prev.filter(a => a.id !== id));
  };

  // Settle Submit
  const handleSettleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCaIdForSettle) {
      alert('Pilih Cash Advance yang ingin diselesaikan.');
      return;
    }
    if (settleAttachments.length === 0) {
      alert('Wajib melampirkan minimal 1 dokumen pendukung (nota/kuitansi/bukti transfer).');
      return;
    }

    settleCashAdvance(
      selectedCaIdForSettle, 
      parseFloat(returnedCash) || 0, 
      settleNotes, 
      settleAttachments
    );

    alert('Cash Advance berhasil diselesaikan (Settled)!');
    setActiveTab('list');
  };

  // Export CA data to Excel
  const handleExportExcel = () => {
    const data = cashAdvances.map(ca => ({
      'Nomor CA': ca.caNumber,
      'Tanggal': ca.date,
      'Pemohon': ca.staffName,
      'Peruntukan': ca.purpose,
      'Nominal Diajukan (Rp)': ca.requestedAmount,
      'Nominal Disetujui (Rp)': ca.approvedAmount || ca.requestedAmount,
      'Bank Tujuan': ca.destinationBank,
      'No Rekening': ca.destinationAccountNumber,
      'Nama Pemilik': ca.destinationAccountHolder,
      'Status': ca.status,
      'Tgl Dicairkan': ca.disbursedDate || '-',
      'Realisasi Pembelian (Rp)': ca.realizedAmount,
      'Sisa Dana (Rp)': ca.remainingAmount,
      'Aging Hari': calculateAgingDays(ca.disbursedDate)
    }));
    exportToExcel(data, `Laporan_Cash_Advance_${SIMULATED_TODAY}`);
  };

  // Export CA data to PDF
  const handleExportPdf = () => {
    const columns = ['No. CA', 'Tgl', 'Pemohon', 'Nominal', 'Status', 'Tgl Cair', 'Aging', 'Sisa Saldo'];
    const rows = cashAdvances.map(ca => [
      ca.caNumber,
      ca.date,
      ca.staffName.split(' ')[0],
      formatRupiah(ca.approvedAmount || ca.requestedAmount),
      ca.status,
      ca.disbursedDate || '-',
      `${calculateAgingDays(ca.disbursedDate)} Hari`,
      formatRupiah(ca.remainingAmount)
    ]);
    exportToPdf(
      'Laporan Monitoring Cash Advance (CA)', 
      'Rekonsiliasi Dana Talangan Lapangan Perkebunan Pinang Betara Jambi',
      columns, 
      rows, 
      `Laporan_CA_${SIMULATED_TODAY}`
    );
  };

  const selectedCaForSettleObj = cashAdvances.find(c => c.id === selectedCaIdForSettle);

  return (
    <div className="space-y-6">
      {/* Official Top Report Header */}
      <ReportHeader 
        documentTitle="MODUL CASH ADVANCE & SETTLEMENT OPERASIONAL"
        documentSubtitle="Otorisasi Kas Talangan Petani, Transfer Real Money Finance & Pertanggungjawaban Nota"
        referenceNumber="CA-MOD-2026-01"
        date="23 Oktober 2026"
      />

      {/* Module Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Modul Manajemen Kas Talangan
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Cash Advance (CA) & Settlement
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Otorisasi persetujuan Owner, eksekusi transfer real money Finance, dan pertanggungjawaban nota lapangan.
          </p>
        </div>

        {/* Action buttons & Export */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Ekspor Excel</span>
          </button>
          <button
            onClick={handleExportPdf}
            className="px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <FileText className="w-4 h-4 text-slate-600" />
            <span>Cetak PDF</span>
          </button>

          {currentUser?.role === 'ADMIN_OPERATION' && (
            <button
              onClick={() => setActiveTab('request')}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Ajukan CA Baru</span>
            </button>
          )}

          {currentUser?.role === 'ADMIN_OPERATION' && (
            <button
              onClick={() => setActiveTab('settlement')}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Settle CA & Dokumen</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 text-xs font-semibold gap-2">
        <button
          onClick={() => setActiveTab('list')}
          className={`pb-2.5 px-3 border-b-2 transition-colors ${
            activeTab === 'list'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Daftar Cash Advance & Status ({cashAdvances.length})
        </button>
        {currentUser?.role === 'ADMIN_OPERATION' && (
          <button
            onClick={() => setActiveTab('request')}
            className={`pb-2.5 px-3 border-b-2 transition-colors ${
              activeTab === 'request'
                ? 'border-emerald-600 text-emerald-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Formulir Pengajuan CA Baru
          </button>
        )}
        {currentUser?.role === 'ADMIN_OPERATION' && (
          <button
            onClick={() => setActiveTab('settlement')}
            className={`pb-2.5 px-3 border-b-2 transition-colors ${
              activeTab === 'settlement'
                ? 'border-emerald-600 text-emerald-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Formulir Settlement & Upload Bukti
          </button>
        )}
      </div>

      {/* TAB 1: LIST CASH ADVANCES */}
      {activeTab === 'list' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Semua Riwayat Cash Advance (CA)
              </h3>
              <p className="text-xs text-slate-500">
                Pantau proses: Diajukan → Disetujui Superuser → Ditransfer Finance → Digunakan → Diselesaikan.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-3">No. CA</th>
                  <th className="py-3 px-3">Tgl Pengajuan</th>
                  <th className="py-3 px-3">Pemohon</th>
                  <th className="py-3 px-3">Nominal Diajukan</th>
                  <th className="py-3 px-3">Rekening Tujuan</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Aging SLA</th>
                  <th className="py-3 px-3">Sisa Belum Settle</th>
                  <th className="py-3 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {cashAdvances.slice((currentPage - 1) * pageSize, currentPage * pageSize).map(ca => {
                  const days = calculateAgingDays(ca.disbursedDate);
                  const isOverdue = ca.status === 'DISBURSED' && days > 3;

                  let statusBadge = 'bg-slate-100 text-slate-700 border-slate-200';
                  if (ca.status === 'PENDING_APPROVAL') statusBadge = 'bg-amber-50 text-amber-800 border-amber-200 font-bold';
                  if (ca.status === 'APPROVED') statusBadge = 'bg-blue-50 text-blue-800 border-blue-200 font-bold';
                  if (ca.status === 'DISBURSED') statusBadge = 'bg-emerald-50 text-emerald-800 border-emerald-200 font-bold';
                  if (ca.status === 'SETTLED') statusBadge = 'bg-purple-50 text-purple-800 border-purple-200 font-bold';
                  if (ca.status === 'REJECTED') statusBadge = 'bg-rose-50 text-rose-800 border-rose-200 font-bold';

                  return (
                    <tr 
                      key={ca.id} 
                      onClick={() => setSelectedCaForDetail(ca)}
                      className="hover:bg-emerald-50/50 cursor-pointer transition-colors group"
                    >
                      <td className="py-3 px-3 font-mono font-extrabold text-slate-900 group-hover:text-emerald-700">
                        {ca.caNumber}
                      </td>
                      <td className="py-3 px-3 text-slate-600">{ca.date}</td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-900 block">{ca.staffName}</span>
                        <span className="text-[10px] text-slate-400">{ca.targetRegion}</span>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-slate-900">
                        {formatRupiah(ca.requestedAmount)}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-900 block">{ca.destinationBank}</span>
                        <span className="text-[10px] font-mono text-slate-500">{ca.destinationAccountNumber} ({ca.destinationAccountHolder})</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] border ${statusBadge}`}>
                          {ca.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        {ca.status === 'DISBURSED' ? (
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isOverdue ? 'bg-rose-100 text-rose-800 border border-rose-300' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          }`}>
                            <Clock className="w-3 h-3" />
                            {days} Hari {isOverdue && '(Overdue >3d)'}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[10px]">-</span>
                        )}
                      </td>
                      <td className="py-3 px-3 font-mono font-semibold text-slate-900">
                        {formatRupiah(ca.remainingAmount)}
                      </td>
                      <td className="py-3 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedCaForDetail(ca)}
                            className="p-1.5 bg-slate-100 hover:bg-emerald-100 text-slate-600 hover:text-emerald-800 rounded-lg text-xs"
                            title="Lihat Detail CA"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Superuser Approval Actions */}
                          {currentUser?.role === 'SUPERUSER' && ca.status === 'PENDING_APPROVAL' && (
                            <>
                              <button
                                onClick={() => approveCashAdvance(ca.id)}
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold shadow-xs"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => setRejectModalCa(ca)}
                                className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-[11px] font-bold"
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {/* Finance Disbursement Actions */}
                          {currentUser?.role === 'ADMIN_FINANCE' && ca.status === 'APPROVED' && (
                            <button
                              onClick={() => setFinanceModalCa(ca)}
                              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold shadow-xs flex items-center gap-1"
                            >
                              <Send className="w-3 h-3" />
                              Transfer
                            </button>
                          )}

                          {/* Operation Settlement Action */}
                          {currentUser?.role === 'ADMIN_OPERATION' && ca.status === 'DISBURSED' && (
                            <button
                              onClick={() => {
                                setSelectedCaIdForSettle(ca.id);
                                setActiveTab('settlement');
                              }}
                              className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg text-[11px] font-bold"
                            >
                              Settle
                            </button>
                          )}

                          {ca.status === 'SETTLED' && (
                            <span className="text-[11px] text-purple-700 font-semibold flex items-center gap-1">
                              <Check className="w-3.5 h-3.5 text-purple-600" /> Selesai
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Max 10 per page */}
          <Pagination
            currentPage={currentPage}
            totalItems={cashAdvances.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      {/* TAB 2: FORM PENGAJUAN CA BARU (ADMIN OPERATION) */}
      {activeTab === 'request' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs max-w-2xl mx-auto space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">
              Formulir Pengajuan Cash Advance (CA)
            </h3>
            <p className="text-xs text-slate-500">
              Nomor CA otomatis tergenerate sistem. Wajib disetujui Superuser sebelum ditransfer oleh Finance.
            </p>
          </div>

          {/* CHECK RULE MAX 2 ACTIVE CAs */}
          {!checkCA.allowed && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex gap-2.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Batas Pengajuan Terlampaui (Maksimal 2 CA Aktif):</p>
                <p className="mt-0.5">{checkCA.message}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleRequestSubmit} className="space-y-4 text-xs">
            {/* Auto Generated CA Number & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nomor CA Otomatis (Format: CA-ddmmyyyy-0001)
                </label>
                <div className="w-full bg-slate-100 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-mono font-bold">
                  {nextGeneratedCANumber}
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Reset kembali ke 0001 setiap awal bulan baru secara otomatis.
                </p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tanggal Pengajuan <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={reqDate}
                  onChange={(e) => setReqDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-medium focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Nominal & Wilayah */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nominal CA (Rp) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  min={1000000}
                  step={500000}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-mono font-bold focus:ring-1 focus:ring-emerald-500"
                  placeholder="30000000"
                />
                <p className="text-[10px] text-emerald-700 font-medium mt-1">
                  {formatRupiah(parseFloat(amount) || 0)}
                </p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Target Wilayah Pembelian <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={targetRegion}
                  onChange={(e) => setTargetRegion(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-medium focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Peruntukan */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Peruntukan Pembelian Pinang <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={2}
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-medium focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            {/* Rekening Tujuan Transfer Finance */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
              <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                Rekening Tujuan Penerimaan Dana (Untuk Ditransfer Finance)
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Bank Tujuan</label>
                  <select
                    value={destBank}
                    onChange={(e) => setDestBank(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-2.5 text-slate-900 font-medium"
                  >
                    <option value="Bank BRI">Bank BRI</option>
                    <option value="Bank Mandiri">Bank Mandiri</option>
                    <option value="Bank BCA">Bank BCA</option>
                    <option value="Bank BNI">Bank BNI</option>
                    <option value="Bank 9 Jambi">Bank 9 Jambi</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nomor Rekening</label>
                  <input
                    type="text"
                    required
                    value={destAccountNo}
                    onChange={(e) => setDestAccountNo(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-2.5 text-slate-900 font-mono font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nama Pemilik Rekening</label>
                  <input
                    type="text"
                    required
                    value={destAccountHolder}
                    onChange={(e) => setDestAccountHolder(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-2.5 text-slate-900 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Catatan / Note Penggunaan</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-2.5 text-slate-900 font-medium"
                  placeholder="Contoh: Pembayaran tunai petani serap panen raya..."
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveTab('list')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={!checkCA.allowed}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold rounded-xl shadow-xs"
              >
                Kirim Pengajuan ke Superuser
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: FORMULIR SETTLEMENT & MULTIPLE UPLOAD ATTACHMENT */}
      {activeTab === 'settlement' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs max-w-2xl mx-auto space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">
              Formulir Settlement & Pertanggungjawaban CA
            </h3>
            <p className="text-xs text-slate-500">
              Pilih CA yang akan diselesaikan, laporkan sisa kas yang dikembalikan, dan unggah dokumen pendukung (nota, bukti transfer, foto timbangan).
            </p>
          </div>

          <form onSubmit={handleSettleSubmit} className="space-y-4 text-xs">
            {/* Dropdown Select CA */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Pilih Cash Advance (CA) yang Ingin Diselesaikan <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={selectedCaIdForSettle}
                onChange={(e) => {
                  setSelectedCaIdForSettle(e.target.value);
                  const found = cashAdvances.find(c => c.id === e.target.value);
                  if (found) {
                    setReturnedCash(String(found.remainingAmount));
                  }
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-medium"
              >
                <option value="">-- Pilih CA Aktif --</option>
                {cashAdvances.filter(c => c.status === 'DISBURSED').map(ca => (
                  <option key={ca.id} value={ca.id}>
                    {ca.caNumber} - {ca.staffName.split(' ')[0]} (Sisa Saldo: {formatRupiah(ca.remainingAmount)})
                  </option>
                ))}
              </select>
            </div>

            {selectedCaForSettleObj && (
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Dana Dicairkan Awal:</span>
                  <span className="font-mono font-bold text-slate-900">{formatRupiah(selectedCaForSettleObj.approvedAmount || selectedCaForSettleObj.requestedAmount)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Total Realisasi Pembelian Pinang:</span>
                  <span className="font-mono font-bold text-emerald-700">- {formatRupiah(selectedCaForSettleObj.realizedAmount)}</span>
                </div>
                <div className="flex justify-between text-slate-800 font-bold border-t border-slate-200 pt-1.5">
                  <span>Sisa Saldo Kas yang Harus Dikembalikan:</span>
                  <span className="font-mono text-purple-700">{formatRupiah(selectedCaForSettleObj.remainingAmount)}</span>
                </div>
              </div>
            )}

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Nominal Kas Tunai / Transfer Pengembalian ke Pool (Rp)
              </label>
              <input
                type="number"
                value={returnedCash}
                onChange={(e) => setReturnedCash(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Catatan Penyelesaian & Lokasi Penyerahan
              </label>
              <textarea
                rows={2}
                value={settleNotes}
                onChange={(e) => setSettleNotes(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-medium"
              />
            </div>

            {/* DYNAMIC MULTIPLE ATTACHMENT UPLOADER */}
            <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Paperclip className="w-4 h-4 text-emerald-600" />
                  Dokumen Pendukung (Nota, Bukti Transfer, Timbangan)
                </h4>
                <span className="text-[11px] text-slate-500 font-semibold">
                  {settleAttachments.length} Dokumen Terlampir
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Attachment dapat ditambah sesuai dengan berapa banyak file yang akan diupload (PDF, JPG, JPEG, PNG, TIF).
              </p>

              {/* Dynamic list */}
              <div className="space-y-2">
                {settleAttachments.map(att => (
                  <div key={att.id} className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-lg text-xs">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-bold">
                        {att.fileType}
                      </span>
                      <span className="font-semibold text-slate-900">{att.name}</span>
                      <span className="text-slate-400 text-[10px]">({att.sizeKb} KB)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(att.id)}
                      className="text-rose-500 hover:text-rose-700 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add new attachment form */}
              <div className="p-2.5 bg-white border border-slate-200 rounded-lg flex flex-col sm:flex-row gap-2 items-center">
                <input
                  type="text"
                  placeholder="Nama Dokumen (Contoh: Nota_Fisik_Pak_Syamsudin)"
                  value={newAttName}
                  onChange={(e) => setNewAttName(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-md py-1.5 px-2.5 text-xs text-slate-900 w-full"
                />
                <select
                  value={newAttType}
                  onChange={(e) => setNewAttType(e.target.value as any)}
                  className="bg-slate-50 border border-slate-200 rounded-md py-1.5 px-2.5 text-xs text-slate-900"
                >
                  <option value="JPG">JPG</option>
                  <option value="JPEG">JPEG</option>
                  <option value="PNG">PNG</option>
                  <option value="PDF">PDF</option>
                  <option value="TIF">TIF</option>
                </select>
                <button
                  type="button"
                  onClick={handleAddAttachment}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-md text-xs font-bold flex items-center gap-1 whitespace-nowrap"
                >
                  <Upload className="w-3 h-3" />
                  + Tambah File
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveTab('list')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-xs"
              >
                Selesaikan Settlement CA
              </button>
            </div>
          </form>
        </div>
      )}

      {/* REJECTION MODAL (SUPERUSER) */}
      {rejectModalCa && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-5 text-slate-800 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Tolak Pengajuan Cash Advance
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              Nomor: {rejectModalCa.caNumber} ({formatRupiah(rejectModalCa.requestedAmount)})
            </p>

            <div className="mb-4 text-xs">
              <label className="block font-semibold text-slate-700 mb-1">
                Alasan Penolakan <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 text-xs"
                placeholder="Berikan alasan mengapa CA ditolak..."
              />
            </div>

            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => setRejectModalCa(null)}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 font-semibold"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  rejectCashAdvance(rejectModalCa.id, rejectionReason);
                  setRejectModalCa(null);
                }}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold"
              >
                Konfirmasi Tolak CA
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FINANCE DISBURSEMENT MODAL */}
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
                <span className="text-slate-500">Nominal Disetujui:</span>
                <span className="font-mono font-bold text-emerald-700 text-sm">{formatRupiah(financeModalCa.approvedAmount || financeModalCa.requestedAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Bank & No Rekening:</span>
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
                value={financeRef}
                onChange={(e) => setFinanceRef(e.target.value)}
                placeholder="Contoh: TRF/BRI/261023/0089"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-mono text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                Nomor bukti transfer perbankan resmi dari akun operasional perusahaan.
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
                  disburseCashAdvance(financeModalCa.id, financeRef);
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

      {/* DETAIL MODAL CASH ADVANCE WITH OFFICIAL REPORT HEADER */}
      {selectedCaForDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto my-6">
            <ReportHeader
              documentTitle="LEMBAR PENGAJUAN & REALISASI CASH ADVANCE"
              documentSubtitle="Otorisasi Kas Talangan Pembelian Pinang Petani Lapangan"
              referenceNumber={selectedCaForDetail.caNumber}
              date={selectedCaForDetail.date}
            />

            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Pemohon Dana:</span>
                <span className="font-extrabold text-slate-900 text-sm block">{selectedCaForDetail.staffName}</span>
                <span className="text-slate-500 text-[11px]">{selectedCaForDetail.targetRegion}</span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Status Otorisasi:</span>
                <span className="font-bold text-slate-900 block text-xs">{selectedCaForDetail.status}</span>
                <span className="text-[11px] text-slate-500">
                  Aging: {calculateAgingDays(selectedCaForDetail.disbursedDate)} Hari
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <span className="font-bold text-slate-800 block">Rincian Keuangan:</span>
              <div className="grid grid-cols-3 gap-3 bg-white p-3 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-400 block text-[10px]">Nominal Diajukan:</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    {formatRupiah(selectedCaForDetail.requestedAmount)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Nominal Disetujui:</span>
                  <span className="font-mono font-bold text-emerald-700 text-sm">
                    {formatRupiah(selectedCaForDetail.approvedAmount || selectedCaForDetail.requestedAmount)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Sisa Saldo Kas:</span>
                  <span className="font-mono font-bold text-purple-700 text-sm">
                    {formatRupiah(selectedCaForDetail.remainingAmount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1.5">
              <span className="font-bold text-slate-800 block">Peruntukan Dana:</span>
              <p className="text-slate-700 leading-relaxed">{selectedCaForDetail.purpose}</p>
              {selectedCaForDetail.notes && (
                <p className="text-[11px] text-slate-500 italic mt-1">Catatan: {selectedCaForDetail.notes}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs border border-slate-200 p-3 rounded-xl">
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">Rekening Tujuan Transfer:</span>
                <p className="font-semibold text-slate-900 mt-0.5">
                  {selectedCaForDetail.destinationBank} - {selectedCaForDetail.destinationAccountNumber}
                </p>
                <p className="text-slate-500 text-[11px]">a.n {selectedCaForDetail.destinationAccountHolder}</p>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block text-[10px] font-bold">Referensi Transfer Real Money:</span>
                <p className="font-mono font-bold text-slate-900 mt-0.5">
                  {selectedCaForDetail.financeTransferRef || 'Belum ditransfer'}
                </p>
                {selectedCaForDetail.disbursedDate && (
                  <p className="text-[11px] text-slate-500">Tanggal: {selectedCaForDetail.disbursedDate}</p>
                )}
              </div>
            </div>

            {selectedCaForDetail.settlementAttachments && selectedCaForDetail.settlementAttachments.length > 0 && (
              <div className="space-y-1.5 text-xs">
                <span className="font-bold text-slate-800 block">Lampiran Dokumen Settlement:</span>
                <div className="flex flex-wrap gap-2">
                  {selectedCaForDetail.settlementAttachments.map(att => (
                    <a
                      key={att.id}
                      href={att.url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium flex items-center gap-1.5 text-xs"
                    >
                      <Paperclip className="w-3.5 h-3.5 text-purple-600" />
                      <span>{att.name}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-between items-center pt-3 border-t border-slate-200 text-xs">
              <button
                onClick={() => window.print()}
                className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold flex items-center gap-1"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Lembar CA</span>
              </button>
              <button
                onClick={() => setSelectedCaForDetail(null)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
