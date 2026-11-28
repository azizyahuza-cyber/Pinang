import React, { useState } from 'react';
import { InvestorSlot } from '../types';
import { useApp } from '../context/AppContext';
import { FileCheck, Printer, X, ShieldCheck, Download, CheckCircle2 } from 'lucide-react';

interface ElectronicContractModalProps {
  slot: InvestorSlot;
  onClose: () => void;
}

export const ElectronicContractModal: React.FC<ElectronicContractModalProps> = ({ slot, onClose }) => {
  const { formatRupiah, orgMembers } = useApp();
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const komisaris = orgMembers.find(m => m.level === 1) || {
    name: 'Prof. Dr. H. M. Yahuza, M.M.',
    position: 'Komisaris Utama'
  };
  const dirut = orgMembers.find(m => m.level === 2) || {
    name: 'H. Syahrul Ramadhan',
    position: 'Direktur Utama'
  };
  const dirop = orgMembers.find(m => m.position.toLowerCase().includes('operasional')) || {
    name: 'Rudi Hartono',
    position: 'Direktur Operasional'
  };

  // Format: "KONTRAK/4/YYYY/MM/DD/4 digit NIK/4 dgit no hp"
  const contractNumber = React.useMemo(() => {
    if (slot.contractNumber && slot.contractNumber.startsWith('KONTRAK/4/')) {
      return slot.contractNumber;
    }
    const d = new Date(slot.contractStartDate || '2026-10-01');
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const cleanNik = (slot.nik || '0001').replace(/\D/g, '');
    const last4Nik = cleanNik.slice(-4).padStart(4, '0');
    const cleanPhone = (slot.phone || '9012').replace(/\D/g, '');
    const last4Phone = cleanPhone.slice(-4).padStart(4, '0');
    return `KONTRAK/4/${yyyy}/${mm}/${dd}/${last4Nik}/${last4Phone}`;
  }, [slot]);

  const handlePrint = () => {
    window.print();
  };

  // DIRECT DOWNLOAD CONTRACT LOGIC
  const handleDownloadContract = () => {
    const cleanName = contractNumber.replace(/[\/\\?%*:|"<>]/g, '_');
    const penaltyAmt = slot.totalInvestment * 0.1;

    const contractHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SURAT PERJANJIAN INVESTASI KEMITRAAN - ${contractNumber}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      margin: 0;
      padding: 30px;
      background-color: #f8fafc;
      color: #0f172a;
      line-height: 1.6;
    }
    .container {
      max-width: 860px;
      margin: 0 auto;
      background: #ffffff;
      padding: 40px;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.06);
    }
    .top-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 25px;
      padding-bottom: 15px;
      border-bottom: 1px solid #e2e8f0;
    }
    .btn-print {
      background: #059669;
      color: #ffffff;
      padding: 10px 18px;
      border-radius: 8px;
      border: none;
      font-weight: bold;
      font-size: 13px;
      cursor: pointer;
    }
    .header {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 15px;
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      gap: 20px;
    }
    .logo-box {
      width: 70px;
      height: 70px;
      border-radius: 12px;
      background: #064e3b;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      font-weight: 900;
      font-size: 28px;
    }
    .header-text h1 {
      margin: 0;
      font-size: 22px;
      font-weight: 900;
      letter-spacing: 0.5px;
      color: #0f172a;
      text-transform: uppercase;
    }
    .header-text p.sub {
      margin: 3px 0 0 0;
      font-size: 13px;
      font-weight: bold;
      color: #059669;
    }
    .header-text p.address {
      margin: 4px 0 0 0;
      font-size: 11px;
      color: #475569;
    }
    .doc-title {
      text-align: center;
      margin: 25px 0 20px 0;
    }
    .doc-title h2 {
      margin: 0;
      font-size: 16px;
      font-weight: 900;
      text-decoration: underline;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .doc-title p {
      margin: 5px 0 0 0;
      font-family: monospace;
      font-weight: bold;
      font-size: 13px;
      color: #334155;
    }
    .parties-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 15px;
      margin-bottom: 20px;
      font-size: 12px;
    }
    .parties-box h4 {
      margin: 0 0 4px 0;
      font-size: 12px;
      font-weight: bold;
      color: #0f172a;
    }
    .parties-box p {
      margin: 0 0 10px 0;
      padding-left: 15px;
      color: #334155;
    }
    .pasal {
      margin-bottom: 18px;
      font-size: 13px;
    }
    .pasal h3 {
      font-size: 13px;
      font-weight: bold;
      margin: 0 0 5px 0;
      text-transform: uppercase;
      color: #0f172a;
    }
    .pasal ol {
      margin: 5px 0 0 0;
      padding-left: 20px;
    }
    .pasal li {
      margin-bottom: 4px;
    }
    .penalty-box {
      background: #fff1f2;
      border: 1px solid #fecdd3;
      border-radius: 8px;
      padding: 12px;
      color: #881337;
      font-size: 12px;
      margin-top: 5px;
    }
    .penalty-box p {
      margin: 4px 0;
    }
    .signatures-section {
      margin-top: 30px;
      padding-top: 15px;
      border-top: 1px solid #cbd5e1;
    }
    .signatures-title {
      text-align: center;
      font-weight: bold;
      font-size: 12px;
      text-transform: uppercase;
      margin-bottom: 20px;
      color: #334155;
    }
    .signatures-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      text-align: center;
      font-size: 11px;
    }
    .sig-card {
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      background: #f8fafc;
      padding: 12px 6px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 150px;
    }
    .sig-badge {
      display: inline-block;
      padding: 2px 8px;
      background: #d1fae5;
      color: #065f46;
      border: 1px solid #a7f3d0;
      border-radius: 20px;
      font-size: 9px;
      font-weight: bold;
      margin: 8px 0;
    }
    .sig-badge.investor {
      background: #dbeafe;
      color: #1e40af;
      border-color: #bfdbfe;
    }
    .footer-note {
      text-align: center;
      font-size: 10px;
      color: #64748b;
      margin-top: 25px;
      padding-top: 10px;
      border-top: 1px solid #f1f5f9;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .container { border: none; box-shadow: none; padding: 0; max-width: 100%; }
      .top-actions { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="top-actions">
      <div>
        <span style="font-weight: bold; font-size: 13px; color: #064e3b;">DOKUMEN RESMI E-KONTRAK KEMITRAAN</span>
        <br />
        <span style="font-size: 11px; color: #64748b;">Diterbitkan resmi oleh PT AYAH AGRO NUSANTARA</span>
      </div>
      <button class="btn-print" onclick="window.print()">Simpan sebagai PDF / Cetak</button>
    </div>

    <!-- KOP SURAT RESMI -->
    <div class="header">
      <div class="logo-box">A</div>
      <div class="header-text">
        <h1>PT AYAH AGRO NUSANTARA</h1>
        <p class="sub">Sentra Komoditas Pinang Betara & Ekspor Agribisnis Terpadu</p>
        <p class="address">
          Jl. Lintas Timur KM 122, Sentra Pengolahan Betara, Kab. Tanjung Jabung Barat, Jambi 36555<br />
          Email: legal@ayahagronusantara.co.id • Kontak: +62 812-7489-1100 • NPWP: 42.981.450.8-331.000
        </p>
      </div>
    </div>

    <div class="doc-title">
      <h2>SURAT PERJANJIAN INVESTASI KEMITRAAN SLOT MODAL PINANG</h2>
      <p>Nomor: ${contractNumber}</p>
    </div>

    <p style="font-size: 13px;">
      Pada hari ini, disepakati dan ditandatangani perjanjian kemitraan permodalan operasional komoditas biji pinang oleh dan antara pihak-pihak di bawah ini:
    </p>

    <div class="parties-box">
      <h4>1. PIHAK PERTAMA (PENGELOLA OPERASIONAL):</h4>
      <p>
        <strong>PT AYAH AGRO NUSANTARA</strong>, sebuah perseroan berbadan hukum resmi yang beralamat di Sentra Betara, Tanjung Jabung Barat, Jambi, diwakili secara sah oleh jajaran Direksi dan Dewan Komisaris (selanjutnya disebut sebagai <em>PIHAK PERTAMA</em>).
      </p>
      <h4>2. PIHAK KEDUA (INVESTOR MITRA):</h4>
      <p>
        Nama Lengkap: <strong>${slot.investorName}</strong><br />
        ID Investor: <strong>${slot.investorId}</strong><br />
        ${slot.nik ? `NIK KTP: <strong>${slot.nik}</strong><br />` : ''}
        ${slot.phone ? `No. Handphone: <strong>${slot.phone}</strong><br />` : ''}
        Bertindak untuk dan atas nama diri sendiri / institusi selaku pemodal kemitraan (selanjutnya disebut sebagai <em>PIHAK KEDUA</em>).
      </p>
    </div>

    <div class="pasal">
      <h3>Pasal 1: Nilai Investasi dan Kuota Slot</h3>
      <p>
        PIHAK KEDUA menyerahkan modal investasi kepada PIHAK PERTAMA sebanyak <strong>${slot.slotCount} Slot Kemitraan</strong> dengan nilai investasi sebesar <strong>${formatRupiah(slot.totalInvestment)}</strong> (Dua Puluh Juta Rupiah per Slot), yang dialokasikan untuk operasional titip serap dan jual pinang.
      </p>
    </div>

    <div class="pasal">
      <h3>Pasal 2: Jangka Waktu (Tenor) dan Kuota Operasional Trip</h3>
      <ol>
        <li>Jangka waktu (tenor) kemitraan ini berlaku selama <strong>4 (empat) bulan kalender</strong> terhitung sejak tanggal ${slot.contractStartDate} sampai dengan ${slot.contractEndDate}.</li>
        <li>Dalam setiap 1 (satu) bulan masa kontrak, PIHAK KEDUA berhak atas perputaran kuota 3 (tiga) trip operasional.</li>
        <li>Total perputaran selama masa 4 bulan adalah MAKSIMAL sebanyak 12 (dua belas) trip.</li>
      </ol>
    </div>

    <div class="pasal">
      <h3>Pasal 3: Bagi Hasil (Dividen) Kemitraan</h3>
      <ol>
        <li>Bagi hasil disepakati tetap sebesar <strong>Rp 1.200.000,- (Satu Juta Dua Ratus Ribu Rupiah)</strong> per trip per slot.</li>
        <li>Total bagi hasil per bulan untuk 1 slot (MAKSIMAL 3 trip) adalah sebesar Rp 3.600.000,- (Tiga Juta Enam Ratus Ribu Rupiah).</li>
        <li>Total akumulasi imbal hasil selama 4 bulan kontrak penuh adalah sebesar <strong>Rp 14.400.000,-</strong> per slot.</li>
        <li>Pembagian hasil disalurkan ke rekening PIHAK KEDUA setiap selesai penjualan dan penerimaan dana dari Buyer ekspor.</li>
      </ol>
    </div>

    <div class="pasal">
      <h3 style="color: #9f1239;">Pasal 4: Ketentuan Pemutusan Dini (Break Contract) & Penalti</h3>
      <div class="penalty-box">
        <p><strong>4.1. Biaya Penalti:</strong> Apabila PIHAK KEDUA memutus kontrak investasi di tengah masa kontrak sebelum berakhirnya jangka waktu 4 bulan, maka PIHAK KEDUA dikenakan denda penalti sebesar <strong>10% (sepuluh persen)</strong> dari total nilai investasi pokok (${formatRupiah(penaltyAmt)}).</p>
        <p><strong>4.2. Batas Waktu Konfirmasi:</strong> PIHAK KEDUA <strong>WAJIB</strong> menyampaikan surat atau notifikasi konfirmasi pemutusan kontrak minimal <strong>10 (sepuluh) hari sebelum</strong> tanggal pengakhiran yang diinginkan kepada Direksi.</p>
        <p><strong>4.3. Waktu Pencairan:</strong> Pengembalian dana pokok (setelah dikurangi penalti 10%) serta sisa bagi hasil berjalan wajib dicairkan oleh PIHAK PERTAMA maksimal <strong>7 (tujuh) hari kerja</strong> terhitung sejak permohonan break disetujui secara resmi oleh Direksi.</p>
      </div>
    </div>

    <!-- 4 TANDA TANGAN (3 DIREKSI & KOMISARIS + INVESTOR) -->
    <div class="signatures-section">
      <div class="signatures-title">
        LEMBAR PENGESAHAN ELEKTRONIK (MINIMAL 3 TANDA TANGAN PEJABAT RESMI PERSEROAN)
      </div>
      <div class="signatures-grid">
        <div class="sig-card">
          <div style="font-weight: bold; color: #64748b; font-size: 10px;">PIHAK PERTAMA</div>
          <div style="font-weight: bold; color: #0f172a;">${dirut.position}</div>
          <div><span class="sig-badge">✓ e-Sign Verified</span></div>
          <div>
            <strong style="text-decoration: underline;">${dirut.name}</strong><br />
            <span style="color: #64748b; font-size: 9px;">PT AYAH Agro Nusantara</span>
          </div>
        </div>

        <div class="sig-card">
          <div style="font-weight: bold; color: #64748b; font-size: 10px;">PIHAK PERTAMA</div>
          <div style="font-weight: bold; color: #0f172a;">${dirop.position}</div>
          <div><span class="sig-badge">✓ e-Sign Verified</span></div>
          <div>
            <strong style="text-decoration: underline;">${dirop.name}</strong><br />
            <span style="color: #64748b; font-size: 9px;">PT AYAH Agro Nusantara</span>
          </div>
        </div>

        <div class="sig-card">
          <div style="font-weight: bold; color: #64748b; font-size: 10px;">DEWAN PENGAWAS</div>
          <div style="font-weight: bold; color: #0f172a;">${komisaris.position}</div>
          <div><span class="sig-badge">✓ e-Sign Verified</span></div>
          <div>
            <strong style="text-decoration: underline;">${komisaris.name}</strong><br />
            <span style="color: #64748b; font-size: 9px;">Dewan Komisaris</span>
          </div>
        </div>

        <div class="sig-card" style="background: #eff6ff; border-color: #bfdbfe;">
          <div style="font-weight: bold; color: #1e40af; font-size: 10px;">PIHAK KEDUA</div>
          <div style="font-weight: bold; color: #0f172a;">Investor Kemitraan</div>
          <div><span class="sig-badge investor">✓ Digital Consent</span></div>
          <div>
            <strong style="text-decoration: underline;">${slot.investorName}</strong><br />
            <span style="color: #64748b; font-size: 9px;">Pemilik Modal Slot</span>
          </div>
        </div>
      </div>
    </div>

    <div class="footer-note">
      Dokumen ini dihasilkan secara otomatis oleh Sistem PinangOps Jambi PT AYAH AGRO NUSANTARA dan memiliki kekuatan hukum yang sah berdasarkan UU ITE Republik Indonesia.<br />
      ID Kontrak: ${contractNumber} • Tanggal Pengesahan: ${slot.contractStartDate || '2026-10-01'}
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([contractHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SURAT_PERJANJIAN_KONTRAK_${cleanName}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white border border-slate-300 rounded-2xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-auto print:p-0 print:border-none print:shadow-none print:m-0 font-sans">
        
        {/* Top Control Bar (Hidden on print) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3 print:hidden">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800">
              <FileCheck className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-extrabold text-slate-900 text-sm">
                SURAT PERJANJIAN KONTRAK KEMITRAAN INVESTASI RESMI
              </h2>
              <p className="text-[11px] text-slate-500 font-mono">
                No. Kontrak: {contractNumber}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* DOWNLOAD BUTTON */}
            <button
              onClick={handleDownloadContract}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all hover:scale-102"
              title="Unduh dokumen kontrak elektronik mandiri ke perangkat Anda"
            >
              <Download className="w-4 h-4" />
              <span>Download E-Kontrak (.html)</span>
            </button>

            {/* PRINT / SAVE AS PDF BUTTON */}
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
              title="Buka dialog cetak atau Simpan sebagai PDF"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Simpan PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Download Success Banner */}
        {downloadSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-800 font-bold text-xs flex items-center gap-2 print:hidden animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Dokumen Kontrak Elektronik ({contractNumber}) berhasil diunduh ke perangkat Anda!</span>
          </div>
        )}

        {/* PRINTABLE LEGAL DOCUMENT AREA */}
        <div className="border border-slate-300 rounded-xl p-6 sm:p-8 space-y-5 bg-white text-slate-900 text-xs sm:text-sm font-sans leading-relaxed print:border-none print:p-0">
          
          {/* OFFICIAL HEADER (KOP SURAT) */}
          <div className="border-b-2 border-slate-900 pb-4 flex items-center gap-4">
            <img 
              src="/assets/aistudio/PT_AYAH_Agro_Nusantara_Logo_13d82d9a.png" 
              alt="Logo PT AYAH Agro Nusantara" 
              className="h-16 w-auto object-contain"
            />
            <div className="flex-1 font-sans">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none uppercase">
                PT AYAH AGRO NUSANTARA
              </h1>
              <p className="text-xs font-bold text-emerald-800 mt-0.5">
                Sentra Komoditas Pinang Betara & Ekspor Agribisnis Terpadu
              </p>
              <p className="text-[11px] text-slate-600 mt-1 leading-tight">
                Jl. Lintas Timur KM 122, Sentra Pengolahan Betara, Kab. Tanjung Jabung Barat, Jambi 36555
                <br />
                Email: legal@ayahagronusantara.co.id • Kontak: +62 812-7489-1100 • NPWP: 42.981.450.8-331.000
              </p>
            </div>
          </div>

          {/* Title */}
          <div className="text-center space-y-1">
            <h2 className="text-base sm:text-lg font-black tracking-wide uppercase underline">
              SURAT PERJANJIAN INVESTASI KEMITRAAN SLOT MODAL PINANG
            </h2>
            <p className="text-xs font-mono font-bold text-slate-700">
              Nomor: {contractNumber}
            </p>
          </div>

          {/* Opening */}
          <p className="text-slate-800">
            Pada hari ini, disepakati dan ditandatangani perjanjian kemitraan permodalan operasional komoditas biji pinang oleh dan antara pihak-pihak di bawah ini:
          </p>

          {/* Parties */}
          <div className="space-y-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="font-bold text-slate-900 block">1. PIHAK PERTAMA (PENGELOLA OPERASIONAL):</span>
              <p className="text-slate-700 pl-4 mt-0.5">
                <strong>PT AYAH AGRO NUSANTARA</strong>, sebuah perseroan berbadan hukum resmi yang beralamat di Sentra Betara, Tanjung Jabung Barat, Jambi, diwakili secara sah oleh jajaran Direksi dan Dewan Komisaris (selanjutnya disebut sebagai <em>PIHAK PERTAMA</em>).
              </p>
            </div>
            <div>
              <span className="font-bold text-slate-900 block">2. PIHAK KEDUA (INVESTOR MITRA):</span>
              <p className="text-slate-700 pl-4 mt-0.5">
                Nama Lengkap: <strong>{slot.investorName}</strong>
                <br />
                ID Investor: <span className="font-mono font-semibold">{slot.investorId}</span>
                {slot.nik && (
                  <>
                    <br />
                    NIK KTP: <span className="font-mono">{slot.nik}</span>
                  </>
                )}
                {slot.phone && (
                  <>
                    <br />
                    No. Handphone: <span className="font-mono">{slot.phone}</span>
                  </>
                )}
                <br />
                Bertindak untuk dan atas nama diri sendiri / institusi selaku pemodal kemitraan (selanjutnya disebut sebagai <em>PIHAK KEDUA</em>).
              </p>
            </div>
          </div>

          {/* Agreement Clauses */}
          <div className="space-y-4 text-xs sm:text-sm">
            <div>
              <h3 className="font-bold text-slate-900 uppercase text-xs mb-1">
                Pasal 1: Nilai Investasi dan Kuota Slot
              </h3>
              <p className="text-slate-800">
                PIHAK KEDUA menyerahkan modal investasi kepada PIHAK PERTAMA sebanyak <strong>{slot.slotCount} Slot Kemitraan</strong> dengan nilai investasi sebesar <strong>{formatRupiah(slot.totalInvestment)}</strong> (Dua Puluh Juta Rupiah per Slot), yang dialokasikan untuk titip jual pinang.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 uppercase text-xs mb-1">
                Pasal 2: Jangka Waktu (Tenor) dan Kuota Operasional Trip
              </h3>
              <ol className="list-decimal pl-5 space-y-1 text-slate-800">
                <li>Jangka waktu (tenor) kemitraan ini berlaku selama <strong>4 (empat) bulan kalender</strong> terhitung sejak tanggal {slot.contractStartDate} sampai dengan {slot.contractEndDate}.</li>
                <li>Dalam setiap 1 (satu) bulan masa kontrak, PIHAK KEDUA berhak atas perputaran kuota 3 (tiga) trip operasional.</li>
                <li>Total perputaran selama masa 4 bulan adalah MAKSIMAL sebanyak 12 (dua belas) trip.</li>
              </ol>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 uppercase text-xs mb-1">
                Pasal 3: Bagi Hasil (Dividen) Kemitraan
              </h3>
              <ol className="list-decimal pl-5 space-y-1 text-slate-800">
                <li>Bagi hasil disepakati tetap sebesar <strong>Rp 1.200.000,- (Satu Juta Dua Ratus Ribu Rupiah)</strong> per trip per slot.</li>
                <li>Total bagi hasil per bulan untuk 1 slot (MAKSIMAL 3 trip) adalah sebesar Rp 3.600.000,- (Tiga Juta Enam Ratus Ribu Rupiah).</li>
                <li>Total akumulasi imbal hasil selama 4 bulan kontrak penuh adalah sebesar <strong>Rp 14.400.000,-</strong> per slot.</li>
                <li>Pembagian hasil disalurkan ke rekening PIHAK KEDUA setiap selesai penjualan dan penerimaan dana dari Buyer ekspor.</li>
              </ol>
            </div>

            <div>
              <h3 className="font-bold text-rose-800 uppercase text-xs mb-1">
                Pasal 4: Ketentuan Pemutusan Dini (Break Contract) & Penalti
              </h3>
              <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl text-rose-950 space-y-1.5 text-xs">
                <p>
                  <strong>4.1. Biaya Penalti:</strong> Apabila PIHAK KEDUA memutus kontrak investasi di tengah masa kontrak sebelum berakhirnya jangka waktu 4 bulan, maka PIHAK KEDUA dikenakan denda penalti sebesar <strong>10% (sepuluh persen)</strong> dari total nilai investasi pokok ({formatRupiah(slot.totalInvestment * 0.1)}).
                </p>
                <p>
                  <strong>4.2. Batas Waktu Konfirmasi:</strong> PIHAK KEDUA <strong>WAJIB</strong> menyampaikan surat atau notifikasi konfirmasi pemutusan kontrak minimal <strong>10 (sepuluh) hari sebelum</strong> tanggal pengakhiran yang diinginkan kepada Direksi.
                </p>
                <p>
                  <strong>4.3. Waktu Pencairan:</strong> Pengembalian dana pokok (setelah dikurangi penalti 10%) serta sisa bagi hasil berjalan wajib dicairkan oleh PIHAK PERTAMA maksimal <strong>7 (tujuh) hari kerja</strong> terhitung sejak permohonan break disetujui secara resmi oleh Direksi.
                </p>
              </div>
            </div>
          </div>

          {/* 3 SIGNATURE BLOCKS + INVESTOR */}
          <div className="pt-4 border-t border-slate-300">
            <p className="text-center font-bold text-xs uppercase text-slate-700 mb-6">
              LEMBAR PENGESAHAN ELEKTRONIK (MINIMAL 3 TANDA TANGAN PEJABAT RESMI PERSEROAN)
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center text-xs">
              {/* Direktur Utama */}
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 flex flex-col justify-between h-40">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">PIHAK PERTAMA</span>
                  <span className="font-extrabold text-slate-900 block text-[11px]">{dirut.position}</span>
                </div>
                <div className="py-1">
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[9px] font-bold">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" />
                    <span>e-Sign Verified</span>
                  </div>
                </div>
                <div>
                  <span className="font-bold underline text-slate-900 block">{dirut.name}</span>
                  <span className="text-[9px] text-slate-500">PT AYAH Agro Nusantara</span>
                </div>
              </div>

              {/* Direktur Operasional */}
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 flex flex-col justify-between h-40">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">PIHAK PERTAMA</span>
                  <span className="font-extrabold text-slate-900 block text-[11px]">{dirop.position}</span>
                </div>
                <div className="py-1">
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[9px] font-bold">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" />
                    <span>e-Sign Verified</span>
                  </div>
                </div>
                <div>
                  <span className="font-bold underline text-slate-900 block">{dirop.name}</span>
                  <span className="text-[9px] text-slate-500">PT AYAH Agro Nusantara</span>
                </div>
              </div>

              {/* Komisaris Utama */}
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 flex flex-col justify-between h-40">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">DEWAN PENGAWAS</span>
                  <span className="font-extrabold text-slate-900 block text-[11px]">{komisaris.position}</span>
                </div>
                <div className="py-1">
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[9px] font-bold">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" />
                    <span>e-Sign Verified</span>
                  </div>
                </div>
                <div>
                  <span className="font-bold underline text-slate-900 block">{komisaris.name}</span>
                  <span className="text-[9px] text-slate-500">Dewan Komisaris</span>
                </div>
              </div>

              {/* Investor */}
              <div className="border border-emerald-200 rounded-xl p-3 bg-emerald-50/50 flex flex-col justify-between h-40">
                <div>
                  <span className="text-[10px] uppercase font-bold text-emerald-800 block">PIHAK KEDUA</span>
                  <span className="font-extrabold text-slate-900 block text-[11px]">Investor Kemitraan</span>
                </div>
                <div className="py-1">
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 border border-blue-300 text-blue-800 text-[9px] font-bold">
                    <ShieldCheck className="w-3 h-3 text-blue-600" />
                    <span>Digital Consent</span>
                  </div>
                </div>
                <div>
                  <span className="font-bold underline text-slate-900 block">{slot.investorName}</span>
                  <span className="text-[9px] text-slate-500">Pemilik Modal Slot</span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer note */}
          <div className="text-[10px] text-slate-400 text-center border-t border-slate-100 pt-3">
            Dokumen ini dihasilkan secara otomatis oleh Sistem PinangOps Jambi PT AYAH AGRO NUSANTARA dan memiliki kekuatan hukum yang sah berdasarkan UU ITE Republik Indonesia.
          </div>
        </div>

      </div>
    </div>
  );
};
