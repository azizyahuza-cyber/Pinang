import React from 'react';
import { SaleTransaction } from '../types';
import { X, Printer, Download, CheckCircle2, Building, ShieldCheck } from 'lucide-react';
import { exportToPdf } from '../utils/exportUtils';
import { ReportHeader } from './ReportHeader';

interface Props {
  sale: SaleTransaction | null;
  isOpen: boolean;
  onClose: () => void;
  formatRupiah: (val: number) => string;
}

export const InvoiceModal: React.FC<Props> = ({ sale, isOpen, onClose, formatRupiah }) => {
  if (!isOpen || !sale) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleExportPdf = () => {
    const columns = ['Deskripsi Komoditas', 'Kategori Grade', 'Volume Bersih (kg)', 'Harga / kg', 'Total Nilai (IDR)'];
    const rows = sale.items.map(it => [
      `Pinang Ekspor Batch ${sale.batchId || 'B-01'}`,
      it.gradeName,
      `${it.soldWeightKg.toLocaleString('id-ID')} kg`,
      `Rp ${it.pricePerKg.toLocaleString('id-ID')}`,
      formatRupiah(it.subtotal)
    ]);

    exportToPdf(
      `COMMERCIAL INVOICE - ${sale.invoiceNumber}`,
      `Buyer: ${sale.buyerCompanyName || sale.buyerName} | Destinasi: ${sale.buyerLocation}`,
      columns,
      rows,
      `Invoice_${sale.invoiceNumber}`
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 text-slate-900 shadow-2xl relative my-6">
        {/* Modal Top Actions */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Commercial Invoice Resmi
            </span>
            <span className="text-xs text-slate-500 font-mono font-semibold">
              {sale.invoiceNumber}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak</span>
            </button>
            <button
              onClick={handleExportPdf}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Official Header: Logo on Top Left, Company on Top Right */}
        <ReportHeader
          documentTitle="COMMERCIAL INVOICE"
          documentSubtitle="Penjualan & Pengapalan Komoditas Pinang Ekspor FOB"
          referenceNumber={sale.invoiceNumber}
          date={sale.date}
        />

        {/* Bill To & Details */}
        <div className="grid grid-cols-2 gap-4 py-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs mb-4">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Ditagihkan Kepada (Bill To):
            </span>
            <h4 className="font-extrabold text-sm text-slate-900 leading-tight">
              {sale.buyerCompanyName || sale.buyerName}
            </h4>
            <p className="text-slate-600 text-[11px] mt-0.5">
              u.p: {sale.buyerName}
            </p>
            <p className="text-slate-500 text-[11px] mt-0.5">
              Alamat: {sale.buyerAddress || sale.buyerLocation}
            </p>
          </div>

          <div className="text-right">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Pelabuhan Muat & Status:
            </span>
            <p className="font-bold text-slate-800 text-xs">
              FOB Pelabuhan Talang Duku, Muaro Jambi
            </p>
            <p className="text-slate-500 text-[11px] mt-0.5">
              Status Pembayaran: <span className="font-bold text-emerald-700">{sale.paymentStatus}</span>
            </p>
            {sale.duePaymentDate && (
              <p className="text-slate-400 text-[10px] mt-0.5">
                Jatuh Tempo: {sale.duePaymentDate}
              </p>
            )}
          </div>
        </div>

        {/* Multi-Grade Items Table */}
        <div className="border border-slate-200 rounded-xl overflow-hidden mb-4">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Kategori Grade Mutu</th>
                <th className="py-2.5 px-3 text-right">Volume (kg)</th>
                <th className="py-2.5 px-3 text-right">Harga Satuan / kg</th>
                <th className="py-2.5 px-3 text-right">Total Nilai (IDR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {sale.items.map(it => (
                <tr key={it.id}>
                  <td className="py-2.5 px-3">
                    <span className="font-bold text-slate-900 block">{it.gradeName}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{it.gradeCode} • Standar Ekspor Kering</span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold">
                    {it.soldWeightKg.toLocaleString('id-ID')} kg
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    Rp {it.pricePerKg.toLocaleString('id-ID')}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                    {formatRupiah(it.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50 border-t-2 border-slate-300 font-extrabold text-slate-900 text-xs">
              <tr>
                <td className="py-3 px-3 uppercase text-slate-800">TOTAL NILAI TAGIHAN (INVOICE TOTAL):</td>
                <td className="py-3 px-3 text-right font-mono text-emerald-800">
                  {sale.totalSoldWeightKg.toLocaleString('id-ID')} kg
                </td>
                <td></td>
                <td className="py-3 px-3 text-right font-mono text-emerald-800 text-sm">
                  {formatRupiah(sale.totalGrossRevenue)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Banking Instructions */}
        <div className="grid grid-cols-2 gap-4 text-xs bg-emerald-50/50 p-3.5 rounded-xl border border-emerald-200 text-slate-700">
          <div>
            <span className="font-bold text-emerald-900 block mb-1">Instruksi Pembayaran Bank:</span>
            <p className="font-mono text-[11px]">Bank: <b>Bank Mandiri (Persero) Tbk</b></p>
            <p className="font-mono text-[11px]">No. Rekening: <b>110-00-8899123-4</b></p>
            <p className="text-[11px]">Atas Nama: <b>PT AYAH AGRO NUSANTARA</b></p>
          </div>
          <div className="text-right">
            <span className="font-bold text-slate-700 block mb-1">Otoritas Pengesahan:</span>
            <div className="mt-4 text-[11px]">
              <span className="font-extrabold text-slate-900 underline block">H. Syahrul Ramadhan</span>
              <span className="text-slate-500">Direktur Utama PT Ayah Agro Nusantara</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100 print:hidden mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-xs"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
