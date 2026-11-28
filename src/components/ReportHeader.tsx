import React from 'react';

interface ReportHeaderProps {
  documentTitle?: string;
  documentSubtitle?: string;
  referenceNumber?: string;
  date?: string;
  className?: string;
}

export const ReportHeader: React.FC<ReportHeaderProps> = ({
  documentTitle,
  documentSubtitle,
  referenceNumber,
  date,
  className = ''
}) => {
  return (
    <div className={`border-b-2 border-slate-800 pb-4 mb-5 ${className}`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Top Left: Logo */}
        <div className="flex items-center gap-3">
          <img 
            src="/assets/aistudio/PT_AYAH_Agro_Nusantara_Logo_13d82d9a.png" 
            alt="PT AYAH Agro Nusantara Logo" 
            className="h-16 w-auto object-contain"
          />
        </div>

        {/* Top Right: Company Info & Document Metadata */}
        <div className="text-left sm:text-right">
          <h2 className="text-base font-extrabold text-slate-900 tracking-tight leading-tight">
            PT AYAH AGRO NUSANTARA
          </h2>
          <p className="text-xs font-semibold text-emerald-800">
            Perkebunan, Sentra Pengolahan & Ekspor Komoditas Pinang
          </p>
          <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
            Sentra Betara, Kab. Tanjung Jabung Barat, Jambi - Indonesia 36555
          </p>
          <p className="text-[11px] text-slate-500">
            Email: operasional@ayahagronusantara.co.id • Telp: +62 811-740-9988
          </p>
        </div>
      </div>

      {/* Optional Document Title Bar */}
      {(documentTitle || referenceNumber) && (
        <div className="mt-4 pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div>
            {documentTitle && (
              <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wide">
                {documentTitle}
              </h3>
            )}
            {documentSubtitle && (
              <p className="text-slate-500 text-[11px]">{documentSubtitle}</p>
            )}
          </div>
          <div className="sm:text-right text-[11px] text-slate-600 font-mono">
            {referenceNumber && (
              <div>
                <span className="text-slate-400 font-sans">No. Dokumen: </span>
                <span className="font-bold text-slate-900">{referenceNumber}</span>
              </div>
            )}
            {date && (
              <div>
                <span className="text-slate-400 font-sans">Tanggal: </span>
                <span>{date}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
