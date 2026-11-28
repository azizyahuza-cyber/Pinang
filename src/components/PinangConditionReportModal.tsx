import React, { useState, useEffect } from 'react';
import { useApp, SIMULATED_TODAY } from '../context/AppContext';
import { CommodityConditionReport, CommodityStage } from '../types';
import { 
  X, 
  Sun, 
  Droplets, 
  Camera, 
  CheckCircle2, 
  MapPin, 
  Upload, 
  RotateCw,
  Warehouse,
  PackageCheck,
  TrendingDown,
  Calculator
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  editingReport?: CommodityConditionReport | null;
  initialSaleRef?: string;
  initialGradeId?: string;
}

export const PinangConditionReportModal: React.FC<Props> = ({
  isOpen,
  onClose,
  editingReport = null,
  initialSaleRef,
  initialGradeId
}) => {
  const {
    addConditionReport,
    editConditionReport,
    grades,
    inventoryStocks,
    sales
  } = useApp();

  const defaultGrade = grades[0];

  const [batchCode, setBatchCode] = useState('BATCH-JMB-2610-01');
  const [reportDate, setReportDate] = useState(SIMULATED_TODAY);
  const [gradeId, setGradeId] = useState(defaultGrade?.id || 'grd-01');
  const [stage, setStage] = useState<CommodityStage>('GUDANG_SORTIR');
  const [dryingDay, setDryingDay] = useState(4);
  const [moisturePercent, setMoisturePercent] = useState('13.0');
  const [weather, setWeather] = useState<'PANAS_TERIK' | 'BERAWAN' | 'HUJAN_RINGAN' | 'HUJAN_LEBAT'>('PANAS_TERIK');
  const [physicalLocation, setPhysicalLocation] = useState('Gudang Sentra Betara KM. 4, Tanjab Barat');
  const [qualityCondition, setQualityCondition] = useState('Pinang Betara kualitas kering standar ekspor, bersih dari jamur basah.');
  const [notes, setNotes] = useState('Update real fisik stok gudang harian (sudah kering & siap jual).');
  const [turnoverStatus, setTurnoverStatus] = useState('Sortasi karung 50kg & pengecekan kadar air selesai');
  const [driedKg, setDriedKg] = useState('100');
  const [readyToSellKg, setReadyToSellKg] = useState('100');
  const [dryingKg, setDryingKg] = useState('40');
  const [shrinkageKg, setShrinkageKg] = useState('60');
  const [relatedSaleRef, setRelatedSaleRef] = useState('');
  const [photoUrl, setPhotoUrl] = useState('https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setValidationError(null);

    if (editingReport) {
      setBatchCode(editingReport.batchCode);
      setReportDate(editingReport.reportDate);
      setGradeId(editingReport.gradeId || defaultGrade?.id || 'grd-01');
      setStage(editingReport.stage);
      setDryingDay(editingReport.dryingDay);
      setMoisturePercent(String(editingReport.moisturePercent));
      setWeather(editingReport.weather);
      setPhysicalLocation(editingReport.physicalLocation);
      setQualityCondition(editingReport.qualityCondition);
      setNotes(editingReport.notes || '');
      setTurnoverStatus(editingReport.turnoverStatus);
      setDriedKg(String(editingReport.driedKg ?? 0));
      setReadyToSellKg(String(editingReport.readyToSellKg ?? 0));
      setDryingKg(String(editingReport.dryingKg ?? 0));
      setShrinkageKg(String(editingReport.shrinkageKg ?? 0));
      setRelatedSaleRef(editingReport.relatedSaleRef || '');
      setPhotoUrl(editingReport.photoUrl);
    } else {
      const targetGid = initialGradeId || defaultGrade?.id || 'grd-01';
      const stock = inventoryStocks.find(s => s.gradeId === targetGid);
      setBatchCode('BATCH-JMB-2610-01');
      setReportDate(SIMULATED_TODAY);
      setGradeId(targetGid);
      setStage(initialSaleRef ? 'GUDANG_SORTIR' : 'PENGERINGAN_SLA');
      setDryingDay(initialSaleRef ? 7 : 4);
      setMoisturePercent(initialSaleRef ? '12.5' : '15.0');
      setWeather('PANAS_TERIK');
      setPhysicalLocation('Gudang Sentra Betara KM. 4, Tanjab Barat');
      setQualityCondition(
        initialSaleRef
          ? `Update stok fisik gudang pasca pengeluaran penjualan ${initialSaleRef}.`
          : 'Pinang Betara bulat utuh, kadar air terus menurun merata tanpa jamur.'
      );
      setNotes(
        initialSaleRef
          ? `Penyesuaian real fisik gudang setelah transaksi penjualan ${initialSaleRef}.`
          : 'Update harian stok kering & siap jual gudang Sentra Betara.'
      );
      setTurnoverStatus('Pengecekan kadar air & karung siap jual selesai');
      setDriedKg(String(stock?.driedStockKg ?? 0));
      setReadyToSellKg(String(stock?.readyStockKg ?? 0));
      setDryingKg(String(stock?.dryingStockKg ?? 0));
      setShrinkageKg(String(stock?.shrinkageKg ?? 0));
      setRelatedSaleRef(initialSaleRef || '');
      setPhotoUrl('https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80');
    }
  }, [isOpen, editingReport, initialSaleRef, initialGradeId, defaultGrade?.id, inventoryStocks]);

  if (!isOpen) return null;

  const selectedGrade = grades.find(g => g.id === gradeId) || grades[0];
  const selectedStock = inventoryStocks.find(s => s.gradeId === gradeId);

  const handleApplySystemStockSuggestion = () => {
    if (!selectedStock) return;
    const bought = selectedStock.totalPurchasedKg;
    const sold = selectedStock.totalSoldKg;
    const rawRemaining = Math.max(0, bought - sold);
    const parsedShrink = Math.min(rawRemaining, Math.max(0, parseFloat(shrinkageKg) || 0));
    const netRemaining = Math.max(0, rawRemaining - parsedShrink);
    const parsedReady = Math.min(netRemaining, Math.max(0, parseFloat(readyToSellKg) || 0));
    const autoDrying = Math.max(0, netRemaining - parsedReady);
    setShrinkageKg(String(parsedShrink));
    setReadyToSellKg(String(parsedReady));
    setDriedKg(String(parsedReady));
    setDryingKg(String(autoDrying));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSimulateChangePhoto = () => {
    const samplePhotos = [
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800&auto=format&fit=crop&q=80'
    ];
    const nextPhoto = samplePhotos[(samplePhotos.indexOf(photoUrl) + 1) % samplePhotos.length];
    setPhotoUrl(nextPhoto);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const moisture = parseFloat(moisturePercent);
    const driedVal = Math.max(0, parseFloat(driedKg) || 0);
    const readyVal = Math.max(0, parseFloat(readyToSellKg) || 0);
    const dryingVal = Math.max(0, parseFloat(dryingKg) || 0);
    const shrinkVal = Math.max(0, parseFloat(shrinkageKg) || 0);

    if (Number.isNaN(moisture) || moisture <= 0) {
      setValidationError('Kadar air (%) harus lebih besar dari 0.');
      return;
    }

    if (readyVal > driedVal && driedVal > 0) {
      setValidationError('Volume Siap Jual (kg) sebaiknya tidak melebihi volume Sudah Kering (kg).');
      return;
    }

    const payload = {
      batchCode,
      reportDate,
      gradeId: selectedGrade?.id || gradeId,
      gradeName: selectedGrade?.name || 'Pinang Betara',
      stage,
      dryingDay,
      moisturePercent: moisture,
      targetMoisturePercent: 13.0,
      weather,
      physicalLocation,
      qualityCondition,
      notes,
      photoUrl,
      turnoverStatus,
      driedKg: driedVal,
      readyToSellKg: readyVal,
      dryingKg: dryingVal,
      shrinkageKg: shrinkVal,
      relatedSaleRef: relatedSaleRef || undefined
    };

    if (editingReport) {
      editConditionReport(editingReport.id, payload);
    } else {
      addConditionReport(payload);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 text-slate-800 shadow-2xl relative my-6 max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-3 mb-4 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0 border border-amber-200">
            <Warehouse className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {editingReport ? 'Edit Laporan Real Fisik & Kondisi Gudang' : 'Update Laporan Real Fisik & Kondisi Gudang Harian'}
            </h3>
            <p className="text-xs text-slate-500">
              Catat stok sudah kering, siap jual, sedang jemur, dan susut gudang harian (terhubung langsung dengan pembelian & penjualan).
            </p>
          </div>
        </div>

        {validationError && (
          <div className="mb-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
            {validationError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {/* Row 1: Tanggal, Kategori Grade & Kode Batch */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Tanggal Laporan <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Kategori Grade Pinang <span className="text-rose-500">*</span>
              </label>
              <select
                value={gradeId}
                onChange={(e) => setGradeId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-bold"
              >
                {grades.map(g => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Kode Batch Komoditas <span className="text-rose-500">*</span>
              </label>
              <select
                value={batchCode}
                onChange={(e) => setBatchCode(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-mono font-bold"
              >
                <option value="BATCH-JMB-2610-01">BATCH-JMB-2610-01 (Sentra Betara)</option>
                <option value="BATCH-JMB-2610-02">BATCH-JMB-2610-02 (Gudang Sortir)</option>
                <option value="BATCH-JMB-2609-03">BATCH-JMB-2609-03 (FOB Pelabuhan)</option>
              </select>
            </div>
          </div>

          {/* Live System Stock Reference Banner for Selected Grade */}
          {selectedStock && (
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                <span className="font-bold text-emerald-900">Posisi Sistem ({selectedStock.gradeName}):</span>
                <span className="text-slate-700">
                  Masuk Beli: <strong className="font-mono text-emerald-800">{selectedStock.totalPurchasedKg.toLocaleString('id-ID')} kg</strong>
                </span>
                <span className="text-slate-700">
                  Keluar Jual: <strong className="font-mono text-rose-700">{selectedStock.totalSoldKg.toLocaleString('id-ID')} kg</strong>
                </span>
                <span className="text-slate-700">
                  Sisa Sistem: <strong className="font-mono text-slate-900">{selectedStock.availableStockKg.toLocaleString('id-ID')} kg</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={handleApplySystemStockSuggestion}
                className="px-2.5 py-1 bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-[10px] font-bold flex items-center gap-1 self-start sm:self-auto"
              >
                <Calculator className="w-3 h-3" />
                <span>Sesuaikan Sisa Jemur Otomatis</span>
              </button>
            </div>
          )}

          {/* Row 2: Real Physical Warehouse Kg (Dried, Ready to Sell, Drying, Shrinkage) */}
          <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-blue-900 text-xs flex items-center gap-1.5">
                <PackageCheck className="w-4 h-4 text-blue-600" />
                Kondisi Stok Gudang Real Fisik Harian (kg)
              </span>
              <span className="text-[10px] text-blue-700 font-medium">
                Diupdate tiap hari & setelah penjualan
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Sudah Kering (kg) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={driedKg}
                  onChange={(e) => setDriedKg(e.target.value)}
                  className="w-full bg-white border border-blue-200 rounded-lg py-1.5 px-2.5 font-mono font-bold text-emerald-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Siap Jual (kg) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={readyToSellKg}
                  onChange={(e) => setReadyToSellKg(e.target.value)}
                  className="w-full bg-white border border-blue-200 rounded-lg py-1.5 px-2.5 font-mono font-bold text-blue-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Sedang Jemur (kg)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={dryingKg}
                  onChange={(e) => setDryingKg(e.target.value)}
                  className="w-full bg-white border border-amber-200 rounded-lg py-1.5 px-2.5 font-mono font-bold text-amber-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <TrendingDown className="w-3 h-3 text-slate-500" />
                  Susut (kg)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={shrinkageKg}
                  onChange={(e) => setShrinkageKg(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-2.5 font-mono font-bold text-slate-700"
                />
              </div>
            </div>
          </div>

          {/* Row 3: Terkait Penjualan & Posisi Tahap */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Referensi Transaksi Penjualan (Opsional)
              </label>
              <select
                value={relatedSaleRef}
                onChange={(e) => setRelatedSaleRef(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-medium"
              >
                <option value="">-- Update Rutin Harian (Tanpa Penjualan) --</option>
                {sales.map(s => (
                  <option key={s.id} value={s.invoiceNumber}>
                    {s.invoiceNumber} — {s.buyerCompanyName || s.buyerName} ({s.totalSoldWeightKg.toLocaleString('id-ID')} kg)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Posisi / Tahap Fisik Terkini <span className="text-rose-500">*</span>
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as CommodityStage)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-semibold"
              >
                <option value="PETANI_TERIMA">1. Penerimaan Timbangan Petani</option>
                <option value="PENGERINGAN_SLA">2. Pengeringan SLA (Lantai Jemur)</option>
                <option value="GUDANG_SORTIR">3. Gudang Sortir & Siap Jual</option>
                <option value="PENGIRIMAN_PELABUHAN">4. Pengiriman Menuju Pelabuhan</option>
                <option value="TERJUAL">5. Terjual (FOB Pelabuhan Talang Duku)</option>
              </select>
            </div>
          </div>

          {/* Row 4: Hari Penjemuran SLA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-blue-500" />
                Kadar Air Riil Saat Ini (% Moisture)
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  step="0.1"
                  required
                  value={moisturePercent}
                  onChange={(e) => setMoisturePercent(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-2.5 font-mono font-bold text-slate-900"
                />
                <span className="font-bold text-slate-600">%</span>
              </div>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Standar ekspor siap jual: ≤ 13%</span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1">
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                Kondisi Cuaca & Hari Jemur SLA
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={weather}
                  onChange={(e) => setWeather(e.target.value as 'PANAS_TERIK' | 'BERAWAN' | 'HUJAN_RINGAN' | 'HUJAN_LEBAT')}
                  className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-2 text-slate-900 font-medium"
                >
                  <option value="PANAS_TERIK">Panas Terik</option>
                  <option value="BERAWAN">Berawan</option>
                  <option value="HUJAN_RINGAN">Hujan Ringan</option>
                  <option value="HUJAN_LEBAT">Hujan Lebat</option>
                </select>
                <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-2 py-1">
                  <span className="text-[10px] text-slate-500">Hari</span>
                  <input
                    type="number"
                    min="1"
                    max="7"
                    value={dryingDay}
                    onChange={(e) => setDryingDay(Math.min(7, Math.max(1, parseInt(e.target.value) || 1)))}
                    className="w-full font-mono font-bold text-emerald-800 text-center focus:outline-none"
                  />
                  <span className="text-[10px] text-slate-400">/7</span>
                </div>
              </div>
            </div>
          </div>

          {/* Lokasi Fisik Real */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              Lokasi Fisik Gudang / Lantai Jemur <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={physicalLocation}
              onChange={(e) => setPhysicalLocation(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-medium"
            />
          </div>

          {/* Kualitas & Pembalikan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Kondisi Fisik Biji Pinang <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={2}
                required
                value={qualityCondition}
                onChange={(e) => setQualityCondition(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-medium"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <RotateCw className="w-3.5 h-3.5 text-emerald-600" />
                Catatan Penjemuran / Sortasi
              </label>
              <textarea
                rows={2}
                value={turnoverStatus}
                onChange={(e) => setTurnoverStatus(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-slate-900 font-medium"
              />
            </div>
          </div>

          {/* Foto Kamera Lapangan */}
          <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex items-center gap-3">
            <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-300 flex-shrink-0">
              <img src={photoUrl} alt="Pinang Lapangan" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1">
              <span className="font-bold text-slate-800 block text-xs">Foto Kondisi Riil Gudang / Jemur</span>
              <span className="text-[10px] text-slate-500 block mb-1.5">Unggah foto kondisi karung siap jual atau lantai jemur</span>
              <div className="flex flex-wrap items-center gap-2">
                <label className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-100 rounded text-[10px] font-bold text-slate-700 flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3 h-3 text-blue-600" />
                  <span>Upload Foto</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleSimulateChangePhoto}
                  className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-100 rounded text-[10px] font-bold text-slate-700 flex items-center gap-1"
                >
                  <Camera className="w-3 h-3 text-emerald-600" />
                  <span>Ganti Sample Foto</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{editingReport ? 'Simpan Perubahan Kondisi Gudang' : 'Simpan Update Kondisi Gudang'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
