import React from 'react';

interface PrintHeaderProps {
  documentTitle?: string;
  documentSubtitle?: string;
  referenceNumber?: string;
  date?: string;
  showDividers?: boolean;
  className?: string;
}

export const PrintHeader: React.FC<PrintHeaderProps> = ({
  documentTitle,
  documentSubtitle,
  referenceNumber,
  date,
  showDividers = true,
  className = ''
}) => {
  return (
    <div className={`pb-4 mb-5 ${className}`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Company Official Logo */}
        <div className="flex items-center gap-3">
          <img 
            src="/assets/aistudio/PT_AYAH_Agro_Nusantara_Logo_13d82d9a.png" 
            alt="PT AYAH Agro Nusantara Logo" 
            className="h-16 w-auto object-contain"
          />
        </div>

        {/* Legal Company Header Info */}
        <div className="text-left sm:text-right">
          <h2 className="text-base font-black text-slate-900 tracking-tight leading-tight">
            PT AYAH AGRO NUSANTARA
          </h2>
          <p className="text-xs font-bold text-emerald-800">
            Sentra Produksi, Pengolahan & Ekspor Komoditas Pinang Betara Jambi
          </p>
          <p className="text-[11px] text-slate-600 leading-snug mt-0.5">
            Sentra Betara, Kab. Tanjung Jabung Barat, Jambi - Indonesia 36555
          </p>
          <p className="text-[11px] text-slate-500">
            Email: operasional@ayahagronusantara.co.id • Telp: +62 811-740-9988 / +62 812-7489-1100
          </p>
        </div>
      </div>

      {/* Double Border Legal Divider Lines */}
      {showDividers && (
        <div className="mt-3">
          <div className="border-b-2 border-slate-900"></div>
          <div className="border-b border-slate-400 mt-0.5"></div>
        </div>
      )}

      {/* Document Subtitle Bar */}
      {(documentTitle || referenceNumber) && (
        <div className="mt-3 pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div>
            {documentTitle && (
              <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wide">
                {documentTitle}
              </h3>
            )}
            {documentSubtitle && (
              <p className="text-slate-600 text-[11px] font-medium">{documentSubtitle}</p>
            )}
          </div>
          <div className="sm:text-right text-[11px] text-slate-700 font-mono">
            {referenceNumber && (
              <div>
                <span className="text-slate-400 font-sans">No. Dokumen: </span>
                <span className="font-bold text-slate-900">{referenceNumber}</span>
              </div>
            )}
            {date && (
              <div>
                <span className="text-slate-400 font-sans">Tanggal: </span>
                <span className="font-semibold text-slate-800">{date}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
