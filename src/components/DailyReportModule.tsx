import React, { useMemo, useState } from 'react';
import { useApp, SIMULATED_TODAY } from '../context/AppContext';
import { DailyPriceReport } from '../types';
import {
  BarChart3,
  Plus,
  FileSpreadsheet,
  Printer,
  TrendingUp,
  TrendingDown,
  Edit3,
  Trash2,
  X,
  CheckCircle2,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Info
} from 'lucide-react';
import { ReportHeader } from './ReportHeader';
import { Pagination } from './Pagination';
import { exportToExcel, exportToPdf } from '../utils/exportUtils';

interface CombinedDailyRow {
  key: string;
  date: string;
  gradeId: string;
  gradeCode: string;
  gradeName: string;
  buyPricePerKg: number;
  sellPricePerKg: number;
  spreadPerKg: number;
  spreadPct: number;
  buyDelta: number | null;
  sellDelta: number | null;
  boughtKg: number;
  soldKg: number;
  source: 'MANUAL' | 'ACTUAL' | 'BOTH';
  manualReport?: DailyPriceReport;
  notes?: string;
  recordedByName: string;
}

export const DailyReportModule: React.FC = () => {
  const {
    currentUser,
    grades,
    purchases,
    sales,
    dailyPriceReports,
    addDailyPriceReport,
    editDailyPriceReport,
    deleteDailyPriceReport,
    formatRupiah
  } = useApp();

  const canManage = currentUser?.role === 'ADMIN_OPERATION' || currentUser?.role === 'SUPERUSER';

  const [selectedGradeFilter, setSelectedGradeFilter] = useState<string>(grades[0]?.id || 'ALL');
  const [rangeFilter, setRangeFilter] = useState<'7D' | '30D' | 'ALL'>('30D');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Hover state on SVG chart
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Form Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<DailyPriceReport | null>(null);
  const [deletingEntry, setDeletingEntry] = useState<DailyPriceReport | null>(null);

  const [formDate, setFormDate] = useState(SIMULATED_TODAY);
  const [formGradeId, setFormGradeId] = useState(grades[0]?.id || 'grd-01');
  const [formBuyPrice, setFormBuyPrice] = useState('15500');
  const [formSellPrice, setFormSellPrice] = useState('25000');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Merge manual dailyPriceReports + actual purchase/sale weighted averages per (date, gradeId)
  const combinedRows: CombinedDailyRow[] = useMemo(() => {
    type DailyBucket = {
      date: string;
      gradeId: string;
      gradeCode: string;
      gradeName: string;
      manual?: DailyPriceReport;
      buyKg: number;
      buySpend: number;
      sellKg: number;
      sellRev: number;
    };

    const map = new Map<string, DailyBucket>();

    const ensureEntry = (date: string, gradeId: string, gradeCode?: string, gradeName?: string): DailyBucket => {
      const key = `${date}__${gradeId}`;
      const existing = map.get(key);
      if (existing) return existing;
      const grd = grades.find(g => g.id === gradeId);
      const created: DailyBucket = {
        date,
        gradeId,
        gradeCode: gradeCode || grd?.code || 'GRADE',
        gradeName: gradeName || grd?.name || 'Pinang Betara',
        buyKg: 0,
        buySpend: 0,
        sellKg: 0,
        sellRev: 0
      };
      map.set(key, created);
      return created;
    };

    dailyPriceReports.forEach(rep => {
      const entry = ensureEntry(rep.date, rep.gradeId, rep.gradeCode, rep.gradeName);
      entry.manual = rep;
    });

    purchases.forEach(p => {
      p.items.forEach(it => {
        const entry = ensureEntry(p.date, it.gradeId, it.gradeCode, it.gradeName);
        entry.buyKg += it.netWeightKg || 0;
        entry.buySpend += it.subtotal || 0;
      });
    });

    sales.forEach(s => {
      s.items.forEach(it => {
        const entry = ensureEntry(s.date, it.gradeId, it.gradeCode, it.gradeName);
        entry.sellKg += it.soldWeightKg || 0;
        entry.sellRev += it.subtotal || 0;
      });
    });

    // Convert to sorted chronological ascending per grade to compute H-1 deltas accurately
    const rawList = Array.from(map.entries()).map(([key, v]) => {
      const actualBuyAvg = v.buyKg > 0 ? Math.round(v.buySpend / v.buyKg) : 0;
      const actualSellAvg = v.sellKg > 0 ? Math.round(v.sellRev / v.sellKg) : 0;

      const buyPricePerKg = v.manual ? v.manual.buyPricePerKg : actualBuyAvg;
      const sellPricePerKg = v.manual ? v.manual.sellPricePerKg : actualSellAvg;

      const hasActual = v.buyKg > 0 || v.sellKg > 0;
      const source: 'MANUAL' | 'ACTUAL' | 'BOTH' =
        v.manual && hasActual ? 'BOTH' : v.manual ? 'MANUAL' : 'ACTUAL';

      const spreadPerKg = sellPricePerKg > 0 && buyPricePerKg > 0 ? sellPricePerKg - buyPricePerKg : 0;
      const spreadPct = buyPricePerKg > 0 && sellPricePerKg > 0
        ? ((sellPricePerKg - buyPricePerKg) / buyPricePerKg) * 100
        : 0;

      return {
        key,
        date: v.date,
        gradeId: v.gradeId,
        gradeCode: v.gradeCode,
        gradeName: v.gradeName,
        buyPricePerKg,
        sellPricePerKg,
        spreadPerKg,
        spreadPct,
        buyDelta: null as number | null,
        sellDelta: null as number | null,
        boughtKg: v.buyKg,
        soldKg: v.sellKg,
        source,
        manualReport: v.manual,
        notes: v.manual?.notes || (hasActual ? `Rata-rata transaksi aktual (${v.buyKg > 0 ? `Beli ${v.buyKg}kg` : ''}${v.buyKg > 0 && v.sellKg > 0 ? ', ' : ''}${v.sellKg > 0 ? `Jual ${v.sellKg}kg` : ''})` : '-'),
        recordedByName: v.manual?.recordedByName || 'Auto Transaksi'
      };
    });

    // Sort ascending by date to compute deltas per grade
    rawList.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const lastByGrade = new Map<string, { buy: number; sell: number }>();

    rawList.forEach(row => {
      const prev = lastByGrade.get(row.gradeId);
      if (prev) {
        if (row.buyPricePerKg > 0 && prev.buy > 0) {
          row.buyDelta = row.buyPricePerKg - prev.buy;
        }
        if (row.sellPricePerKg > 0 && prev.sell > 0) {
          row.sellDelta = row.sellPricePerKg - prev.sell;
        }
      }
      lastByGrade.set(row.gradeId, {
        buy: row.buyPricePerKg > 0 ? row.buyPricePerKg : (prev?.buy || 0),
        sell: row.sellPricePerKg > 0 ? row.sellPricePerKg : (prev?.sell || 0)
      });
    });

    return rawList;
  }, [dailyPriceReports, purchases, sales, grades]);

  // Apply grade and range filters
  const filteredChronological = useMemo(() => {
    const todayMs = new Date(SIMULATED_TODAY).getTime();
    return combinedRows.filter(r => {
      if (selectedGradeFilter !== 'ALL' && r.gradeId !== selectedGradeFilter) return false;
      if (rangeFilter !== 'ALL') {
        const diffDays = (todayMs - new Date(r.date).getTime()) / 86400000;
        if (rangeFilter === '7D' && diffDays > 7) return false;
        if (rangeFilter === '30D' && diffDays > 30) return false;
      }
      return true;
    });
  }, [combinedRows, selectedGradeFilter, rangeFilter]);

  // Descending order for history table
  const descendingHistory = useMemo(() => {
    return [...filteredChronological].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [filteredChronological]);

  const paginatedHistory = descendingHistory.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Chart series (when ALL grades selected, aggregate daily averages; otherwise direct series)
  const chartSeries = useMemo(() => {
    if (selectedGradeFilter !== 'ALL') {
      return filteredChronological;
    }
    const byDate = new Map<string, CombinedDailyRow[]>();
    filteredChronological.forEach(r => {
      const arr = byDate.get(r.date) || [];
      arr.push(r);
      byDate.set(r.date, arr);
    });
    return Array.from(byDate.entries())
      .sort(([dA], [dB]) => new Date(dA).getTime() - new Date(dB).getTime())
      .map(([date, list]) => {
        const buys = list.filter(x => x.buyPricePerKg > 0);
        const sells = list.filter(x => x.sellPricePerKg > 0);
        const avgBuy = buys.length > 0 ? Math.round(buys.reduce((s, x) => s + x.buyPricePerKg, 0) / buys.length) : 0;
        const avgSell = sells.length > 0 ? Math.round(sells.reduce((s, x) => s + x.sellPricePerKg, 0) / sells.length) : 0;
        const spread = avgSell > 0 && avgBuy > 0 ? avgSell - avgBuy : 0;
        return {
          ...list[0],
          key: `agg-${date}`,
          gradeName: 'Rata-rata Semua Grade',
          buyPricePerKg: avgBuy,
          sellPricePerKg: avgSell,
          spreadPerKg: spread,
          spreadPct: avgBuy > 0 && avgSell > 0 ? ((avgSell - avgBuy) / avgBuy) * 100 : 0,
          boughtKg: list.reduce((s, x) => s + x.boughtKg, 0),
          soldKg: list.reduce((s, x) => s + x.soldKg, 0)
        };
      });
  }, [filteredChronological, selectedGradeFilter]);

  // Latest KPI metrics
  const latestWithBuy = [...chartSeries].reverse().find(r => r.buyPricePerKg > 0);
  const latestWithSell = [...chartSeries].reverse().find(r => r.sellPricePerKg > 0);
  const validSpreads = chartSeries.filter(r => r.spreadPerKg > 0);
  const avgSpread = validSpreads.length > 0
    ? Math.round(validSpreads.reduce((s, r) => s + r.spreadPerKg, 0) / validSpreads.length)
    : 0;
  const avgSpreadPct = validSpreads.length > 0
    ? validSpreads.reduce((s, r) => s + r.spreadPct, 0) / validSpreads.length
    : 0;

  // Open Create/Edit Modal
  const openCreateModal = (prefillDate?: string, prefillGradeId?: string, prefillBuy?: number, prefillSell?: number) => {
    setEditingEntry(null);
    setFormError(null);
    setFormDate(prefillDate || SIMULATED_TODAY);
    const gId = prefillGradeId || (selectedGradeFilter !== 'ALL' ? selectedGradeFilter : grades[0]?.id || 'grd-01');
    setFormGradeId(gId);
    const lastForGrade = [...combinedRows].filter(r => r.gradeId === gId).pop();
    setFormBuyPrice(String(prefillBuy || lastForGrade?.buyPricePerKg || 15500));
    setFormSellPrice(String(prefillSell || lastForGrade?.sellPricePerKg || 25000));
    setFormNotes('');
    setIsModalOpen(true);
  };

  const openEditModal = (rep: DailyPriceReport) => {
    setEditingEntry(rep);
    setFormError(null);
    setFormDate(rep.date);
    setFormGradeId(rep.gradeId);
    setFormBuyPrice(String(rep.buyPricePerKg));
    setFormSellPrice(String(rep.sellPricePerKg));
    setFormNotes(rep.notes || '');
    setIsModalOpen(true);
  };

  const handleSaveDailyPrice = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const buyVal = Math.round(parseFloat(formBuyPrice) || 0);
    const sellVal = Math.round(parseFloat(formSellPrice) || 0);

    if (buyVal <= 0 || sellVal <= 0) {
      setFormError('Harga beli dan harga jual per kg harus lebih besar dari Rp 0.');
      return;
    }

    const grd = grades.find(g => g.id === formGradeId) || grades[0];
    if (!grd) return;

    // Check if duplicate date+grade exists when creating new
    if (!editingEntry) {
      const existing = dailyPriceReports.find(d => d.date === formDate && d.gradeId === formGradeId);
      if (existing) {
        editDailyPriceReport(existing.id, {
          buyPricePerKg: buyVal,
          sellPricePerKg: sellVal,
          notes: formNotes
        });
        setIsModalOpen(false);
        return;
      }
    }

    if (editingEntry) {
      editDailyPriceReport(editingEntry.id, {
        date: formDate,
        gradeId: grd.id,
        gradeCode: grd.code,
        gradeName: grd.name,
        buyPricePerKg: buyVal,
        sellPricePerKg: sellVal,
        notes: formNotes
      });
    } else {
      addDailyPriceReport({
        date: formDate,
        gradeId: grd.id,
        gradeCode: grd.code,
        gradeName: grd.name,
        buyPricePerKg: buyVal,
        sellPricePerKg: sellVal,
        notes: formNotes
      });
    }
    setIsModalOpen(false);
  };

  const handleExportExcel = () => {
    const data = descendingHistory.map(r => ({
      'Tanggal': r.date,
      'Grade Pinang': `${r.gradeName} (${r.gradeCode})`,
      'Harga Beli / kg (Rp)': r.buyPricePerKg,
      'Perubahan Beli H-1 (Rp)': r.buyDelta ?? 0,
      'Harga Jual / kg (Rp)': r.sellPricePerKg,
      'Perubahan Jual H-1 (Rp)': r.sellDelta ?? 0,
      'Margin Spread / kg (Rp)': r.spreadPerKg,
      'Margin (%)': `${r.spreadPct.toFixed(1)}%`,
      'Volume Beli Aktual (kg)': r.boughtKg,
      'Volume Jual Aktual (kg)': r.soldKg,
      'Sumber Data': r.source,
      'Catatan Pasar': r.notes || '-',
      'Dicatat Oleh': r.recordedByName
    }));
    exportToExcel(data, `Daily_Report_Harga_Pinang_${SIMULATED_TODAY}`);
  };

  const handleExportPdf = () => {
    const columns = ['Tanggal', 'Grade', 'Harga Beli/kg', 'Harga Jual/kg', 'Margin/kg', 'Sumber', 'Catatan'];
    const rows = descendingHistory.map(r => [
      r.date,
      r.gradeName,
      r.buyPricePerKg > 0 ? formatRupiah(r.buyPricePerKg) : '-',
      r.sellPricePerKg > 0 ? formatRupiah(r.sellPricePerKg) : '-',
      r.spreadPerKg > 0 ? `${formatRupiah(r.spreadPerKg)} (${r.spreadPct.toFixed(1)}%)` : '-',
      r.source,
      r.notes || '-'
    ]);
    exportToPdf(
      'DAILY REPORT HARGA BELI & HARGA JUAL PINANG',
      'Monitoring History & Tren Pergerakan Harga Harian Komoditas Pinang Betara',
      columns,
      rows,
      `Daily_Report_Harga_${SIMULATED_TODAY}`
    );
  };

  // SVG Chart Geometry
  const svgWidth = 820;
  const svgHeight = 250;
  const padLeft = 64;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 38;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  const allPrices = chartSeries.flatMap(r => [r.buyPricePerKg, r.sellPricePerKg]).filter(p => p > 0);
  const rawMin = allPrices.length > 0 ? Math.min(...allPrices) : 10000;
  const rawMax = allPrices.length > 0 ? Math.max(...allPrices) : 30000;
  const minVal = Math.max(0, Math.floor((rawMin - 2000) / 1000) * 1000);
  const maxVal = Math.ceil((rawMax + 2000) / 1000) * 1000 || 30000;
  const valSpan = Math.max(1000, maxVal - minVal);

  const getX = (idx: number, total: number) => {
    if (total <= 1) return padLeft + plotW / 2;
    return padLeft + (idx / (total - 1)) * plotW;
  };

  const getY = (val: number) => {
    return padTop + plotH - ((val - minVal) / valSpan) * plotH;
  };

  const sellPoints = chartSeries
    .map((r, i) => (r.sellPricePerKg > 0 ? `${getX(i, chartSeries.length)},${getY(r.sellPricePerKg)}` : null))
    .filter(Boolean)
    .join(' ');

  const buyPoints = chartSeries
    .map((r, i) => (r.buyPricePerKg > 0 ? `${getX(i, chartSeries.length)},${getY(r.buyPricePerKg)}` : null))
    .filter(Boolean)
    .join(' ');

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map(ratio => Math.round(minVal + ratio * valSpan));

  const renderDeltaBadge = (delta: number | null) => {
    if (delta === null) {
      return <span className="text-[10px] text-slate-400 inline-flex items-center gap-0.5"><Minus className="w-2.5 h-2.5" /> Awal</span>;
    }
    if (delta > 0) {
      return (
        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded inline-flex items-center gap-0.5">
          <ArrowUpRight className="w-2.5 h-2.5" /> +{delta.toLocaleString('id-ID')}
        </span>
      );
    }
    if (delta < 0) {
      return (
        <span className="text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded inline-flex items-center gap-0.5">
          <ArrowDownRight className="w-2.5 h-2.5" /> {delta.toLocaleString('id-ID')}
        </span>
      );
    }
    return <span className="text-[10px] text-slate-500 font-semibold">Stabil (0)</span>;
  };

  const hoveredItem = hoveredIdx !== null ? chartSeries[hoveredIdx] : chartSeries[chartSeries.length - 1];

  return (
    <div className="space-y-6">
      <ReportHeader
        documentTitle="DAILY REPORT HARGA BELI & HARGA JUAL PINANG"
        documentSubtitle="Pencatatan Harga Pasar Harian, Riwayat Historis & Analisis Tren Margin Per Hari"
        referenceNumber="DLY-PRC-2026-01"
        date="23 Oktober 2026"
      />

      {/* Action & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-xl border border-blue-200">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Daily Report Harga Beli & Harga Jual Pinang
            </h2>
            <p className="text-xs text-slate-500">
              Terintegrasi dengan harga input harian Admin Operation serta harga aktual pembelian petani & penjualan ekspor.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Grade Filter */}
          <select
            value={selectedGradeFilter}
            onChange={(e) => {
              setSelectedGradeFilter(e.target.value);
              setCurrentPage(1);
              setHoveredIdx(null);
            }}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800"
          >
            <option value="ALL">Semua Kategori Grade</option>
            {grades.map(g => (
              <option key={g.id} value={g.id}>{g.name} ({g.code})</option>
            ))}
          </select>

          {/* Range Filter */}
          <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs font-bold">
            {(['7D', '30D', 'ALL'] as const).map(rng => (
              <button
                key={rng}
                type="button"
                onClick={() => {
                  setRangeFilter(rng);
                  setCurrentPage(1);
                  setHoveredIdx(null);
                }}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  rangeFilter === rng ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {rng === '7D' ? '7 Hari' : rng === '30D' ? '30 Hari' : 'Semua'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportExcel}
            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Excel</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            <span>PDF</span>
          </button>

          {canManage && (
            <button
              type="button"
              onClick={() => openCreateModal()}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Input Harga Hari Ini</span>
            </button>
          )}
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-slate-500">Harga Beli Pinang Terkini</span>
            <TrendingDown className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold font-mono text-amber-700">
            {latestWithBuy ? formatRupiah(latestWithBuy.buyPricePerKg) : '-'}
            <span className="text-xs font-medium text-slate-400"> /kg</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">{latestWithBuy?.date || '-'}</span>
            {latestWithBuy && renderDeltaBadge(latestWithBuy.buyDelta)}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-slate-500">Harga Jual Pinang Terkini</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold font-mono text-emerald-700">
            {latestWithSell ? formatRupiah(latestWithSell.sellPricePerKg) : '-'}
            <span className="text-xs font-medium text-slate-400"> /kg</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">{latestWithSell?.date || '-'}</span>
            {latestWithSell && renderDeltaBadge(latestWithSell.sellDelta)}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-xs text-slate-500 block mb-1">Rata-Rata Margin (Spread)</span>
          <div className="text-2xl font-extrabold font-mono text-blue-700">
            {formatRupiah(avgSpread)}
            <span className="text-xs font-medium text-slate-400"> /kg</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Gross Margin Rata-rata:</span>
            <strong className="text-blue-800 font-mono">{avgSpreadPct.toFixed(1)}%</strong>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-xs text-slate-500 block mb-1">Total Hari & Catatan Harga</span>
          <div className="text-2xl font-extrabold font-mono text-slate-900">
            {chartSeries.length} <span className="text-xs font-medium text-slate-500">Hari Tercatat</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>{dailyPriceReports.length} input harian • {purchases.length + sales.length} trx aktual</span>
          </div>
        </div>
      </div>

      {/* TREN PERGERAKAN HARGA HARIAN (SVG DUAL-LINE CHART) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Grafik Tren Harga Beli vs Harga Jual Pinang Per Hari
            </h3>
            <p className="text-xs text-slate-500">
              Arahkan kursor pada titik tanggal untuk melihat perbandingan harga beli petani, harga jual buyer & margin harian.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-bold">
            <span className="flex items-center gap-1.5 text-emerald-700">
              <span className="w-3 h-1.5 rounded-full bg-emerald-600 inline-block"></span>
              Harga Jual (Rp/kg)
            </span>
            <span className="flex items-center gap-1.5 text-amber-700">
              <span className="w-3 h-1.5 rounded-full bg-amber-500 inline-block"></span>
              Harga Beli (Rp/kg)
            </span>
          </div>
        </div>

        {chartSeries.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            Belum ada data harga untuk filter grade & rentang tanggal yang dipilih.
          </div>
        ) : (
          <div className="space-y-3">
            {/* Active / Hovered Point Detail Strip */}
            {hoveredItem && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono font-bold text-[11px]">
                    {hoveredItem.date}
                  </span>
                  <span className="font-bold text-slate-800">{hoveredItem.gradeName}</span>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <span>
                    Harga Beli: <strong className="font-mono text-amber-700">{hoveredItem.buyPricePerKg > 0 ? formatRupiah(hoveredItem.buyPricePerKg) : '-'}</strong>
                  </span>
                  <span>
                    Harga Jual: <strong className="font-mono text-emerald-700">{hoveredItem.sellPricePerKg > 0 ? formatRupiah(hoveredItem.sellPricePerKg) : '-'}</strong>
                  </span>
                  <span>
                    Spread Margin: <strong className="font-mono text-blue-700">{hoveredItem.spreadPerKg > 0 ? `${formatRupiah(hoveredItem.spreadPerKg)} (${hoveredItem.spreadPct.toFixed(1)}%)` : '-'}</strong>
                  </span>
                </div>
              </div>
            )}

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full min-w-[560px] h-60 select-none"
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* Horizontal grid lines + Y-axis labels */}
                {yTicks.map((tickVal, idx) => {
                  const y = getY(tickVal);
                  return (
                    <g key={idx}>
                      <line
                        x1={padLeft}
                        y1={y}
                        x2={svgWidth - padRight}
                        y2={y}
                        stroke="#e2e8f0"
                        strokeDasharray="4 4"
                        strokeWidth="1"
                      />
                      <text
                        x={padLeft - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 text-[10px] font-mono"
                      >
                        {(tickVal / 1000).toFixed(0)}k
                      </text>
                    </g>
                  );
                })}

                {/* Lines */}
                {sellPoints && chartSeries.filter(r => r.sellPricePerKg > 0).length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#059669"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={sellPoints}
                  />
                )}
                {buyPoints && chartSeries.filter(r => r.buyPricePerKg > 0).length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#d97706"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={buyPoints}
                  />
                )}

                {/* Vertical hover crosshair */}
                {hoveredIdx !== null && chartSeries[hoveredIdx] && (
                  <line
                    x1={getX(hoveredIdx, chartSeries.length)}
                    y1={padTop}
                    x2={getX(hoveredIdx, chartSeries.length)}
                    y2={svgHeight - padBottom}
                    stroke="#94a3b8"
                    strokeDasharray="3 3"
                    strokeWidth="1.5"
                  />
                )}

                {/* Data Points & X-Axis Labels */}
                {chartSeries.map((pt, i) => {
                  const cx = getX(i, chartSeries.length);
                  const isHovered = hoveredIdx === i;
                  const showXLabel = chartSeries.length <= 10 || i === 0 || i === chartSeries.length - 1 || i % Math.ceil(chartSeries.length / 7) === 0;
                  return (
                    <g key={pt.key}>
                      {pt.sellPricePerKg > 0 && (
                        <circle
                          cx={cx}
                          cy={getY(pt.sellPricePerKg)}
                          r={isHovered ? 6 : 4}
                          fill="#059669"
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                      )}
                      {pt.buyPricePerKg > 0 && (
                        <circle
                          cx={cx}
                          cy={getY(pt.buyPricePerKg)}
                          r={isHovered ? 6 : 4}
                          fill="#d97706"
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                      )}
                      {showXLabel && (
                        <text
                          x={cx}
                          y={svgHeight - 12}
                          textAnchor="middle"
                          className={`text-[10px] font-mono ${isHovered ? 'fill-slate-900 font-bold' : 'fill-slate-500'}`}
                        >
                          {pt.date.slice(5)}
                        </text>
                      )}
                      {/* Invisible wider hover hit area */}
                      <rect
                        x={cx - Math.max(12, plotW / Math.max(2, chartSeries.length * 2))}
                        y={padTop}
                        width={Math.max(24, plotW / Math.max(1, chartSeries.length))}
                        height={plotH + 20}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredIdx(i)}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* DAILY PRICE HISTORY TABLE */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Riwayat Harga Beli & Harga Jual Pinang Per Hari ({descendingHistory.length})
            </h3>
            <p className="text-[11px] text-slate-500">
              Menampilkan riwayat harian lengkap beserta perubahan dibanding hari sebelumnya (H-1) dan selisih margin per kg.
            </p>
          </div>
          <span className="text-[11px] text-slate-500 flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-blue-500" />
            <span>Baris transaksi aktual dapat dikunci/disesuaikan lewat tombol Catat Harga.</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-3">Kategori Grade</th>
                <th className="py-3 px-3 text-right">Harga Beli / kg</th>
                <th className="py-3 px-3 text-center">Tren Beli</th>
                <th className="py-3 px-3 text-right">Harga Jual / kg</th>
                <th className="py-3 px-3 text-center">Tren Jual</th>
                <th className="py-3 px-3 text-right">Spread / Margin</th>
                <th className="py-3 px-3 text-center">Sumber</th>
                <th className="py-3 px-3">Catatan Pasar</th>
                {canManage && <th className="py-3 px-4 text-center">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {paginatedHistory.map(row => (
                <tr key={row.key} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 font-mono font-extrabold text-slate-900 whitespace-nowrap">
                    {row.date}
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-slate-900 block">{row.gradeName}</span>
                    <span className="text-[10px] font-mono text-slate-400">{row.gradeCode}</span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-extrabold text-amber-700">
                    {row.buyPricePerKg > 0 ? formatRupiah(row.buyPricePerKg) : '-'}
                  </td>
                  <td className="py-3 px-3 text-center">
                    {renderDeltaBadge(row.buyDelta)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-extrabold text-emerald-700">
                    {row.sellPricePerKg > 0 ? formatRupiah(row.sellPricePerKg) : '-'}
                  </td>
                  <td className="py-3 px-3 text-center">
                    {renderDeltaBadge(row.sellDelta)}
                  </td>
                  <td className="py-3 px-3 text-right">
                    {row.spreadPerKg > 0 ? (
                      <div>
                        <span className="font-mono font-bold text-blue-700 block">
                          +{formatRupiah(row.spreadPerKg)}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">
                          ({row.spreadPct.toFixed(1)}%)
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center">
                    {row.source === 'BOTH' && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[10px] whitespace-nowrap">
                        Harian + Aktual
                      </span>
                    )}
                    {row.source === 'MANUAL' && (
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-bold text-[10px] whitespace-nowrap">
                        Input Harian
                      </span>
                    )}
                    {row.source === 'ACTUAL' && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-bold text-[10px] whitespace-nowrap">
                        Trx Aktual
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 max-w-[200px]">
                    <p className="text-[11px] text-slate-600 line-clamp-2">{row.notes || '-'}</p>
                    <span className="text-[10px] text-slate-400">{row.recordedByName}</span>
                  </td>
                  {canManage && (
                    <td className="py-3 px-4 text-center">
                      {row.manualReport ? (
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(row.manualReport!)}
                            className="px-2 py-1 bg-slate-100 hover:bg-blue-100 text-slate-700 hover:text-blue-800 border border-slate-200 rounded-lg text-[10px] font-bold flex items-center gap-1"
                            title="Edit catatan harga harian"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingEntry(row.manualReport!)}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                            title="Hapus catatan harga harian"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            openCreateModal(
                              row.date,
                              row.gradeId,
                              row.buyPricePerKg || undefined,
                              row.sellPricePerKg || undefined
                            )
                          }
                          className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-[10px] font-bold"
                          title="Simpan sebagai catatan Daily Report tetap"
                        >
                          + Catat
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {paginatedHistory.length === 0 && (
                <tr>
                  <td colSpan={canManage ? 10 : 9} className="py-8 text-center text-slate-400">
                    Belum ada riwayat harga harian tercatat.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalItems={descendingHistory.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* CREATE / EDIT DAILY PRICE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-4 text-xs">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingEntry ? 'Edit Harga Pinang Harian' : 'Input Daily Report Harga Pinang'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Catat harga beli petani & harga jual ekspor harian untuk memantau tren.
                </p>
              </div>
            </div>

            {formError && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveDailyPrice} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Tanggal <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 font-mono font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Kategori Grade <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formGradeId}
                    onChange={(e) => setFormGradeId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 font-bold text-slate-900"
                  >
                    {grades.map(g => (
                      <option key={g.id} value={g.id}>{g.name} ({g.code})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <label className="block font-bold text-amber-800 mb-1">
                    Harga Beli Pinang (Rp/kg) *
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="100"
                    required
                    value={formBuyPrice}
                    onChange={(e) => setFormBuyPrice(e.target.value)}
                    className="w-full bg-white border border-amber-200 rounded-lg py-2 px-3 font-mono font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-emerald-800 mb-1">
                    Harga Jual Pinang (Rp/kg) *
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="100"
                    required
                    value={formSellPrice}
                    onChange={(e) => setFormSellPrice(e.target.value)}
                    className="w-full bg-white border border-emerald-200 rounded-lg py-2 px-3 font-mono font-bold text-slate-900"
                  />
                </div>
              </div>

              {/* Live Spread Preview */}
              {(() => {
                const b = parseFloat(formBuyPrice) || 0;
                const s = parseFloat(formSellPrice) || 0;
                const sp = s - b;
                const pct = b > 0 ? (sp / b) * 100 : 0;
                return (
                  <div className="px-3 py-2 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-blue-900">Estimasi Spread / Margin:</span>
                    <span className={`font-mono font-extrabold ${sp >= 0 ? 'text-blue-800' : 'text-rose-700'}`}>
                      {formatRupiah(sp)}/kg ({pct.toFixed(1)}%)
                    </span>
                  </div>
                );
              })()}

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Catatan Pasar / Kondisi Permintaan
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Contoh: Harga beli petani naik karena pasokan panen berkurang; permintaan ekspor stabil."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{editingEntry ? 'Simpan Perubahan' : 'Simpan Harga Harian'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE DAILY PRICE MODAL */}
      {deletingEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
          <div className="bg-white border border-rose-200 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center gap-2.5 text-rose-700">
              <div className="p-2 bg-rose-50 rounded-xl border border-rose-200">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">Hapus Catatan Harga Harian</h3>
                <p className="text-[11px] text-slate-500 font-mono">{deletingEntry.date} • {deletingEntry.gradeName}</p>
              </div>
            </div>
            <p className="text-slate-700">
              Yakin ingin menghapus catatan harga beli {formatRupiah(deletingEntry.buyPricePerKg)} & harga jual {formatRupiah(deletingEntry.sellPricePerKg)} pada tanggal <strong>{deletingEntry.date}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingEntry(null)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-lg"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteDailyPriceReport(deletingEntry.id);
                  setDeletingEntry(null);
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
