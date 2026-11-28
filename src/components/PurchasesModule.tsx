import React, { useState, useRef } from 'react';
import { useApp, SIMULATED_TODAY } from '../context/AppContext';
import { 
  Truck, 
  Plus, 
  FileSpreadsheet, 
  Printer, 
  Scale, 
  Paperclip, 
  CreditCard, 
  DollarSign, 
  CheckCircle2, 
  AlertCircle,
  Eye,
  Trash2,
  X,
  Search,
  Receipt,
  Camera,
  Upload,
  ZoomIn,
  Image as ImageIcon
} from 'lucide-react';
import { PurchaseItem, PurchaseTransaction, Attachment } from '../types';
import { exportToExcel, exportToPdf } from '../utils/exportUtils';
import { Pagination } from './Pagination';
import { ReportHeader } from './ReportHeader';

export const PurchasesModule: React.FC = () => {
  const { 
    currentUser, 
    purchases, 
    farmers, 
    grades,
    cashAdvances, 
    createPurchase, 
    deletePurchase,
    payPurchaseTransfer,
    formatRupiah 
  } = useApp();

  const isFinanceOrSuper = currentUser?.role === 'ADMIN_FINANCE' || currentUser?.role === 'SUPERUSER';
  const [showForm, setShowForm] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [searchTerm, setSearchTerm] = useState('');

  // Selected Purchase for Detail Modal (Clickable list)
  const [selectedPurchase, setSelectedPurchase] = useState<PurchaseTransaction | null>(null);

  // In-app Delete & Pay Confirmation State
  const [deletingPurchase, setDeletingPurchase] = useState<PurchaseTransaction | null>(null);
  const [payingTransferPurchase, setPayingTransferPurchase] = useState<PurchaseTransaction | null>(null);
  const [transferRefInput, setTransferRefInput] = useState('TRF/BNI/PETANI/001');
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'SUCCESS' | 'WARNING'; text: string } | null>(null);

  // Form states
  const [purchaseDate, setPurchaseDate] = useState(SIMULATED_TODAY);
  const activeFarmers = farmers.filter(f => f.status === 'ACTIVE');
  const [farmerId, setFarmerId] = useState(activeFarmers[0]?.id || '');
  const [paymentType, setPaymentType] = useState<'CASH' | 'TRANSFER'>('CASH');

  // Multi-Grade Items State
  const [items, setItems] = useState<Array<{
    gradeId: string;
    grossWeight: string;
    tareWeight: string;
    pricePerKg: string;
  }>>([
    {
      gradeId: grades[0]?.id || 'grd-01',
      grossWeight: '1200',
      tareWeight: '20',
      pricePerKg: String(grades[0]?.benchmarkPricePerKg || 14500)
    }
  ]);

  // CASH: select CA
  const disbursedCAs = cashAdvances.filter(ca => ca.status === 'DISBURSED' && ca.remainingAmount > 0);
  const [selectedCaId, setSelectedCaId] = useState(disbursedCAs[0]?.id || '');

  // TRANSFER details
  const [transferBank, setTransferBank] = useState('Bank BRI');
  const [transferAccountNo, setTransferAccountNo] = useState('5678-01-002934-53-1');
  const [transferAccountHolder, setTransferAccountHolder] = useState('Syamsudin');
  const [notes, setNotes] = useState('Timbangan langsung di kebun petani Sentra Betara.');

  // Photo Upload & Attachments (Manual upload for: Foto Pinang, Foto Timbangan, Foto Nota)
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadTargetCategory, setUploadTargetCategory] = useState<'PINANG' | 'TIMBANGAN' | 'NOTA' | 'LAINNYA'>('PINANG');
  const [previewImageModal, setPreviewImageModal] = useState<Attachment | null>(null);

  const [attachments, setAttachments] = useState<Attachment[]>([
    {
      id: 'att-init-1',
      name: 'foto_pinang_betara_super.jpg',
      fileType: 'JPG',
      url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80',
      sizeKb: 1420,
      uploadedAt: SIMULATED_TODAY,
      category: 'PINANG',
      categoryLabel: 'Foto Pinang yang Dibeli',
      notes: 'Pinang mutu Betara Super bulat basah segar petik kebun'
    },
    {
      id: 'att-init-2',
      name: 'foto_timbangan_digital_kebun.jpg',
      fileType: 'JPG',
      url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
      sizeKb: 980,
      uploadedAt: SIMULATED_TODAY,
      category: 'TIMBANGAN',
      categoryLabel: 'Foto Timbangan',
      notes: 'Display digital timbangan gantung lapangan kalibrasi'
    },
    {
      id: 'att-init-3',
      name: 'foto_nota_timbangan_petani.jpg',
      fileType: 'JPG',
      url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80',
      sizeKb: 750,
      uploadedAt: SIMULATED_TODAY,
      category: 'NOTA',
      categoryLabel: 'Foto Nota Pembelian',
      notes: 'Nota fisik timbangan basah resmi ditandatangani petani'
    }
  ]);

  const getCategoryLabel = (cat?: string) => {
    switch (cat) {
      case 'PINANG': return 'Foto Pinang yang Dibeli';
      case 'TIMBANGAN': return 'Foto Timbangan';
      case 'NOTA': return 'Foto Nota Pembelian';
      default: return 'Dokumen Lainnya';
    }
  };

  const getCategoryBadgeClass = (cat?: string) => {
    switch (cat) {
      case 'PINANG': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'TIMBANGAN': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'NOTA': return 'bg-purple-100 text-purple-800 border-purple-300';
      default: return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  const SAMPLE_PRESETS: Record<'PINANG' | 'TIMBANGAN' | 'NOTA', { name: string; url: string; sizeKb: number; notes: string }> = {
    PINANG: {
      name: 'foto_pinang_betara_super_kebun.jpg',
      url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80',
      sizeKb: 1380,
      notes: 'Buah pinang mutu Betara Super bulat basah segar petik kebun'
    },
    TIMBANGAN: {
      name: 'foto_timbangan_digital_lapangan.jpg',
      url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
      sizeKb: 920,
      notes: 'Display digital timbangan gantung lapangan kalibrasi'
    },
    NOTA: {
      name: 'foto_nota_kuitansi_timbangan.jpg',
      url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80',
      sizeKb: 710,
      notes: 'Nota fisik timbangan rangkap 2 tanda tangan petani'
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        const targetCat = uploadTargetCategory;
        const newAtt: Attachment = {
          id: `att-up-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          name: file.name,
          fileType: file.type.includes('png') ? 'PNG' : file.type.includes('pdf') ? 'PDF' : 'JPG',
          url: result || '',
          sizeKb: Math.max(1, Math.round(file.size / 1024)),
          uploadedAt: SIMULATED_TODAY,
          category: targetCat,
          categoryLabel: getCategoryLabel(targetCat),
          notes: ''
        };
        setAttachments(prev => [...prev, newAtt]);
      };
      reader.readAsDataURL(file);
    });

    if (e.target) {
      e.target.value = '';
    }
  };

  const triggerUpload = (cat: 'PINANG' | 'TIMBANGAN' | 'NOTA' | 'LAINNYA') => {
    setUploadTargetCategory(cat);
    fileInputRef.current?.click();
  };

  const handleAddSample = (cat: 'PINANG' | 'TIMBANGAN' | 'NOTA') => {
    const preset = SAMPLE_PRESETS[cat];
    const newAtt: Attachment = {
      id: `att-sample-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: preset.name,
      fileType: 'JPG',
      url: preset.url,
      sizeKb: preset.sizeKb,
      uploadedAt: SIMULATED_TODAY,
      category: cat,
      categoryLabel: getCategoryLabel(cat),
      notes: preset.notes
    };
    setAttachments(prev => [...prev, newAtt]);
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  const handleUpdateCategory = (id: string, newCategory: 'PINANG' | 'TIMBANGAN' | 'NOTA' | 'LAINNYA') => {
    setAttachments(prev => prev.map(a => a.id === id ? {
      ...a,
      category: newCategory,
      categoryLabel: getCategoryLabel(newCategory)
    } : a));
  };

  const handleUpdateNotes = (id: string, newNotes: string) => {
    setAttachments(prev => prev.map(a => a.id === id ? {
      ...a,
      notes: newNotes
    } : a));
  };

  // Auto-fill bank details when farmer changes
  const handleFarmerChange = (id: string) => {
    setFarmerId(id);
    const f = farmers.find(fm => fm.id === id);
    if (f && f.bankName) {
      setTransferBank(f.bankName);
      setTransferAccountNo(f.accountNumber || '');
      setTransferAccountHolder(f.accountHolderName || f.name);
    }
  };

  // Add another grade item row
  const handleAddItemRow = () => {
    const nextGrade = grades[items.length % grades.length] || grades[0];
    setItems(prev => [
      ...prev,
      {
        gradeId: nextGrade.id,
        grossWeight: '500',
        tareWeight: '10',
        pricePerKg: String(nextGrade.benchmarkPricePerKg)
      }
    ]);
  };

  const handleRemoveItemRow = (index: number) => {
    if (items.length <= 1) {
      alert('Minimal harus terdapat 1 kategori grade pinang.');
      return;
    }
    setItems(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleItemChange = (index: number, field: string, value: string) => {
    setItems(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      if (field === 'gradeId') {
        const grd = grades.find(g => g.id === value);
        if (grd) {
          copy[index].pricePerKg = String(grd.benchmarkPricePerKg);
        }
      }
      return copy;
    });
  };

  // Computed Totals for Form
  const calculatedItems: PurchaseItem[] = items.map((it, idx) => {
    const grd = grades.find(g => g.id === it.gradeId) || grades[0];
    const gross = parseFloat(it.grossWeight) || 0;
    const tare = parseFloat(it.tareWeight) || 0;
    const net = Math.max(0, gross - tare);
    const price = parseFloat(it.pricePerKg) || 0;
    const subtotal = Math.round(net * price);
    return {
      id: `item-${idx}-${Date.now()}`,
      gradeId: grd?.id || 'grd-01',
      gradeCode: grd?.code || 'GRADE-SUPER',
      gradeName: grd?.name || 'Pinang Betara',
      grossWeightKg: gross,
      tareWeightKg: tare,
      netWeightKg: net,
      pricePerKg: price,
      subtotal
    };
  });

  const totalNetWeight = calculatedItems.reduce((sum, it) => sum + it.netWeightKg, 0);
  const totalPrice = calculatedItems.reduce((sum, it) => sum + it.subtotal, 0);

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (totalNetWeight <= 0) {
      alert('Total berat netto timbangan harus lebih besar dari 0 kg.');
      return;
    }

    const farmer = farmers.find(f => f.id === farmerId);
    if (!farmer) {
      alert('Harap pilih petani.');
      return;
    }

    const selectedCa = cashAdvances.find(ca => ca.id === selectedCaId);

    if (paymentType === 'CASH' && (!selectedCa || selectedCa.remainingAmount < totalPrice)) {
      alert(`Saldo Cash Advance (${selectedCa?.caNumber || 'Tidak ada'}) tidak mencukupi untuk pembayaran tunai sebesar ${formatRupiah(totalPrice)}. Silakan pilih CA lain atau gunakan pembayaran transfer.`);
      return;
    }

    const res = createPurchase({
      date: purchaseDate,
      farmerId: farmer.id,
      farmerName: farmer.name,
      farmerLocation: `${farmer.village}, ${farmer.district}`,
      items: calculatedItems,
      totalNetWeightKg: totalNetWeight,
      totalPrice,
      paymentType,
      caId: paymentType === 'CASH' ? selectedCa?.id : undefined,
      caNumber: paymentType === 'CASH' ? selectedCa?.caNumber : undefined,
      transferDetails: paymentType === 'TRANSFER' ? {
        bankName: transferBank,
        accountNumber: transferAccountNo,
        accountHolderName: transferAccountHolder
      } : undefined,
      attachments,
      notes,
      batchId: 'BATCH-JMB-2610-02',
      tripId: 'TRIP-202610-02'
    });

    if (res.success) {
      alert(res.message);
      setShowForm(false);
      // Reset items and attachments
      setItems([{
        gradeId: grades[0]?.id || 'grd-01',
        grossWeight: '1200',
        tareWeight: '20',
        pricePerKg: String(grades[0]?.benchmarkPricePerKg || 14500)
      }]);
      setAttachments([
        {
          id: `att-init-${Date.now()}-1`,
          name: 'foto_pinang_betara_super.jpg',
          fileType: 'JPG',
          url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80',
          sizeKb: 1420,
          uploadedAt: SIMULATED_TODAY,
          category: 'PINANG',
          categoryLabel: 'Foto Pinang yang Dibeli',
          notes: 'Pinang mutu Betara Super bulat basah segar petik kebun'
        },
        {
          id: `att-init-${Date.now()}-2`,
          name: 'foto_timbangan_digital_kebun.jpg',
          fileType: 'JPG',
          url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
          sizeKb: 980,
          uploadedAt: SIMULATED_TODAY,
          category: 'TIMBANGAN',
          categoryLabel: 'Foto Timbangan',
          notes: 'Display digital timbangan gantung lapangan kalibrasi'
        },
        {
          id: `att-init-${Date.now()}-3`,
          name: 'foto_nota_timbangan_petani.jpg',
          fileType: 'JPG',
          url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80',
          sizeKb: 750,
          uploadedAt: SIMULATED_TODAY,
          category: 'NOTA',
          categoryLabel: 'Foto Nota Pembelian',
          notes: 'Nota fisik timbangan basah resmi ditandatangani petani'
        }
      ]);
    } else {
      alert(res.message);
    }
  };

  // Filtered purchases
  const filteredPurchases = purchases.filter(p => {
    const matchSearch = p.purchaseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.farmerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.items.some(i => i.gradeName.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchSearch;
  });

  const paginatedPurchases = filteredPurchases.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Export handlers
  const handleExportExcel = () => {
    const data = purchases.map(p => ({
      'No. Transaksi': p.purchaseNumber,
      'Tanggal': p.date,
      'Nama Petani': p.farmerName,
      'Lokasi Kebun': p.farmerLocation,
      'Rincian Grade': p.items.map(i => `${i.gradeName} (${i.netWeightKg}kg @Rp${i.pricePerKg})`).join('; '),
      'Total Netto (kg)': p.totalNetWeightKg,
      'Total Pembayaran (Rp)': p.totalPrice,
      'Metode Bayar': p.paymentType,
      'No. CA / Bank': p.caNumber || p.transferDetails?.bankName || '-'
    }));
    exportToExcel(data, `Laporan_Pembelian_Pinang_${SIMULATED_TODAY}`);
  };

  const handleExportPdf = () => {
    const columns = ['No. Trx', 'Tanggal', 'Petani', 'Grade', 'Netto', 'Total Bayar', 'Metode'];
    const rows = purchases.map(p => [
      p.purchaseNumber,
      p.date,
      p.farmerName,
      p.items.map(i => i.gradeName).join(', '),
      `${p.totalNetWeightKg.toLocaleString()} kg`,
      formatRupiah(p.totalPrice),
      p.paymentType
    ]);
    exportToPdf(
      'LAPORAN TRANSAKSI PEMBELIAN PINANG PETANI',
      'Sentra Serap Perkebunan Betara, Tanjung Jabung Barat - Jambi',
      columns,
      rows,
      `Pembelian_Pinang_${SIMULATED_TODAY}`
    );
  };

  return (
    <div className="space-y-6">
      {/* Official Top Report Header */}
      <ReportHeader 
        documentTitle="MODUL PEMBELIAN PINANG PETANI (MULTI-GRADE)"
        documentSubtitle="Pencatatan Timbangan Timbang Kebun, Multi-Kategori Mutu, Dokumen Nota & Realisasi Kas"
        referenceNumber="PUR-MOD-2026-01"
        date="23 Oktober 2026"
      />

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <Truck className="w-5 h-5 text-emerald-600" />
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Transaksi Pembelian Pinang Petani
            </h2>
            <p className="text-xs text-slate-500">
              Mendukung input multi-kategori grade dalam 1 kali pembelian petani. Klik baris untuk detail lengkap.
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
            <span>{showForm ? 'Tutup Formulir' : 'Input Pembelian Multi-Grade'}</span>
          </button>
        </div>
      </div>

      {/* MULTI-GRADE PURCHASE INPUT FORM */}
      {showForm && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5 animate-in fade-in duration-200">
          <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Formulir Penerimaan & Timbangan Multi-Grade Petani
              </h3>
              <p className="text-xs text-slate-500">
                Dalam 1 transaksi dapat menambahkan beberapa grade pinang (Betara Super, Bulat, Belah, Asalan) sekaligus.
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
            {/* Header: Tanggal & Petani */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tanggal Transaksi Timbangan *
                </label>
                <input
                  type="date"
                  required
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl p-2.5 font-mono text-slate-900 font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Pilih Petani Penjual *
                </label>
                <select
                  required
                  value={farmerId}
                  onChange={(e) => handleFarmerChange(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-slate-900 font-bold"
                >
                  {activeFarmers.map(f => (
                    <option key={f.id} value={f.id}>
                      {f.name} - {f.village} ({f.district})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* MULTI-GRADE ITEM ROWS (USER REQUIREMENT) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-emerald-600" />
                  Rincian Kategori / Grade Pinang yang Ditimbang ({items.length} Item)
                </span>
                <button
                  type="button"
                  onClick={handleAddItemRow}
                  className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg font-bold text-xs flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Tambah Kategori Grade Lain</span>
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Pilih Grade Pinang</th>
                      <th className="py-2.5 px-3 w-28">Bruto (kg)</th>
                      <th className="py-2.5 px-3 w-24">Tara Karung</th>
                      <th className="py-2.5 px-3 w-28">Netto Bersih</th>
                      <th className="py-2.5 px-3 w-32">Harga / kg (Rp)</th>
                      <th className="py-2.5 px-3 w-36 text-right">Subtotal</th>
                      <th className="py-2.5 px-2 text-center w-12">Hapus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((item, idx) => {
                      const gross = parseFloat(item.grossWeight) || 0;
                      const tare = parseFloat(item.tareWeight) || 0;
                      const net = Math.max(0, gross - tare);
                      const price = parseFloat(item.pricePerKg) || 0;
                      const subtotal = Math.round(net * price);

                      return (
                        <tr key={idx} className="bg-white">
                          <td className="py-2 px-3">
                            <select
                              value={item.gradeId}
                              onChange={(e) => handleItemChange(idx, 'gradeId', e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-900 text-xs"
                            >
                              {grades.map(g => (
                                <option key={g.id} value={g.id}>
                                  {g.name} (Acuan: Rp {g.benchmarkPricePerKg.toLocaleString()})
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="number"
                              required
                              value={item.grossWeight}
                              onChange={(e) => handleItemChange(idx, 'grossWeight', e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono font-bold text-slate-900 text-xs"
                            />
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="number"
                              value={item.tareWeight}
                              onChange={(e) => handleItemChange(idx, 'tareWeight', e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono text-slate-900 text-xs"
                            />
                          </td>
                          <td className="py-2 px-3 font-mono font-extrabold text-slate-800">
                            {net.toLocaleString('id-ID')} kg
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
                          <td className="py-2 px-3 text-right font-mono font-extrabold text-emerald-700">
                            {formatRupiah(subtotal)}
                          </td>
                          <td className="py-2 px-2 text-center">
                            {items.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveItemRow(idx)}
                                className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                                title="Hapus baris grade ini"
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
                      <td colSpan={3} className="py-3 px-3 uppercase text-slate-800">
                        TOTAL AKUMULASI PEMBELIAN:
                      </td>
                      <td className="py-3 px-3 font-mono text-emerald-900 text-sm">
                        {totalNetWeight.toLocaleString('id-ID')} kg
                      </td>
                      <td className="py-3 px-3"></td>
                      <td className="py-3 px-3 text-right font-mono text-emerald-800 text-base">
                        {formatRupiah(totalPrice)}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Metode Pembayaran (CASH via CA vs TRANSFER) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Metode Pembayaran ke Petani *
                </label>
                <div className="flex gap-4 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-800">
                    <input
                      type="radio"
                      name="paymentType"
                      value="CASH"
                      checked={paymentType === 'CASH'}
                      onChange={() => setPaymentType('CASH')}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Tunai (Pakai Saldo Cash Advance Lapangan)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-800">
                    <input
                      type="radio"
                      name="paymentType"
                      value="TRANSFER"
                      checked={paymentType === 'TRANSFER'}
                      onChange={() => setPaymentType('TRANSFER')}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Transfer Bank Langsung</span>
                  </label>
                </div>

                {paymentType === 'CASH' && (
                  <div className="mt-3">
                    <label className="block font-semibold text-slate-700 mb-1">
                      Pilih Nomor Cash Advance (CA) Pemegang Kas *
                    </label>
                    <select
                      value={selectedCaId}
                      onChange={(e) => setSelectedCaId(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2 font-mono font-bold text-emerald-800 text-xs"
                    >
                      {disbursedCAs.map(ca => (
                        <option key={ca.id} value={ca.id}>
                          {ca.caNumber} (Sisa Saldo Kas: {formatRupiah(ca.remainingAmount)})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {paymentType === 'TRANSFER' && (
                <div className="space-y-2">
                  <span className="font-semibold text-slate-700 block">Detail Rekening Tujuan Petani:</span>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Nama Bank"
                      value={transferBank}
                      onChange={(e) => setTransferBank(e.target.value)}
                      className="bg-white border border-slate-200 rounded-lg p-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="No. Rekening"
                      value={transferAccountNo}
                      onChange={(e) => setTransferAccountNo(e.target.value)}
                      className="bg-white border border-slate-200 rounded-lg p-2 font-mono text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Atas Nama"
                      value={transferAccountHolder}
                      onChange={(e) => setTransferAccountHolder(e.target.value)}
                      className="bg-white border border-slate-200 rounded-lg p-2 text-xs"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Catatan Tambahan</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Kondisi buah, tingkat kemasakan, lokasi penjemuran..."
                  className="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs text-slate-900"
                />
              </div>
            </div>

            {/* DOKUMENTASI FOTO LAPANGAN (PINANG YANG DIBELI, TIMBANGAN & NOTA) */}
            <div className="bg-slate-50 border-2 border-emerald-200/80 rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xs">
              {/* Hidden file input */}
              <input 
                type="file"
                ref={fileInputRef}
                accept="image/*,.pdf"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />

              {/* Header section with checklist badge */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-emerald-700 text-white shadow-xs">
                      <Camera className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">
                        Dokumentasi Foto Lapangan (Pinang yang Dibeli, Timbangan & Nota)
                      </h4>
                      <p className="text-[11px] text-slate-600">
                        Wajib lampirkan foto fisik buah pinang yang dibeli, foto timbangan, dan foto nota pembelian. Dapat ditambahkan manual lebih dari 1 foto.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Checklist Indicator */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className={`px-2.5 py-1 rounded-full font-extrabold flex items-center gap-1 border shadow-2xs ${
                    attachments.some(a => a.category === 'PINANG')
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}>
                    {attachments.some(a => a.category === 'PINANG') ? '✓ Foto Pinang' : '○ Foto Pinang'}
                  </span>

                  <span className={`px-2.5 py-1 rounded-full font-extrabold flex items-center gap-1 border shadow-2xs ${
                    attachments.some(a => a.category === 'TIMBANGAN')
                      ? 'bg-blue-100 text-blue-800 border-blue-300'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}>
                    {attachments.some(a => a.category === 'TIMBANGAN') ? '✓ Foto Timbangan' : '○ Foto Timbangan'}
                  </span>

                  <span className={`px-2.5 py-1 rounded-full font-extrabold flex items-center gap-1 border shadow-2xs ${
                    attachments.some(a => a.category === 'NOTA')
                      ? 'bg-purple-100 text-purple-800 border-purple-300'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}>
                    {attachments.some(a => a.category === 'NOTA') ? '✓ Foto Nota' : '○ Foto Nota'}
                  </span>

                  <span className="px-2.5 py-1 rounded-full bg-slate-900 text-white font-mono font-bold text-[10px]">
                    {attachments.length} Foto
                  </span>
                </div>
              </div>

              {/* Upload Buttons Row */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => triggerUpload('PINANG')}
                    className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all hover:scale-102"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>+ Upload Foto Pinang</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => triggerUpload('TIMBANGAN')}
                    className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all hover:scale-102"
                  >
                    <Scale className="w-3.5 h-3.5" />
                    <span>+ Upload Foto Timbangan</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => triggerUpload('NOTA')}
                    className="px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all hover:scale-102"
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    <span>+ Upload Foto Nota</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => triggerUpload('LAINNYA')}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>+ Upload File Manual (Bisa &gt;1)</span>
                  </button>
                </div>

                {/* Preset quick sample buttons */}
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-600">Sampel Foto Cepat:</span>
                  <button
                    type="button"
                    onClick={() => handleAddSample('PINANG')}
                    className="px-2 py-1 bg-white hover:bg-emerald-50 text-emerald-800 border border-slate-200 hover:border-emerald-300 rounded-lg font-bold text-[10px]"
                    title="Tambah contoh foto buah pinang betara"
                  >
                    + Pinang
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddSample('TIMBANGAN')}
                    className="px-2 py-1 bg-white hover:bg-blue-50 text-blue-800 border border-slate-200 hover:border-blue-300 rounded-lg font-bold text-[10px]"
                    title="Tambah contoh foto timbangan"
                  >
                    + Timbangan
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddSample('NOTA')}
                    className="px-2 py-1 bg-white hover:bg-purple-50 text-purple-800 border border-slate-200 hover:border-purple-300 rounded-lg font-bold text-[10px]"
                    title="Tambah contoh foto nota pembelian"
                  >
                    + Nota
                  </button>
                </div>
              </div>

              {/* Grid of Uploaded Photos */}
              {attachments.length === 0 ? (
                <div 
                  onClick={() => triggerUpload('PINANG')}
                  className="border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-white hover:bg-emerald-50/30 rounded-2xl p-6 text-center cursor-pointer transition-all space-y-2"
                >
                  <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
                    <Camera className="w-6 h-6" />
                  </div>
                  <h5 className="font-extrabold text-slate-800 text-xs">
                    Klik di Sini Untuk Mengunggah Foto Bukti Lapangan
                  </h5>
                  <p className="text-[11px] text-slate-500 max-w-md mx-auto">
                    Foto fisik buah pinang yang dibeli, foto timbangan digital/lapangan, dan nota pembelian petani. Anda dapat memilih lebih dari 1 file sekaligus langsung dari galeri atau kamera handphone/laptop.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-1">
                  {attachments.map((att) => {
                    const badgeClass = getCategoryBadgeClass(att.category);
                    return (
                      <div 
                        key={att.id}
                        className="bg-white border border-slate-200 hover:border-emerald-400 rounded-2xl p-3 shadow-2xs space-y-2.5 transition-all group"
                      >
                        {/* Thumbnail image with preview zoom on click */}
                        <div 
                          onClick={() => setPreviewImageModal(att)}
                          className="relative aspect-video rounded-xl overflow-hidden bg-slate-100 cursor-pointer group-hover:shadow-xs border border-slate-200"
                        >
                          <img 
                            src={att.url} 
                            alt={att.name}
                            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-1 text-xs font-bold">
                            <ZoomIn className="w-4 h-4" />
                            <span>Perbesar Foto</span>
                          </div>

                          {/* Category Badge on top of image */}
                          <div className="absolute top-2 left-2">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold shadow-xs border ${badgeClass}`}>
                              {att.categoryLabel || getCategoryLabel(att.category)}
                            </span>
                          </div>

                          {/* Delete Button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveAttachment(att.id);
                            }}
                            className="absolute top-2 right-2 p-1.5 bg-white/90 hover:bg-rose-600 text-slate-600 hover:text-white rounded-lg shadow-xs transition-colors"
                            title="Hapus foto ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Category selection & details */}
                        <div className="space-y-1.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">
                              Kategori Foto:
                            </label>
                            <select
                              value={att.category || 'PINANG'}
                              onChange={(e) => handleUpdateCategory(att.id, e.target.value as any)}
                              className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-800 focus:ring-1 focus:ring-emerald-500"
                            >
                              <option value="PINANG">Foto Pinang yang Dibeli</option>
                              <option value="TIMBANGAN">Foto Timbangan</option>
                              <option value="NOTA">Foto Nota Pembelian</option>
                              <option value="LAINNYA">Dokumen Lainnya</option>
                            </select>
                          </div>

                          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                            <span className="truncate max-w-[160px]" title={att.name}>{att.name}</span>
                            <span>{att.sizeKb} KB • {att.fileType}</span>
                          </div>

                          <input
                            type="text"
                            value={att.notes || ''}
                            onChange={(e) => handleUpdateNotes(att.id, e.target.value)}
                            placeholder="Keterangan foto (opsional: timbangan gantung, nota asli)..."
                            className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-800 placeholder-slate-400"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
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
                <span>Simpan Transaksi Pembelian Multi-Grade</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SEARCH & PURCHASES TABLE (CLICKABLE ROWS WITH PAGINATION MAX 10) */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden space-y-2">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Daftar Riwayat Pembelian Pinang (Klik Baris Untuk Detail)
            </h3>
            <p className="text-[11px] text-slate-500">
              Setiap baris dapat di-klik untuk membuka nota timbangan resmi, rincian grade, dan bukti pembayaran.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Cari no. trx, petani, grade..."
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
                <th className="py-3 px-4">No. Transaksi</th>
                <th className="py-3 px-3">Tanggal</th>
                <th className="py-3 px-3">Petani Penjual</th>
                <th className="py-3 px-3">Kategori Grade (Multi-Item)</th>
                <th className="py-3 px-3 text-right">Netto (kg)</th>
                <th className="py-3 px-3 text-right">Total Bayar</th>
                <th className="py-3 px-3 text-center">Metode</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {paginatedPurchases.map(p => (
                <tr 
                  key={p.id} 
                  onClick={() => setSelectedPurchase(p)}
                  className="hover:bg-emerald-50/50 cursor-pointer transition-colors group"
                >
                  <td className="py-3 px-4 font-mono font-extrabold text-slate-900 group-hover:text-emerald-700">
                    {p.purchaseNumber}
                  </td>
                  <td className="py-3 px-3 text-slate-500 font-mono">{p.date}</td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-slate-900 block">{p.farmerName}</span>
                    <span className="text-[10px] text-slate-400">{p.farmerLocation}</span>
                    {p.attachments && p.attachments.length > 0 && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold mt-1">
                        <Camera className="w-3 h-3 text-emerald-600" />
                        <span>{p.attachments.length} Foto (Pinang/Timbang/Nota)</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex flex-wrap gap-1">
                      {p.items.map((it, idx) => (
                        <span key={idx} className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold border border-slate-200">
                          {it.gradeName} ({it.netWeightKg}kg)
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-extrabold text-slate-900">
                    {p.totalNetWeightKg.toLocaleString()} kg
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700">
                    {formatRupiah(p.totalPrice)}
                  </td>
                  <td className="py-3 px-3 text-center">
                    {p.paymentType === 'CASH' ? (
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                        TUNAI (CA)
                      </span>
                    ) : (
                      <div className="space-y-1">
                        <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-bold block">
                          TRANSFER
                        </span>
                        {p.paymentStatus === 'LUNAS' ? (
                          <span className="text-[9px] text-emerald-700 font-bold block">
                            ✓ Lunas
                          </span>
                        ) : (
                          <span className="text-[9px] text-amber-700 font-bold block">
                            Menunggu Transfer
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
                          setSelectedPurchase(p);
                        }}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                        title="Lihat Detail Transaksi"
                      >
                        <Eye className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Detail</span>
                      </button>

                      {p.paymentType === 'TRANSFER' && p.paymentStatus !== 'LUNAS' && isFinanceOrSuper && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setPayingTransferPurchase(p);
                          }}
                          className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-xs transition-colors"
                          title="Bayar Transfer ke Petani (Auto Jurnal & Tambah Stok)"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Bayar</span>
                        </button>
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletingPurchase(p);
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                        title="Hapus Transaksi Pembelian"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginatedPurchases.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Tidak ada transaksi pembelian yang cocok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Max 10 Items per Page */}
        <Pagination 
          currentPage={currentPage}
          totalItems={filteredPurchases.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* DETAIL MODAL WITH OFFICIAL HEADER & PRINT RECEIPT */}
      {selectedPurchase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            {/* Modal Official Header */}
            <ReportHeader 
              documentTitle="NOTA RESMI TIMBANGAN & PEMBELIAN PINANG"
              documentSubtitle="Sentra Pembelian Perkebunan Betara, Tanjung Jabung Barat - Jambi"
              referenceNumber={selectedPurchase.purchaseNumber}
              date={selectedPurchase.date}
            />

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Petani Penjual:</span>
                <span className="font-extrabold text-slate-900 text-sm block">{selectedPurchase.farmerName}</span>
                <span className="text-slate-500 text-[11px]">{selectedPurchase.farmerLocation}</span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Metode Pembayaran:</span>
                <span className="font-bold text-slate-900 block">{selectedPurchase.paymentType}</span>
                {selectedPurchase.caNumber && (
                  <span className="text-emerald-700 font-mono font-bold text-[11px]">CA: {selectedPurchase.caNumber}</span>
                )}
                {selectedPurchase.transferDetails && (
                  <span className="text-blue-700 text-[11px] block font-mono">
                    {selectedPurchase.transferDetails.bankName} - {selectedPurchase.transferDetails.accountNumber}
                  </span>
                )}
              </div>
            </div>

            {/* Itemized Table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Kategori Grade</th>
                    <th className="py-2.5 px-3 text-right">Bruto (kg)</th>
                    <th className="py-2.5 px-3 text-right">Tara (kg)</th>
                    <th className="py-2.5 px-3 text-right">Netto (kg)</th>
                    <th className="py-2.5 px-3 text-right">Harga / kg</th>
                    <th className="py-2.5 px-3 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {selectedPurchase.items.map(it => (
                    <tr key={it.id}>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{it.gradeName}</td>
                      <td className="py-2.5 px-3 text-right font-mono">{it.grossWeightKg} kg</td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-400">{it.tareWeightKg} kg</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold">{it.netWeightKg} kg</td>
                      <td className="py-2.5 px-3 text-right font-mono">Rp {it.pricePerKg.toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">{formatRupiah(it.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-slate-50 border-t-2 border-slate-300 font-extrabold text-slate-900 text-xs">
                  <tr>
                    <td colSpan={3} className="py-2.5 px-3 uppercase">TOTAL BERSIH & PEMBAYARAN:</td>
                    <td className="py-2.5 px-3 text-right font-mono text-emerald-800">{selectedPurchase.totalNetWeightKg.toLocaleString()} kg</td>
                    <td></td>
                    <td className="py-2.5 px-3 text-right font-mono text-emerald-800 text-sm">{formatRupiah(selectedPurchase.totalPrice)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Attachments with visual previews */}
            {selectedPurchase.attachments && selectedPurchase.attachments.length > 0 && (
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                  <span className="font-extrabold text-slate-800 flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-emerald-600" />
                    <span>Dokumentasi Foto Lapangan ({selectedPurchase.attachments.length} Foto):</span>
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">
                    Pinang yang Dibeli • Timbangan • Nota Pembelian
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {selectedPurchase.attachments.map(att => {
                    const badgeClass = getCategoryBadgeClass(att.category);
                    return (
                      <div
                        key={att.id}
                        onClick={() => setPreviewImageModal(att)}
                        className="rounded-2xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-emerald-400 p-2.5 flex flex-col gap-2 cursor-pointer transition-all group shadow-2xs"
                      >
                        <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-200 border border-slate-300">
                          {att.url && (
                            <img 
                              src={att.url} 
                              alt={att.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200" 
                            />
                          )}
                          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-1 text-[11px] font-bold">
                            <ZoomIn className="w-3.5 h-3.5" />
                            <span>Perbesar Foto</span>
                          </div>

                          <div className="absolute top-1.5 left-1.5">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold shadow-xs border ${badgeClass}`}>
                              {att.categoryLabel || getCategoryLabel(att.category)}
                            </span>
                          </div>
                        </div>

                        <div className="min-w-0 space-y-1">
                          <span className="font-bold text-slate-900 block truncate text-xs">{att.name}</span>
                          {att.notes && (
                            <p className="text-[10px] text-slate-600 line-clamp-1 italic">{att.notes}</p>
                          )}
                          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-0.5">
                            <span>{att.sizeKb} KB • {att.fileType}</span>
                            <span className="text-emerald-700 font-bold group-hover:underline">Lihat</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* If Transfer and unpaid: Prompt for Finance */}
            {selectedPurchase.paymentType === 'TRANSFER' && selectedPurchase.paymentStatus !== 'LUNAS' && isFinanceOrSuper && (
              <div className="bg-blue-50 border border-blue-200 p-3.5 rounded-xl flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-extrabold text-blue-900 block">Pembelian Belum Ditransfer</span>
                  <p className="text-blue-700 text-[11px]">
                    Rekening Petani: <b>{selectedPurchase.transferDetails?.bankName}</b> - <b>{selectedPurchase.transferDetails?.accountNumber}</b> (a.n {selectedPurchase.transferDetails?.accountHolderName || selectedPurchase.farmerName})
                  </p>
                </div>
                <button
                  onClick={() => {
                    const target = selectedPurchase;
                    setSelectedPurchase(null);
                    setPayingTransferPurchase(target);
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-xs whitespace-nowrap"
                >
                  Bayar Transfer Sekarang
                </button>
              </div>
            )}

            <div className="flex justify-between items-center pt-3 border-t border-slate-200 text-xs">
              <span className="text-slate-400">Petugas Timbang: {selectedPurchase.createdByName}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak Nota</span>
                </button>
                <button
                  onClick={() => setSelectedPurchase(null)}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM PAY TRANSFER MODAL (FINANCE / SUPERUSER) */}
      {payingTransferPurchase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
          <div className="bg-white border border-blue-200 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center gap-2.5 text-blue-800">
              <div className="p-2 bg-blue-50 rounded-xl border border-blue-200">
                <CreditCard className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">Transfer Pembayaran Petani</h3>
                <p className="text-[11px] text-slate-500 font-mono">{payingTransferPurchase.purchaseNumber}</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Petani:</span>
                <span className="font-bold text-slate-900">{payingTransferPurchase.farmerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Bank Tujuan:</span>
                <span className="font-bold text-slate-900">{payingTransferPurchase.transferDetails?.bankName || 'Bank BRI'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">No. Rekening:</span>
                <span className="font-mono font-bold text-slate-900">{payingTransferPurchase.transferDetails?.accountNumber || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Atas Nama:</span>
                <span className="font-bold text-slate-900">{payingTransferPurchase.transferDetails?.accountHolderName || payingTransferPurchase.farmerName}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1 text-sm font-extrabold">
                <span className="text-slate-900">Total Transfer:</span>
                <span className="font-mono text-emerald-700">{formatRupiah(payingTransferPurchase.totalPrice)}</span>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                No. Referensi Transfer Bank (Real Money) *
              </label>
              <input
                type="text"
                required
                value={transferRefInput}
                onChange={(e) => setTransferRefInput(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-mono text-slate-900 font-bold text-xs"
              />
            </div>

            <div className="bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-200 text-[11px] text-emerald-950">
              <span className="font-bold block">Otomasi Akuntansi:</span>
              <p>Membentuk Jurnal: <b>Db Persediaan Pinang di Gudang (1-1003) / Cr Kas Bank Operasional PT AYAH (1-1002)</b> dan menambah stok persediaan.</p>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setPayingTransferPurchase(null)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  payPurchaseTransfer(payingTransferPurchase.id, transferRefInput);
                  setFeedbackMsg({ type: 'SUCCESS', text: `Pembayaran transfer untuk ${payingTransferPurchase.purchaseNumber} (${payingTransferPurchase.farmerName}) telah dikonfirmasi! Stok gudang pinang bertambah.` });
                  setTimeout(() => setFeedbackMsg(null), 6000);
                  setPayingTransferPurchase(null);
                }}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-xs flex items-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Konfirmasi Transfer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* IN-APP CONFIRM DELETE MODAL */}
      {deletingPurchase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
          <div className="bg-white border border-rose-200 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center gap-2.5 text-rose-700">
              <div className="p-2 bg-rose-50 rounded-xl border border-rose-200">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">Konfirmasi Hapus Pembelian</h3>
                <p className="text-[11px] text-slate-500 font-mono">{deletingPurchase.purchaseNumber}</p>
              </div>
            </div>

            <p className="text-slate-700">
              Yakin ingin menghapus transaksi pembelian pinang dari <strong>{deletingPurchase.farmerName}</strong> sebesar <strong>{formatRupiah(deletingPurchase.totalPrice)}</strong>?
              {currentUser?.role !== 'SUPERUSER' && (
                <span className="block mt-2 font-bold text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200 text-[11px]">
                  Perhatian: Tindakan hapus ini akan dikirim ke antrean Author Super User sebelum dihapus permanen.
                </span>
              )}
            </p>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setDeletingPurchase(null)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  const res = deletePurchase(deletingPurchase.id);
                  setFeedbackMsg({ type: res.requiresApproval ? 'WARNING' : 'SUCCESS', text: res.message });
                  setTimeout(() => setFeedbackMsg(null), 5000);
                  setDeletingPurchase(null);
                }}
                className="px-4 py-1.5 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-lg shadow-xs"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FEEDBACK BANNER */}
      {feedbackMsg && (
        <div className={`fixed bottom-5 right-5 z-50 p-4 rounded-xl shadow-xl border text-xs max-w-md ${
          feedbackMsg.type === 'SUCCESS' ? 'bg-emerald-900 text-white border-emerald-700' : 'bg-amber-900 text-white border-amber-700'
        }`}>
          <p className="font-bold">{feedbackMsg.text}</p>
        </div>
      )}

      {/* MODAL ZOOM PREVIEW FOTO DOKUMENTASI */}
      {previewImageModal && (
        <div 
          onClick={() => setPreviewImageModal(null)}
          className="fixed inset-0 z-70 flex items-center justify-center bg-black/85 backdrop-blur-xs p-4 animate-in fade-in duration-150"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl space-y-3 p-4 sm:p-5 animate-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-md text-xs font-extrabold border ${getCategoryBadgeClass(previewImageModal.category)}`}>
                  {previewImageModal.categoryLabel || getCategoryLabel(previewImageModal.category)}
                </span>
                <span className="font-bold text-slate-900 text-xs truncate max-w-xs">{previewImageModal.name}</span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewImageModal(null)}
                className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
                title="Tutup Pratinjau"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-hidden rounded-2xl bg-black/5 flex items-center justify-center border border-slate-200">
              <img 
                src={previewImageModal.url} 
                alt={previewImageModal.name}
                className="max-h-[65vh] w-auto object-contain rounded-xl" 
              />
            </div>

            {previewImageModal.notes && (
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                <span className="font-bold block text-slate-900 text-[11px]">Keterangan Foto:</span>
                <p>{previewImageModal.notes}</p>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span className="font-mono">Ukuran: {previewImageModal.sizeKb} KB • Format: {previewImageModal.fileType} • Diunggah: {previewImageModal.uploadedAt}</span>
              <button
                type="button"
                onClick={() => setPreviewImageModal(null)}
                className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors"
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

