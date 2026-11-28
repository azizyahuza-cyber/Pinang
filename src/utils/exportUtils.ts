import * as XLSX from 'xlsx';

export const exportToExcel = (data: Record<string, any>[], fileName: string, sheetName: string = 'Data') => {
  try {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    
    // Auto fit column widths
    const maxWidths = Object.keys(data[0] || {}).map(key => {
      const maxValLen = Math.max(
        key.length,
        ...data.map(item => String(item[key] || '').length)
      );
      return { wch: Math.min(Math.max(maxValLen + 2, 10), 40) };
    });
    worksheet['!cols'] = maxWidths;

    XLSX.writeFile(workbook, `${fileName}.xlsx`);
  } catch (error) {
    console.error('Gagal mengekspor ke Excel:', error);
    alert('Terjadi kesalahan saat mengekspor data ke Excel.');
  }
};

export const exportToPdf = (
  title: string, 
  subtitle: string,
  columns: string[], 
  dataRows: (string | number)[][], 
  _fileName: string
) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Harap izinkan popup di browser Anda untuk mencetak atau mengunduh PDF.');
    return;
  }

  const tableHeaderHtml = columns.map(col => `<th style="padding: 10px 12px; border: 1px solid #e2e8f0; background: #f8fafc; font-size: 11px; text-transform: uppercase; color: #475569; text-align: left;">${col}</th>`).join('');

  const tableRowsHtml = dataRows.map((row, idx) => {
    const bg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
    const cells = row.map(cell => `<td style="padding: 9px 12px; border: 1px solid #e2e8f0; font-size: 11px; color: #1e293b;">${cell}</td>`).join('');
    return `<tr style="background: ${bg};">${cells}</tr>`;
  }).join('');

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <title>${title} - PinangOps Jambi</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          margin: 30px;
          color: #0f172a;
          background: #ffffff;
        }
        .header {
          border-bottom: 2px solid #059669;
          padding-bottom: 12px;
          margin-bottom: 20px;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
        }
        .title {
          font-size: 18px;
          font-weight: bold;
          color: #064e3b;
          margin: 0 0 4px 0;
        }
        .subtitle {
          font-size: 12px;
          color: #64748b;
          margin: 0;
        }
        .meta {
          text-align: right;
          font-size: 11px;
          color: #64748b;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 15px;
        }
        .footer {
          margin-top: 30px;
          font-size: 10px;
          color: #94a3b8;
          border-top: 1px solid #e2e8f0;
          padding-top: 10px;
          display: flex;
          justify-content: space-between;
        }
        @media print {
          body { margin: 15mm; }
          button { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <h1 class="title">${title}</h1>
          <p class="subtitle">${subtitle}</p>
        </div>
        <div class="meta">
          <div><b>PINANGOPS JAMBI ENTERPRISE</b></div>
          <div>Tanggal Cetak: ${new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}</div>
        </div>
      </div>

      <table>
        <thead>
          <tr>${tableHeaderHtml}</tr>
        </thead>
        <tbody>
          ${tableRowsHtml}
        </tbody>
      </table>

      <div class="footer">
        <span>Dicetak secara otomatis dari Sistem Operasional & Keuangan Pinang Jambi</span>
        <span>Dokumen Resmi & Akuntabel</span>
      </div>

      <script>
        window.onload = function() {
          window.print();
        };
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
};
