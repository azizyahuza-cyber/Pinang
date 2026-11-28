import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { AuditTrailLog, UserRole } from '../types';
import { 
  History, 
  Search, 
  Filter, 
  Calendar, 
  User, 
  Download, 
  Printer, 
  ShieldCheck, 
  FileSpreadsheet,
  ArrowUpDown,
  RotateCcw
} from 'lucide-react';
import { Pagination } from './Pagination';
import { exportToExcel } from '../utils/exportUtils';

export const AuditTrailPage: React.FC = () => {
  const { auditLogs, users, currentUser } = useApp();

  // Filters
  const [selectedUserId, setSelectedUserId] = useState<string>('ALL');
  const [selectedAction, setSelectedAction] = useState<string>('ALL');
  const [selectedYear, setSelectedYear] = useState<string>('2026');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [specificDate, setSpecificDate] = useState<string>('');
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'DESC' | 'ASC'>('DESC');

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 10;

  // Month labels
  const months = [
    { value: '01', label: 'Januari' },
    { value: '02', label: 'Februari' },
    { value: '03', label: 'Maret' },
    { value: '04', label: 'April' },
    { value: '05', label: 'Mei' },
    { value: '06', label: 'Juni' },
    { value: '07', label: 'Juli' },
    { value: '08', label: 'Agustus' },
    { value: '09', label: 'September' },
    { value: '10', label: 'Oktober' },
    { value: '11', label: 'November' },
    { value: '12', label: 'Desember' }
  ];

  // Year choices 2025 to 2036
  const years = Array.from({ length: 12 }, (_, i) => String(2025 + i));

  // Filtered logs
  const filteredLogs = useMemo(() => {
    return auditLogs
      .filter(log => {
        if (selectedUserId !== 'ALL' && log.userId !== selectedUserId) return false;
        if (selectedAction !== 'ALL' && log.actionType !== selectedAction) return false;
        if (selectedYear !== 'ALL' && log.year !== selectedYear) return false;
        if (selectedMonth !== 'ALL' && log.month !== selectedMonth) return false;
        if (specificDate && log.date !== specificDate) return false;

        if (searchKeyword.trim()) {
          const kw = searchKeyword.toLowerCase();
          const matchUser = log.userName.toLowerCase().includes(kw);
          const matchModule = log.module.toLowerCase().includes(kw);
          const matchTarget = log.targetRef.toLowerCase().includes(kw);
          const matchDetails = log.details.toLowerCase().includes(kw);
          return matchUser || matchModule || matchTarget || matchDetails;
        }

        return true;
      })
      .sort((a, b) => {
        const timeA = new Date(a.timestamp.replace(' ', 'T')).getTime();
        const timeB = new Date(b.timestamp.replace(' ', 'T')).getTime();
        return sortOrder === 'DESC' ? timeB - timeA : timeA - timeB;
      });
  }, [auditLogs, selectedUserId, selectedAction, selectedYear, selectedMonth, specificDate, searchKeyword, sortOrder]);

  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredLogs.slice(start, start + pageSize);
  }, [filteredLogs, currentPage, pageSize]);

  const resetFilters = () => {
    setSelectedUserId('ALL');
    setSelectedAction('ALL');
    setSelectedYear('2026');
    setSelectedMonth('ALL');
    setSpecificDate('');
    setSearchKeyword('');
    setSortOrder('DESC');
    setCurrentPage(1);
  };

  const handleExportExcel = () => {
    const data = filteredLogs.map(log => ({
      'Waktu & Tanggal': log.timestamp,
      'Pengguna': log.userName,
      'Role': log.userRole,
      'Aksi': log.actionType,
      'Modul': log.module,
      'Referensi': log.targetRef,
      'Rincian Aktivitas': log.details,
      'IP Address': log.ipAddress || '-'
    }));
    exportToExcel(data, `Audit_Trail_PT_AYAH_${selectedYear}_${selectedMonth}`);
  };

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'CREATE':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'EDIT':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'DELETE':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      case 'AUTHORIZE':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'REJECT':
        return 'bg-rose-100 text-rose-900 border-rose-400';
      case 'SLOT_PURCHASE':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'LOGIN':
        return 'bg-slate-100 text-slate-800 border-slate-300';
      case 'DRIVE_SYNC':
        return 'bg-cyan-100 text-cyan-800 border-cyan-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
              AUDIT TRAIL & LOG AKTIVITAS SISTEM
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Pelacakan Menyeluruh Transaksi, Perubahan Data, Persetujuan (Author), & Penghapusan
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Ekspor Excel</span>
          </button>
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Log</span>
          </button>
        </div>
      </div>

      {/* FILTER PANEL */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 text-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <span className="font-extrabold text-slate-900 flex items-center gap-1.5 uppercase text-[11px]">
            <Filter className="w-3.5 h-3.5 text-emerald-700" />
            <span>Filter & Pengurutan Berdasarkan User, Tanggal, Bulan, dan Tahun</span>
          </span>
          <button
            onClick={resetFilters}
            className="text-[11px] text-slate-400 hover:text-emerald-700 flex items-center gap-1 font-semibold"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Filter</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          
          {/* User Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Pengguna (User)
            </label>
            <select
              value={selectedUserId}
              onChange={(e) => {
                setSelectedUserId(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold"
            >
              <option value="ALL">Semua Pengguna</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>

          {/* Action Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Jenis Aksi
            </label>
            <select
              value={selectedAction}
              onChange={(e) => {
                setSelectedAction(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold"
            >
              <option value="ALL">Semua Aksi</option>
              <option value="CREATE">CREATE (Tambah)</option>
              <option value="EDIT">EDIT (Ubah)</option>
              <option value="DELETE">DELETE (Hapus)</option>
              <option value="AUTHORIZE">AUTHORIZE (Setujui)</option>
              <option value="REJECT">REJECT (Tolak)</option>
              <option value="SLOT_PURCHASE">SLOT_PURCHASE (Beli Slot)</option>
              <option value="SETTLE">SETTLE (Penyelesaian CA)</option>
              <option value="CLOSE_PERIOD">CLOSE_PERIOD (Tutup Buku)</option>
              <option value="LOGIN">LOGIN</option>
              <option value="DRIVE_SYNC">DRIVE_SYNC</option>
            </select>
          </div>

          {/* Year Filter (2025 s.d. 2036) */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Tahun (2025 - 2036)
            </label>
            <select
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold"
            >
              <option value="ALL">Semua Tahun</option>
              {years.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {/* Month Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Bulan
            </label>
            <select
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold"
            >
              <option value="ALL">Semua Bulan</option>
              {months.map(m => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </div>

          {/* Specific Date */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Tanggal Tertentu
            </label>
            <input
              type="date"
              value={specificDate}
              onChange={(e) => {
                setSpecificDate(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold text-xs"
            />
          </div>

          {/* Sort Order */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Urutan Waktu
            </label>
            <button
              onClick={() => setSortOrder(prev => prev === 'DESC' ? 'ASC' : 'DESC')}
              className="w-full px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-800 font-semibold flex items-center justify-between transition-colors"
            >
              <span>{sortOrder === 'DESC' ? 'Terbaru Dahulu' : 'Terlama Dahulu'}</span>
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>

        </div>

        {/* Search bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => {
              setSearchKeyword(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Cari berdasarkan kata kunci, nama user, modul, referensi transaksi, atau isi aktivitas..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
          />
        </div>
      </div>

      {/* AUDIT LOG TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between text-xs">
          <span className="font-extrabold text-slate-800">
            Daftar Aktivitas ({filteredLogs.length} Catatan)
          </span>
          <span className="text-slate-400 font-mono text-[11px]">
            Halaman {currentPage} dari {Math.ceil(filteredLogs.length / pageSize) || 1}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Waktu (WIB)</th>
                <th className="py-3 px-4">Pengguna & Role</th>
                <th className="py-3 px-3">Aksi</th>
                <th className="py-3 px-3">Modul</th>
                <th className="py-3 px-3">Objek / Ref</th>
                <th className="py-3 px-4">Detail Perubahan / Aktivitas</th>
                <th className="py-3 px-3 text-center">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {paginatedLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 whitespace-nowrap font-mono text-slate-600 text-[11px]">
                    {log.timestamp}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-extrabold text-slate-900 block">{log.userName}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">{log.userRole}</span>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${getActionBadge(log.actionType)}`}>
                      {log.actionType}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-800 whitespace-nowrap">
                    {log.module}
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-slate-800 text-[11px]">
                    {log.targetRef}
                  </td>
                  <td className="py-3 px-4 text-slate-600 text-[11px] max-w-md">
                    {log.details}
                  </td>
                  <td className="py-3 px-3 text-center font-mono text-slate-400 text-[11px]">
                    {log.ipAddress || '180.252.164.22'}
                  </td>
                </tr>
              ))}
              {paginatedLogs.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Tidak ada catatan audit yang cocok dengan filter yang dipilih.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Max 10 Items per Page */}
        <Pagination
          currentPage={currentPage}
          totalItems={filteredLogs.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

    </div>
  );
};
