import React, { useState } from 'react';
import { useApp, SIMULATED_TODAY } from '../context/AppContext';
import { CommodityConditionReport } from '../types';
import { 
  Boxes, 
  Warehouse, 
  TrendingUp, 
  TrendingDown, 
  Sun, 
  FileSpreadsheet, 
  Printer, 
  ShieldCheck, 
  Scale,
  Camera,
  Edit3,
  Trash2,
  Droplets,
  PackageCheck,
  MapPin,
  X,
  ClipboardList
} from 'lucide-react';
import { Pagination } from './Pagination';
import { ReportHeader } from './ReportHeader';
import { PinangConditionReportModal } from './PinangConditionReportModal';
import { exportToExcel, exportToPdf } from '../utils/exportUtils';

export const InventoryModule: React.FC = () => {
  const { 
    currentUser,
    inventoryStocks, 
    totalWarehouseKg, 
    warehouseCapacityKg, 
    purchases, 
    sales,
    conditionReports,
    deleteConditionReport,
    formatRupiah 
  } = useApp();

  const canEditCondition = currentUser?.role === 'ADMIN_OPERATION' || currentUser?.role === 'SUPERUSER';

  const [activeTab, setActiveTab] = useState<'summary' | 'movements' | 'conditions'>('summary');
  const [currentPage, setCurrentPage] = useState(1);
  const [condCurrentPage, setCondCurrentPage] = useState(1);
  const pageSize = 10;

  // Condition modal states
  const [isConditionModalOpen, setIsConditionModalOpen] = useState(false);
  const [editingReport, setEditingReport] = useState<CommodityConditionReport | null>(null);
  const [preselectedGradeId, setPreselectedGradeId] = useState<string | undefined>(undefined);
  const [zoomedPhotoUrl, setZoomedPhotoUrl] = useState<string | null>(null);
  const [deletingReport, setDeletingReport] = useState<CommodityConditionReport | null>(null);

  // Build movement records from purchases and sales
  const movements = React.useMemo(() => {
    const list: Array<{
      id: string;
      date: string;
      type: 'IN_PURCHASE' | 'OUT_SALE';
      referenceNo: string;
      partyName: string;
      gradeName: string;
      quantityKg: number;
      unitPrice: number;
    }> = [];

    purchases.forEach(p => {
      p.items.forEach(item => {
        list.push({
          id: `in-${p.id}-${item.id}`,
          date: p.date,
          type: 'IN_PURCHASE',
          referenceNo: p.purchaseNumber,
          partyName: p.farmerName,
          gradeName: item.gradeName,
          quantityKg: item.netWeightKg,
          unitPrice: item.pricePerKg
        });
      });
    });

    sales.forEach(s => {
      s.items.forEach(item => {
        list.push({
          id: `out-${s.id}-${item.id}`,
          date: s.date,
          type: 'OUT_SALE',
          referenceNo: s.invoiceNumber,
          partyName: s.buyerCompanyName || s.buyerName,
          gradeName: item.gradeName,
          quantityKg: item.soldWeightKg,
          unitPrice: item.pricePerKg
        });
      });
    });

    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [purchases, sales]);

  const sortedConditionReports = React.useMemo(() => {
    return [...conditionReports].sort(
      (a, b) => new Date(b.reportDate).getTime() - new Date(a.reportDate).getTime()
    );
  }, [conditionReports]);

  const paginatedMovements = movements.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const paginatedConditions = sortedConditionReports.slice((condCurrentPage - 1) * pageSize, condCurrentPage * pageSize);

  const capacityPct = Math.min(100, ((totalWarehouseKg / warehouseCapacityKg) * 100));
  const totalDriedKg = inventoryStocks.reduce((sum, s) => sum + (s.driedStockKg || 0), 0);
  const totalReadyKg = inventoryStocks.reduce((sum, s) => sum + s.readyStockKg, 0);
  const totalDryingKg = inventoryStocks.reduce((sum, s) => sum + s.dryingStockKg, 0);

  const handleOpenNewCondition = (gradeId?: string) => {
    setEditingReport(null);
    setPreselectedGradeId(gradeId);
    setIsConditionModalOpen(true);
  };

  const handleOpenEditCondition = (rep: CommodityConditionReport) => {
    setEditingReport(rep);
    setPreselectedGradeId(rep.gradeId);
    setIsConditionModalOpen(true);
  };

  const handleExportExcel = () => {
    if (activeTab === 'conditions') {
      const data = sortedConditionReports.map(r => ({
        'Tanggal': r.reportDate,
        'Grade': r.gradeName || '-',
        'Kode Batch': r.batchCode,
        'Tahap Fisik': r.stage,
        'Sudah Kering (kg)': r.driedKg ?? 0,
        'Siap Jual (kg)': r.readyToSellKg ?? 0,
        'Sedang Jemur (kg)': r.dryingKg ?? 0,
        'Susut (kg)': r.shrinkageKg ?? 0,
        'Kadar Air (%)': r.moisturePercent,
        'Terkait Penjualan': r.relatedSaleRef || '-',
        'Lokasi': r.physicalLocation,
        'Pelapor / Editor': r.updatedByName || r.reportedByName
      }));
      exportToExcel(data, `Riwayat_Real_Fisik_Gudang_${SIMULATED_TODAY}`);
      return;
    }

    const data = inventoryStocks.map(s => ({
      'Kode Grade': s.gradeCode,
      'Nama Kategori Grade': s.gradeName,
      'Total Masuk Beli (kg)': s.totalPurchasedKg,
      'Susut Kering (kg)': s.shrinkageKg,
      'Total Keluar Jual (kg)': s.totalSoldKg,
      'Stok Jemur (kg)': s.dryingStockKg,
      'Sudah Kering (kg)': s.driedStockKg,
      'Stok Siap Jual (kg)': s.readyStockKg,
      'Total Stok Tersedia (kg)': s.availableStockKg,
      'Harga Pokok Rata2 (Rp)': s.averageCostPerKg,
      'Estimasi Nilai Stok (Rp)': s.totalAssetValue,
      'Update Fisik Terakhir': s.lastConditionUpdatedAt || '-'
    }));
    exportToExcel(data, `Laporan_Stok_Gudang_PT_Ayah_Agro_${SIMULATED_TODAY}`);
  };

  const handleExportPdf = () => {
    if (activeTab === 'conditions') {
      const columns = ['Tanggal', 'Grade / Batch', 'Kering', 'Siap Jual', 'Jemur', 'Susut', 'Kadar Air', 'Ref Jual'];
      const rows = sortedConditionReports.map(r => [
        r.reportDate,
        `${r.gradeName || r.batchCode}`,
        `${(r.driedKg ?? 0).toLocaleString()} kg`,
        `${(r.readyToSellKg ?? 0).toLocaleString()} kg`,
        `${(r.dryingKg ?? 0).toLocaleString()} kg`,
        `${(r.shrinkageKg ?? 0).toLocaleString()} kg`,
        `${r.moisturePercent}%`,
        r.relatedSaleRef || '-'
      ]);
      exportToPdf(
        'RIWAYAT LAPORAN REAL FISIK & KONDISI GUDANG',
        'Monitoring Harian Stok Kering, Siap Jual & Pasca Penjualan',
        columns,
        rows,
        `Riwayat_Real_Fisik_Gudang_${SIMULATED_TODAY}`
      );
      return;
    }

    const columns = ['Kategori Grade', 'Masuk (kg)', 'Keluar (kg)', 'Kering', 'Siap Jual', 'Jemur', 'Total Stok', 'Nilai Aset'];
    const rows = inventoryStocks.map(s => [
      s.gradeName,
      `${s.totalPurchasedKg.toLocaleString()} kg`,
      `${s.totalSoldKg.toLocaleString()} kg`,
      `${s.driedStockKg.toLocaleString()} kg`,
      `${s.readyStockKg.toLocaleString()} kg`,
      `${s.dryingStockKg.toLocaleString()} kg`,
      `${s.availableStockKg.toLocaleString()} kg`,
      formatRupiah(s.totalAssetValue)
    ]);
    exportToPdf(
      'LAPORAN INVENTORY & POSISI STOK GUDANG',
      'Sentra Pengolahan & Gudang Komoditas Pinang Betara',
      columns,
      rows,
      `Stok_Gudang_${SIMULATED_TODAY}`
    );
  };

  return (
    <div className="space-y-6">
      {/* Official Top Report Header */}
      <ReportHeader 
        documentTitle="MODUL INVENTORY, KONTROL STOK & LAPORAN REAL FISIK GUDANG"
        documentSubtitle="Terintegrasi Langsung dengan Pembelian Petani, Penjualan Komersial & Update Kondisi Fisik Harian"
        referenceNumber="INV-WH-BETARA-01"
        date="23 Oktober 2026"
      />

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <Warehouse className="w-5 h-5 text-emerald-600" />
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Gudang Sentra Betara (Kapasitas: 100 Ton)
            </h2>
            <p className="text-xs text-slate-500">
              Stok gudang otomatis sinkron dengan pembelian (+), penjualan (-), dan update harian kondisi fisik kering / siap jual.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canEditCondition && (
            <button
              onClick={() => handleOpenNewCondition()}
              className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
            >
              <Camera className="w-4 h-4" />
              <span>Update Kondisi Gudang (Real Fisik)</span>
            </button>
          )}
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
        </div>
      </div>

      {/* 4 Stat Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Stok Fisik */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-xs text-slate-500 block mb-1">Total Stok Pinang Fisik</span>
          <div className="text-2xl font-extrabold font-mono text-emerald-700">
            {totalWarehouseKg.toLocaleString('id-ID')} <span className="text-xs font-medium text-slate-500">kg</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex justify-between items-center">
            <span>Nilai Aset Pinang:</span>
            <span className="font-bold text-slate-900">
              {formatRupiah(inventoryStocks.reduce((sum, s) => sum + s.totalAssetValue, 0))}
            </span>
          </div>
        </div>

        {/* Kapasitas Gudang */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-xs text-slate-500 block mb-1">Kapasitas & Kuota Gudang</span>
          <div className="text-2xl font-extrabold font-mono text-slate-900">
            {capacityPct.toFixed(1)}% <span className="text-xs font-medium text-slate-500">Terisi</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 mt-2.5 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all ${capacityPct > 85 ? 'bg-rose-500' : 'bg-emerald-600'}`}
              style={{ width: `${capacityPct}%` }}
            ></div>
          </div>
          <div className="mt-1 text-[10px] text-slate-400 flex justify-between">
            <span>Terpakai: {(totalWarehouseKg / 1000).toFixed(2)} Ton</span>
            <span>Maks: 100 Ton</span>
          </div>
        </div>

        {/* Sedang Pengeringan Jemur */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-xs text-slate-500 block mb-1">Stok Sedang Jemur (SLA 7 Hari)</span>
          <div className="text-2xl font-extrabold font-mono text-amber-700">
            {totalDryingKg.toLocaleString('id-ID')} <span className="text-xs font-medium text-slate-500">kg</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center gap-1">
            <Sun className="w-3.5 h-3.5 text-amber-500" />
            <span>Target turun kadar air menuju ≤13%</span>
          </div>
        </div>

        {/* Sudah Kering & Siap Jual */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-xs text-slate-500 block mb-1">Sudah Kering & Siap Jual</span>
          <div className="text-2xl font-extrabold font-mono text-blue-700">
            {totalReadyKg.toLocaleString('id-ID')} <span className="text-xs font-medium text-slate-500">kg siap jual</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Sudah Kering:</span>
            </span>
            <strong className="font-mono text-emerald-800">{totalDriedKg.toLocaleString('id-ID')} kg</strong>
          </div>
        </div>
      </div>

      {/* Tabs View */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="flex overflow-x-auto border-b border-slate-200 px-4 pt-3 gap-4 text-xs font-bold">
          <button
            onClick={() => setActiveTab('summary')}
            className={`pb-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'summary'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Boxes className="w-4 h-4" />
            <span>Posisi Stok Per Kategori Grade</span>
          </button>
          <button
            onClick={() => setActiveTab('conditions')}
            className={`pb-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'conditions'
                ? 'border-amber-600 text-amber-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>Riwayat Laporan Real Fisik & Kondisi Gudang ({conditionReports.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('movements')}
            className={`pb-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'movements'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>Riwayat Mutasi Masuk & Keluar ({movements.length})</span>
          </button>
        </div>

        {/* Tab 1: Posisi Stok Per Kategori Grade */}
        {activeTab === 'summary' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Kategori Grade Pinang</th>
                  <th className="py-3 px-3 text-right">Masuk (Beli)</th>
                  <th className="py-3 px-3 text-right">Susut</th>
                  <th className="py-3 px-3 text-right">Keluar (Jual)</th>
                  <th className="py-3 px-3 text-right">Sedang Jemur</th>
                  <th className="py-3 px-3 text-right">Sudah Kering</th>
                  <th className="py-3 px-3 text-right">Siap Jual</th>
                  <th className="py-3 px-3 text-right">Sisa Stok</th>
                  <th className="py-3 px-3 text-right">Estimasi Nilai</th>
                  {canEditCondition && <th className="py-3 px-3 text-center">Update</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {inventoryStocks.map(stock => (
                  <tr key={stock.gradeId} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <span className="font-extrabold text-slate-900 block">{stock.gradeName}</span>
                      <span className="text-[10px] text-slate-400 font-mono block">
                        {stock.gradeCode} • HPP: Rp {stock.averageCostPerKg.toLocaleString('id-ID')}/kg
                      </span>
                      {stock.lastConditionUpdatedAt && (
                        <span className="text-[10px] text-amber-700 font-medium block mt-0.5">
                          Update fisik: {stock.lastConditionUpdatedAt}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-medium text-slate-800">
                      +{stock.totalPurchasedKg.toLocaleString('id-ID')} kg
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-400">
                      {stock.shrinkageKg > 0 ? `-${stock.shrinkageKg.toLocaleString('id-ID')} kg` : '-'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-medium text-rose-600">
                      {stock.totalSoldKg > 0 ? `-${stock.totalSoldKg.toLocaleString('id-ID')} kg` : '0 kg'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-amber-700 font-semibold">
                      {stock.dryingStockKg.toLocaleString('id-ID')} kg
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-emerald-700 font-semibold">
                      {stock.driedStockKg.toLocaleString('id-ID')} kg
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-blue-700 font-semibold">
                      {stock.readyStockKg.toLocaleString('id-ID')} kg
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-extrabold text-emerald-700 text-sm">
                      {stock.availableStockKg.toLocaleString('id-ID')} kg
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                      {formatRupiah(stock.totalAssetValue)}
                    </td>
                    {canEditCondition && (
                      <td className="py-3 px-3 text-center">
                        <button
                          onClick={() => handleOpenNewCondition(stock.gradeId)}
                          className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-[10px] font-bold inline-flex items-center gap-1"
                          title="Update kondisi fisik harian untuk grade ini"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Kondisi</span>
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 border-t border-slate-200 font-extrabold text-slate-900 text-xs">
                <tr>
                  <td className="py-3 px-4 uppercase">Total Konsolidasi Stok</td>
                  <td className="py-3 px-3 text-right font-mono">
                    +{inventoryStocks.reduce((s, c) => s + c.totalPurchasedKg, 0).toLocaleString()} kg
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-slate-400">
                    -{inventoryStocks.reduce((s, c) => s + c.shrinkageKg, 0).toLocaleString()} kg
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-rose-600">
                    -{inventoryStocks.reduce((s, c) => s + c.totalSoldKg, 0).toLocaleString()} kg
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-amber-700">
                    {totalDryingKg.toLocaleString()} kg
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-emerald-700">
                    {totalDriedKg.toLocaleString()} kg
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-blue-700">
                    {totalReadyKg.toLocaleString()} kg
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-emerald-800 text-sm">
                    {totalWarehouseKg.toLocaleString()} kg
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-emerald-800">
                    {formatRupiah(inventoryStocks.reduce((s, c) => s + c.totalAssetValue, 0))}
                  </td>
                  {canEditCondition && <td></td>}
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        {/* Tab 2: Riwayat Laporan Real Fisik & Kondisi Gudang (Daily History + Edit) */}
        {activeTab === 'conditions' && (
          <div>
            <div className="p-4 bg-amber-50/50 border-b border-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-amber-900">
                <PackageCheck className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>
                  Catatan kronologis harian kondisi gudang (sudah kering, siap jual, sedang jemur, susut). Klik <strong>Edit</strong> untuk memperbarui laporan yang sudah dicatat.
                </span>
              </div>
              {canEditCondition && (
                <button
                  onClick={() => handleOpenNewCondition()}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-[11px] flex items-center gap-1 self-start sm:self-auto"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>+ Input Update Kondisi Hari Ini</span>
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Tanggal & Batch</th>
                    <th className="py-3 px-3">Grade & Lokasi</th>
                    <th className="py-3 px-3 text-right">Sudah Kering</th>
                    <th className="py-3 px-3 text-right">Siap Jual</th>
                    <th className="py-3 px-3 text-right">Sedang Jemur</th>
                    <th className="py-3 px-3 text-right">Susut</th>
                    <th className="py-3 px-3 text-center">Kadar Air</th>
                    <th className="py-3 px-3">Ref Penjualan / Catatan</th>
                    <th className="py-3 px-3 text-center">Foto</th>
                    {canEditCondition && <th className="py-3 px-4 text-center">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {paginatedConditions.map(rep => (
                    <tr key={rep.id} className="hover:bg-slate-50/70 transition-colors align-top">
                      <td className="py-3 px-4">
                        <span className="font-mono font-extrabold text-slate-900 block">{rep.reportDate}</span>
                        <span className="text-[10px] font-mono text-slate-500 block">{rep.batchCode}</span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          Oleh: {rep.updatedByName || rep.reportedByName}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-bold text-slate-900 block">{rep.gradeName || 'Pinang Betara'}</span>
                        <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold inline-block my-0.5">
                          {rep.stage.replace('_', ' ')} • Hari {rep.dryingDay}/7
                        </span>
                        <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                          <span className="line-clamp-1">{rep.physicalLocation}</span>
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700">
                        {(rep.driedKg ?? 0).toLocaleString('id-ID')} kg
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-blue-700">
                        {(rep.readyToSellKg ?? 0).toLocaleString('id-ID')} kg
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-amber-700">
                        {(rep.dryingKg ?? 0).toLocaleString('id-ID')} kg
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-500">
                        {(rep.shrinkageKg ?? 0).toLocaleString('id-ID')} kg
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-mono font-bold text-[10px] inline-flex items-center gap-1">
                          <Droplets className="w-3 h-3 text-blue-500" />
                          {rep.moisturePercent}%
                        </span>
                      </td>
                      <td className="py-3 px-3 max-w-[220px]">
                        {rep.relatedSaleRef && (
                          <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200 font-mono font-bold text-[10px] inline-block mb-1">
                            Pasca Jual: {rep.relatedSaleRef}
                          </span>
                        )}
                        <p className="text-[11px] text-slate-700 line-clamp-2">{rep.qualityCondition}</p>
                        <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">{rep.turnoverStatus}</p>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => setZoomedPhotoUrl(rep.photoUrl)}
                          className="w-11 h-11 rounded-lg overflow-hidden border border-slate-200 hover:border-emerald-500 transition-colors inline-block"
                          title="Klik untuk perbesar foto"
                        >
                          <img src={rep.photoUrl} alt="Real fisik" className="w-full h-full object-cover" />
                        </button>
                      </td>
                      {canEditCondition && (
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenEditCondition(rep)}
                              className="px-2 py-1 bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-800 border border-slate-200 rounded-lg text-[10px] font-bold flex items-center gap-1"
                              title="Edit laporan kondisi gudang"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingReport(rep)}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                              title="Hapus riwayat laporan"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                  {paginatedConditions.length === 0 && (
                    <tr>
                      <td colSpan={canEditCondition ? 10 : 9} className="py-8 text-center text-slate-400">
                        Belum ada laporan real fisik gudang tercatat.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <Pagination 
              currentPage={condCurrentPage}
              totalItems={sortedConditionReports.length}
              pageSize={pageSize}
              onPageChange={setCondCurrentPage}
            />
          </div>
        )}

        {/* Tab 3: Riwayat Mutasi Masuk & Keluar (With Pagination max 10) */}
        {activeTab === 'movements' && (
          <div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Tanggal</th>
                    <th className="py-3 px-3">Tipe Mutasi</th>
                    <th className="py-3 px-3">No. Referensi</th>
                    <th className="py-3 px-3">Pihak (Petani / Buyer)</th>
                    <th className="py-3 px-3">Grade Komoditas</th>
                    <th className="py-3 px-3 text-right">Volume (kg)</th>
                    <th className="py-3 px-4 text-right">Harga / kg</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {paginatedMovements.map(m => (
                    <tr key={m.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-4 text-slate-500 font-mono">{m.date}</td>
                      <td className="py-2.5 px-3">
                        {m.type === 'IN_PURCHASE' ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[10px] flex items-center gap-1 w-max">
                            <TrendingUp className="w-3 h-3 text-emerald-600" /> Masuk Beli
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-bold text-[10px] flex items-center gap-1 w-max">
                            <TrendingDown className="w-3 h-3 text-blue-600" /> Keluar Jual
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{m.referenceNo}</td>
                      <td className="py-2.5 px-3 font-medium text-slate-800">{m.partyName}</td>
                      <td className="py-2.5 px-3">{m.gradeName}</td>
                      <td className={`py-2.5 px-3 text-right font-mono font-bold ${m.type === 'IN_PURCHASE' ? 'text-emerald-700' : 'text-blue-700'}`}>
                        {m.type === 'IN_PURCHASE' ? '+' : '-'}{m.quantityKg.toLocaleString('id-ID')} kg
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-slate-800">
                        Rp {m.unitPrice.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))}
                  {paginatedMovements.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        Belum ada mutasi stok tercatat.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <Pagination 
              currentPage={currentPage}
              totalItems={movements.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>

      {/* Modal Update / Edit Kondisi Gudang */}
      <PinangConditionReportModal
        isOpen={isConditionModalOpen}
        onClose={() => {
          setIsConditionModalOpen(false);
          setEditingReport(null);
          setPreselectedGradeId(undefined);
        }}
        editingReport={editingReport}
        initialGradeId={preselectedGradeId}
      />

      {/* Zoom Photo Modal */}
      {zoomedPhotoUrl && (
        <div 
          onClick={() => setZoomedPhotoUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="relative max-w-2xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setZoomedPhotoUrl(null)}
              className="absolute top-3 right-3 p-1.5 bg-black/60 text-white rounded-full hover:bg-black/80"
            >
              <X className="w-4 h-4" />
            </button>
            <img src={zoomedPhotoUrl} alt="Detail Kondisi Gudang" className="w-full max-h-[80vh] object-contain bg-slate-900" />
          </div>
        </div>
      )}

      {/* Confirm Delete Condition Report */}
      {deletingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
          <div className="bg-white border border-rose-200 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center gap-2.5 text-rose-700">
              <div className="p-2 bg-rose-50 rounded-xl border border-rose-200">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">Hapus Riwayat Kondisi Gudang</h3>
                <p className="text-[11px] text-slate-500 font-mono">{deletingReport.reportDate} • {deletingReport.batchCode}</p>
              </div>
            </div>
            <p className="text-slate-700">
              Yakin ingin menghapus catatan kondisi fisik gudang untuk <strong>{deletingReport.gradeName || deletingReport.batchCode}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingReport(null)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-lg"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteConditionReport(deletingReport.id);
                  setDeletingReport(null);
                }}
                className="px-4 py-1.5 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-lg"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
