import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ShieldCheck, 
  Truck, 
  Wallet, 
  TrendingUp, 
  ArrowRight, 
  Lock, 
  Mail, 
  CheckCircle2,
  Sparkles,
  HelpCircle,
  X,
  AlertCircle,
  KeyRound
} from 'lucide-react';
import { User } from '../types';

export const LoginPage: React.FC = () => {
  const { users, login, requestPasswordReset, completePasswordReset } = useApp();
  const [selectedUserEmail, setSelectedUserEmail] = useState(users[0].email);
  const [password, setPassword] = useState('password123');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Forgot password request modal
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState(users[0].email);
  const [resetReason, setResetReason] = useState('Lupa kata sandi akun');
  const [resetFeedback, setResetFeedback] = useState<{ success: boolean; message: string } | null>(null);

  // Prompt new password modal if user's reset was approved
  const [userNeedingNewPassword, setUserNeedingNewPassword] = useState<User | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [newPasswordError, setNewPasswordError] = useState<string | null>(null);

  const checkApprovedResetOrLogin = (user: User, inputPw?: string) => {
    setLoginError(null);
    if (user.resetStatus === 'APPROVED' || user.mustChangePassword) {
      setUserNeedingNewPassword(user);
      setNewPasswordInput('');
      setConfirmPasswordInput('');
      setNewPasswordError(null);
      return;
    }

    const res = login(user.id, inputPw);
    if (!res.success && res.message) {
      setLoginError(res.message);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.email === selectedUserEmail);
    if (user) {
      checkApprovedResetOrLogin(user, password);
    }
  };

  const handleQuickLogin = (u: User) => {
    checkApprovedResetOrLogin(u);
  };

  const handleSendResetRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const res = requestPasswordReset(resetEmail, resetReason);
    setResetFeedback(res);
    if (res.success) {
      setTimeout(() => {
        setIsResetModalOpen(false);
        setResetFeedback(null);
      }, 3500);
    }
  };

  const handleSaveNewPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userNeedingNewPassword) return;
    if (newPasswordInput.length < 6) {
      setNewPasswordError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (newPasswordInput !== confirmPasswordInput) {
      setNewPasswordError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    const res = completePasswordReset(userNeedingNewPassword.id, newPasswordInput);
    if (res.success) {
      setUserNeedingNewPassword(null);
      login(userNeedingNewPassword.id);
    } else {
      setNewPasswordError(res.message);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'SUPERUSER':
        return <ShieldCheck className="w-5 h-5 text-emerald-600" />;
      case 'ADMIN_OPERATION':
        return <Truck className="w-5 h-5 text-blue-600" />;
      case 'ADMIN_FINANCE':
        return <Wallet className="w-5 h-5 text-purple-600" />;
      case 'INVESTOR':
        return <TrendingUp className="w-5 h-5 text-amber-600" />;
      default:
        return <ShieldCheck className="w-5 h-5 text-gray-600" />;
    }
  };

  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case 'SUPERUSER':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'ADMIN_OPERATION':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'ADMIN_FINANCE':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'INVESTOR':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8">
      {/* Brand Header */}
      <div className="max-w-4xl w-full text-center mb-8">
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Sistem Manajemen Operasional & Finansial Komoditas Pinang Betara Jambi</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          PinangOps Jambi
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-xl mx-auto">
          Silakan pilih akun peran pengguna untuk masuk ke dashboard simulasi.
        </p>
      </div>

      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: 5 Quick Login Cards */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Pilih Akun Simulasi (5 Pengguna)
              </h2>
              <p className="text-xs text-slate-500">
                Klik kartu akun di bawah untuk langsung masuk sesuai hak aksesnya:
              </p>
            </div>
            <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
              1-Klik Masuk
            </span>
          </div>

          <div className="space-y-3">
            {users.map((u) => {
              const badgeStyle = getRoleBadgeStyle(u.role);
              const icon = getRoleIcon(u.role);
              const isApprovedReset = u.resetStatus === 'APPROVED' || u.mustChangePassword;
              const isPendingReset = u.resetStatus === 'PENDING';

              return (
                <div
                  key={u.id}
                  onClick={() => handleQuickLogin(u)}
                  className="group relative flex items-start sm:items-center justify-between p-3.5 sm:p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all cursor-pointer bg-white hover:bg-emerald-50/20"
                >
                  <div className="flex items-start sm:items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-white flex items-center justify-center border border-slate-200 transition-colors flex-shrink-0">
                      {icon}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm group-hover:text-emerald-700 transition-colors">
                          {u.name}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeStyle}`}>
                          {u.role === 'SUPERUSER' 
                            ? 'Owner / Superuser' 
                            : u.role === 'ADMIN_OPERATION' 
                            ? 'Admin Operation' 
                            : u.role === 'ADMIN_FINANCE' 
                            ? 'Admin Finance' 
                            : 'Investor (View Only)'}
                        </span>
                        {isApprovedReset && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 animate-pulse">
                            Ketik Password Baru
                          </span>
                        )}
                        {isPendingReset && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                            Menunggu Reset Super User
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {u.title}
                      </p>
                    </div>
                  </div>

                  <div className="ml-3 flex-shrink-0 flex items-center text-xs font-semibold text-slate-400 group-hover:text-emerald-600 transition-colors">
                    <span className="hidden sm:inline mr-1">Masuk</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Manual Form & Info Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 mb-1">
              Atau Masuk dengan Email
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Pilih kredensial akun terdaftar:
            </p>

            {loginError && (
              <div className="mb-3 p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleManualSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email Pengguna</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <select
                    value={selectedUserEmail}
                    onChange={(e) => {
                      setSelectedUserEmail(e.target.value);
                      setLoginError(null);
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-3 text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    {users.map(u => (
                      <option key={u.id} value={u.email}>
                        {u.email} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">Kata Sandi</label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(selectedUserEmail);
                      setIsResetModalOpen(true);
                    }}
                    className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 hover:underline"
                  >
                    Lupa Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setLoginError(null);
                    }}
                    placeholder="Masukkan kata sandi"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-3 text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  *Default: <code>password123</code> (dapat diubah di menu profil akun).
                </p>
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5"
              >
                <span>Masuk Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Quick Security & Access Matrix Info */}
          <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4 text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Matriks Akses & Keamanan:</span>
            </div>
            <ul className="text-slate-600 space-y-1 text-[11px] list-disc list-inside">
              <li><b>Superuser:</b> Author petani/pembeli & approval CA / Reset Password.</li>
              <li><b>Admin Operation:</b> Input beli/jual & pengajuan CA (maks 2).</li>
              <li><b>Admin Finance:</b> Eksekusi transfer real money & report balance sheet.</li>
              <li><b>Investor:</b> View-only portofolio kemitraan & privasi notifikasi.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* MODAL MINTA RESET PASSWORD KE SUPER USER */}
      {isResetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5 text-slate-900">
                <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">
                    Permintaan Reset Password
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Dikelola & Di-Author langsung oleh Super User
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsResetModalOpen(false);
                  setResetFeedback(null);
                }}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {resetFeedback ? (
              <div className={`p-4 rounded-xl text-xs font-bold space-y-2 ${
                resetFeedback.success 
                  ? 'bg-emerald-50 border border-emerald-300 text-emerald-900' 
                  : 'bg-rose-50 border border-rose-300 text-rose-900'
              }`}>
                <div className="flex items-center gap-2">
                  {resetFeedback.success ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
                  )}
                  <span>{resetFeedback.message}</span>
                </div>
                {resetFeedback.success && (
                  <p className="text-[11px] text-emerald-800 font-normal">
                    Notifikasi telah masuk ke Super User (Direktur Utama). Begitu disetujui, Anda akan diminta memasukkan kata sandi baru.
                  </p>
                )}
              </div>
            ) : (
              <form onSubmit={handleSendResetRequest} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Pilih Akun / Email yang Ingin Di-reset *
                  </label>
                  <select
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 font-semibold focus:ring-1 focus:ring-emerald-500"
                    required
                  >
                    {users.map(u => (
                      <option key={u.id} value={u.email}>
                        {u.name} — {u.email} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Alasan / Catatan Reset *
                  </label>
                  <textarea
                    rows={2}
                    value={resetReason}
                    onChange={(e) => setResetReason(e.target.value)}
                    placeholder="Contoh: Lupa password akun kerja / ganti staf baru"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 focus:ring-1 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-[11px] text-amber-900 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <HelpCircle className="w-4 h-4 text-amber-600" />
                    <span>Ketentuan Keamanan PT AYAH:</span>
                  </div>
                  <p>
                    Setiap reset kata sandi wajib diauthor oleh Super User untuk mencegah akses tidak sah ke data operasional dan keuangan.
                  </p>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsResetModalOpen(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5"
                  >
                    <span>Kirim Permintaan ke Super User</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL SET NEW PASSWORD UNTUK USER YANG TELAH DISETUJUI RESETNYA */}
      {userNeedingNewPassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
          <div className="bg-white border border-emerald-300 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5 text-emerald-900 border-b border-slate-100 pb-3">
              <div className="p-2.5 bg-emerald-100 rounded-xl">
                <KeyRound className="w-6 h-6 text-emerald-700" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900">
                  Buat Kata Sandi Baru Anda
                </h3>
                <p className="text-xs text-emerald-700 font-semibold">
                  Otorisasi Reset dari Super User Berhasil Disetujui
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600">
              Halo <strong>{userNeedingNewPassword.name}</strong> ({userNeedingNewPassword.email}), permintaan reset kata sandi Anda telah disetujui oleh Super User. Silakan masukkan kata sandi baru untuk melanjutkan.
            </p>

            {newPasswordError && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <span>{newPasswordError}</span>
              </div>
            )}

            <form onSubmit={handleSaveNewPassword} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Kata Sandi Baru * (Min. 6 Karakter)
                </label>
                <input
                  type="password"
                  required
                  value={newPasswordInput}
                  onChange={(e) => {
                    setNewPasswordInput(e.target.value);
                    setNewPasswordError(null);
                  }}
                  placeholder="Masukkan kata sandi baru"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-bold focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Konfirmasi Kata Sandi Baru *
                </label>
                <input
                  type="password"
                  required
                  value={confirmPasswordInput}
                  onChange={(e) => {
                    setConfirmPasswordInput(e.target.value);
                    setNewPasswordError(null);
                  }}
                  placeholder="Ketik ulang kata sandi baru"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-bold focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUserNeedingNewPassword(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Simpan & Langsung Masuk</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
