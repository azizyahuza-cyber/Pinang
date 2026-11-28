import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { OrgStructureMember } from '../types';
import { 
  Users2, 
  Plus, 
  Edit2, 
  Trash2, 
  ShieldCheck, 
  Phone, 
  Mail, 
  Building, 
  Layers, 
  UserCheck, 
  CheckCircle2, 
  X,
  Calendar
} from 'lucide-react';

export const OrgStructurePage: React.FC = () => {
  const { 
    orgMembers, 
    addOrgMember, 
    editOrgMember, 
    deleteOrgMember, 
    currentUser 
  } = useApp();

  const isSuper = currentUser?.role === 'SUPERUSER';
  const isFinance = currentUser?.role === 'ADMIN_FINANCE';

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<OrgStructureMember | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [department, setDepartment] = useState<OrgStructureMember['department']>('DIREKSI');
  const [level, setLevel] = useState<number>(3);
  const [reportsToName, setReportsToName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [joinDate, setJoinDate] = useState('2025-01-15');
  const [status, setStatus] = useState<OrgStructureMember['status']>('AKTIF');
  const [notes, setNotes] = useState('');

  // Delete modal state
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteConfirmMsg, setDeleteConfirmMsg] = useState('');

  const openAddModal = () => {
    setEditingMember(null);
    setName('');
    setPosition('');
    setDepartment('OPERASIONAL');
    setLevel(4);
    setReportsToName('Rudi Hartono (Direktur Operasional)');
    setPhone('+62 812-');
    setEmail('');
    setJoinDate('2025-02-01');
    setStatus('AKTIF');
    setNotes('');
    setIsModalOpen(true);
  };

  const openEditModal = (m: OrgStructureMember) => {
    setEditingMember(m);
    setName(m.name);
    setPosition(m.position);
    setDepartment(m.department);
    setLevel(m.level);
    setReportsToName(m.reportsToName || '');
    setPhone(m.phone);
    setEmail(m.email);
    setJoinDate(m.joinDate);
    setStatus(m.status);
    setNotes(m.notes || '');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !position.trim()) {
      alert('Nama lengkap dan Jabatan wajib diisi.');
      return;
    }

    if (editingMember) {
      const res = editOrgMember(editingMember.id, {
        name,
        position,
        department,
        level: level as any,
        reportsToName,
        phone,
        email,
        joinDate,
        status,
        notes
      });
      alert(res.message);
    } else {
      addOrgMember({
        name,
        position,
        department,
        level: level as any,
        reportsToName,
        phone,
        email,
        joinDate,
        status,
        notes
      });
      alert('Personil baru berhasil ditambahkan ke struktur organisasi.');
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    const res = deleteOrgMember(id);
    alert(res.message);
    setDeletingId(null);
  };

  // Group members by level
  const level1 = orgMembers.filter(m => m.level === 1);
  const level2 = orgMembers.filter(m => m.level === 2);
  const level3 = orgMembers.filter(m => m.level === 3);
  const level4and5 = orgMembers.filter(m => m.level >= 4);

  return (
    <div className="space-y-6">
      
      {/* Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200">
            <Users2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
              STRUKTUR ORGANISASI RESMI PERUSAHAAN
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              PT AYAH AGRO NUSANTARA • Sentra Pengolahan & Ekspor Pinang Jambi
            </p>
          </div>
        </div>

        {/* Add Personil Button */}
        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Anggota Organisasi</span>
        </button>
      </div>

      {/* VISUAL HIERARCHY TREE VIEW */}
      <div className="space-y-6">
        
        {/* LEVEL 1: DEWAN KOMISARIS */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            <h2 className="text-xs font-black uppercase text-slate-700 tracking-wider">
              Tingkat I: Dewan Komisaris (Pengawas Tertinggi Perseroan)
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {level1.map(m => (
              <OrgCard key={m.id} member={m} onEdit={() => openEditModal(m)} onDelete={() => setDeletingId(m.id)} />
            ))}
          </div>
        </div>

        {/* LEVEL 2: DIREKTUR UTAMA */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
            <h2 className="text-xs font-black uppercase text-slate-700 tracking-wider">
              Tingkat II: Direktur Utama (Eksekutif Utama)
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {level2.map(m => (
              <OrgCard key={m.id} member={m} onEdit={() => openEditModal(m)} onDelete={() => setDeletingId(m.id)} />
            ))}
          </div>
        </div>

        {/* LEVEL 3: DIREKSI OPERASIONAL & KEUANGAN */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
            <h2 className="text-xs font-black uppercase text-slate-700 tracking-wider">
              Tingkat III: Jajaran Direksi Operasional & Keuangan
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {level3.map(m => (
              <OrgCard key={m.id} member={m} onEdit={() => openEditModal(m)} onDelete={() => setDeletingId(m.id)} />
            ))}
          </div>
        </div>

        {/* LEVEL 4 & 5: OPERASIONAL GUDANG & LAPANGAN */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-500"></span>
            <h2 className="text-xs font-black uppercase text-slate-700 tracking-wider">
              Tingkat IV & V: Kepala Gudang, Sortasi, Logistik & Staf Lapangan
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {level4and5.map(m => (
              <OrgCard key={m.id} member={m} onEdit={() => openEditModal(m)} onDelete={() => setDeletingId(m.id)} />
            ))}
          </div>
        </div>

      </div>

      {/* MODAL TAMBAH / EDIT PERSONIL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-sm">
                {editingMember ? 'Edit Data Anggota Organisasi' : 'Tambah Anggota Organisasi Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Nama Lengkap (dengan Gelar) *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Prof. Dr. H. M. Yahuza, M.M."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Jabatan / Posisi *
                  </label>
                  <input
                    type="text"
                    required
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    placeholder="Contoh: Komisaris Utama / Direktur"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Tingkat Hierarki (Level)
                  </label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
                  >
                    <option value={1}>Tingkat I - Dewan Komisaris</option>
                    <option value={2}>Tingkat II - Direktur Utama</option>
                    <option value={3}>Tingkat III - Direktur Bidang</option>
                    <option value={4}>Tingkat IV - Kepala Gudang / SPV</option>
                    <option value={5}>Tingkat V - Staf Lapangan / Kasir</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Departemen
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
                  >
                    <option value="DEWAN_KOMISARIS">Dewan Komisaris</option>
                    <option value="DIREKSI">Direksi</option>
                    <option value="OPERASIONAL">Operasional</option>
                    <option value="KEUANGAN">Keuangan</option>
                    <option value="LOGISTIK_GUDANG">Logistik & Gudang</option>
                    <option value="LAPANGAN">Lapangan</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Atasan Langsung (Reports To)
                  </label>
                  <input
                    type="text"
                    value={reportsToName}
                    onChange={(e) => setReportsToName(e.target.value)}
                    placeholder="Contoh: H. Syahrul Ramadhan"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    No. Telepon / HP
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+62 8..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Alamat Email Resmi
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@ayahagronusantara.co.id"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Tanggal Bergabung
                  </label>
                  <input
                    type="date"
                    value={joinDate}
                    onChange={(e) => setJoinDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Status Keaktifan
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
                  >
                    <option value="AKTIF">AKTIF</option>
                    <option value="CUTI">CUTI</option>
                    <option value="NONAKTIF">NONAKTIF</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Catatan Tugas & Wewenang
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Rincian tanggung jawab dan lingkup tugas..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold shadow-xs"
                >
                  {editingMember ? 'Simpan Perubahan' : 'Tambah Anggota'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL (Clean in-app modal instead of window.confirm) */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4">
          <div className="bg-white border border-rose-200 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center gap-2.5 text-rose-700">
              <div className="p-2 bg-rose-50 rounded-xl border border-rose-200">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">Konfirmasi Hapus</h3>
                <p className="text-[11px] text-slate-500">Struktur Organisasi Perusahaan</p>
              </div>
            </div>

            <p className="text-slate-700">
              Yakin ingin menghapus anggota ini dari struktur organisasi?
              {!isSuper && (
                <span className="block mt-1 font-bold text-amber-700 bg-amber-50 p-2 rounded-lg border border-amber-200">
                  Perhatian: Akun Anda ({currentUser?.role}) memerlukan persetujuan (Author) dari Super User / Admin Operation sebelum data terhapus secara permanen.
                </span>
              )}
            </p>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setDeletingId(null)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deletingId)}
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

interface OrgCardProps {
  member: OrgStructureMember;
  onEdit: () => void;
  onDelete: () => void;
}

const OrgCard: React.FC<OrgCardProps> = ({ member, onEdit, onDelete }) => {
  const getBadgeStyle = (lvl: number) => {
    switch (lvl) {
      case 1:
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 2:
        return 'bg-emerald-100 text-emerald-900 border-emerald-300';
      case 3:
        return 'bg-blue-100 text-blue-900 border-blue-300';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  return (
    <div className="p-4 bg-white rounded-2xl border border-slate-200 hover:border-emerald-300 hover:shadow-md transition-all space-y-3 text-xs flex flex-col justify-between">
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${getBadgeStyle(member.level)}`}>
            Level {member.level} • {member.department.replace('_', ' ')}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={onEdit}
              className="p-1 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded"
              title="Edit Data"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onDelete}
              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
              title="Hapus"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div>
          <h3 className="font-extrabold text-slate-900 text-sm">{member.name}</h3>
          <p className="font-bold text-emerald-800 text-xs mt-0.5">{member.position}</p>
        </div>

        {member.reportsToName && (
          <p className="text-[11px] text-slate-500">
            Atasan: <span className="font-semibold text-slate-700">{member.reportsToName}</span>
          </p>
        )}

        {member.notes && (
          <p className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
            {member.notes}
          </p>
        )}
      </div>

      <div className="pt-2 border-t border-slate-100 space-y-1 text-[11px] text-slate-500 font-mono">
        {member.phone && (
          <div className="flex items-center gap-1.5">
            <Phone className="w-3 h-3 text-emerald-600" />
            <span>{member.phone}</span>
          </div>
        )}
        {member.email && (
          <div className="flex items-center gap-1.5">
            <Mail className="w-3 h-3 text-blue-600" />
            <span className="truncate">{member.email}</span>
          </div>
        )}
      </div>
    </div>
  );
};
