import React, { useState } from 'react';
import { useApp, SIMULATED_TODAY } from '../context/AppContext';
import { 
  Plus, 
  FileSpreadsheet, 
  Trash2, 
  Receipt, 
  Tag, 
  Paperclip,
  TrendingDown,
  TrendingUp,
  Filter,
  BookOpen,
  DollarSign,
  Printer,
  X,
  CreditCard,
  Building2,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { OpexCategory, OpexTransaction } from '../types';
import { exportToExcel, exportToPdf } from '../utils/exportUtils';
import { PrintHeader } from './PrintHeader';

export const InputTransactionModule: React.FC = () => {
  const { 
    currentUser, 
    opexTransactions, 
    addOpexTransaction, 
    deleteOpexTransaction, 
    manualJournals,
    addManualJournal,
    deleteManualJournal,
    coaList,
    users, 
    formatRupiah 
  } = useApp();

  const [activeMainTab, setActiveMainTab] = useState<'OPEX' | 'MANUAL_JOURNAL'>('OPEX');

  // ---------------- OPEX TAB STATES ----------------
  const investorUsers = users.filter(u => u.role === 'INVESTOR');
  const [showOpexForm, setShowOpexForm] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterInvestor, setFilterInvestor] = useState<string>('ALL');
  const [deletingOpex, setDeletingOpex] = useState<OpexTransaction | null>(null);
  const [printingOpex, setPrintingOpex] = useState<OpexTransaction | null>(null);

  // OPEX Form states
  const [date, setDate] = useState(SIMULATED_TODAY);
  const [type, setType] = useState<'EXPENSE' | 'INCOME'>('EXPENSE');
  const [category, setCategory] = useState<OpexCategory>('PACKING_KARUNG');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('1800000');
  const [investorSourceId, setInvestorSourceId] = useState('POOL_ALL');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER'>('CASH');
  const [recipientName, setRecipientName] = useState('Toko Perlengkapan Tani Betara Indah');
  const [attachmentName, setAttachmentName] = useState('nota_kuitansi_opex.jpg');
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // ---------------- MANUAL JOURNAL TAB STATES ----------------
  const [showJournalForm, setShowJournalForm] = useState(false);
  const [journalDate, setJournalDate] = useState(SIMULATED_TODAY);
  const [debitAccountId, setDebitAccountId] = useState(coaList.find(c => c.nature === 'DEBIT')?.id || coaList[0]?.id || '');
  const [creditAccountId, setCreditAccountId] = useState(coaList.find(c => c.nature === 'CREDIT')?.id || coaList[1]?.id || '');
  const [journalAmount, setJournalAmount] = useState('20000000');
  const [journalDesc, setJournalDesc] = useState('Pencatatan penyesuaian saldo rekening transaksi');
  const [printingJournal, setPrintingJournal] = useState<any | null>(null);

  const isFinance = currentUser?.role === 'ADMIN_FINANCE';
  const isSuperuser = currentUser?.role === 'SUPERUSER';
  const canManage = isFinance || isSuperuser;

  // Handle OPEX submit
  const handleOpexSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      setFeedbackBanner('Nominal pengeluaran OPEX harus lebih besar dari Rp 0.');
      return;
    }
    if (!description.trim()) {
      setFeedbackBanner('Deskripsi peruntukan OPEX wajib diisi.');
      return;
    }

    const selectedInv = investorUsers.find(i => i.id === investorSourceId);

    addOpexTransaction({
      date,
      type,
      category,
      description,
      amount: numAmount,
      investorSourceId,
      investorSourceName: selectedInv?.name || 'Pool Operasional Bersama',
      paymentMethod,
      recipientName,
      receiptAttachmentName: attachmentName,
      receiptAttachmentUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80'
    });

    setFeedbackBanner('Transaksi biaya operasional (OPEX) berhasil dicatat ke buku kas dan jurnal!');
    setShowOpexForm(false);
    setDescription('');
    setTimeout(() => setFeedbackBanner(null), 5000);
  };

  // Handle Manual Journal submit
  const handleJournalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(journalAmount);
    if (!numAmount || numAmount <= 0) {
      setFeedbackBanner('Nominal jurnal harus lebih besar dari Rp 0.');
      return;
    }
    if (debitAccountId === creditAccountId) {
      setFeedbackBanner('Akun Debit dan Akun Kredit tidak boleh sama.');
      return;
    }
    if (!journalDesc.trim()) {
      setFeedbackBanner('Keterangan / memo jurnal wajib diisi.');
      return;
    }

    const dbAccount = coaList.find(c => c.id === debitAccountId);
    const crAccount = coaList.find(c => c.id === creditAccountId);

    if (!dbAccount || !crAccount) {
      setFeedbackBanner('Pilih akun debit dan kredit yang valid.');
      return;
    }

    addManualJournal({
      date: journalDate,
      debitAccountId: dbAccount.id,
      debitAccountCode: dbAccount.accountCode,
      debitAccountName: dbAccount.accountName,
      debitMapping: dbAccount.mapping,
      creditAccountId: crAccount.id,
      creditAccountCode: crAccount.accountCode,
      creditAccountName: crAccount.accountName,
      creditMapping: crAccount.mapping,
      amount: numAmount,
      description: journalDesc
    });

    setFeedbackBanner(`Jurnal manual berhasil dibukukan: Db ${dbAccount.accountName} / Cr ${crAccount.accountName} (${formatRupiah(numAmount)})`);
    setShowJournalForm(false);
    setTimeout(() => setFeedbackBanner(null), 5000);
  };

  // Filtered OPEX
  const filteredOpex = opexTransactions.filter(trx => {
    const matchCat = filterCategory === 'ALL' || trx.category === filterCategory;
    const matchInv = filterInvestor === 'ALL' || trx.investorSourceId === filterInvestor;
    return matchCat && matchInv;
  });

  const totalExpense = filteredOpex
    .filter(t => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalIncome = filteredOpex
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);

  const handleExportOpexExcel = () => {
    const data = filteredOpex.map(t => ({
      'No Transaksi': t.transactionNumber,
      'Tanggal': t.date,
      'Tipe': t.type === 'EXPENSE' ? 'Pengeluaran' : 'Pemasukan',
      'Kategori': t.category,
      'Deskripsi': t.description,
      'Nominal (Rp)': t.amount,
      'Sumber Investor': t.investorSourceName,
      'Metode Bayar': t.paymentMethod,
      'Penerima': t.recipientName,
      'Dicatat Oleh': t.createdByName
    }));
    exportToExcel(data, `Laporan_OPEX_PT_AYAH_${new Date().toISOString().slice(0, 10)}`);
  };

  const handleExportJournalExcel = () => {
    const data = manualJournals.map(j => ({
      'No Voucher': j.voucherNumber,
      'Tanggal': j.date,
      'Akun Debit': `${j.debitAccountCode} - ${j.debitAccountName} (${j.debitMapping})`,
      'Akun Kredit': `${j.creditAccountCode} - ${j.creditAccountName} (${j.creditMapping})`,
      'Nominal (Rp)': j.amount,
      'Keterangan': j.description,
      'Dibuat Oleh': j.createdByName,
      'Waktu Input': j.createdAt
    }));
    exportToExcel(data, `Laporan_Jurnal_Manual_PT_AYAH_${new Date().toISOString().slice(0, 10)}`);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Feedback */}
      {feedbackBanner && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl flex items-center justify-between text-xs font-semibold shadow-xs animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{feedbackBanner}</span>
          </div>
          <button onClick={() => setFeedbackBanner(null)} className="text-emerald-700 hover:text-emerald-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-100 text-purple-800 border border-purple-200">
              <Receipt className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                Input Transaction & Akuntansi Terpadu
              </h1>
              <p className="text-xs text-slate-500">
                Pencatatan Biaya Operasional (OPEX) dan Jurnal Manual Buku Besar PT AYAH AGRO NUSANTARA
              </p>
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200">
          <button
            onClick={() => setActiveMainTab('OPEX')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeMainTab === 'OPEX'
                ? 'bg-purple-700 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>Biaya Operasional (OPEX)</span>
            <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-white text-[10px]">
              {opexTransactions.length}
            </span>
          </button>

          <button
            onClick={() => setActiveMainTab('MANUAL_JOURNAL')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeMainTab === 'MANUAL_JOURNAL'
                ? 'bg-purple-700 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Jurnal Manual</span>
            <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-white text-[10px]">
              {manualJournals.length}
            </span>
          </button>
        </div>
      </div>

      {/* ==================== TAB 1: OPEX ==================== */}
      {activeMainTab === 'OPEX' && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-xs font-semibold">Total Beban Operasional</p>
                <p className="text-xl font-black text-rose-700 mt-1">{formatRupiah(totalExpense)}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{filteredOpex.filter(t => t.type === 'EXPENSE').length} Transaksi Keluar</p>
              </div>
              <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
                <TrendingDown className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-xs font-semibold">Total Pemasukan Non-Trading</p>
                <p className="text-xl font-black text-emerald-700 mt-1">{formatRupiah(totalIncome)}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{filteredOpex.filter(t => t.type === 'INCOME').length} Transaksi Masuk</p>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-xs font-semibold">Net Pengeluaran Bersih</p>
                <p className="text-xl font-black text-slate-900 mt-1">{formatRupiah(totalExpense - totalIncome)}</p>
                <p className="text-[11px] text-purple-700 font-semibold mt-0.5">Alokasi Kas Operasional</p>
              </div>
              <div className="p-3 bg-purple-50 text-purple-700 rounded-xl">
                <Building2 className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Action & Filter Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <span className="text-xs font-bold text-slate-700">Filter Kategori:</span>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-slate-50 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="ALL">Semua Kategori OPEX</option>
                  <option value="TENAGA_KERJA">Upah Jemur / Sortir / Buruh</option>
                  <option value="PACKING_KARUNG">Karung Goni & Tali Packing</option>
                  <option value="ANGKUT_EKSPEDISI">Armada Truk ke Pelabuhan Talang Duku</option>
                  <option value="SEWA_FASILITAS">Sewa Lantai Jemur & Gudang</option>
                  <option value="BBM_TRANSPORT">BBM & Transportasi Serap Kebun</option>
                  <option value="LISTRIK_AIR_MAINTENANCE">Listrik, Air & Maintenance</option>
                  <option value="LAIN_LAIN">Biaya Lain-Lain</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">Sumber Dana:</span>
                <select
                  value={filterInvestor}
                  onChange={(e) => setFilterInvestor(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-slate-50 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="ALL">Semua Sumber Dana</option>
                  <option value="POOL_ALL">Pool Bersama Perusahaan</option>
                  {investorUsers.map(inv => (
                    <option key={inv.id} value={inv.id}>Investor: {inv.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleExportOpexExcel}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs flex items-center gap-1.5 transition-colors border border-slate-300"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span>Export Excel</span>
              </button>

              {canManage && (
                <button
                  onClick={() => setShowOpexForm(true)}
                  className="px-4 py-1.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-lg text-xs shadow-xs flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Input Biaya OPEX</span>
                </button>
              )}
            </div>
          </div>

          {/* Form Modal for OPEX */}
          {showOpexForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
              <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2 text-purple-800">
                    <Receipt className="w-5 h-5" />
                    <h2 className="text-base font-extrabold text-slate-900">
                      Pencatatan Biaya Operasional (OPEX)
                    </h2>
                  </div>
                  <button onClick={() => setShowOpexForm(false)} className="text-slate-400 hover:text-slate-700">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleOpexSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Tanggal Transaksi</label>
                      <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold"
                        required
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Jenis Transaksi</label>
                      <select
                        value={type}
                        onChange={(e) => setType(e.target.value as any)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-bold"
                      >
                        <option value="EXPENSE">Beban Pengeluaran</option>
                        <option value="INCOME">Pemasukan Non-Trading</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Kategori Biaya</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as any)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold"
                      >
                        <option value="PACKING_KARUNG">Karung Goni 50kg & Tali</option>
                        <option value="TENAGA_KERJA">Upah Jemur / Buruh Kupas</option>
                        <option value="ANGKUT_EKSPEDISI">Sewa Truk ke Pelabuhan</option>
                        <option value="SEWA_FASILITAS">Sewa Lantai Jemur Betara</option>
                        <option value="BBM_TRANSPORT">BBM & Solar Operasional</option>
                        <option value="LISTRIK_AIR_MAINTENANCE">Listrik & Pemeliharaan</option>
                        <option value="LAIN_LAIN">Lain-Lain</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Nominal (Rp)</label>
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-black text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Deskripsi & Peruntukan</label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Contoh: Pembelian 200 lembar karung goni baru kapasitas 50kg untuk packing pinang grade Betara Super ekspor."
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                      rows={2}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Bebankan ke Modal</label>
                      <select
                        value={investorSourceId}
                        onChange={(e) => setInvestorSourceId(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium"
                      >
                        <option value="POOL_ALL">Pool Bersama Perusahaan</option>
                        {investorUsers.map(inv => (
                          <option key={inv.id} value={inv.id}>Investor: {inv.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Metode Pembayaran</label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value as any)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium"
                      >
                        <option value="CASH">Tunai (Kas Operasional Lapangan)</option>
                        <option value="TRANSFER">Transfer Bank Operasional</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Nama Rekanan / Penerima</label>
                      <input
                        type="text"
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                        required
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">File Nota / Kuitansi</label>
                      <input
                        type="text"
                        value={attachmentName}
                        onChange={(e) => setAttachmentName(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono text-[11px]"
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowOpexForm(false)}
                      className="px-4 py-2 border border-slate-300 rounded-lg text-slate-600 font-bold hover:bg-slate-50"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-purple-700 hover:bg-purple-800 text-white font-extrabold rounded-lg shadow-xs"
                    >
                      Simpan Transaksi OPEX
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Table List OPEX */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">No Transaksi</th>
                    <th className="py-3 px-4">Tanggal</th>
                    <th className="py-3 px-4">Kategori Biaya</th>
                    <th className="py-3 px-4">Deskripsi / Peruntukan</th>
                    <th className="py-3 px-4">Nominal</th>
                    <th className="py-3 px-4">Sumber Dana</th>
                    <th className="py-3 px-4">Penerima</th>
                    <th className="py-3 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredOpex.map(trx => (
                    <tr key={trx.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {trx.transactionNumber}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {trx.date}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-purple-50 text-purple-800 border border-purple-200">
                          {trx.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 max-w-xs truncate" title={trx.description}>
                        {trx.description}
                      </td>
                      <td className={`py-3 px-4 font-black whitespace-nowrap ${trx.type === 'EXPENSE' ? 'text-rose-700' : 'text-emerald-700'}`}>
                        {trx.type === 'EXPENSE' ? '-' : '+'} {formatRupiah(trx.amount)}
                      </td>
                      <td className="py-3 px-4 text-slate-600 text-[11px]">
                        {trx.investorSourceName}
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {trx.recipientName}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setPrintingOpex(trx)}
                            className="p-1.5 text-slate-600 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition-colors"
                            title="Cetak Bukti Pengeluaran Kas OPEX"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          {canManage && (
                            <button
                              onClick={() => setDeletingOpex(trx)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Hapus Transaksi OPEX"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredOpex.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        Belum ada transaksi OPEX yang dicatat.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: MANUAL JOURNAL ==================== */}
      {activeMainTab === 'MANUAL_JOURNAL' && (
        <div className="space-y-6">
          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">
                Buku Jurnal Umum Manual (General Ledger Adjustment)
              </h3>
              <p className="text-xs text-slate-500">
                Pencatatan ayat jurnal berpasangan debit dan kredit yang langsung mempengaruhi Neraca & Laba Rugi
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleExportJournalExcel}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs flex items-center gap-1.5 transition-colors border border-slate-300"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span>Export Excel</span>
              </button>

              {canManage && (
                <button
                  onClick={() => setShowJournalForm(true)}
                  className="px-4 py-1.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-lg text-xs shadow-xs flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Buat Jurnal Manual</span>
                </button>
              )}
            </div>
          </div>

          {/* Form Modal for Manual Journal */}
          {showJournalForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
              <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2 text-purple-800">
                    <BookOpen className="w-5 h-5" />
                    <h2 className="text-base font-extrabold text-slate-900">
                      Entri Jurnal Umum Manual (Double Entry)
                    </h2>
                  </div>
                  <button onClick={() => setShowJournalForm(false)} className="text-slate-400 hover:text-slate-700">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleJournalSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Tanggal Jurnal</label>
                      <input
                        type="date"
                        value={journalDate}
                        onChange={(e) => setJournalDate(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold"
                        required
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Nominal Jurnal (Rp)</label>
                      <input
                        type="number"
                        value={journalAmount}
                        onChange={(e) => setJournalAmount(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-black text-sm"
                        required
                      />
                    </div>
                  </div>

                  {/* Debit Account Selection */}
                  <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-1.5">
                    <label className="font-black text-emerald-900 flex items-center gap-1.5 text-xs">
                      <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                      <span>Posisi DEBIT (Penambahan Asset / Beban)</span>
                    </label>
                    <select
                      value={debitAccountId}
                      onChange={(e) => setDebitAccountId(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-lg text-slate-900 font-bold"
                      required
                    >
                      {coaList.map(coa => (
                        <option key={`db-${coa.id}`} value={coa.id}>
                          [{coa.accountCode}] {coa.accountName} ({coa.mapping} - {coa.nature})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Credit Account Selection */}
                  <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-xl space-y-1.5">
                    <label className="font-black text-blue-900 flex items-center gap-1.5 text-xs">
                      <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                      <span>Posisi KREDIT (Penambahan Kewajiban / Modal / Pendapatan)</span>
                    </label>
                    <select
                      value={creditAccountId}
                      onChange={(e) => setCreditAccountId(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-blue-300 rounded-lg text-slate-900 font-bold"
                      required
                    >
                      {coaList.map(coa => (
                        <option key={`cr-${coa.id}`} value={coa.id}>
                          [{coa.accountCode}] {coa.accountName} ({coa.mapping} - {coa.nature})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Keterangan / Memo Voucher Jurnal</label>
                    <textarea
                      value={journalDesc}
                      onChange={(e) => setJournalDesc(e.target.value)}
                      placeholder="Contoh: Reklasifikasi penyesuaian saldo bank operasional ke modal kemitraan slot investor"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                      rows={2}
                      required
                    />
                  </div>

                  <div className="p-3 bg-slate-100 rounded-xl text-[11px] text-slate-600 space-y-1">
                    <span className="font-bold text-slate-800 block">Preview Ayat Jurnal Otomatis:</span>
                    <p className="font-mono text-emerald-800">
                      Db: {coaList.find(c => c.id === debitAccountId)?.accountName || '-'} : {formatRupiah(parseFloat(journalAmount) || 0)}
                    </p>
                    <p className="font-mono text-blue-800 pl-4">
                      Cr: {coaList.find(c => c.id === creditAccountId)?.accountName || '-'} : {formatRupiah(parseFloat(journalAmount) || 0)}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowJournalForm(false)}
                      className="px-4 py-2 border border-slate-300 rounded-lg text-slate-600 font-bold hover:bg-slate-50"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-purple-700 hover:bg-purple-800 text-white font-extrabold rounded-lg shadow-xs"
                    >
                      Posting Jurnal Manual
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Table List Manual Journals */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">No Voucher</th>
                    <th className="py-3 px-4">Tanggal</th>
                    <th className="py-3 px-4">Akun Debit</th>
                    <th className="py-3 px-4">Akun Kredit</th>
                    <th className="py-3 px-4">Nominal (Rp)</th>
                    <th className="py-3 px-4">Keterangan</th>
                    <th className="py-3 px-4">Dibuat Oleh</th>
                    <th className="py-3 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {manualJournals.map(j => (
                    <tr key={j.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {j.voucherNumber}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {j.date}
                      </td>
                      <td className="py-3 px-4 font-semibold text-emerald-800">
                        [{j.debitAccountCode}] {j.debitAccountName}
                      </td>
                      <td className="py-3 px-4 font-semibold text-blue-800">
                        [{j.creditAccountCode}] {j.creditAccountName}
                      </td>
                      <td className="py-3 px-4 font-black text-slate-900 whitespace-nowrap">
                        {formatRupiah(j.amount)}
                      </td>
                      <td className="py-3 px-4 text-slate-700 max-w-xs truncate" title={j.description}>
                        {j.description}
                      </td>
                      <td className="py-3 px-4 text-slate-500 text-[11px] whitespace-nowrap">
                        {j.createdByName}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setPrintingJournal(j)}
                            className="p-1.5 text-slate-600 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition-colors"
                            title="Cetak Bukti Voucher Jurnal Manual"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          {canManage && (
                            <button
                              onClick={() => deleteManualJournal(j.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Hapus Jurnal Manual"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {manualJournals.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        Belum ada ayat jurnal manual yang dibukukan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PRINT BUKTI PENGELUARAN OPEX */}
      {printingOpex && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4 print:p-0">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto print:max-h-none print:shadow-none print:border-none">
            <div className="flex justify-between items-center no-print">
              <span className="text-xs font-bold text-purple-800">Preview Bukti Kas Pengeluaran</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-lg text-xs flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak / Cetak PDF</span>
                </button>
                <button onClick={() => setPrintingOpex(null)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 border border-slate-200 rounded-xl print:border-none">
              <PrintHeader
                documentTitle="BUKTI PENGELUARAN KAS OPERASIONAL (OPEX)"
                documentSubtitle="Sentra Pengolahan & Logistik Pinang Betara"
                referenceNumber={printingOpex.transactionNumber}
                date={printingOpex.date}
              />

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <div>
                    <span className="text-slate-500 block">Kategori Biaya:</span>
                    <span className="font-bold text-slate-900 text-sm">{printingOpex.category}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Penerima Dana:</span>
                    <span className="font-bold text-slate-900 text-sm">{printingOpex.recipientName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Sumber Dana Modal:</span>
                    <span className="font-semibold text-slate-800">{printingOpex.investorSourceName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Metode Pembayaran:</span>
                    <span className="font-semibold text-slate-800">{printingOpex.paymentMethod}</span>
                  </div>
                </div>

                <div className="p-3 bg-white border border-slate-200 rounded-lg">
                  <span className="text-slate-500 block text-[11px]">Rincian Peruntukan Pengeluaran:</span>
                  <p className="font-medium text-slate-900 mt-0.5">{printingOpex.description}</p>
                </div>

                <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg flex justify-between items-center">
                  <span className="font-bold text-purple-900">Total Nominal Pembayaran:</span>
                  <span className="text-base font-black text-purple-900">{formatRupiah(printingOpex.amount)}</span>
                </div>

                {/* Signatures */}
                <div className="grid grid-cols-3 gap-4 pt-6 text-center text-xs">
                  <div>
                    <p className="text-slate-500 mb-12">Disiapkan Oleh (Kasir),</p>
                    <p className="font-bold text-slate-900 underline">{printingOpex.createdByName}</p>
                    <p className="text-[10px] text-slate-400">Staf Keuangan</p>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-12">Penerima Dana,</p>
                    <p className="font-bold text-slate-900 underline">{printingOpex.recipientName}</p>
                    <p className="text-[10px] text-slate-400">Vendor / Rekanan</p>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-12">Disetujui Oleh,</p>
                    <p className="font-bold text-slate-900 underline">H. Syahrul Ramadhan</p>
                    <p className="text-[10px] text-slate-400">Super User / Direktur Utama</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PRINT BUKTI VOUCHER JURNAL MANUAL */}
      {printingJournal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4 print:p-0">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto print:max-h-none print:shadow-none print:border-none">
            <div className="flex justify-between items-center no-print">
              <span className="text-xs font-bold text-purple-800">Preview Voucher Jurnal Memorial</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-lg text-xs flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak / Cetak PDF</span>
                </button>
                <button onClick={() => setPrintingJournal(null)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 border border-slate-200 rounded-xl print:border-none">
              <PrintHeader
                documentTitle="BUKTI VOUCHER JURNAL MANUAL (MEMORIAL)"
                documentSubtitle="Buku Besar Terpadu PT AYAH AGRO NUSANTARA"
                referenceNumber={printingJournal.voucherNumber}
                date={printingJournal.date}
              />

              <div className="space-y-4 text-xs">
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-slate-100 font-bold text-slate-700 border-b">
                      <tr>
                        <th className="p-2.5">Posisi</th>
                        <th className="p-2.5">Kode & Nama Akun</th>
                        <th className="p-2.5">Klasifikasi</th>
                        <th className="p-2.5 text-right">Debit (Rp)</th>
                        <th className="p-2.5 text-right">Kredit (Rp)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="p-2.5 font-bold text-emerald-800">DEBIT</td>
                        <td className="p-2.5 font-bold text-slate-900">
                          {printingJournal.debitAccountCode} - {printingJournal.debitAccountName}
                        </td>
                        <td className="p-2.5 text-slate-600">{printingJournal.debitMapping}</td>
                        <td className="p-2.5 font-black text-right text-emerald-800">
                          {formatRupiah(printingJournal.amount)}
                        </td>
                        <td className="p-2.5 text-right text-slate-400">-</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-bold text-blue-800">KREDIT</td>
                        <td className="p-2.5 font-bold text-slate-900 pl-6">
                          {printingJournal.creditAccountCode} - {printingJournal.creditAccountName}
                        </td>
                        <td className="p-2.5 text-slate-600">{printingJournal.creditMapping}</td>
                        <td className="p-2.5 text-right text-slate-400">-</td>
                        <td className="p-2.5 font-black text-right text-blue-800">
                          {formatRupiah(printingJournal.amount)}
                        </td>
                      </tr>
                    </tbody>
                    <tfoot className="bg-slate-50 font-black border-t">
                      <tr>
                        <td colSpan={3} className="p-2.5 text-right">TOTAL BALANCE:</td>
                        <td className="p-2.5 text-right text-emerald-800">{formatRupiah(printingJournal.amount)}</td>
                        <td className="p-2.5 text-right text-blue-800">{formatRupiah(printingJournal.amount)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-slate-500 block text-[11px]">Keterangan / Memo Voucher:</span>
                  <p className="font-medium text-slate-900 mt-0.5">{printingJournal.description}</p>
                </div>

                {/* Signatures */}
                <div className="grid grid-cols-2 gap-8 pt-8 text-center text-xs">
                  <div>
                    <p className="text-slate-500 mb-12">Dibukukan Oleh,</p>
                    <p className="font-bold text-slate-900 underline">{printingJournal.createdByName}</p>
                    <p className="text-[10px] text-slate-400">Admin Finance / Akuntansi</p>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-12">Disetujui Oleh,</p>
                    <p className="font-bold text-slate-900 underline">H. Syahrul Ramadhan</p>
                    <p className="text-[10px] text-slate-400">Super User / Direktur Utama</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingOpex && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-3 text-xs">
            <h3 className="font-extrabold text-slate-900 text-sm">Konfirmasi Hapus Transaksi OPEX</h3>
            <p className="text-slate-600">
              Apakah Anda yakin ingin menghapus transaksi <strong>{deletingOpex.transactionNumber}</strong> senilai <strong>{formatRupiah(deletingOpex.amount)}</strong>?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeletingOpex(null)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  deleteOpexTransaction(deletingOpex.id);
                  setDeletingOpex(null);
                }}
                className="px-3 py-1.5 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-lg"
              >
                Hapus Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
