import React, { useState } from 'react';
import { useApp, SIMULATED_TODAY } from '../context/AppContext';
import { 
  DollarSign, 
  Plus, 
  FileSpreadsheet, 
  FileText, 
  Trash2, 
  CreditCard, 
  Receipt, 
  CheckCircle2, 
  Tag, 
  Building2, 
  Paperclip,
  TrendingDown,
  TrendingUp,
  Filter
} from 'lucide-react';
import { OpexCategory, OpexTransaction } from '../types';
import { exportToExcel, exportToPdf } from '../utils/exportUtils';

export const OpexModule: React.FC = () => {
  const { 
    currentUser, 
    opexTransactions, 
    addOpexTransaction, 
    deleteOpexTransaction, 
    users, 
    formatRupiah 
  } = useApp();

  const investorUsers = users.filter(u => u.role === 'INVESTOR');

  const [showForm, setShowForm] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterInvestor, setFilterInvestor] = useState<string>('ALL');
  const [deletingOpex, setDeletingOpex] = useState<any | null>(null);

  // Form states
  const [date, setDate] = useState(SIMULATED_TODAY);
  const [type, setType] = useState<'EXPENSE' | 'INCOME'>('EXPENSE');
  const [category, setCategory] = useState<OpexCategory>('PACKING_KARUNG');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('1800000');
  const [investorSourceId, setInvestorSourceId] = useState('POOL_ALL');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER'>('CASH');
  const [recipientName, setRecipientName] = useState('Toko Perlengkapan Tani Betara Indah');
  const [attachmentName, setAttachmentName] = useState('nota_kuitansi_opex.jpg');

  const isFinance = currentUser?.role === 'ADMIN_FINANCE';
  const isSuperuser = currentUser?.role === 'SUPERUSER';
  const canManageOpex = isFinance || isSuperuser;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      alert('Nominal harus lebih besar dari 0.');
      return;
    }
    if (!description.trim()) {
      alert('Deskripsi peruntukan OPEX wajib diisi.');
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

    alert('Transaksi biaya operasional (OPEX) berhasil dicatat dan dibebankan ke dana investor terkait!');
    setShowForm(false);
    setDescription('');
  };

  // Filtered transactions
  const filteredList = opexTransactions.filter(trx => {
    const matchCat = filterCategory === 'ALL' || trx.category === filterCategory;
    const matchInv = filterInvestor === 'ALL' || trx.investorSourceId === filterInvestor;
    return matchCat && matchInv;
  });

  const totalExpense = filteredList
    .filter(t => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalIncome = filteredList
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);

  // Export to Excel
  const handleExportExcel = () => {
    const data = filteredList.map(t => ({
      'No. OPEX': t.transactionNumber,
      'Tanggal': t.date,
      'Tipe': t.type,
      'Kategori': t.category,
      'Deskripsi / Uraian': t.description,
      'Nominal (IDR)': t.amount,
      'Beban Investor': t.investorSourceName,
      'Metode Bayar': t.paymentMethod,
      'Penerima / Vendor': t.recipientName,
      'Dicatat Oleh': t.createdByName
    }));
    exportToExcel(data, `Laporan_OPEX_NonTrading_${SIMULATED_TODAY}`);
  };

  // Export to PDF
  const handleExportPdf = () => {
    const columns = ['No. Trx', 'Tanggal', 'Kategori', 'Uraian Pengeluaran/Pemasukan', 'Beban Investor', 'Nominal', 'Penerima'];
    const rows = filteredList.map(t => [
      t.transactionNumber,
      t.date,
      t.category.replace('_', ' '),
      t.description,
      t.investorSourceName.split(' ')[0],
      (t.type === 'EXPENSE' ? '-' : '+') + formatRupiah(t.amount),
      t.recipientName
    ]);
    exportToPdf(
      'Laporan Biaya Operasional (OPEX) & Non-Trading',
      'Pencatatan Seluruh Pengeluaran/Pemasukan Non-Trading Pinang Jambi',
      columns,
      rows,
      `Laporan_OPEX_${SIMULATED_TODAY}`
    );
  };

  const getCategoryLabel = (cat: OpexCategory) => {
    switch (cat) {
      case 'TENAGA_KERJA': return 'Upah Tenaga Kerja & Jemur';
      case 'PACKING_KARUNG': return 'Karung Goni 50kg & Packing';
      case 'ANGKUT_EKSPEDISI': return 'Sewa Truk ke Pelabuhan';
      case 'SEWA_FASILITAS': return 'Sewa Lantai Jemur / Gudang';
      case 'BBM_TRANSPORT': return 'BBM & Operasional Mobil Lapangan';
      case 'LISTRIK_AIR_MAINTENANCE': return 'Listrik, Air & Perawatan Gudang';
      case 'PEMASUKAN_NON_TRADING': return 'Pemasukan Non-Trading / Retur';
      default: return 'Biaya Lain-lain';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
              Pusat Pencatatan Biaya Non-Trading (User Finance)
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Pencatatan Biaya Operasional (OPEX)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Semua pengeluaran dan pemasukan di luar transaksi beli/jual pinang dicatat di sini agar investor dapat melacak setiap rupiah dana yang terpakai.
          </p>
        </div>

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

          {canManageOpex && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>{showForm ? 'Tutup Formulir' : 'Catat Biaya OPEX Baru'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Total Pengeluaran OPEX</span>
            <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-slate-900 font-mono">
            {formatRupiah(totalExpense)}
          </div>
          <p className="text-[10px] text-slate-400 mt-1">
            Karung, buruh jemur, sewa lantai & truk ekspedisi
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Beban Alokasi Investor 1 (H. Ridwan)</span>
            <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-amber-800 font-mono">
            {formatRupiah(
              filteredList
                .filter(t => t.investorSourceId === 'inv-001')
                .reduce((s, t) => s + t.amount, 0)
            )}
          </div>
          <p className="text-[10px] text-slate-400 mt-1">
            Mengurangi cash pool Investor 1
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Beban Alokasi Investor 2 (PT Nusantara)</span>
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-blue-800 font-mono">
            {formatRupiah(
              filteredList
                .filter(t => t.investorSourceId === 'inv-002')
                .reduce((s, t) => s + t.amount, 0)
            )}
          </div>
          <p className="text-[10px] text-slate-400 mt-1">
            Mengurangi cash pool Investor 2
          </p>
        </div>
      </div>

      {/* FORM PENCATATAN OPEX (ADMIN FINANCE) */}
      {showForm && (
        <div className="bg-white border-2 border-purple-200 rounded-2xl p-6 shadow-sm space-y-4 max-w-2xl mx-auto">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Formulir Pencatatan Biaya Operasional (OPEX)
              </h3>
              <p className="text-xs text-slate-500">
                Pilih beban alokasi investor agar saldo modal dan cash pool investor terupdate otomatis.
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 bg-purple-50 text-purple-700 rounded-full border border-purple-200">
              User Finance Mode
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tanggal Transaksi <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tipe Transaksi <span className="text-rose-500">*</span>
                </label>
                <div className="flex gap-4 mt-1.5">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="opextype"
                      value="EXPENSE"
                      checked={type === 'EXPENSE'}
                      onChange={() => setType('EXPENSE')}
                      className="text-purple-600 focus:ring-purple-500"
                    />
                    <span className="font-semibold text-slate-800">Biaya / Pengeluaran (Expense)</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="opextype"
                      value="INCOME"
                      checked={type === 'INCOME'}
                      onChange={() => setType('INCOME')}
                      className="text-purple-600 focus:ring-purple-500"
                    />
                    <span className="font-semibold text-slate-800">Pemasukan Non-Trading</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Kategori Biaya Operasional <span className="text-rose-500">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as OpexCategory)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-medium"
                >
                  <option value="PACKING_KARUNG">Karung Goni 50kg, Jarum & Tali Packing</option>
                  <option value="TENAGA_KERJA">Upah Buruh Kupas, Jemur & Sortir</option>
                  <option value="ANGKUT_EKSPEDISI">Sewa Truk ke Pelabuhan Talang Duku</option>
                  <option value="SEWA_FASILITAS">Sewa Lantai Jemur & Bangsal Betara</option>
                  <option value="BBM_TRANSPORT">BBM Armada & Transport Lapangan</option>
                  <option value="LISTRIK_AIR_MAINTENANCE">Listrik, Air & Perawatan Gudang</option>
                  <option value="PEMASUKAN_NON_TRADING">Pemasukan Non-Trading / Retur</option>
                  <option value="LAIN_LAIN">Biaya Operasional Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Beban Alokasi Investor <span className="text-rose-500">*</span>
                </label>
                <select
                  value={investorSourceId}
                  onChange={(e) => setInvestorSourceId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-bold text-emerald-800"
                >
                  <option value="POOL_ALL">Kas Operasional PT AYAH Agro Nusantara</option>
                  {investorUsers.map(inv => (
                    <option key={inv.id} value={inv.id}>
                      {inv.name} (Investor Slot)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Uraian / Deskripsi Rincian Biaya <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-medium"
                placeholder="Contoh: Pembelian 150 karung goni baru kapasitas 50kg untuk penampungan pinang kering di gudang..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nominal (IDR) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  min={1000}
                  step={10000}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 font-mono font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Metode Bayar</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-medium"
                >
                  <option value="CASH">Tunai Kas Kecil</option>
                  <option value="TRANSFER">Transfer Rekening Bank</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Penerima / Vendor</label>
                <input
                  type="text"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nama File Bukti / Nota Pembayaran</label>
              <input
                type="text"
                value={attachmentName}
                onChange={(e) => setAttachmentName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-1.5 px-3 text-slate-900 font-medium"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-xs"
              >
                Simpan & Bebankan ke Investor
              </button>
            </div>
          </form>
        </div>
      )}

      {/* FILTER & TABLE OPEX */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Daftar Biaya Operasional & Non-Trading ({filteredList.length} Transaksi)
            </h3>
            <p className="text-xs text-slate-500">
              Riwayat pengeluaran karung, upah jemur, sewa armada, dan fasilitas lapangan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-500">Kategori:</span>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="bg-transparent font-semibold text-slate-800 focus:outline-none"
              >
                <option value="ALL">Semua Kategori</option>
                <option value="PACKING_KARUNG">Karung & Packing</option>
                <option value="TENAGA_KERJA">Tenaga Kerja / Buruh</option>
                <option value="ANGKUT_EKSPEDISI">Ekspedisi Truk</option>
                <option value="SEWA_FASILITAS">Sewa Lantai / Gudang</option>
                <option value="BBM_TRANSPORT">BBM & Transport</option>
              </select>
            </div>

            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1">
              <span className="text-slate-500">Investor:</span>
              <select
                value={filterInvestor}
                onChange={(e) => setFilterInvestor(e.target.value)}
                className="bg-transparent font-semibold text-slate-800 focus:outline-none"
              >
                <option value="ALL">Semua Sumber Beban</option>
                {investorUsers.map(inv => (
                  <option key={inv.id} value={inv.id}>{inv.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">No. OPEX</th>
                <th className="py-2.5 px-3">Tanggal</th>
                <th className="py-2.5 px-3">Kategori</th>
                <th className="py-2.5 px-3">Uraian Biaya</th>
                <th className="py-2.5 px-3">Beban Investor</th>
                <th className="py-2.5 px-3">Penerima / Vendor</th>
                <th className="py-2.5 px-3 text-right">Nominal</th>
                {canManageOpex && <th className="py-2.5 px-3 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredList.map(t => (
                <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{t.transactionNumber}</td>
                  <td className="py-2.5 px-3 text-slate-500">{t.date}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                      {getCategoryLabel(t.category)}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 max-w-xs">
                    <span className="font-semibold text-slate-900 block truncate">{t.description}</span>
                    <span className="text-[10px] text-slate-400">Metode: {t.paymentMethod}</span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="font-bold text-emerald-800 block">{t.investorSourceName}</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">{t.recipientName}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                    {t.type === 'EXPENSE' ? (
                      <span className="text-rose-700">- {formatRupiah(t.amount)}</span>
                    ) : (
                      <span className="text-emerald-700">+ {formatRupiah(t.amount)}</span>
                    )}
                  </td>
                  {canManageOpex && (
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => setDeletingOpex(t)}
                        className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded"
                        title="Hapus Transaksi OPEX"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* IN-APP CONFIRM DELETE MODAL */}
      {deletingOpex && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
          <div className="bg-white border border-rose-200 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center gap-2.5 text-rose-700">
              <div className="p-2 bg-rose-50 rounded-xl border border-rose-200">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">Konfirmasi Hapus OPEX</h3>
                <p className="text-[11px] text-slate-500 font-mono">{deletingOpex.transactionNumber}</p>
              </div>
            </div>

            <p className="text-slate-700">
              Yakin ingin menghapus beban <strong>{deletingOpex.description}</strong> senilai <strong>{formatRupiah(deletingOpex.amount)}</strong>?
              {currentUser?.role === 'ADMIN_FINANCE' && (
                <span className="block mt-2 font-bold text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200 text-[11px]">
                  Perhatian: Tindakan hapus oleh Admin Finance wajib di-author oleh Super User / Admin Operation sebelum dihapus permanen.
                </span>
              )}
            </p>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setDeletingOpex(null)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  const res = deleteOpexTransaction(deletingOpex.id);
                  alert(res.message);
                  setDeletingOpex(null);
                }}
                className="px-4 py-1.5 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-lg shadow-xs"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
