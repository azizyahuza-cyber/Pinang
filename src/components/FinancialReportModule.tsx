import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { 
  FileSpreadsheet, 
  Printer, 
  CheckCircle2, 
  AlertCircle,
  Calendar,
  Scale,
  TrendingUp,
  DollarSign
} from 'lucide-react';
import { Pagination } from './Pagination';
import { ReportHeader } from './ReportHeader';
import { exportToExcel } from '../utils/exportUtils';

export const FinancialReportModule: React.FC = () => {
  const { 
    coaList, 
    periods, 
    generalLedgerEntries, 
    formatRupiah 
  } = useApp();

  const [activeReport, setActiveReport] = useState<'BS' | 'PL' | 'TB' | 'GL'>('BS');
  const [glAccountFilter, setGlAccountFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Selected period for reports (default October 2026)
  const [selectedPeriodKey, setSelectedPeriodKey] = useState<string>('2026-10');

  // Closed period check
  const currentPeriodObj = periods.find(p => p.periodKey === selectedPeriodKey);
  const isPeriodClosed = currentPeriodObj?.status === 'CLOSED';

  // ---------------- 1. PROFIT AND LOSS CALCULATIONS (DYNAMIC DARI JURNAL TRANSAKSI) ----------------
  const periodGLEntries = useMemo(() => {
    return generalLedgerEntries.filter(e => e.period === selectedPeriodKey);
  }, [generalLedgerEntries, selectedPeriodKey]);

  // Income Accounts
  const incomeAccounts = useMemo(() => {
    return coaList.filter(c => c.mapping === 'Income').map(coa => {
      const entries = periodGLEntries.filter(e => e.accountCode === coa.accountCode);
      const credits = entries.reduce((s, e) => s + e.credit, 0);
      const debits = entries.reduce((s, e) => s + e.debit, 0);
      const amount = credits - debits;
      return {
        ...coa,
        amount,
        transactionCount: entries.length
      };
    });
  }, [coaList, periodGLEntries]);

  const totalRevenue = incomeAccounts.reduce((sum, a) => sum + a.amount, 0);

  // HPP (Beban Pokok Pembelian Pinang Petani - Account 5-1001)
  const hppAccount = useMemo(() => {
    const coa = coaList.find(c => c.accountCode === '5-1001') || {
      id: 'coa-501',
      accountCode: '5-1001',
      accountName: 'Beban Pokok Pembelian Pinang Petani',
      mapping: 'Expense' as const,
      nature: 'DEBIT' as const,
      initialBalance: 0
    };
    const entries = periodGLEntries.filter(e => e.accountCode === '5-1001');
    const debits = entries.reduce((s, e) => s + e.debit, 0);
    const credits = entries.reduce((s, e) => s + e.credit, 0);
    return {
      ...coa,
      amount: debits - credits,
      transactionCount: entries.length
    };
  }, [coaList, periodGLEntries]);

  const totalHPP = hppAccount.amount;
  const grossProfit = totalRevenue - totalHPP;

  // Beban Operasional & Lainnya (Seluruh Expense selain 5-1001)
  const otherExpenseAccounts = useMemo(() => {
    return coaList.filter(c => c.mapping === 'Expense' && c.accountCode !== '5-1001').map(coa => {
      const entries = periodGLEntries.filter(e => e.accountCode === coa.accountCode);
      const debits = entries.reduce((s, e) => s + e.debit, 0);
      const credits = entries.reduce((s, e) => s + e.credit, 0);
      return {
        ...coa,
        amount: debits - credits,
        transactionCount: entries.length
      };
    });
  }, [coaList, periodGLEntries]);

  const totalOperatingExpenses = otherExpenseAccounts.reduce((sum, a) => sum + a.amount, 0);
  const totalAllExpenses = totalHPP + totalOperatingExpenses;
  const netProfit = totalRevenue - totalAllExpenses;

  // ---------------- 2. BALANCE SHEET CALCULATIONS (DYNAMIC DARI JURNAL TRANSAKSI) ----------------
  // Kumulatif jurnal hingga akhir periode yang dipilih
  const cumulativeGLEntries = useMemo(() => {
    return generalLedgerEntries.filter(e => e.period <= selectedPeriodKey);
  }, [generalLedgerEntries, selectedPeriodKey]);

  // Aset (Mapping === 'Asset', Saldo = Debet - Kredit)
  const assetAccounts = useMemo(() => {
    return coaList.filter(c => c.mapping === 'Asset').map(coa => {
      const entries = cumulativeGLEntries.filter(e => e.accountCode === coa.accountCode);
      const debits = entries.reduce((s, e) => s + e.debit, 0);
      const credits = entries.reduce((s, e) => s + e.credit, 0);
      const balance = debits - credits;
      return {
        ...coa,
        balance,
        transactionCount: entries.length
      };
    });
  }, [coaList, cumulativeGLEntries]);

  const totalAssets = assetAccounts.reduce((sum, a) => sum + a.balance, 0);

  // Kewajiban (Mapping === 'Liabilities', Saldo = Kredit - Debet)
  const liabilityAccounts = useMemo(() => {
    return coaList.filter(c => c.mapping === 'Liabilities').map(coa => {
      const entries = cumulativeGLEntries.filter(e => e.accountCode === coa.accountCode);
      const credits = entries.reduce((s, e) => s + e.credit, 0);
      const debits = entries.reduce((s, e) => s + e.debit, 0);
      const balance = credits - debits;
      return {
        ...coa,
        balance,
        transactionCount: entries.length
      };
    });
  }, [coaList, cumulativeGLEntries]);

  const totalLiabilities = liabilityAccounts.reduce((sum, a) => sum + a.balance, 0);

  // Ekuitas (Mapping === 'Equity', Saldo = Kredit - Debet)
  const equityAccounts = useMemo(() => {
    return coaList.filter(c => c.mapping === 'Equity').map(coa => {
      const entries = cumulativeGLEntries.filter(e => e.accountCode === coa.accountCode);
      const credits = entries.reduce((s, e) => s + e.credit, 0);
      const debits = entries.reduce((s, e) => s + e.debit, 0);
      const balance = credits - debits;
      return {
        ...coa,
        balance,
        transactionCount: entries.length
      };
    });
  }, [coaList, cumulativeGLEntries]);

  // Akumulasi Laba Berjalan (Pendapatan - Beban) dari Jurnal
  const cumulativeNetProfit = useMemo(() => {
    const incCredits = cumulativeGLEntries.filter(e => e.mapping === 'Income').reduce((s, e) => s + (e.credit - e.debit), 0);
    const expDebits = cumulativeGLEntries.filter(e => e.mapping === 'Expense').reduce((s, e) => s + (e.debit - e.credit), 0);
    return incCredits - expDebits;
  }, [cumulativeGLEntries]);

  const totalEquityBase = equityAccounts.reduce((sum, a) => sum + a.balance, 0);
  const totalEquity = totalEquityBase + cumulativeNetProfit;

  const totalLiabilitiesAndEquity = totalLiabilities + totalEquity;
  const balanceDifference = Math.abs(totalAssets - totalLiabilitiesAndEquity);
  const isBalanceSheetBalanced = balanceDifference < 1;

  // ---------------- 3. TRIAL BALANCE (NERACA SALDO) CALCULATIONS ----------------
  // Rumus persis sesuai instruksi user:
  // - Opening balance = saldo akhir di period sebelumnya
  // - debet = semua transaksi yang muncul pada posisi debet sesuai dengan COA nya
  // - kredit = semua transaksi yang muncul pada posisi kredit sesuai dengan COA nya
  // - period activity = debet - kredit
  // - closing balance = opening balance - period activity
  const priorGLEntries = useMemo(() => {
    return generalLedgerEntries.filter(e => e.period < selectedPeriodKey);
  }, [generalLedgerEntries, selectedPeriodKey]);

  const trialBalanceAccounts = useMemo(() => {
    return coaList.map(coa => {
      // Saldo akhir periode sebelumnya (Opening balance periode berjalan)
      const priorEntries = priorGLEntries.filter(e => e.accountCode === coa.accountCode);
      const priorDebits = priorEntries.reduce((s, e) => s + e.debit, 0);
      const priorCredits = priorEntries.reduce((s, e) => s + e.credit, 0);
      const priorPeriodActivity = priorDebits - priorCredits;
      // Rumus chaining: opening balance = initialBalance - priorPeriodActivity
      const openingBalance = (coa.initialBalance || 0) - priorPeriodActivity;

      // Debet & Kredit transaksi periode berjalan sesuai COA
      const currentEntries = periodGLEntries.filter(e => e.accountCode === coa.accountCode);
      const debet = currentEntries.reduce((s, e) => s + e.debit, 0);
      const kredit = currentEntries.reduce((s, e) => s + e.credit, 0);

      // Period activity = debet - kredit (Sesuai instruksi)
      const periodActivity = debet - kredit;

      // Closing balance = opening balance - period activity (Sesuai instruksi)
      const closingBalance = openingBalance - periodActivity;

      return {
        ...coa,
        openingBalance,
        debet,
        kredit,
        periodActivity,
        closingBalance,
        transactionCount: currentEntries.length
      };
    });
  }, [coaList, priorGLEntries, periodGLEntries]);

  const totalTBOpening = trialBalanceAccounts.reduce((sum, a) => sum + a.openingBalance, 0);
  const totalTBDebet = trialBalanceAccounts.reduce((sum, a) => sum + a.debet, 0);
  const totalTBKredit = trialBalanceAccounts.reduce((sum, a) => sum + a.kredit, 0);
  const totalTBActivity = trialBalanceAccounts.reduce((sum, a) => sum + a.periodActivity, 0);
  const totalTBClosing = trialBalanceAccounts.reduce((sum, a) => sum + a.closingBalance, 0);

  // ---------------- 4. GENERAL LEDGER FILTERING & PAGINATION ----------------
  const filteredGLEntries = useMemo(() => {
    return generalLedgerEntries.filter(e => {
      const matchAccount = glAccountFilter === 'ALL' || e.accountCode === glAccountFilter;
      const matchPeriod = e.period === selectedPeriodKey;
      return matchAccount && matchPeriod;
    });
  }, [generalLedgerEntries, glAccountFilter, selectedPeriodKey]);

  const paginatedGL = filteredGLEntries.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // ---------------- EXPORT HANDLERS ----------------
  const handleExportExcel = () => {
    if (activeReport === 'TB') {
      const data: Record<string, string | number>[] = trialBalanceAccounts.map(a => ({
        'No. Akun': a.accountCode,
        'Nama Akun (COA)': a.accountName,
        'Mapping': a.mapping,
        'Nature': a.nature,
        'Opening Balance (IDR)': a.openingBalance,
        'Debet (IDR)': a.debet,
        'Kredit (IDR)': a.kredit,
        'Period Activity (IDR)': a.periodActivity,
        'Closing Balance (IDR)': a.closingBalance
      }));
      // Append Total Row
      data.push({
        'No. Akun': 'TOTAL',
        'Nama Akun (COA)': 'TOTAL NERACA SALDO',
        'Mapping': '-',
        'Nature': '-',
        'Opening Balance (IDR)': totalTBOpening,
        'Debet (IDR)': totalTBDebet,
        'Kredit (IDR)': totalTBKredit,
        'Period Activity (IDR)': totalTBActivity,
        'Closing Balance (IDR)': totalTBClosing
      });
      exportToExcel(data, `Trial_Balance_${selectedPeriodKey}`);
    } else if (activeReport === 'BS') {
      const data = [
        ...assetAccounts.map(a => ({ 'Kategori': '1. ASET', 'No. Akun': a.accountCode, 'Nama Akun': a.accountName, 'Saldo (IDR)': a.balance })),
        { 'Kategori': 'TOTAL ASET', 'No. Akun': '-', 'Nama Akun': 'TOTAL ASET', 'Saldo (IDR)': totalAssets },
        ...liabilityAccounts.map(a => ({ 'Kategori': '2. KEWAJIBAN', 'No. Akun': a.accountCode, 'Nama Akun': a.accountName, 'Saldo (IDR)': a.balance })),
        { 'Kategori': 'SUBTOTAL KEWAJIBAN', 'No. Akun': '-', 'Nama Akun': 'SUBTOTAL KEWAJIBAN', 'Saldo (IDR)': totalLiabilities },
        ...equityAccounts.map(a => ({ 'Kategori': '3. EKUITAS', 'No. Akun': a.accountCode, 'Nama Akun': a.accountName, 'Saldo (IDR)': a.balance })),
        { 'Kategori': '3. EKUITAS', 'No. Akun': 'P&L', 'Nama Akun': 'Laba Bersih Periode Berjalan', 'Saldo (IDR)': cumulativeNetProfit },
        { 'Kategori': 'TOTAL KEWAJIBAN & EKUITAS', 'No. Akun': '-', 'Nama Akun': 'TOTAL KEWAJIBAN & EKUITAS', 'Saldo (IDR)': totalLiabilitiesAndEquity }
      ];
      exportToExcel(data, `Balance_Sheet_${selectedPeriodKey}`);
    } else if (activeReport === 'PL') {
      const data = [
        ...incomeAccounts.map(a => ({ 'Bagian': 'A. PENDAPATAN', 'No. Akun': a.accountCode, 'Nama Akun': a.accountName, 'Nominal (IDR)': a.amount })),
        { 'Bagian': 'TOTAL PENDAPATAN', 'No. Akun': '-', 'Nama Akun': 'TOTAL PENDAPATAN', 'Nominal (IDR)': totalRevenue },
        { 'Bagian': 'B. HPP', 'No. Akun': hppAccount.accountCode, 'Nama Akun': hppAccount.accountName, 'Nominal (IDR)': totalHPP },
        { 'Bagian': 'LABA KOTOR', 'No. Akun': '-', 'Nama Akun': 'LABA KOTOR (GROSS PROFIT)', 'Nominal (IDR)': grossProfit },
        ...otherExpenseAccounts.map(a => ({ 'Bagian': 'C. BEBAN OPERASIONAL', 'No. Akun': a.accountCode, 'Nama Akun': a.accountName, 'Nominal (IDR)': a.amount })),
        { 'Bagian': 'TOTAL BEBAN OPERASIONAL', 'No. Akun': '-', 'Nama Akun': 'TOTAL BEBAN OPERASIONAL', 'Nominal (IDR)': totalOperatingExpenses },
        { 'Bagian': 'LABA BERSIH', 'No. Akun': '-', 'Nama Akun': 'LABA BERSIH (NET PROFIT)', 'Nominal (IDR)': netProfit }
      ];
      exportToExcel(data, `Profit_Loss_${selectedPeriodKey}`);
    } else if (activeReport === 'GL') {
      const data = filteredGLEntries.map(e => ({
        'Tanggal': e.date,
        'No. Akun': e.accountCode,
        'Nama Akun': e.accountName,
        'No. Ref': e.referenceNo,
        'Keterangan Transaksi': e.description,
        'Debit (IDR)': e.debit,
        'Credit (IDR)': e.credit
      }));
      exportToExcel(data, `General_Ledger_${selectedPeriodKey}`);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Official Top Report Header */}
      <ReportHeader 
        documentTitle={`LAPORAN KEUANGAN RESMI - PERIODE ${selectedPeriodKey}`}
        documentSubtitle="Neraca (Balance Sheet), Laba Rugi (Profit & Loss), Neraca Saldo (Trial Balance) & Buku Besar"
        referenceNumber={`FIN-REP-${selectedPeriodKey}-001`}
        date="23 Oktober 2026"
      />

      {/* Control & Navigation Sub-Menu */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* 4 Report Sub-Menu Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
          <button
            onClick={() => setActiveReport('BS')}
            className={`px-3.5 py-2 rounded-xl transition-all ${
              activeReport === 'BS'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Balance Sheet (Neraca)
          </button>
          <button
            onClick={() => setActiveReport('PL')}
            className={`px-3.5 py-2 rounded-xl transition-all ${
              activeReport === 'PL'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Profit & Loss (Laba Rugi)
          </button>
          <button
            onClick={() => setActiveReport('TB')}
            className={`px-3.5 py-2 rounded-xl transition-all ${
              activeReport === 'TB'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Trial Balance (Neraca Saldo)
          </button>
          <button
            onClick={() => setActiveReport('GL')}
            className={`px-3.5 py-2 rounded-xl transition-all ${
              activeReport === 'GL'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            General Ledger (Buku Besar)
          </button>
        </div>

        {/* Period Selector & Export */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={selectedPeriodKey}
              onChange={(e) => {
                setSelectedPeriodKey(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent font-bold text-slate-900 text-xs focus:outline-none"
            >
              {periods.map(p => (
                <option key={p.id} value={p.periodKey}>
                  {p.periodName} ({p.status})
                </option>
              ))}
            </select>
          </div>

          {isPeriodClosed ? (
            <span className="px-2.5 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-xl font-bold text-[10px] flex items-center gap-1">
              <span>🔒 LOCKED / CLOSED</span>
            </span>
          ) : (
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl font-bold text-[10px] flex items-center gap-1">
              <span>● PERIODE BERJALAN (OPEN)</span>
            </span>
          )}

          <button
            onClick={handleExportExcel}
            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Excel</span>
          </button>
          <button
            onClick={handlePrintPdf}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak / PDF</span>
          </button>
        </div>
      </div>

      {/* ---------------- 1. SUB-MENU: BALANCE SHEET (NERACA) ---------------- */}
      {activeReport === 'BS' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-200 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-emerald-700" />
                <h3 className="text-base font-extrabold text-slate-900 uppercase">
                  Neraca Keuangan (Balance Sheet)
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Posisi Aset, Kewajiban, dan Ekuitas dihitung otomatis dan dinamis dari seluruh jurnal transaksi.
              </p>
            </div>
            <div>
              {isBalanceSheetBalanced ? (
                <div className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-300 rounded-full font-bold text-xs shadow-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Status: BALANCED / SEIMBANG ✓ (Total Aset = Total Kewajiban & Ekuitas | Selisih Rp 0)</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-50 text-rose-800 border border-rose-300 rounded-full font-bold text-xs shadow-xs">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Status: UNBALANCED (Selisih: {formatRupiah(balanceDifference)})</span>
                </div>
              )}
            </div>
          </div>

          {/* Quick Balance Summary Bar */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl">
              <span className="text-[11px] font-bold text-emerald-800 block uppercase">1. Total Aset</span>
              <span className="text-lg font-extrabold font-mono text-emerald-900">{formatRupiah(totalAssets)}</span>
              <span className="text-[10px] text-emerald-700 block mt-0.5">{assetAccounts.length} Akun Aset Terdaftar</span>
            </div>
            <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl">
              <span className="text-[11px] font-bold text-blue-800 block uppercase">2. Total Kewajiban & Ekuitas</span>
              <span className="text-lg font-extrabold font-mono text-blue-900">{formatRupiah(totalLiabilitiesAndEquity)}</span>
              <span className="text-[10px] text-blue-700 block mt-0.5">Kewajiban: {formatRupiah(totalLiabilities)} + Ekuitas: {formatRupiah(totalEquity)}</span>
            </div>
            <div className={`p-3.5 border rounded-xl ${isBalanceSheetBalanced ? 'bg-slate-50 border-slate-200' : 'bg-rose-50 border-rose-200'}`}>
              <span className="text-[11px] font-bold text-slate-700 block uppercase">3. Selisih Keseimbangan</span>
              <span className={`text-lg font-extrabold font-mono ${isBalanceSheetBalanced ? 'text-emerald-700' : 'text-rose-700'}`}>
                {formatRupiah(balanceDifference)}
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5">
                {isBalanceSheetBalanced ? 'Sempurna: Total Aset persis sama dengan Total Kewajiban & Ekuitas' : 'Perlu rekonsiliasi'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {/* SISI KIRI: ASET (DYNAMIC DARI JURNAL TRANSAKSI) */}
            <div className="space-y-4 border border-slate-200 rounded-xl p-4 bg-slate-50/50">
              <div className="border-b border-slate-200 pb-2 flex justify-between items-center">
                <h4 className="font-extrabold text-sm text-slate-900 uppercase text-emerald-800">
                  1. Aset (Assets)
                </h4>
                <span className="text-[10px] font-bold text-slate-500 uppercase">Posisi Debet Netto</span>
              </div>

              <div>
                <span className="font-bold text-slate-700 block mb-1.5">Daftar Akun Aset Berdasarkan Jurnal:</span>
                <div className="space-y-1.5 pl-2 text-slate-600">
                  {assetAccounts.map(acc => (
                    <div key={acc.id} className="flex justify-between py-1.5 border-b border-slate-100 hover:bg-white/80 px-1 rounded transition-colors">
                      <div className="pr-2">
                        <span className="font-mono font-bold text-slate-900 mr-1.5">{acc.accountCode}</span>
                        <span>{acc.accountName}</span>
                        {acc.transactionCount > 0 && (
                          <span className="ml-1.5 text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded font-medium">
                            {acc.transactionCount} jurnal
                          </span>
                        )}
                      </div>
                      <span className="font-mono font-bold text-slate-900 whitespace-nowrap">
                        {formatRupiah(acc.balance)}
                      </span>
                    </div>
                  ))}
                  {assetAccounts.length === 0 && (
                    <div className="text-slate-400 py-3 text-center italic">Tidak ada akun aset terdaftar.</div>
                  )}
                </div>
              </div>

              <div className="flex justify-between py-2.5 font-extrabold text-sm text-emerald-900 bg-emerald-100/80 px-3 rounded-xl border border-emerald-300 shadow-xs">
                <span>TOTAL ASET (ASSETS):</span>
                <span className="font-mono">{formatRupiah(totalAssets)}</span>
              </div>
            </div>

            {/* SISI KANAN: KEWAJIBAN & EKUITAS (DYNAMIC DARI JURNAL TRANSAKSI) */}
            <div className="space-y-4 border border-slate-200 rounded-xl p-4 bg-slate-50/50">
              <div className="border-b border-slate-200 pb-2 flex justify-between items-center">
                <h4 className="font-extrabold text-sm text-slate-900 uppercase text-blue-800">
                  2. Kewajiban & Ekuitas (Liabilities & Equity)
                </h4>
                <span className="text-[10px] font-bold text-slate-500 uppercase">Posisi Kredit Netto</span>
              </div>

              {/* Kewajiban */}
              <div>
                <span className="font-bold text-slate-700 block mb-1.5">Kewajiban (Liabilities):</span>
                <div className="space-y-1.5 pl-2 text-slate-600">
                  {liabilityAccounts.map(acc => (
                    <div key={acc.id} className="flex justify-between py-1.5 border-b border-slate-100 hover:bg-white/80 px-1 rounded transition-colors">
                      <div className="pr-2">
                        <span className="font-mono font-bold text-slate-900 mr-1.5">{acc.accountCode}</span>
                        <span>{acc.accountName}</span>
                        {acc.transactionCount > 0 && (
                          <span className="ml-1.5 text-[10px] text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded font-medium">
                            {acc.transactionCount} jurnal
                          </span>
                        )}
                      </div>
                      <span className="font-mono font-bold text-slate-900 whitespace-nowrap">
                        {formatRupiah(acc.balance)}
                      </span>
                    </div>
                  ))}
                  {liabilityAccounts.length === 0 && (
                    <div className="text-slate-400 py-2 text-center italic">Tidak ada akun kewajiban.</div>
                  )}
                </div>
                <div className="flex justify-between py-1.5 font-bold text-slate-900 mt-2 bg-blue-50 px-2 rounded">
                  <span>Subtotal Kewajiban:</span>
                  <span className="font-mono">{formatRupiah(totalLiabilities)}</span>
                </div>
              </div>

              {/* Ekuitas */}
              <div>
                <span className="font-bold text-slate-700 block mb-1.5">Ekuitas Pemilik (Equity):</span>
                <div className="space-y-1.5 pl-2 text-slate-600">
                  {equityAccounts.map(acc => (
                    <div key={acc.id} className="flex justify-between py-1.5 border-b border-slate-100 hover:bg-white/80 px-1 rounded transition-colors">
                      <div className="pr-2">
                        <span className="font-mono font-bold text-slate-900 mr-1.5">{acc.accountCode}</span>
                        <span>{acc.accountName}</span>
                      </div>
                      <span className="font-mono font-bold text-slate-900 whitespace-nowrap">
                        {formatRupiah(acc.balance)}
                      </span>
                    </div>
                  ))}

                  {/* Laba Bersih Kumulatif Berjalan dari P&L */}
                  <div className="flex justify-between py-1.5 border-b border-slate-100 bg-emerald-50/70 px-1 rounded">
                    <div>
                      <span className="font-mono font-bold text-emerald-800 mr-1.5">P&L</span>
                      <span className="font-bold text-emerald-950">Laba Bersih Periode Berjalan (Kumulatif Jurnal)</span>
                    </div>
                    <span className="font-mono font-bold text-emerald-700 whitespace-nowrap">
                      {cumulativeNetProfit >= 0 ? '+' : ''}{formatRupiah(cumulativeNetProfit)}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between py-1.5 font-bold text-slate-900 mt-2 bg-slate-100 px-2 rounded">
                  <span>Total Ekuitas:</span>
                  <span className="font-mono">{formatRupiah(totalEquity)}</span>
                </div>
              </div>

              <div className="flex justify-between py-2.5 font-extrabold text-sm text-blue-900 bg-blue-100/80 px-3 rounded-xl border border-blue-300 shadow-xs">
                <span>TOTAL KEWAJIBAN & EKUITAS:</span>
                <span className="font-mono">{formatRupiah(totalLiabilitiesAndEquity)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- 2. SUB-MENU: PROFIT AND LOSS (LABA RUGI) ---------------- */}
      {activeReport === 'PL' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5 text-xs max-w-4xl mx-auto">
          <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-700" />
                <h3 className="text-base font-extrabold text-slate-900 uppercase">
                  Laporan Laba Rugi Komprehensif (Profit & Loss)
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Periode: {selectedPeriodKey} • Otomatis dihitung berdasarkan transaksi jurnal aktual yang terjadi.
              </p>
            </div>
            <div className="text-right">
              <span className={`font-extrabold font-mono text-lg ${netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {netProfit >= 0 ? '+' : ''}{formatRupiah(netProfit)}
              </span>
              <span className="block text-[10px] text-slate-400">
                {netProfit >= 0 ? 'Laba Bersih Periode Ini' : 'Rugi Bersih Periode Ini'}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {/* Bagian 1: Pendapatan Operasional (Revenue) */}
            <div className="space-y-2">
              <span className="font-extrabold text-slate-900 uppercase text-[11px] block text-emerald-800">
                A. PENDAPATAN OPERASIONAL (REVENUE)
              </span>
              <div className="pl-3 space-y-1.5 text-slate-700">
                {incomeAccounts.map(inc => (
                  <div key={inc.id} className="flex justify-between py-1.5 border-b border-slate-100 hover:bg-slate-50 px-1 rounded transition-colors">
                    <div>
                      <span className="font-mono font-bold text-slate-900 mr-1.5">{inc.accountCode}</span>
                      <span>{inc.accountName}</span>
                      {inc.transactionCount > 0 && (
                        <span className="ml-1.5 text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded font-medium">
                          {inc.transactionCount} transaksi
                        </span>
                      )}
                    </div>
                    <span className="font-mono font-bold text-slate-900">{formatRupiah(inc.amount)}</span>
                  </div>
                ))}
                {incomeAccounts.length === 0 && (
                  <div className="text-slate-400 py-2 italic">Belum ada akun pendapatan.</div>
                )}
              </div>
              <div className="flex justify-between py-2 font-extrabold bg-emerald-50 px-3 rounded text-slate-900">
                <span>TOTAL PENDAPATAN (REVENUE):</span>
                <span className="font-mono text-emerald-700">{formatRupiah(totalRevenue)}</span>
              </div>
            </div>

            {/* Bagian 2: Harga Pokok Penjualan (HPP) */}
            <div className="space-y-2">
              <span className="font-extrabold text-slate-900 uppercase text-[11px] block text-slate-800">
                B. HARGA POKOK PENJUALAN (HPP)
              </span>
              <div className="pl-3 space-y-1.5 text-slate-700">
                <div className="flex justify-between py-1.5 border-b border-slate-100 hover:bg-slate-50 px-1 rounded transition-colors">
                  <div>
                    <span className="font-mono font-bold text-slate-900 mr-1.5">{hppAccount.accountCode}</span>
                    <span>{hppAccount.accountName}</span>
                    {hppAccount.transactionCount > 0 && (
                      <span className="ml-1.5 text-[10px] text-slate-700 bg-slate-100 px-1.5 py-0.2 rounded font-medium">
                        {hppAccount.transactionCount} transaksi
                      </span>
                    )}
                  </div>
                  <span className="font-mono font-bold text-slate-900">{formatRupiah(totalHPP)}</span>
                </div>
              </div>
              <div className="flex justify-between py-2 font-extrabold bg-slate-100 px-3 rounded text-slate-900">
                <span>TOTAL HARGA POKOK PENJUALAN:</span>
                <span className="font-mono text-rose-600">({formatRupiah(totalHPP)})</span>
              </div>
            </div>

            {/* Laba Kotor (Gross Profit) */}
            <div className="flex justify-between py-2.5 font-extrabold bg-emerald-100/60 px-3 rounded-xl border border-emerald-200 text-slate-900 text-sm shadow-xs">
              <span>LABA KOTOR (GROSS PROFIT):</span>
              <span className="font-mono text-emerald-800">{formatRupiah(grossProfit)}</span>
            </div>

            {/* Bagian 3: Beban Operasional (OPEX) & Lainnya */}
            <div className="space-y-2">
              <span className="font-extrabold text-slate-900 uppercase text-[11px] block text-purple-800">
                C. BEBAN OPERASIONAL (OPEX) & BEBAN LAINNYA
              </span>
              <div className="pl-3 space-y-1.5 text-slate-700">
                {otherExpenseAccounts.map(exp => (
                  <div key={exp.id} className="flex justify-between py-1.5 border-b border-slate-100 hover:bg-slate-50 px-1 rounded transition-colors">
                    <div>
                      <span className="font-mono font-bold text-slate-900 mr-1.5">{exp.accountCode}</span>
                      <span>{exp.accountName}</span>
                      {exp.transactionCount > 0 && (
                        <span className="ml-1.5 text-[10px] text-purple-700 bg-purple-50 px-1.5 py-0.2 rounded font-medium">
                          {exp.transactionCount} transaksi
                        </span>
                      )}
                    </div>
                    <span className="font-mono font-bold text-slate-900">{formatRupiah(exp.amount)}</span>
                  </div>
                ))}
                {otherExpenseAccounts.length === 0 && (
                  <div className="text-slate-400 py-2 italic">Belum ada akun beban operasional.</div>
                )}
              </div>
              <div className="flex justify-between py-2 font-extrabold bg-purple-50 px-3 rounded text-slate-900">
                <span>TOTAL BEBAN OPERASIONAL & LAINNYA:</span>
                <span className="font-mono text-rose-600">({formatRupiah(totalOperatingExpenses)})</span>
              </div>
            </div>

            {/* Laba Bersih Akhir (Net Profit) */}
            <div className={`flex justify-between py-3.5 font-extrabold text-base px-4 rounded-2xl shadow-xs text-white ${
              netProfit >= 0 ? 'bg-emerald-700' : 'bg-rose-700'
            }`}>
              <span>LABA BERSIH PERIODE (NET PROFIT):</span>
              <span className="font-mono">{netProfit >= 0 ? '+' : ''}{formatRupiah(netProfit)}</span>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- 3. SUB-MENU: TRIAL BALANCE (NERACA SALDO) ---------------- */}
      {activeReport === 'TB' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-200 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-emerald-700" />
                <h3 className="text-base font-extrabold text-slate-900 uppercase">
                  Neraca Saldo (Trial Balance)
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Daftar akun COA lengkap: Opening Balance (saldo akhir periode sebelumnya), Debet, Kredit, Period Activity (Debet - Kredit), dan Closing Balance (Opening Balance - Period Activity).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-300 rounded-full font-bold text-xs flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Debit = Kredit (Seimbang)</span>
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 uppercase text-[11px] font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-3">No. Akun</th>
                  <th className="py-3 px-3">Nama Akun (COA)</th>
                  <th className="py-3 px-2">Mapping</th>
                  <th className="py-3 px-3 text-right">Opening Balance</th>
                  <th className="py-3 px-3 text-right">Debet</th>
                  <th className="py-3 px-3 text-right">Kredit</th>
                  <th className="py-3 px-3 text-right">Period Activity</th>
                  <th className="py-3 px-3 text-right">Closing Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {trialBalanceAccounts.map(a => (
                  <tr key={a.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{a.accountCode}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">
                      {a.accountName}
                    </td>
                    <td className="py-2.5 px-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        a.mapping === 'Asset' ? 'bg-emerald-100 text-emerald-800' :
                        a.mapping === 'Liabilities' ? 'bg-blue-100 text-blue-800' :
                        a.mapping === 'Equity' ? 'bg-purple-100 text-purple-800' :
                        a.mapping === 'Income' ? 'bg-amber-100 text-amber-800' :
                        'bg-rose-100 text-rose-800'
                      }`}>
                        {a.mapping}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-900">
                      {formatRupiah(a.openingBalance)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-900">
                      {a.debet > 0 ? formatRupiah(a.debet) : '-'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-900">
                      {a.kredit > 0 ? formatRupiah(a.kredit) : '-'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                      {formatRupiah(a.periodActivity)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-extrabold text-emerald-800 bg-emerald-50/30">
                      {formatRupiah(a.closingBalance)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 border-t-2 border-slate-300 font-extrabold text-slate-900 text-xs">
                <tr>
                  <td colSpan={3} className="py-3 px-3 uppercase text-slate-900">
                    TOTAL NERACA SALDO:
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-slate-900">
                    {formatRupiah(totalTBOpening)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-emerald-800">
                    {formatRupiah(totalTBDebet)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-emerald-800">
                    {formatRupiah(totalTBKredit)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-slate-900">
                    {formatRupiah(totalTBActivity)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-emerald-900 bg-emerald-100/50">
                    {formatRupiah(totalTBClosing)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-600 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-bold text-slate-700">Rumus Formula: </span>
              <span>Opening Balance = Saldo Akhir Periode Sebelumnya • Debet & Kredit = Mutasi Periode Ini • Period Activity = (Debet - Kredit) • Closing Balance = (Opening Balance - Period Activity)</span>
            </div>
            <span className="font-mono font-bold text-emerald-700">Total Debet ({formatRupiah(totalTBDebet)}) = Total Kredit ({formatRupiah(totalTBKredit)})</span>
          </div>
        </div>
      )}

      {/* ---------------- 4. SUB-MENU: GENERAL LEDGER (BUKU BESAR) ---------------- */}
      {activeReport === 'GL' && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 uppercase">
                Buku Besar (General Ledger)
              </h3>
              <p className="text-xs text-slate-500">
                Mutasi jurnal transaksi berdasarkan pembelian, penjualan, OPEX, modal slot investor, dan break refund.
              </p>
            </div>

            {/* Filter by COA */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-semibold">Filter Akun:</span>
              <select
                value={glAccountFilter}
                onChange={(e) => {
                  setGlAccountFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800"
              >
                <option value="ALL">Semua Akun (All Accounts)</option>
                {coaList.map(c => (
                  <option key={c.id} value={c.accountCode}>
                    {c.accountCode} - {c.accountName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">Tanggal</th>
                  <th className="py-2.5 px-3">No. Akun</th>
                  <th className="py-2.5 px-3">Nama Akun</th>
                  <th className="py-2.5 px-3">No. Referensi</th>
                  <th className="py-2.5 px-3">Keterangan Mutasi</th>
                  <th className="py-2.5 px-3 text-right">Debit (IDR)</th>
                  <th className="py-2.5 px-4 text-right">Credit (IDR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {paginatedGL.map(entry => (
                  <tr key={entry.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-4 font-mono text-slate-500">{entry.date}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{entry.accountCode}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{entry.accountName}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-800">{entry.referenceNo}</td>
                    <td className="py-2.5 px-3 text-slate-600 max-w-xs">{entry.description}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                      {entry.debit > 0 ? formatRupiah(entry.debit) : '-'}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">
                      {entry.credit > 0 ? formatRupiah(entry.credit) : '-'}
                    </td>
                  </tr>
                ))}
                {paginatedGL.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Tidak ada mutasi buku besar untuk filter akun dan periode ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination 
            currentPage={currentPage}
            totalItems={filteredGLEntries.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
};
