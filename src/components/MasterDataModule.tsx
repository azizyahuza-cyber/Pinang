import React, { useState } from 'react';
import { useApp, SIMULATED_TODAY } from '../context/AppContext';
import { 
  Database, 
  Users, 
  ShoppingBag, 
  Tag, 
  ShieldCheck, 
  BookOpen, 
  Plus, 
  Edit2, 
  Trash2, 
  Check, 
  X, 
  Search,
  Building2,
  FileSpreadsheet,
  Briefcase,
  CreditCard,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { 
  Farmer, 
  Buyer, 
  MasterGrade, 
  User, 
  UserRole, 
  ChartOfAccount, 
  AccountNature, 
  AccountMapping, 
  Agent, 
  AgentBankAccount,
  MasterInvestor
} from '../types';
import { Pagination } from './Pagination';
import { ReportHeader } from './ReportHeader';

export const MasterDataModule: React.FC = () => {
  const { 
    currentUser, 
    farmers, 
    addFarmer, 
    editFarmer, 
    deleteFarmer,
    buyers, 
    addBuyer, 
    editBuyer, 
    deleteBuyer,
    grades, 
    addGrade, 
    editGrade, 
    deleteGrade,
    agents,
    addAgent,
    editAgent,
    deleteAgent,
    masterInvestors,
    addMasterInvestor,
    editMasterInvestor,
    deleteMasterInvestor,
    generateInvestorId,
    users, 
    addUser, 
    editUser, 
    deleteUser,
    coaList, 
    addCOA, 
    editCOA, 
    deleteCOA,
    formatRupiah 
  } = useApp();

  const isSuper = currentUser?.role === 'SUPERUSER';
  const isFinance = currentUser?.role === 'ADMIN_FINANCE';
  const isOp = currentUser?.role === 'ADMIN_OPERATION';

  // Default tab based on role
  const defaultTab = isFinance ? 'coa' : 'farmers';
  const [activeTab, setActiveTab] = useState<'farmers' | 'buyers' | 'grades' | 'agents' | 'investors' | 'users' | 'coa'>(defaultTab);

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Feedback banner
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'SUCCESS' | 'WARNING'; text: string } | null>(null);

  // Modals / Form State
  const [modalType, setModalType] = useState<'FARMER' | 'BUYER' | 'GRADE' | 'AGENT' | 'INVESTOR' | 'USER' | 'COA' | null>(null);
  const [editingItem, setEditingItem] = useState<any>(null);

  // In-app Delete Confirmation State
  const [deletingItemInfo, setDeletingItemInfo] = useState<{
    id: string;
    type: 'FARMER' | 'BUYER' | 'GRADE' | 'AGENT' | 'INVESTOR' | 'USER' | 'COA';
    name: string;
  } | null>(null);

  // Investor Form
  const [invName, setInvName] = useState('');
  const [invNik, setInvNik] = useState('');
  const [invPhone, setInvPhone] = useState('');
  const [invAddress, setInvAddress] = useState('');
  const [invNpwp, setInvNpwp] = useState('');
  const [invBankName, setInvBankName] = useState('Bank Mandiri');
  const [invAccountNo, setInvAccountNo] = useState('');
  const [invAccountHolder, setInvAccountHolder] = useState('');
  const [invEmail, setInvEmail] = useState('');

  // Farmer Form
  const [farmerName, setFarmerName] = useState('');
  const [farmerPhone, setFarmerPhone] = useState('');
  const [farmerVillage, setFarmerVillage] = useState('Desa Serdang Jaya');
  const [farmerDistrict, setFarmerDistrict] = useState('Betara, Tanjab Barat');
  const [farmerBank, setFarmerBank] = useState('Bank BRI');
  const [farmerAccountNo, setFarmerAccountNo] = useState('');
  const [farmerAccountHolder, setFarmerAccountHolder] = useState('');

  // Buyer Form
  const [buyerName, setBuyerName] = useState('');
  const [buyerCompany, setBuyerCompany] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerLocation, setBuyerLocation] = useState('Pelabuhan Talang Duku, Muaro Jambi');
  const [buyerAddress, setBuyerAddress] = useState('');

  // Grade Form
  const [gradeCode, setGradeCode] = useState('');
  const [gradeName, setGradeName] = useState('');
  const [gradeDesc, setGradeDesc] = useState('');
  const [gradeMoisture, setGradeMoisture] = useState('13.0');
  const [gradePrice, setGradePrice] = useState('14000');

  // Agent Form (Multi-Rekening Bank)
  const [agentName, setAgentName] = useState('');
  const [agentPhone, setAgentPhone] = useState('');
  const [agentEmail, setAgentEmail] = useState('');
  const [agentAddress, setAgentAddress] = useState('');
  const [agentBankAccounts, setAgentBankAccounts] = useState<AgentBankAccount[]>([
    {
      id: 'acc-1',
      bankName: 'Bank BCA',
      accountNumber: '',
      accountHolderName: '',
      isPrimary: true
    }
  ]);

  // User Maintenance Form
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userRole, setUserRole] = useState<UserRole>('ADMIN_OPERATION');
  const [userPhone, setUserPhone] = useState('');
  const [userTitle, setUserTitle] = useState('');

  // COA Form (Finance)
  const [coaCode, setCoaCode] = useState('');
  const [coaName, setCoaName] = useState('');
  const [coaNature, setCoaNature] = useState<AccountNature>('DEBIT');
  const [coaMapping, setCoaMapping] = useState<AccountMapping>('Asset');
  const [coaDesc, setCoaDesc] = useState('');
  const [coaInitialBalance, setCoaInitialBalance] = useState('0');

  const showFeedback = (text: string, type: 'SUCCESS' | 'WARNING' = 'SUCCESS') => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg(null), 5000);
  };

  const openAddModal = (type: 'FARMER' | 'BUYER' | 'GRADE' | 'AGENT' | 'INVESTOR' | 'USER' | 'COA') => {
    setModalType(type);
    setEditingItem(null);

    if (type === 'FARMER') {
      setFarmerName('');
      setFarmerPhone('+62 8');
      setFarmerVillage('Desa Serdang Jaya');
      setFarmerDistrict('Betara, Tanjung Jabung Barat');
      setFarmerBank('Bank BRI');
      setFarmerAccountNo('');
      setFarmerAccountHolder('');
    } else if (type === 'BUYER') {
      setBuyerName('');
      setBuyerCompany('');
      setBuyerPhone('+62 8');
      setBuyerLocation('Kawasan Industri Talang Duku, Muaro Jambi');
      setBuyerAddress('');
    } else if (type === 'GRADE') {
      setGradeCode(`GRADE-${Date.now().toString().slice(-4)}`);
      setGradeName('');
      setGradeDesc('');
      setGradeMoisture('13.0');
      setGradePrice('14000');
    } else if (type === 'AGENT') {
      setAgentName('');
      setAgentPhone('+62 8');
      setAgentEmail('');
      setAgentAddress('Sentra Pinang Betara / Jambi');
      setAgentBankAccounts([
        {
          id: `acc-${Date.now()}`,
          bankName: 'Bank BCA',
          accountNumber: '',
          accountHolderName: '',
          isPrimary: true
        }
      ]);
    } else if (type === 'USER') {
      setUserName('');
      setUserEmail('');
      setUserRole('ADMIN_OPERATION');
      setUserPhone('+62 8');
      setUserTitle('Staf Operasional Lapangan');
    } else if (type === 'INVESTOR') {
      setInvName('');
      setInvNik('');
      setInvPhone('+62 8');
      setInvAddress('Kota Jambi');
      setInvNpwp('');
      setInvBankName('Bank Mandiri');
      setInvAccountNo('');
      setInvAccountHolder('');
      setInvEmail('');
    } else if (type === 'COA') {
      setCoaCode('1-1004');
      setCoaName('');
      setCoaNature('DEBIT');
      setCoaMapping('Asset');
      setCoaDesc('');
      setCoaInitialBalance('0');
    }
  };

  const openEditModal = (type: 'FARMER' | 'BUYER' | 'GRADE' | 'AGENT' | 'INVESTOR' | 'USER' | 'COA', item: any) => {
    setModalType(type);
    setEditingItem(item);

    if (type === 'FARMER') {
      setFarmerName(item.name);
      setFarmerPhone(item.phone);
      setFarmerVillage(item.village);
      setFarmerDistrict(item.district);
      setFarmerBank(item.bankName || 'Bank BRI');
      setFarmerAccountNo(item.accountNumber || '');
      setFarmerAccountHolder(item.accountHolderName || item.name);
    } else if (type === 'BUYER') {
      setBuyerName(item.name);
      setBuyerCompany(item.companyName || '');
      setBuyerPhone(item.phone);
      setBuyerLocation(item.location);
      setBuyerAddress(item.address || '');
    } else if (type === 'GRADE') {
      setGradeCode(item.code);
      setGradeName(item.name);
      setGradeDesc(item.description);
      setGradeMoisture(String(item.targetMoisturePct));
      setGradePrice(String(item.benchmarkPricePerKg));
    } else if (type === 'AGENT') {
      setAgentName(item.name);
      setAgentPhone(item.phone);
      setAgentEmail(item.email || '');
      setAgentAddress(item.address);
      setAgentBankAccounts(item.bankAccounts && item.bankAccounts.length > 0 
        ? JSON.parse(JSON.stringify(item.bankAccounts)) 
        : [{ id: `acc-1`, bankName: 'Bank BCA', accountNumber: '', accountHolderName: item.name, isPrimary: true }]);
    } else if (type === 'INVESTOR') {
      setInvName(item.name);
      setInvNik(item.nik);
      setInvPhone(item.phone);
      setInvAddress(item.address);
      setInvNpwp(item.npwp);
      setInvBankName(item.bankName);
      setInvAccountNo(item.accountNumber);
      setInvAccountHolder(item.accountHolderName);
      setInvEmail(item.email || '');
    } else if (type === 'USER') {
      setUserName(item.name);
      setUserEmail(item.email);
      setUserRole(item.role);
      setUserPhone(item.phone);
      setUserTitle(item.title);
    } else if (type === 'COA') {
      setCoaCode(item.accountCode);
      setCoaName(item.accountName);
      setCoaNature(item.nature);
      setCoaMapping(item.mapping);
      setCoaDesc(item.description || '');
      setCoaInitialBalance(String(item.initialBalance || 0));
    }
  };

  // Agent Multi-Bank handlers
  const handleAddAgentBankAccount = () => {
    setAgentBankAccounts(prev => [
      ...prev,
      {
        id: `acc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        bankName: 'Bank Mandiri',
        accountNumber: '',
        accountHolderName: agentName || '',
        isPrimary: false
      }
    ]);
  };

  const handleUpdateAgentBankAccount = (idx: number, field: keyof AgentBankAccount, value: any) => {
    setAgentBankAccounts(prev => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: value };
      return copy;
    });
  };

  const handleRemoveAgentBankAccount = (idx: number) => {
    if (agentBankAccounts.length <= 1) {
      alert('Minimal harus memiliki 1 rekening bank.');
      return;
    }
    setAgentBankAccounts(prev => prev.filter((_, i) => i !== idx));
  };

  // Save Modal
  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();

    if (modalType === 'FARMER') {
      if (!farmerName.trim()) return alert('Nama petani wajib diisi.');
      if (editingItem) {
        const res = editFarmer(editingItem.id, {
          name: farmerName,
          phone: farmerPhone,
          village: farmerVillage,
          district: farmerDistrict,
          bankName: farmerBank,
          accountNumber: farmerAccountNo,
          accountHolderName: farmerAccountHolder
        });
        showFeedback(res.message, res.requiresApproval ? 'WARNING' : 'SUCCESS');
      } else {
        addFarmer({
          name: farmerName,
          phone: farmerPhone,
          village: farmerVillage,
          district: farmerDistrict,
          bankName: farmerBank,
          accountNumber: farmerAccountNo,
          accountHolderName: farmerAccountHolder
        });
        showFeedback(`Petani ${farmerName} berhasil ditambahkan.`);
      }
    } else if (modalType === 'BUYER') {
      if (!buyerName.trim()) return alert('Nama buyer wajib diisi.');
      if (editingItem) {
        const res = editBuyer(editingItem.id, {
          name: buyerName,
          companyName: buyerCompany,
          phone: buyerPhone,
          location: buyerLocation,
          address: buyerAddress
        });
        showFeedback(res.message, res.requiresApproval ? 'WARNING' : 'SUCCESS');
      } else {
        addBuyer({
          name: buyerName,
          companyName: buyerCompany,
          phone: buyerPhone,
          location: buyerLocation,
          address: buyerAddress
        });
        showFeedback(`Buyer ${buyerName} berhasil ditambahkan.`);
      }
    } else if (modalType === 'GRADE') {
      if (!gradeName.trim()) return alert('Nama grade wajib diisi.');
      const moisture = parseFloat(gradeMoisture) || 13;
      const price = parseFloat(gradePrice) || 12000;
      if (editingItem) {
        const res = editGrade(editingItem.id, {
          code: gradeCode,
          name: gradeName,
          description: gradeDesc,
          targetMoisturePct: moisture,
          benchmarkPricePerKg: price
        });
        showFeedback(res.message, res.requiresApproval ? 'WARNING' : 'SUCCESS');
      } else {
        addGrade({
          code: gradeCode,
          name: gradeName,
          description: gradeDesc,
          targetMoisturePct: moisture,
          benchmarkPricePerKg: price,
          status: 'ACTIVE'
        });
        showFeedback(`Grade ${gradeName} berhasil ditambahkan.`);
      }
    } else if (modalType === 'AGENT') {
      if (!agentName.trim()) return alert('Nama agent broker wajib diisi.');
      const validAccounts = agentBankAccounts.filter(a => a.accountNumber.trim().length > 0);
      if (validAccounts.length === 0) {
        return alert('Harap isi minimal 1 nomor rekening bank untuk agent.');
      }

      if (editingItem) {
        const res = editAgent(editingItem.id, {
          name: agentName,
          phone: agentPhone,
          email: agentEmail,
          address: agentAddress,
          bankAccounts: validAccounts
        });
        showFeedback(res.message, res.requiresApproval ? 'WARNING' : 'SUCCESS');
      } else {
        addAgent({
          name: agentName,
          phone: agentPhone,
          email: agentEmail,
          address: agentAddress,
          bankAccounts: validAccounts,
          status: 'ACTIVE',
          addedBy: currentUser ? `${currentUser.name} (${currentUser.role})` : 'Superuser'
        });
        showFeedback(`Agent ${agentName} berhasil didaftarkan dengan ${validAccounts.length} rekening bank.`);
      }
    } else if (modalType === 'USER') {
      if (!userName.trim() || !userEmail.trim()) return alert('Nama dan Email wajib diisi.');
      if (editingItem) {
        editUser(editingItem.id, {
          name: userName,
          email: userEmail,
          role: userRole,
          phone: userPhone,
          title: userTitle
        });
        showFeedback(`User ${userName} berhasil diperbarui.`);
      } else {
        addUser({
          name: userName,
          email: userEmail,
          role: userRole,
          phone: userPhone,
          title: userTitle,
          status: 'ACTIVE'
        });
        showFeedback(`User ${userName} berhasil dibuat.`);
      }
    } else if (modalType === 'INVESTOR') {
      if (!invName.trim() || !invNik.trim() || !invPhone.trim()) {
        alert('Nama Lengkap, NIK (16 digit), dan No. HP wajib diisi.');
        return;
      }
      if (editingItem) {
        const res = editMasterInvestor(editingItem.id, {
          name: invName,
          nik: invNik,
          phone: invPhone,
          address: invAddress,
          npwp: invNpwp,
          bankName: invBankName,
          accountNumber: invAccountNo,
          accountHolderName: invAccountHolder || invName,
          email: invEmail
        });
        showFeedback(res.message, res.requiresApproval ? 'WARNING' : 'SUCCESS');
      } else {
        const res = addMasterInvestor({
          name: invName,
          nik: invNik,
          phone: invPhone,
          address: invAddress,
          npwp: invNpwp,
          bankName: invBankName,
          accountNumber: invAccountNo,
          accountHolderName: invAccountHolder || invName,
          email: invEmail,
          status: 'ACTIVE',
          addedBy: currentUser ? `${currentUser.name} (${currentUser.role})` : 'Super User'
        });
        showFeedback(res.message, res.requiresApproval ? 'WARNING' : 'SUCCESS');
      }
    } else if (modalType === 'COA') {
      if (!coaCode.trim() || !coaName.trim()) return alert('No Akun dan Nama Akun COA wajib diisi.');
      const initBal = parseFloat(coaInitialBalance) || 0;
      if (editingItem) {
        const res = editCOA(editingItem.id, {
          accountCode: coaCode,
          accountName: coaName,
          nature: coaNature,
          mapping: coaMapping,
          description: coaDesc,
          initialBalance: initBal
        });
        showFeedback(res.message, res.requiresApproval ? 'WARNING' : 'SUCCESS');
      } else {
        addCOA({
          accountCode: coaCode,
          accountName: coaName,
          nature: coaNature,
          mapping: coaMapping,
          description: coaDesc,
          initialBalance: initBal,
          isSystemDefault: false
        });
        showFeedback(`Akun COA ${coaCode} berhasil ditambahkan.`);
      }
    }

    setModalType(null);
  };

  // Safe In-App Delete Execution
  const handleConfirmDelete = () => {
    if (!deletingItemInfo) return;
    const { id, type } = deletingItemInfo;

    let res: { success: boolean; requiresApproval?: boolean; message: string } = { success: true, message: 'Dihapus' };

    if (type === 'FARMER') {
      res = deleteFarmer(id);
    } else if (type === 'BUYER') {
      res = deleteBuyer(id);
    } else if (type === 'GRADE') {
      res = deleteGrade(id);
    } else if (type === 'AGENT') {
      res = deleteAgent(id);
    } else if (type === 'INVESTOR') {
      res = deleteMasterInvestor(id);
    } else if (type === 'USER') {
      deleteUser(id);
      res = { success: true, message: 'User berhasil dihapus oleh Super User.' };
    } else if (type === 'COA') {
      res = deleteCOA(id);
    }

    showFeedback(res.message, res.requiresApproval ? 'WARNING' : 'SUCCESS');
    setDeletingItemInfo(null);
  };

  const handleTabChange = (tab: any) => {
    setActiveTab(tab);
    setCurrentPage(1);
    setSearchTerm('');
  };

  return (
    <div className="space-y-6">
      
      {/* Feedback Banner */}
      {feedbackMsg && (
        <div className={`p-4 rounded-xl text-xs font-bold flex items-center justify-between shadow-xs ${
          feedbackMsg.type === 'SUCCESS' 
            ? 'bg-emerald-50 border border-emerald-300 text-emerald-900' 
            : 'bg-amber-50 border border-amber-300 text-amber-900'
        }`}>
          <div className="flex items-center gap-2">
            {feedbackMsg.type === 'SUCCESS' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-600" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
          <button onClick={() => setFeedbackMsg(null)} className="text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
              MASTER DATA PUSAT & MITRA BISNIS
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Petani Betara, Buyer Ekspor, Agent Broker (Multi-Rekening), Grade & Maintenance User
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-1 overflow-x-auto text-xs font-bold gap-3">
          <div className="flex gap-4">
            
            {/* Farmers Tab */}
            {(isSuper || isOp) && (
              <button
                onClick={() => handleTabChange('farmers')}
                className={`pb-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  activeTab === 'farmers'
                    ? 'border-emerald-600 text-emerald-800'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Petani Pinang ({farmers.length})</span>
              </button>
            )}

            {/* Buyers Tab */}
            {(isSuper || isOp) && (
              <button
                onClick={() => handleTabChange('buyers')}
                className={`pb-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  activeTab === 'buyers'
                    ? 'border-emerald-600 text-emerald-800'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Pembeli / Buyer ({buyers.length})</span>
              </button>
            )}

            {/* Agents Tab (Multi-Rekening) */}
            {(isSuper || isOp || isFinance) && (
              <button
                onClick={() => handleTabChange('agents')}
                className={`pb-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  activeTab === 'agents'
                    ? 'border-emerald-600 text-emerald-800'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Briefcase className="w-4 h-4 text-emerald-700" />
                <span>Agent Broker Kemitraan ({agents.length})</span>
              </button>
            )}

            {/* Grades Tab */}
            {(isSuper || isOp) && (
              <button
                onClick={() => handleTabChange('grades')}
                className={`pb-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  activeTab === 'grades'
                    ? 'border-emerald-600 text-emerald-800'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Tag className="w-4 h-4" />
                <span>Grade & Kategori ({grades.length})</span>
              </button>
            )}

            {/* Investors Tab (Super & Finance) */}
            {(isSuper || isFinance) && (
              <button
                onClick={() => handleTabChange('investors')}
                className={`pb-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  activeTab === 'investors'
                    ? 'border-emerald-600 text-emerald-800'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>Data Investor ({masterInvestors.length})</span>
              </button>
            )}

            {/* Maintenance User Tab (Super User Only) */}
            {isSuper && (
              <button
                onClick={() => handleTabChange('users')}
                className={`pb-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  activeTab === 'users'
                    ? 'border-emerald-600 text-emerald-800'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Maintenance User ({users.length})</span>
              </button>
            )}

            {/* COA Tab (Finance & Super) */}
            {(isSuper || isFinance) && (
              <button
                onClick={() => handleTabChange('coa')}
                className={`pb-3 border-b-2 flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  activeTab === 'coa'
                    ? 'border-purple-600 text-purple-800'
                    : 'border-transparent text-slate-500 hover:text-purple-700'
                }`}
              >
                <BookOpen className="w-4 h-4 text-purple-600" />
                <span>Chart of Accounts / COA ({coaList.length})</span>
              </button>
            )}
          </div>

          {/* Add New Button */}
          <div className="pb-2">
            {activeTab === 'farmers' && (
              <button
                onClick={() => openAddModal('FARMER')}
                className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Petani</span>
              </button>
            )}
            {activeTab === 'buyers' && (
              <button
                onClick={() => openAddModal('BUYER')}
                className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Buyer</span>
              </button>
            )}
            {activeTab === 'agents' && (
              <button
                onClick={() => openAddModal('AGENT')}
                className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Agent Broker</span>
              </button>
            )}
            {activeTab === 'grades' && (
              <button
                onClick={() => openAddModal('GRADE')}
                className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Grade</span>
              </button>
            )}
            {activeTab === 'investors' && (isSuper || isFinance) && (
              <button
                onClick={() => openAddModal('INVESTOR')}
                className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Investor Baru</span>
              </button>
            )}
            {activeTab === 'users' && isSuper && (
              <button
                onClick={() => openAddModal('USER')}
                className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Buat User Baru</span>
              </button>
            )}
            {activeTab === 'coa' && (
              <button
                onClick={() => openAddModal('COA')}
                className="px-3.5 py-1.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Akun COA</span>
              </button>
            )}
          </div>
        </div>

        {/* ---------------- 1. TAB PETANI ---------------- */}
        {activeTab === 'farmers' && (
          <div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4">Nama Petani & Desa</th>
                    <th className="py-2.5 px-3">Kontak HP</th>
                    <th className="py-2.5 px-3">Rekening Bank Petani</th>
                    <th className="py-2.5 px-3 text-right">Volume Terjual</th>
                    <th className="py-2.5 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {farmers.slice((currentPage - 1) * pageSize, currentPage * pageSize).map(f => (
                    <tr key={f.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-4">
                        <span className="font-bold text-slate-900 block">{f.name}</span>
                        <span className="text-[11px] text-slate-500">{f.village}, {f.district}</span>
                      </td>
                      <td className="py-2.5 px-3 font-mono">{f.phone}</td>
                      <td className="py-2.5 px-3">
                        {f.bankName ? (
                          <div className="font-mono text-[11px]">
                            <span className="font-bold text-slate-800">{f.bankName}</span>: {f.accountNumber}
                            <span className="text-slate-400 block">a.n {f.accountHolderName}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Tunai / Belum ada rek</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">
                        {f.totalVolumeSoldKg.toLocaleString()} kg
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => openEditModal('FARMER', f)}
                            className="p-1 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded"
                            title="Edit Petani"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeletingItemInfo({ id: f.id, type: 'FARMER', name: f.name })}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                            title="Hapus Petani"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {farmers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">Belum ada data petani.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <Pagination currentPage={currentPage} totalItems={farmers.length} pageSize={pageSize} onPageChange={setCurrentPage} />
          </div>
        )}

        {/* ---------------- 2. TAB BUYER ---------------- */}
        {activeTab === 'buyers' && (
          <div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4">Nama Buyer & Perusahaan</th>
                    <th className="py-2.5 px-3">Kontak</th>
                    <th className="py-2.5 px-3">Destinasi / Lokasi FOB</th>
                    <th className="py-2.5 px-3 text-right">Total Beli (kg)</th>
                    <th className="py-2.5 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {buyers.slice((currentPage - 1) * pageSize, currentPage * pageSize).map(b => (
                    <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-4">
                        <span className="font-bold text-slate-900 block">{b.companyName || b.name}</span>
                        <span className="text-[11px] text-slate-500">Kontak: {b.name}</span>
                      </td>
                      <td className="py-2.5 px-3 font-mono">{b.phone}</td>
                      <td className="py-2.5 px-3 text-slate-600">{b.location}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-blue-700">
                        {b.totalVolumeBoughtKg.toLocaleString()} kg
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => openEditModal('BUYER', b)}
                            className="p-1 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded"
                            title="Edit Buyer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeletingItemInfo({ id: b.id, type: 'BUYER', name: b.name })}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                            title="Hapus Buyer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {buyers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">Belum ada data pembeli.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <Pagination currentPage={currentPage} totalItems={buyers.length} pageSize={pageSize} onPageChange={setCurrentPage} />
          </div>
        )}

        {/* ---------------- 3. TAB AGENT BROKER (MULTI-REKENING) ---------------- */}
        {activeTab === 'agents' && (
          <div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4">Nama Agent & Alamat</th>
                    <th className="py-2.5 px-3">Kontak & Email</th>
                    <th className="py-2.5 px-4">Rekening Bank (Bisa &gt; 1 Rekening)</th>
                    <th className="py-2.5 px-3 text-center">Slot Direferensikan</th>
                    <th className="py-2.5 px-3 text-right">Total Insentif 3%</th>
                    <th className="py-2.5 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {agents.slice((currentPage - 1) * pageSize, currentPage * pageSize).map(ag => (
                    <tr key={ag.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-4">
                        <span className="font-extrabold text-slate-900 block">{ag.name}</span>
                        <span className="text-[11px] text-slate-500">{ag.address}</span>
                      </td>
                      <td className="py-2.5 px-3 font-mono">
                        <span className="block text-slate-800">{ag.phone}</span>
                        {ag.email && <span className="text-[11px] text-slate-400 font-sans">{ag.email}</span>}
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="space-y-1">
                          {ag.bankAccounts.map((acc, i) => (
                            <div key={acc.id || i} className="p-1.5 rounded-md bg-slate-50 border border-slate-200 text-[11px] font-mono flex items-center justify-between gap-2">
                              <div>
                                <span className="font-bold text-slate-800">{acc.bankName}</span>: {acc.accountNumber}
                                <span className="text-slate-500 block font-sans text-[10px]">a.n {acc.accountHolderName}</span>
                              </div>
                              {acc.isPrimary && (
                                <span className="px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold font-sans">
                                  Utama
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-900">
                        {ag.totalSlotsReferred} Slot
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">
                        {formatRupiah(ag.totalIncentiveEarned)}
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => openEditModal('AGENT', ag)}
                            className="p-1 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded"
                            title="Edit Agent"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeletingItemInfo({ id: ag.id, type: 'AGENT', name: ag.name })}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                            title="Hapus Agent"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {agents.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">Belum ada data agent broker.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <Pagination currentPage={currentPage} totalItems={agents.length} pageSize={pageSize} onPageChange={setCurrentPage} />
          </div>
        )}

        {/* ---------------- 4. TAB GRADES ---------------- */}
        {activeTab === 'grades' && (
          <div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4">Kode & Nama Grade</th>
                    <th className="py-2.5 px-4">Deskripsi Mutu Fisik</th>
                    <th className="py-2.5 px-3 text-center">Target Kadar Air (MC)</th>
                    <th className="py-2.5 px-3 text-right">Harga Patokan (Rp/kg)</th>
                    <th className="py-2.5 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {grades.map(g => (
                    <tr key={g.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-4">
                        <span className="font-extrabold text-slate-900 block">{g.name}</span>
                        <span className="font-mono text-[10px] text-slate-500 font-bold">{g.code}</span>
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 text-[11px] max-w-xs">{g.description}</td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-amber-700">
                        ≤{g.targetMoisturePct}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">
                        {formatRupiah(g.benchmarkPricePerKg)}
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => openEditModal('GRADE', g)}
                            className="p-1 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded"
                            title="Edit Grade"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeletingItemInfo({ id: g.id, type: 'GRADE', name: g.name })}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                            title="Hapus Grade"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ---------------- 4B. TAB DATA INVESTOR (SUPER USER & FINANCE) ---------------- */}
        {activeTab === 'investors' && (isSuper || isFinance) && (
          <div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4">ID Investor</th>
                    <th className="py-2.5 px-4">Nama Lengkap & NIK</th>
                    <th className="py-2.5 px-3">Kontak & Email</th>
                    <th className="py-2.5 px-4">Alamat & NPWP</th>
                    <th className="py-2.5 px-4">Rekening Pencairan</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                    <th className="py-2.5 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {masterInvestors.map(inv => (
                    <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-4 font-mono font-extrabold text-emerald-800 text-[11px]">
                        {inv.id}
                      </td>
                      <td className="py-2.5 px-4">
                        <span className="font-extrabold text-slate-900 block">{inv.name}</span>
                        <span className="font-mono text-[10px] text-slate-500">NIK: {inv.nik}</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-mono text-slate-800 block">{inv.phone}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{inv.email || '-'}</span>
                      </td>
                      <td className="py-2.5 px-4 text-[11px]">
                        <span className="text-slate-700 block max-w-xs truncate">{inv.address}</span>
                        <span className="font-mono text-[10px] text-slate-400">NPWP: {inv.npwp}</span>
                      </td>
                      <td className="py-2.5 px-4 text-[11px]">
                        <span className="font-bold text-slate-900 block">{inv.bankName}</span>
                        <span className="font-mono text-slate-600">{inv.accountNumber}</span>
                        <span className="text-slate-400 block text-[10px]">a.n {inv.accountHolderName}</span>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => openEditModal('INVESTOR', inv)}
                            className="p-1 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded"
                            title="Edit Data Investor"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeletingItemInfo({ id: inv.id, type: 'INVESTOR', name: `${inv.name} (${inv.id})` })}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                            title="Hapus Investor"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ---------------- 5. TAB MAINTENANCE USER (SUPER USER) ---------------- */}
        {activeTab === 'users' && isSuper && (
          <div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4">Nama Lengkap & Email</th>
                    <th className="py-2.5 px-3">Role Hak Akses</th>
                    <th className="py-2.5 px-4">Deskripsi Tanggung Jawab</th>
                    <th className="py-2.5 px-3 font-mono">Kontak</th>
                    <th className="py-2.5 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-4">
                        <span className="font-extrabold text-slate-900 block">{u.name}</span>
                        <span className="text-[11px] text-slate-500 font-mono">{u.email}</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          u.role === 'SUPERUSER' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
                          u.role === 'ADMIN_OPERATION' ? 'bg-blue-100 text-blue-800 border-blue-300' :
                          u.role === 'ADMIN_FINANCE' ? 'bg-purple-100 text-purple-800 border-purple-300' :
                          'bg-amber-100 text-amber-800 border-amber-300'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 text-[11px]">{u.title}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-600">{u.phone}</td>
                      <td className="py-2.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => openEditModal('USER', u)}
                            className="p-1 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded"
                            title="Edit User"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {u.id !== currentUser?.id && (
                            <button
                              onClick={() => setDeletingItemInfo({ id: u.id, type: 'USER', name: u.name })}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                              title="Hapus User"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ---------------- 6. TAB COA (FINANCE & SUPER) ---------------- */}
        {activeTab === 'coa' && (isSuper || isFinance) && (
          <div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4">Nomor Akun</th>
                    <th className="py-2.5 px-4">Nama Akun Buku Besar</th>
                    <th className="py-2.5 px-3 text-center">Sifat Saldo</th>
                    <th className="py-2.5 px-3">Kelompok Laporan</th>
                    <th className="py-2.5 px-3 text-right">Saldo Awal</th>
                    <th className="py-2.5 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {coaList.map(c => (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-4 font-mono font-bold text-slate-900">{c.accountCode}</td>
                      <td className="py-2.5 px-4 font-bold text-slate-800">{c.accountName}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          c.nature === 'DEBIT' ? 'bg-blue-50 text-blue-800 border border-blue-200' : 'bg-purple-50 text-purple-800 border border-purple-200'
                        }`}>
                          {c.nature}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-600">{c.mapping}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-800">
                        {formatRupiah(c.initialBalance)}
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => openEditModal('COA', c)}
                            className="p-1 text-slate-500 hover:text-purple-700 hover:bg-purple-50 rounded"
                            title="Edit COA"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {!c.isSystemDefault && (
                            <button
                              onClick={() => setDeletingItemInfo({ id: c.id, type: 'COA', name: c.accountName })}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                              title="Hapus COA"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* MODAL TAMBAH / EDIT FORM */}
      {modalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-sm">
                {editingItem ? 'Edit Data' : 'Tambah Data Baru'}: {modalType}
              </h3>
              <button
                onClick={() => setModalType(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-3 text-xs">
              
              {/* FARMER FORM */}
              {modalType === 'FARMER' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Nama Petani *</label>
                    <input
                      type="text"
                      required
                      value={farmerName}
                      onChange={(e) => setFarmerName(e.target.value)}
                      placeholder="Contoh: Pak Syamsudin"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Desa</label>
                      <input
                        type="text"
                        value={farmerVillage}
                        onChange={(e) => setFarmerVillage(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Kecamatan</label>
                      <input
                        type="text"
                        value={farmerDistrict}
                        onChange={(e) => setFarmerDistrict(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">No. HP / WhatsApp</label>
                    <input
                      type="text"
                      value={farmerPhone}
                      onChange={(e) => setFarmerPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                    />
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <span className="font-bold text-slate-800 block text-[11px]">Rekening Bank Petani:</span>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={farmerBank}
                        onChange={(e) => setFarmerBank(e.target.value)}
                        placeholder="Nama Bank"
                        className="px-2 py-1.5 bg-white border border-slate-200 rounded-lg"
                      />
                      <input
                        type="text"
                        value={farmerAccountNo}
                        onChange={(e) => setFarmerAccountNo(e.target.value)}
                        placeholder="No Rekening"
                        className="px-2 py-1.5 bg-white border border-slate-200 rounded-lg font-mono col-span-2"
                      />
                    </div>
                    <input
                      type="text"
                      value={farmerAccountHolder}
                      onChange={(e) => setFarmerAccountHolder(e.target.value)}
                      placeholder="Nama Pemilik Rekening"
                      className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                </>
              )}

              {/* AGENT FORM (WITH MULTIPLE REKENING) */}
              {modalType === 'AGENT' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Nama Lengkap Agent Broker *</label>
                    <input
                      type="text"
                      required
                      value={agentName}
                      onChange={(e) => setAgentName(e.target.value)}
                      placeholder="Contoh: Baharuddin Al-Banjari"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">No. HP / WhatsApp *</label>
                      <input
                        type="text"
                        required
                        value={agentPhone}
                        onChange={(e) => setAgentPhone(e.target.value)}
                        placeholder="+62 8..."
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Email (Opsional)</label>
                      <input
                        type="email"
                        value={agentEmail}
                        onChange={(e) => setAgentEmail(e.target.value)}
                        placeholder="agent@gmail.com"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Alamat Domisili</label>
                    <input
                      type="text"
                      value={agentAddress}
                      onChange={(e) => setAgentAddress(e.target.value)}
                      placeholder="Jl. Patimura No. 14, Jambi"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  {/* MULTI-REKENING BANK DYNAMIC LIST */}
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-slate-800 flex items-center gap-1.5 text-xs">
                        <CreditCard className="w-4 h-4 text-emerald-700" />
                        <span>Rekening Bank Agent (Bisa Lebih dari 1 Rekening)</span>
                      </span>
                      <button
                        type="button"
                        onClick={handleAddAgentBankAccount}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Tambah Rekening Lain</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      {agentBankAccounts.map((acc, idx) => (
                        <div key={acc.id || idx} className="p-2.5 bg-white rounded-lg border border-slate-200 space-y-2">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-slate-700">
                              Rekening #{idx + 1} {acc.isPrimary && '(Utama)'}
                            </span>
                            {agentBankAccounts.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveAgentBankAccount(idx)}
                                className="text-rose-500 hover:text-rose-700 text-[10px] font-semibold"
                              >
                                Hapus
                              </button>
                            )}
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <input
                              type="text"
                              required
                              value={acc.bankName}
                              onChange={(e) => handleUpdateAgentBankAccount(idx, 'bankName', e.target.value)}
                              placeholder="Nama Bank (BCA, BRI..)"
                              className="px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-semibold"
                            />
                            <input
                              type="text"
                              required
                              value={acc.accountNumber}
                              onChange={(e) => handleUpdateAgentBankAccount(idx, 'accountNumber', e.target.value)}
                              placeholder="Nomor Rekening"
                              className="px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono col-span-2"
                            />
                          </div>
                          <input
                            type="text"
                            required
                            value={acc.accountHolderName}
                            onChange={(e) => handleUpdateAgentBankAccount(idx, 'accountHolderName', e.target.value)}
                            placeholder="Nama Pemilik Rekening"
                            className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* BUYER FORM */}
              {modalType === 'BUYER' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Nama Perusahaan / Buyer *</label>
                    <input
                      type="text"
                      required
                      value={buyerCompany}
                      onChange={(e) => setBuyerCompany(e.target.value)}
                      placeholder="PT Sumatera Pinang Eksportir"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Nama Kontak Perwakilan *</label>
                    <input
                      type="text"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Bapak Hendra Gunawan"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">No. Kontak / HP</label>
                      <input
                        type="text"
                        value={buyerPhone}
                        onChange={(e) => setBuyerPhone(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Lokasi FOB / Gudang</label>
                      <input
                        type="text"
                        value={buyerLocation}
                        onChange={(e) => setBuyerLocation(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* GRADE FORM */}
              {modalType === 'GRADE' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Kode Grade *</label>
                      <input
                        type="text"
                        required
                        value={gradeCode}
                        onChange={(e) => setGradeCode(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Nama Grade *</label>
                      <input
                        type="text"
                        required
                        value={gradeName}
                        onChange={(e) => setGradeName(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-semibold"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Deskripsi Spesifikasi Fisik</label>
                    <textarea
                      rows={2}
                      value={gradeDesc}
                      onChange={(e) => setGradeDesc(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Target Kadar Air (%)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={gradeMoisture}
                        onChange={(e) => setGradeMoisture(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Harga Patokan (Rp/kg)</label>
                      <input
                        type="number"
                        value={gradePrice}
                        onChange={(e) => setGradePrice(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* USER FORM */}
              {modalType === 'USER' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Nama Lengkap *</label>
                    <input
                      type="text"
                      required
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Email Resmi *</label>
                      <input
                        type="email"
                        required
                        value={userEmail}
                        onChange={(e) => setUserEmail(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Role Akses *</label>
                      <select
                        value={userRole}
                        onChange={(e) => setUserRole(e.target.value as any)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-bold"
                      >
                        <option value="SUPERUSER">Super User / Direktur</option>
                        <option value="ADMIN_OPERATION">Admin Operational</option>
                        <option value="ADMIN_FINANCE">Admin Finance</option>
                        <option value="INVESTOR">Investor Kemitraan</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Deskripsi Tanggung Jawab / Jabatan</label>
                    <input
                      type="text"
                      value={userTitle}
                      onChange={(e) => setUserTitle(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>
                </>
              )}

              {/* INVESTOR FORM */}
              {modalType === 'INVESTOR' && (
                <>
                  {/* Preview Unique Auto ID */}
                  <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl space-y-1">
                    <span className="text-[10px] uppercase font-bold text-emerald-800 block">
                      Preview ID Investor Otomatis (Format: INV-[4 digit HP]-[4 digit NIK]-[Seq]):
                    </span>
                    <span className="font-mono font-extrabold text-sm text-emerald-950 block">
                      {editingItem ? editingItem.id : generateInvestorId(invPhone, invNik, masterInvestors.length + 1)}
                    </span>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Nama Lengkap Investor *</label>
                    <input
                      type="text"
                      required
                      value={invName}
                      onChange={(e) => setInvName(e.target.value)}
                      placeholder="Contoh: H. Ridwan Siregar"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">NIK KTP (16 Digit) *</label>
                      <input
                        type="text"
                        required
                        maxLength={16}
                        value={invNik}
                        onChange={(e) => setInvNik(e.target.value)}
                        placeholder="Contoh: 1571012304850001"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">No. Handphone *</label>
                      <input
                        type="text"
                        required
                        value={invPhone}
                        onChange={(e) => setInvPhone(e.target.value)}
                        placeholder="Contoh: 0812-7489-9012"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">NPWP Investor *</label>
                      <input
                        type="text"
                        required
                        value={invNpwp}
                        onChange={(e) => setInvNpwp(e.target.value)}
                        placeholder="Contoh: 08.234.567.8-331.000"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Email (Opsional)</label>
                      <input
                        type="email"
                        value={invEmail}
                        onChange={(e) => setInvEmail(e.target.value)}
                        placeholder="investor@gmail.com"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Alamat Domisili Lengkap *</label>
                    <textarea
                      rows={2}
                      required
                      value={invAddress}
                      onChange={(e) => setInvAddress(e.target.value)}
                      placeholder="Alamat domisili lengkap investor..."
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>

                  {/* Informasi Rekening Bank */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <span className="font-extrabold text-slate-900 block text-xs">Rekening Bank Pencairan Dividen & Modal:</span>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Nama Bank *</label>
                        <input
                          type="text"
                          required
                          value={invBankName}
                          onChange={(e) => setInvBankName(e.target.value)}
                          placeholder="Bank Mandiri / BCA"
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">No. Rekening *</label>
                        <input
                          type="text"
                          required
                          value={invAccountNo}
                          onChange={(e) => setInvAccountNo(e.target.value)}
                          placeholder="110-00-9988776-1"
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Nama Pemilik Rekening *</label>
                        <input
                          type="text"
                          required
                          value={invAccountHolder}
                          onChange={(e) => setInvAccountHolder(e.target.value)}
                          placeholder="Sesuai buku tabungan"
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* COA FORM */}
              {modalType === 'COA' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">No. Akun (COA Code) *</label>
                      <input
                        type="text"
                        required
                        value={coaCode}
                        onChange={(e) => setCoaCode(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Nama Akun Buku Besar *</label>
                      <input
                        type="text"
                        required
                        value={coaName}
                        onChange={(e) => setCoaName(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-semibold"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Sifat Saldo</label>
                      <select
                        value={coaNature}
                        onChange={(e) => setCoaNature(e.target.value as any)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-bold"
                      >
                        <option value="DEBIT">DEBIT</option>
                        <option value="CREDIT">CREDIT</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Mapping Laporan</label>
                      <select
                        value={coaMapping}
                        onChange={(e) => setCoaMapping(e.target.value as any)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-bold"
                      >
                        <option value="Asset">Asset (Aset / Harta)</option>
                        <option value="Liabilities">Liabilities (Kewajiban)</option>
                        <option value="Equity">Equity (Modal / Ekuitas)</option>
                        <option value="Income">Income (Pendapatan)</option>
                        <option value="Expense">Expense (Beban)</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Saldo Awal (Rp)</label>
                    <input
                      type="number"
                      value={coaInitialBalance}
                      onChange={(e) => setCoaInitialBalance(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalType(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold shadow-xs"
                >
                  {editingItem ? 'Simpan Perubahan' : 'Tambah Data'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* IN-APP CONFIRM DELETE MODAL (REPLACES BLOCKED WINDOW.CONFIRM) */}
      {deletingItemInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
          <div className="bg-white border border-rose-200 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center gap-2.5 text-rose-700">
              <div className="p-2 bg-rose-50 rounded-xl border border-rose-200">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">Konfirmasi Hapus Data</h3>
                <p className="text-[11px] text-slate-500">Master Data: {deletingItemInfo.type}</p>
              </div>
            </div>

            <p className="text-slate-700">
              Yakin ingin menghapus <strong>{deletingItemInfo.name}</strong>?
              {!isSuper && (
                <span className="block mt-2 font-bold text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200 text-[11px]">
                  Perhatian: Tindakan hapus oleh akun {currentUser?.role} akan dikirim ke antrian otorisasi (Author) Super User / Admin Operation sebelum dihapus permanen.
                </span>
              )}
            </p>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setDeletingItemInfo(null)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-1.5 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-lg shadow-xs"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
