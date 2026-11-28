import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ArrowRight,
  Lock,
  User as UserIcon,
  CheckCircle2,
  HelpCircle,
  X,
  AlertCircle,
  KeyRound,
  Eye,
  EyeOff
} from 'lucide-react';
import { User } from '../types';

export const LoginPage: React.FC = () => {
  const { users, login, requestPasswordReset, completePasswordReset } = useApp();

  // Manual login credentials only (empty initially, no auto-login or autofill)
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Forgot password request modal
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetReason, setResetReason] = useState('');
  const [resetFeedback, setResetFeedback] = useState<{ success: boolean; message: string } | null>(null);

  // Prompt new password modal if user's reset was approved by Super User
  const [userNeedingNewPassword, setUserNeedingNewPassword] = useState<User | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [newPasswordError, setNewPasswordError] = useState<string | null>(null);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const trimmedId = identifier.trim();
    if (!trimmedId || !password) {
      setLoginError('Harap masukkan username/email dan password Anda.');
      return;
    }

    const cleanId = trimmedId.toLowerCase();
    const matchedUser = users.find(
      u =>
        u.id === trimmedId ||
        (u.username && u.username.toLowerCase() === cleanId) ||
        u.email.toLowerCase() === cleanId
    );

    if (matchedUser && (matchedUser.resetStatus === 'APPROVED' || matchedUser.mustChangePassword)) {
      setUserNeedingNewPassword(matchedUser);
      setNewPasswordInput('');
      setConfirmPasswordInput('');
      setNewPasswordError(null);
      return;
    }

    const res = login(trimmedId, password);
    if (!res.success && res.message) {
      setLoginError(res.message);
    }
  };

  const handleSendResetRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetIdentifier.trim()) {
      setResetFeedback({ success: false, message: 'Masukkan username atau email akun Anda.' });
      return;
    }
    const res = requestPasswordReset(resetIdentifier.trim(), resetReason.trim() || 'Lupa kata sandi akun');
    setResetFeedback(res);
    if (res.success) {
      setTimeout(() => {
        setIsResetModalOpen(false);
        setResetFeedback(null);
        setResetIdentifier('');
        setResetReason('');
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

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <img
            src="/assets/aistudio/PT_AYAH_Agro_Nusantara_Logo_13d82d9a.png"
            alt="PT AYAH Agro Nusantara Logo"
            className="h-16 w-auto mx-auto mb-3 object-contain"
          />
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            PT AYAH AGRO NUSANTARA
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Sistem Operasional, Gudang &amp; Laporan Keuangan Pinang
          </p>
        </div>

        {/* Manual Login Card Only */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-sm">
          <div className="mb-5">
            <h2 className="text-base font-extrabold text-slate-900">
              Login Pengguna
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Masukkan username dan password akun Anda untuk masuk.
            </p>
          </div>

          {loginError && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleManualSubmit} className="space-y-4 text-xs" autoComplete="off">
            <div>
              <label htmlFor="login-username" className="block font-bold text-slate-700 mb-1.5">
                Username atau Email
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="login-username"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setLoginError(null);
                  }}
                  placeholder="Masukkan username atau email"
                  autoComplete="username"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-9 pr-3 text-slate-900 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="font-bold text-slate-700">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetIdentifier(identifier);
                    setResetFeedback(null);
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
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setLoginError(null);
                  }}
                  placeholder="Masukkan password"
                  autoComplete="current-password"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-9 pr-10 text-slate-900 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Masuk</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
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
                    Memerlukan otorisasi Super User
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsResetModalOpen(false);
                  setResetFeedback(null);
                }}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {resetFeedback && (
              <div
                className={`p-3.5 rounded-xl text-xs font-bold space-y-1.5 ${
                  resetFeedback.success
                    ? 'bg-emerald-50 border border-emerald-300 text-emerald-900'
                    : 'bg-rose-50 border border-rose-300 text-rose-900'
                }`}
              >
                <div className="flex items-center gap-2">
                  {resetFeedback.success ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                  <span>{resetFeedback.message}</span>
                </div>
                {resetFeedback.success && (
                  <p className="text-[11px] text-emerald-800 font-normal">
                    Notifikasi telah dikirim ke Super User. Setelah disetujui, silakan masukkan username Anda saat login untuk membuat password baru.
                  </p>
                )}
              </div>
            )}

            {!resetFeedback?.success && (
              <form onSubmit={handleSendResetRequest} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Username atau Email Akun *
                  </label>
                  <input
                    type="text"
                    value={resetIdentifier}
                    onChange={(e) => setResetIdentifier(e.target.value)}
                    placeholder="Ketik username atau email akun Anda"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Alasan / Catatan Reset *
                  </label>
                  <textarea
                    rows={2}
                    value={resetReason}
                    onChange={(e) => setResetReason(e.target.value)}
                    placeholder="Contoh: Lupa password akun kerja"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-[11px] text-amber-900 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <HelpCircle className="w-4 h-4 text-amber-600" />
                    <span>Ketentuan Keamanan PT AYAH:</span>
                  </div>
                  <p>
                    Setiap reset kata sandi wajib disetujui Super User sebelum kata sandi baru dapat dibuat.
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
                    <span>Kirim Permintaan</span>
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
              Halo <strong>{userNeedingNewPassword.name}</strong> ({userNeedingNewPassword.username || userNeedingNewPassword.email}), silakan masukkan kata sandi baru untuk melanjutkan.
            </p>

            {newPasswordError && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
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
                  <span>Simpan &amp; Masuk</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
