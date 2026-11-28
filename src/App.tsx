/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { LoginPage } from './components/LoginPage';
import { AgingAlertPopup } from './components/AgingAlertPopup';
import { OwnerDashboard } from './components/OwnerDashboard';
import { RoleStaffDashboard } from './components/RoleStaffDashboard';
import { PurchasesModule } from './components/PurchasesModule';
import { SalesModule } from './components/SalesModule';
import { CashAdvanceModule } from './components/CashAdvanceModule';
import { InventoryModule } from './components/InventoryModule';
import { MasterDataModule } from './components/MasterDataModule';
import { FinancialReportModule } from './components/FinancialReportModule';
import { CloseOpenPeriodModule } from './components/CloseOpenPeriodModule';
import { InvestorDashboard } from './components/InvestorDashboard';
import { ArchitectureDocs } from './components/ArchitectureDocs';
import { InputTransactionModule } from './components/InputTransactionModule';
import { AuditTrailPage } from './components/AuditTrailPage';
import { OrgStructurePage } from './components/OrgStructurePage';
import { DailyReportModule } from './components/DailyReportModule';

const AppContent: React.FC = () => {
  const { currentUser, activeView } = useApp();

  // If no user is logged in, show Login Page first as requested!
  if (!currentUser) {
    return <LoginPage />;
  }

  const renderActiveView = () => {
    // If user is investor, only allow Investor view
    if (currentUser.role === 'INVESTOR') {
      return <InvestorDashboard />;
    }

    switch (activeView) {
      case 'dashboard':
        if (currentUser.role === 'SUPERUSER') {
          return <OwnerDashboard />;
        }
        return <RoleStaffDashboard />;

      case 'purchases':
        return <PurchasesModule />;

      case 'inventory':
        return <InventoryModule />;

      case 'sales':
        return <SalesModule />;

      case 'daily_report':
        return <DailyReportModule />;

      case 'ca_settlement':
        return <CashAdvanceModule />;

      case 'input_transaction':
      case 'opex':
        return <InputTransactionModule />;

      case 'master_data':
      case 'partners':
        return <MasterDataModule />;

      case 'org_structure':
        return <OrgStructurePage />;

      case 'financial_reports':
        return <FinancialReportModule />;

      case 'close_open_period':
        return <CloseOpenPeriodModule />;

      case 'investor':
        return <InvestorDashboard />;

      case 'audit_trail':
        return <AuditTrailPage />;

      case 'architecture':
        return <ArchitectureDocs />;

      default:
        return <OwnerDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* SLA Overdue Aging Popup for Superuser and Admin Finance */}
      <AgingAlertPopup />

      {/* Main Header */}
      <Header />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {renderActiveView()}
      </main>

      {/* Minimal Clean Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-emerald-700">PinangOps Jambi</span>
            <span>•</span>
            <span>Sistem Monitoring Operasional, CA & Multi-Investor Perkebunan</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400 text-[11px]">
            <span>Sentra Betara, Tanjung Jabung Barat</span>
            <span>•</span>
            <span>Status SLA CA: Maksimal 3 Hari</span>
            <span>•</span>
            <span className="text-emerald-700 font-semibold">Clean Simple Design</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
