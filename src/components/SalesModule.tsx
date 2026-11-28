import React, { useState } from 'react';
import { useApp, SIMULATED_TODAY } from '../context/AppContext';
import { 
  TrendingUp, 
  Plus, 
  FileSpreadsheet, 
  Printer, 
  Scale, 
  CheckCircle2, 
  Eye, 
  Trash2, 
  X, 
  Search,
  Warehouse,
  PackageCheck
} from 'lucide-react';
import { SaleItem, SaleTransaction } from '../types';
import { exportToExcel, exportToPdf } from '../utils/exportUtils';
import { InvoiceModal } from './InvoiceModal';
import { PinangConditionReportModal } from './PinangConditionReportModal';
import { Pagination } from './Pagination';
import { ReportHeader } from './ReportHeader';

export const SalesModule: React.FC = () => {
  const { 
    currentUser, 
    sales, 
    buyers, 
    grades,
    inventoryStocks,
    createSale, 
    deleteSale,
    markSaleAsPaid,
    formatRupiah 
  } = useApp();

  const isFinanceOrSuper = currentUser?.role === 'ADMIN_FINANCE' || currentUser?.role === 'SUPERUSER';
  const canUpdateCondition = currentUser?.role === 'ADMIN_OPERATION' || currentUser?.role === 'SUPERUSER';

  const [showForm, setShowForm] = useState(false);
  const [activeInvoiceSale, setActiveInvoiceSale] = useState<SaleTransaction | null>(null);
  const [deletingSale, setDeletingSale] = useState<SaleTransaction | null>(null);
  const [payingSale, setPayingSale] = useState<SaleTransaction | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'SUCCESS' | 'WARNING'; text: string; saleRef?: string; gradeId?: string } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [searchTerm, setSearchTerm] = useState('');

  // Warehouse Condition Report Modal (post-sale quick update)
  const [isConditionModalOpen, setIsConditionModalOpen] = useState(false);
  const [conditionSaleRef, setConditionSaleRef] = useState<string | undefined>(undefined);
  const [conditionGradeId, setConditionGradeId] = useState<string | undefined>(undefined);

  // Form states
  const activeBuyers = buyers.filter(b => b.status === 'ACTIVE');
  const [buyerId, setBuyerId] = useState(activeBuyers[0]?.id || '');
  const [saleDate, setSaleDate] = useState(SIMULATED_TODAY);
  const [notes, setNotes] = useState('Kontainer ekspor 20ft FOB Pelabuhan Talang Duku, Muaro Jambi.');

  const getDefaultWeightForGrade = (gId: string) => {
    const stock = inventoryStocks.find(s => s.gradeId === gId);
    const avail = stock?.availableStockKg || 0;
    if (avail <= 0) return '0';
    return String(Math.min(100, avail));
  };

  // Multi-Grade Items State
  const [items, setItems] = useState<Array<{
    gradeId: string;
    soldWeight: string;
    pricePerKg: string;
  }>>([
    {
      gradeId: grades[0]?.id || 'grd-01',
      soldWeight: getDefaultWeightForGrade(grades[0]?.id || 'grd-01'),
      pricePerKg: '24500'
    }
  ]);

  const selectedBuyer = buyers.find(b => b.id === buyerId);

  const handleOpenConditionModal = (saleRef?: string, gradeId?: string) => {
    setConditionSaleRef(saleRef);
    setConditionGradeId(gradeId);
    setIsConditionModalOpen(true);
  };

  // Add item row
  const handleAddItemRow = () => {
    const nextGrade = grades[items.length % grades.length] || grades[0];
    setItems(prev => [
      ...prev,
      {
        gradeId: nextGrade.id,
        soldWeight: getDefaultWeightForGrade(nextGrade.id),
        pricePerKg: '20000'
      }
    ]);
  };

  const handleRemoveItemRow = (index: number) => {
    if (items.length <= 1) {
      return;
    }
    setItems(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleItemChange = (index: number, field: string, value: string) => {
    setItems(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  // Computed Totals for Form
  const calculatedItems: SaleItem[] = items.map((it, idx) => {
    const grd = grades.find(g => g.id === it.gradeId) || grades[0];
    const weight = parseFloat(it.soldWeight) || 0;
    const price = parseFloat(it.pricePerKg) || 0;
    const subtotal = Math.round(weight * price);
    return {
      id: `sale-item-${idx}-${Date.now()}`,
      gradeId: grd?.id || 'grd-01',
      gradeCode: grd?.code || 'GRADE-SUPER',
      gradeName: grd?.name || 'Pinang Betara',
      soldWeightKg: weight,
      pricePerKg: price,
      subtotal
    };
  });

  const totalSoldWeight = calculatedItems.reduce((sum, it) => sum + it.soldWeightKg, 0);
  const totalRevenue = calculatedItems.reduce((sum, it) => sum + it.subtotal, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBuyer) {
      setFeedbackMsg({ type: 'WARNING', text: 'Pilih pembeli terlebih dahulu.' });
      return;
    }

    if (totalSoldWeight <= 0) {
      setFeedbackMsg({ type: 'WARNING', text: 'Total volume penjualan harus lebih besar dari 0 kg.' });
      return;
    }

    const newSaleData = {
      date: saleDate,
      buyerId: selectedBuyer.id,
      buyerName: selectedBuyer.name,
      buyerCompanyName: selectedBuyer.companyName || 'Perusahaan Pembeli Ekspor',
      buyerLocation: selectedBuyer.location || 'Pelabuhan Talang Duku',
      buyerAddress: selectedBuyer.address || selectedBuyer.location || 'Pelabuhan Talang Duku',
      items: calculatedItems,
      totalSoldWeightKg: totalSoldWeight,
      totalGrossRevenue: totalRevenue,
      notes,
      batchId: 'BATCH-JMB-2610-01',
      tripId: 'TRIP-202610-01',
      paymentStatus: 'MENUNGGU_PEMBAYARAN' as const
    };

    const nextInvNumber = `INV-202610-${String(sales.length + 1).padStart(3, '0')}`;
    const res = createSale(newSaleData);
    if (res.success) {
      setFeedbackMsg({
        type: 'SUCCESS',
        text: res.message,
        saleRef: nextInvNumber,
        gradeId: calculatedItems[0]?.gradeId
      });
      setShowForm(false);
      // Immediately open printable invoice modal
      setActiveInvoiceSale({
        ...newSaleData,
        id: `sale-${Date.now()}`,
        invoiceNumber: nextInvNumber,
        createdByName: currentUser?.name || 'Rudi Hartono'
      });
      // Reset items
      const firstGid = grades[0]?.id || 'grd-01';
      setItems([{
        gradeId: firstGid,
        soldWeight: getDefaultWeightForGrade(firstGid),
        pricePerKg: '24500'
      }]);
    } else {
      setFeedbackMsg({ type: 'WARNING', text: res.message });
    }
  };

  // Filtered sales
  const filteredSales = sales.filter(s => {
    const matchSearch = s.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.buyerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.buyerCompanyName && s.buyerCompanyName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      s.items.some(i => i.gradeName.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchSearch;
  });

  const paginatedSales = filteredSales.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleExportExcel = () => {
    const data = sales.map(s => ({
      'No. Invoice': s.invoiceNumber,
      'Tanggal': s.date,
      'Perusahaan Pembeli': s.buyerCompanyName || s.buyerName,
      'Lokasi Pelabuhan': s.buyerLocation,
      'Rincian Grade': s.items.map(i => `${i.gradeName} (${i.soldWeightKg}kg @Rp${i.pricePerKg})`).join('; '),
      'Total Volume (kg)': s.totalSoldWeightKg,
      'Total Gross Revenue (Rp)': s.totalGrossRevenue,
      'Status Pembayaran': s.paymentStatus
    }));
    exportToExcel(data, `Laporan_Penjualan_Pinang_${SIMULATED_TODAY}`);
  };

  const handleExportPdf = () => {
    const columns = ['No. Invoice', 'Tanggal', 'Buyer', 'Grade', 'Volume (kg)', 'Total Nilai (IDR)', 'Status'];
    const rows = sales.map(s => [
      s.invoiceNumber,
      s.date,
      s.buyerCompanyName || s.buyerName,
      s.items.map(i => i.gradeName).join(', '),
      `${s.totalSoldWeightKg.toLocaleString()} kg`,
      formatRupiah(s.totalGrossRevenue),
      s.paymentStatus
    ]);
    exportToPdf(
      'LAPORAN PENJUALAN & EKSPOR PINANG JAMBI',
      'FOB Pelabuhan Talang Duku & Ekspor Internasional',
      columns,
      rows,
      `Penjualan_Pinang_${SIMULATED_TODAY}`
    );
  };

  return (
    <div className="space-y-6">
      {/* Official Top Report Header */}
      <ReportHeader 
        documentTitle="MODUL PENJUALAN & EKSPOR PINANG (COMMERCIAL SALES)"
        documentSubtitle="Terintegrasi Otomatis dengan Pengurangan Stok Gudang & Update Kondisi Fisik Pasca Jual"
        referenceNumber="SLS-MOD-2026-01"
        date="23 Oktober 2026"
      />

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-600" />
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Transaksi Penjualan & Invoice Komersial
            </h2>
            <p className="text-xs text-slate-500">
              Volume penjualan tervalidasi terhadap stok gudang tersedia. Setelah menjual, perbarui kondisi gudang kering & siap jual.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Ekspor Excel</span>
          </button>
          <button
            onClick={handleExportPdf}
            className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            <span>Cetak PDF</span>
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{showForm ? 'Tutup Formulir' : 'Input Penjualan Baru'}</span>
          </button>
        </div>
      </div>

      {/* MULTI-GRADE SALE INPUT FORM */}
      {showForm && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5 animate-in fade-in duration-200">
          <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Formulir Penerbitan Invoice Penjualan Ekspor
              </h3>
              <p className="text-xs text-slate-500">
                Pilih pembeli dan masukkan rincian pinang yang dijual sesuai stok gudang tersedia.
              </p>
            </div>
            <button 
              onClick={() => setShowForm(false)} 
              className="p-1 text-slate-400 hover:text-slate-600 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {/* Header: Tanggal & Buyer */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tanggal Pengiriman / Invoice *
                </label>
                <input
                  type="date"
                  required
                  value={saleDate}
                  onChange={(e) => setSaleDate(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl p-2.5 font-mono text-slate-900 font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Pilih Pembeli (Buyer Ekspor / Domestik) *
                </label>
                <select
                  required
                  value={buyerId}
                  onChange={(e) => setBuyerId(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-slate-900 font-bold"
                >
                  {activeBuyers.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.companyName || b.name} ({b.location})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* MULTI-GRADE SALE ITEMS */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-emerald-600" />
                  Rincian Grade Pinang yang Dijual ({items.length} Item)
                </span>
                <button
                  type="button"
                  onClick={handleAddItemRow}
                  className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg font-bold text-xs flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Tambah Grade Lain</span>
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Pilih Kategori Grade & Info Stok</th>
                      <th className="py-2.5 px-3 w-36">Volume Jual (kg)</th>
                      <th className="py-2.5 px-3 w-36">Harga Jual / kg (Rp)</th>
                      <th className="py-2.5 px-3 w-40 text-right">Subtotal Gross</th>
                      <th className="py-2.5 px-2 text-center w-12">Hapus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((item, idx) => {
                      const weight = parseFloat(item.soldWeight) || 0;
                      const price = parseFloat(item.pricePerKg) || 0;
                      const subtotal = Math.round(weight * price);
                      const stock = inventoryStocks.find(s => s.gradeId === item.gradeId);
                      const availKg = stock?.availableStockKg || 0;
                      const readyKg = stock?.readyStockKg || 0;
                      const isOverStock = weight > availKg;

                      return (
                        <tr key={idx} className="bg-white align-top">
                          <td className="py-2 px-3 space-y-1">
                            <select
                              value={item.gradeId}
                              onChange={(e) => handleItemChange(idx, 'gradeId', e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-900 text-xs"
                            >
                              {grades.map(g => {
                                const gst = inventoryStocks.find(st => st.gradeId === g.id);
                                return (
                                  <option key={g.id} value={g.id}>
                                    {g.name} ({g.code}) — Stok: {(gst?.availableStockKg || 0).toLocaleString('id-ID')} kg
                                  </option>
                                );
                              })}
                            </select>
                            <div className="flex items-center gap-2 text-[10px]">
                              <span className="text-slate-500 flex items-center gap-1">
                                <Warehouse className="w-3 h-3 text-emerald-600" />
                                Tersedia: <strong className="font-mono text-slate-800">{availKg.toLocaleString('id-ID')} kg</strong>
                              </span>
                              <span className="text-blue-700">
                                (Siap Jual: <strong className="font-mono">{readyKg.toLocaleString('id-ID')} kg</strong>)
                              </span>
                            </div>
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="number"
                              min="1"
                              required
                              value={item.soldWeight}
                              onChange={(e) => handleItemChange(idx, 'soldWeight', e.target.value)}
                              className={`w-full bg-slate-50 border rounded-lg p-2 font-mono font-bold text-xs ${
                                isOverStock ? 'border-rose-400 text-rose-700 bg-rose-50' : 'border-slate-200 text-slate-900'
                              }`}
                            />
                            {isOverStock && (
                              <span className="text-[10px] font-bold text-rose-600 block mt-0.5">
                                Melebihi stok ({availKg.toLocaleString('id-ID')} kg)
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="number"
                              required
                              value={item.pricePerKg}
                              onChange={(e) => handleItemChange(idx, 'pricePerKg', e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono font-bold text-slate-900 text-xs"
                            />
                          </td>
                          <td className="py-2 px-3 text-right font-mono font-extrabold text-emerald-700 pt-3.5">
                            {formatRupiah(subtotal)}
                          </td>
                          <td className="py-2 px-2 text-center pt-3">
                            {items.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveItemRow(idx)}
                                className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="bg-emerald-50/70 border-t border-emerald-200 font-extrabold text-slate-900">
                    <tr>
                      <td className="py-3 px-3 uppercase text-slate-800">
                        TOTAL PENJUALAN BERSIH:
                      </td>
                      <td className="py-3 px-3 font-mono text-emerald-900 text-sm">
                        {totalSoldWeight.toLocaleString('id-ID')} kg
                      </td>
                      <td></td>
                      <td className="py-3 px-3 text-right font-mono text-emerald-800 text-base">
                        {formatRupiah(totalRevenue)}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Notes */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <label className="block font-semibold text-slate-700 mb-1">
                Keterangan Dokumen / Kontrak Ekspor
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900"
              />
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-xs flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Terbitkan Invoice Komersial</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SEARCH & SALES TABLE */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden space-y-2">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Riwayat Penjualan & Invoice (Klik Baris Untuk Buka Invoice)
            </h3>
            <p className="text-[11px] text-slate-500">
              Klik transaksi untuk mencetak Invoice atau klik Update Gudang untuk mencatat sisa stok kering & siap jual setelah transaksi.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Cari no. invoice, buyer..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">No. Invoice</th>
                <th className="py-3 px-3">Tanggal</th>
                <th className="py-3 px-3">Perusahaan Pembeli (Buyer)</th>
                <th className="py-3 px-3">Grade Pinang Terjual</th>
                <th className="py-3 px-3 text-right">Volume (kg)</th>
                <th className="py-3 px-3 text-right">Total Nilai Penjualan</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {paginatedSales.map(s => (
                <tr 
                  key={s.id} 
                  onClick={() => setActiveInvoiceSale(s)}
                  className="hover:bg-emerald-50/50 cursor-pointer transition-colors group"
                >
                  <td className="py-3 px-4 font-mono font-extrabold text-slate-900 group-hover:text-emerald-700">
                    {s.invoiceNumber}
                  </td>
                  <td className="py-3 px-3 text-slate-500 font-mono">{s.date}</td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-slate-900 block">{s.buyerCompanyName || s.buyerName}</span>
                    <span className="text-[10px] text-slate-400">{s.buyerLocation}</span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex flex-wrap gap-1">
                      {s.items.map((it, idx) => (
                        <span key={idx} className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 text-[10px] font-semibold border border-blue-200">
                          {it.gradeName} ({it.soldWeightKg}kg)
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-extrabold text-slate-900">
                    {s.totalSoldWeightKg.toLocaleString()} kg
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700">
                    {formatRupiah(s.totalGrossRevenue)}
                  </td>
                  <td className="py-3 px-3 text-center">
                    {s.paymentStatus === 'LUNAS' ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold text-[10px]">
                        LUNAS
                      </span>
                    ) : (
                      <div className="space-y-1">
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 font-bold text-[10px] block">
                          Menunggu Bayar
                        </span>
                        {(new Date(SIMULATED_TODAY).getTime() - new Date(s.date).getTime() > 3 * 86400000) && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 font-extrabold text-[9px] block animate-pulse">
                            Piutang Belum Tertagih (&gt; 3 hari)
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveInvoiceSale(s);
                        }}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                        title="Lihat Commercial Invoice"
                      >
                        <Eye className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Invoice</span>
                      </button>

                      {canUpdateCondition && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenConditionModal(s.invoiceNumber, s.items[0]?.gradeId);
                          }}
                          className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors"
                          title="Update Kondisi Gudang Pasca Penjualan"
                        >
                          <PackageCheck className="w-3 h-3" />
                          <span>Gudang</span>
                        </button>
                      )}

                      {s.paymentStatus !== 'LUNAS' && isFinanceOrSuper && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setPayingSale(s);
                          }}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-xs transition-colors"
                          title="Tandai Pembayaran Lunas (Auto Jurnal & Trigger Bagi Hasil)"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Paid</span>
                        </button>
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletingSale(s);
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                        title="Hapus Invoice Penjualan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginatedSales.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Tidak ada transaksi penjualan yang cocok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination 
          currentPage={currentPage}
          totalItems={filteredSales.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* OFFICIAL COMMERCIAL INVOICE MODAL */}
      <InvoiceModal
        sale={activeInvoiceSale}
        isOpen={!!activeInvoiceSale}
        onClose={() => setActiveInvoiceSale(null)}
        formatRupiah={formatRupiah}
      />

      {/* POST-SALE CONDITION UPDATE MODAL */}
      <PinangConditionReportModal
        isOpen={isConditionModalOpen}
        onClose={() => {
          setIsConditionModalOpen(false);
          setConditionSaleRef(undefined);
          setConditionGradeId(undefined);
        }}
        initialSaleRef={conditionSaleRef}
        initialGradeId={conditionGradeId}
      />

      {/* IN-APP CONFIRM DELETE MODAL */}
      {deletingSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
          <div className="bg-white border border-rose-200 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center gap-2.5 text-rose-700">
              <div className="p-2 bg-rose-50 rounded-xl border border-rose-200">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">Konfirmasi Hapus Invoice</h3>
                <p className="text-[11px] text-slate-500 font-mono">{deletingSale.invoiceNumber}</p>
              </div>
            </div>

            <p className="text-slate-700">
              Yakin ingin menghapus invoice penjualan ke <strong>{deletingSale.buyerCompanyName || deletingSale.buyerName}</strong> sebesar <strong>{formatRupiah(deletingSale.totalGrossRevenue)}</strong>?
              {currentUser?.role !== 'SUPERUSER' && (
                <span className="block mt-2 font-bold text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200 text-[11px]">
                  Perhatian: Tindakan hapus ini akan dikirim ke antrean Author Super User / Admin Operation sebelum dihapus permanen.
                </span>
              )}
            </p>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setDeletingSale(null)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  const res = deleteSale(deletingSale.id);
                  setFeedbackMsg({ type: res.requiresApproval ? 'WARNING' : 'SUCCESS', text: res.message });
                  setDeletingSale(null);
                }}
                className="px-4 py-1.5 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-lg shadow-xs"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM MARK AS PAID MODAL */}
      {payingSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
          <div className="bg-white border border-emerald-200 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center gap-2.5 text-emerald-800">
              <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-200">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">Konfirmasi Pelunasan Penjualan</h3>
                <p className="text-[11px] text-slate-500 font-mono">{payingSale.invoiceNumber}</p>
              </div>
            </div>

            <p className="text-slate-700">
              Pembeli <strong>{payingSale.buyerCompanyName || payingSale.buyerName}</strong> telah melunasi invoice sebesar <strong className="text-emerald-700">{formatRupiah(payingSale.totalGrossRevenue)}</strong>.
            </p>

            <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-200 space-y-1 text-[11px] text-emerald-950">
              <span className="font-bold block">Otomasi Sistem:</span>
              <p>1. Membentuk Jurnal Otomatis: <b>Db Kas Bank (1-1002) / Cr Piutang Pembelian (1-1004)</b>.</p>
              <p>2. Mengirim notifikasi ke Admin Finance & Super User untuk segera menyalurkan <b>Bagi Hasil Slot Rp 1.200.000</b> per slot aktif.</p>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setPayingSale(null)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  markSaleAsPaid(payingSale.id);
                  setFeedbackMsg({ type: 'SUCCESS', text: `Invoice ${payingSale.invoiceNumber} berhasil ditandai LUNAS! Jurnal otomatis telah terbentuk dan notifikasi bagi hasil telah dikirim.` });
                  setPayingSale(null);
                }}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-xs flex items-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Konfirmasi Lunas</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FEEDBACK BANNER WITH POST-SALE WAREHOUSE CONDITION ACTION */}
      {feedbackMsg && (
        <div className={`fixed bottom-5 right-5 z-50 p-4 rounded-xl shadow-xl border text-xs max-w-md space-y-2.5 ${
          feedbackMsg.type === 'SUCCESS' ? 'bg-emerald-900 text-white border-emerald-700' : 'bg-amber-900 text-white border-amber-700'
        }`}>
          <div className="flex items-start justify-between gap-3">
            <p className="font-bold leading-relaxed">{feedbackMsg.text}</p>
            <button
              type="button"
              onClick={() => setFeedbackMsg(null)}
              className="text-white/70 hover:text-white flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {feedbackMsg.saleRef && canUpdateCondition && (
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const sRef = feedbackMsg.saleRef;
                  const gId = feedbackMsg.gradeId;
                  setFeedbackMsg(null);
                  handleOpenConditionModal(sRef, gId);
                }}
                className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-lg flex items-center gap-1.5 shadow-xs"
              >
                <PackageCheck className="w-3.5 h-3.5" />
                <span>Update Kondisi Gudang Sekarang</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
