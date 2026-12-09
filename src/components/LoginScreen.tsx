import React, { useState } from 'react';
import {
  Briefcase,
  Check,
  Copy,
  GraduationCap,
  KeyRound,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UserCheck
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CreateProfileInput } from '../store/useFinanceStore';
import { StudentAllocationMode, UserProfile, UserRole } from '../types/finance';
import { RupiahInput } from './RupiahInput';

interface LoginScreenProps {
  profiles: UserProfile[];
  onSelectProfile: (id: string) => void;
  onCreateProfile: (input: CreateProfileInput) => UserProfile;
  onResetDemos: () => void;
  onResetPinWithRecovery: (
    profileId: string,
    recoveryCode: string,
    newPin: string
  ) => { ok: boolean; message: string; newRecoveryCode?: string };
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  profiles,
  onSelectProfile,
  onCreateProfile,
  onResetDemos,
  onResetPinWithRecovery
}) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [pinPromptProfile, setPinPromptProfile] = useState<UserProfile | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // State mode Lupa PIN / Kode Pemulihan
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryCodeInput, setRecoveryCodeInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [rotatedCodeBanner, setRotatedCodeBanner] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Form buat profil baru
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('worker');
  const [pin, setPin] = useState('');

  // Setup Worker
  const [monthlyIncome, setMonthlyIncome] = useState(6000000);
  const [fixedBills, setFixedBills] = useState(1500000);
  const [familySupport, setFamilySupport] = useState(0);

  // Setup Student
  const [pocketMoney, setPocketMoney] = useState(350000);
  const [allocationMode, setAllocationMode] = useState<StudentAllocationMode>('fixed_days');
  const [remainingDays, setRemainingDays] = useState('7');
  const [mealPriceBenchmark, setMealPriceBenchmark] = useState(15000);

  const handleProfileClick = (profile: UserProfile) => {
    if (profile.pin && profile.pin.length > 0) {
      setPinPromptProfile(profile);
      setPinInput('');
      setPinError('');
      setRecoveryMode(false);
      setRecoveryCodeInput('');
      setNewPinInput('');
      setRotatedCodeBanner(null);
      setCopiedCode(false);
    } else {
      onSelectProfile(profile.id);
    }
  };

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinPromptProfile) return;
    if (pinInput === pinPromptProfile.pin) {
      onSelectProfile(pinPromptProfile.id);
      setPinPromptProfile(null);
    } else {
      setPinError('PIN salah nih, coba cek lagi ya!');
    }
  };

  const handleRecoverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinPromptProfile) return;
    const res = onResetPinWithRecovery(pinPromptProfile.id, recoveryCodeInput, newPinInput);
    if (!res.ok) {
      setPinError(res.message);
      return;
    }
    setPinError('');
    setRotatedCodeBanner(res.newRecoveryCode || null);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateProfile({
      name,
      role,
      pin,
      monthlyIncome: monthlyIncome || 5000000,
      fixedBills: fixedBills || 0,
      familySupport: familySupport || 0,
      pocketMoney: pocketMoney || 300000,
      allocationMode,
      remainingDays: Number(remainingDays) || 7,
      mealPriceBenchmark: mealPriceBenchmark || 15000
    });
  };

  return (
    <div className="min-h-screen bg-[#FFFDF7] text-slate-900 flex flex-col justify-between p-4 lg:p-8 max-w-md lg:max-w-5xl mx-auto">
      <div className="my-auto lg:grid lg:grid-cols-12 lg:gap-8 lg:items-center">
        {/* Kolom Kiri (Desktop) / Atas (Mobile): Brand Header */}
        <motion.div
          initial={{ opacity: 0, y: -18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className="mt-4 mb-6 lg:my-0 lg:col-span-5 bg-yellow-400 border-2 border-slate-900 rounded-3xl p-5 lg:p-7 shadow-[4px_4px_0px_#0f172a]"
        >
          <div className="flex items-center justify-between mb-3">
            <motion.span
              animate={{ y: [0, -2, 0] }}
              transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
              className="inline-flex items-center gap-1.5 bg-slate-900 text-yellow-300 text-xs font-extrabold px-3 py-1 rounded-full"
            >
              <Sparkles className="w-3.5 h-3.5" /> LOCAL-FIRST PWA
            </motion.span>
            <span className="text-xs font-bold text-slate-800">100% di Perangkatmu</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900">
            Inget Uang!!
          </h1>
          <p className="text-sm lg:text-base font-semibold text-slate-800 mt-2 leading-relaxed">
            Kokpit navigasi keuangan biar dompet gak kaget di tanggal tua.
          </p>

          {/* Info tambahan khusus layar PC */}
          <div className="hidden lg:grid grid-cols-1 gap-2.5 mt-6 pt-5 border-t-2 border-slate-900/20">
            <div className="bg-white/80 rounded-2xl p-3 border border-slate-900 text-xs font-bold">
              ⚡ Catat 1-klik dengan auto-format nominal & tombol cepat
            </div>
            <div className="bg-white/80 rounded-2xl p-3 border border-slate-900 text-xs font-bold">
              🎯 Mode khusus Pekerja (Payday) & Pelajar (Runway)
            </div>
            <div className="bg-white/80 rounded-2xl p-3 border border-slate-900 text-xs font-bold">
              🔐 Privasi penuh tanpa server & dilengkapi Kode Pemulihan PIN
            </div>
          </div>
        </motion.div>

        {/* Kolom Kanan (Desktop) / Bawah (Mobile): Pilih Akun atau Buat Baru */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {!showCreateForm ? (
              <motion.div
                key="profile-list"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-extrabold flex items-center gap-2">
                    <UserCheck className="w-5 h-5" /> Pilih Akun / Mode Masuk
                  </h2>
                  <button
                    type="button"
                    onClick={onResetDemos}
                    className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1"
                    title="Pulihkan data demo awal"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset Demo
                  </button>
                </div>

                <div className="space-y-3 mb-5">
                  {profiles.map((p, idx) => {
                    const isWorker = p.role === 'worker';
                    return (
                      <motion.button
                        key={p.id}
                        type="button"
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: idx * 0.06,
                          type: 'spring',
                          stiffness: 350,
                          damping: 26
                        }}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98, x: 2, y: 2 }}
                        onClick={() => handleProfileClick(p)}
                        className="w-full text-left bg-white hover:bg-amber-50 border-2 border-slate-900 rounded-2xl p-4 shadow-[3px_3px_0px_#0f172a] transition-colors flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-11 h-11 rounded-2xl border-2 border-slate-900 flex items-center justify-center ${
                              isWorker ? 'bg-yellow-300' : 'bg-violet-300'
                            }`}
                          >
                            {isWorker ? (
                              <Briefcase className="w-5 h-5 text-slate-900" />
                            ) : (
                              <GraduationCap className="w-5 h-5 text-slate-900" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-sm text-slate-900">{p.name}</span>
                              {p.pin && <Lock className="w-3.5 h-3.5 text-slate-500" />}
                            </div>
                            <p className="text-xs font-semibold text-slate-600">
                              {isWorker
                                ? p.workerConfig.familySupport > 0
                                  ? 'Mode Pekerja (Pos Keluarga Aktif)'
                                  : 'Mode Pekerja (Payday Cycle)'
                                : 'Mode Pelajar (Adaptive Runway)'}
                            </p>
                          </div>
                        </div>
                        {p.demoBadge ? (
                          <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-xl border border-slate-900 bg-emerald-200 text-slate-900">
                            {p.demoBadge}
                          </span>
                        ) : (
                          <span className="text-xs font-extrabold text-slate-900">Masuk &rarr;</span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                <motion.button
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97, x: 2, y: 2 }}
                  type="button"
                  onClick={() => setShowCreateForm(true)}
                  className="w-full py-3.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_#facc15] flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5 text-yellow-400" /> Buat Profil Baru Sendiri
                </motion.button>
              </motion.div>
            ) : (
              <motion.form
                key="create-form"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleCreateSubmit}
                className="bg-white border-2 border-slate-900 rounded-3xl p-4 lg:p-6 shadow-[4px_4px_0px_#0f172a] space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold">Buat Profil Lokal Baru</h2>
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="text-xs font-bold underline text-slate-600"
                  >
                    Kembali
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-extrabold mb-1">Nama Panggilan</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Reza"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-900 text-sm font-bold focus:outline-none focus:bg-yellow-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold mb-1.5">Pilih Peran Utama</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={() => setRole('worker')}
                      className={`p-3 rounded-2xl border-2 border-slate-900 text-left transition-colors ${
                        role === 'worker' ? 'bg-yellow-300 shadow-[2px_2px_0px_#0f172a]' : 'bg-slate-50'
                      }`}
                    >
                      <Briefcase className="w-5 h-5 mb-1" />
                      <div className="font-extrabold text-xs">Pekerja</div>
                      <div className="text-[11px] text-slate-700">Gaji & Jam Kerja</div>
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={() => setRole('student')}
                      className={`p-3 rounded-2xl border-2 border-slate-900 text-left transition-colors ${
                        role === 'student' ? 'bg-violet-300 shadow-[2px_2px_0px_#0f172a]' : 'bg-slate-50'
                      }`}
                    >
                      <GraduationCap className="w-5 h-5 mb-1" />
                      <div className="font-extrabold text-xs">Pelajar</div>
                      <div className="text-[11px] text-slate-700">Uang Saku & Runway</div>
                    </motion.button>
                  </div>
                </div>

                {role === 'worker' ? (
                  <div className="space-y-3 bg-yellow-50 p-3 rounded-2xl border border-slate-900">
                    <div>
                      <label className="block text-xs font-extrabold mb-1">Gaji Bersih Bulanan</label>
                      <RupiahInput
                        showPrefix
                        value={monthlyIncome}
                        onValueChange={setMonthlyIncome}
                        placeholder="6.000.000"
                        className="w-full pr-3 py-2 rounded-xl border-2 border-slate-900 text-sm font-bold bg-white"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-extrabold mb-1">Tagihan Tetap / Kos</label>
                        <RupiahInput
                          showPrefix
                          value={fixedBills}
                          onValueChange={setFixedBills}
                          placeholder="1.500.000"
                          className="w-full pr-3 py-2 rounded-xl border-2 border-slate-900 text-sm font-bold bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-extrabold mb-1">Pos Keluarga (Opsional)</label>
                        <RupiahInput
                          showPrefix
                          value={familySupport}
                          onValueChange={setFamilySupport}
                          placeholder="0"
                          className="w-full pr-3 py-2 rounded-xl border-2 border-slate-900 text-sm font-bold bg-white"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 bg-violet-50 p-3 rounded-2xl border border-slate-900">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-extrabold mb-1">Uang Saku Saat Ini</label>
                        <RupiahInput
                          showPrefix
                          value={pocketMoney}
                          onValueChange={setPocketMoney}
                          placeholder="350.000"
                          className="w-full pr-3 py-2 rounded-xl border-2 border-slate-900 text-sm font-bold bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-extrabold mb-1">Patokan 1x Makan</label>
                        <RupiahInput
                          showPrefix
                          value={mealPriceBenchmark}
                          onValueChange={setMealPriceBenchmark}
                          placeholder="15.000"
                          className="w-full pr-3 py-2 rounded-xl border-2 border-slate-900 text-sm font-bold bg-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-extrabold mb-1">Uang ini dipakai untuk berapa hari?</label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { label: '7 Hari', mode: 'fixed_days' as const, days: '7' },
                          { label: '14 Hari', mode: 'fixed_days' as const, days: '14' },
                          { label: 'Gak Pasti', mode: 'uncertain' as const, days: '7' }
                        ].map((opt) => (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() => {
                              setAllocationMode(opt.mode);
                              setRemainingDays(opt.days);
                            }}
                            className={`py-2 px-2 rounded-xl border-2 border-slate-900 text-xs font-extrabold ${
                              (opt.mode === 'uncertain' && allocationMode === 'uncertain') ||
                              (opt.mode === 'fixed_days' &&
                                allocationMode === 'fixed_days' &&
                                remainingDays === opt.days)
                                ? 'bg-slate-900 text-white'
                                : 'bg-white text-slate-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-extrabold mb-1">PIN 4 Angka (Opsional)</label>
                  <input
                    type="password"
                    maxLength={4}
                    inputMode="numeric"
                    placeholder="Kosongkan jika tanpa PIN"
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-3 py-2 rounded-xl border-2 border-slate-900 text-sm font-bold"
                  />
                  <p className="text-[11px] font-semibold text-slate-500 mt-1">
                    Sistem akan membuatkan Kode Pemulihan otomatis setelah profil dibuat.
                  </p>
                </div>

                <motion.button
                  whileTap={{ scale: 0.97, x: 2, y: 2 }}
                  type="submit"
                  className="w-full py-3 bg-emerald-400 hover:bg-emerald-300 text-slate-900 font-extrabold text-sm rounded-2xl border-2 border-slate-900 shadow-[3px_3px_0px_#0f172a]"
                >
                  Simpan & Masuk ke Kokpit
                </motion.button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Modal PIN & Reset Kode Pemulihan */}
      <AnimatePresence>
        {pinPromptProfile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className="bg-white border-2 border-slate-900 rounded-3xl p-5 w-full max-w-xs shadow-[4px_4px_0px_#0f172a]"
            >
              {rotatedCodeBanner ? (
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-1.5 bg-emerald-200 text-slate-900 px-2.5 py-1 rounded-full border border-slate-900 text-[11px] font-extrabold">
                    <KeyRound className="w-3.5 h-3.5" /> PIN Berhasil Diperbarui
                  </div>
                  <h3 className="font-extrabold text-base">Simpan Kode Pemulihan Baru</h3>
                  <p className="text-xs text-slate-600">
                    Kode pemulihan lama sudah hangus. Catat kode baru di bawah ini untuk cadangan berikutnya:
                  </p>
                  <div className="p-3 rounded-2xl border-2 border-slate-900 bg-yellow-100 flex items-center justify-between gap-2">
                    <span className="font-mono font-extrabold text-sm tracking-wider">
                      {rotatedCodeBanner}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(rotatedCodeBanner)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-900 bg-white text-xs font-extrabold inline-flex items-center gap-1"
                    >
                      {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedCode ? 'Tersalin' : 'Salin'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const targetId = pinPromptProfile.id;
                      setPinPromptProfile(null);
                      setRotatedCodeBanner(null);
                      onSelectProfile(targetId);
                    }}
                    className="w-full py-2.5 rounded-xl border-2 border-slate-900 bg-emerald-400 font-extrabold text-xs"
                  >
                    Masuk ke Kokpit Sekarang
                  </button>
                </div>
              ) : !recoveryMode ? (
                <form onSubmit={handleVerifyPin}>
                  <h3 className="font-extrabold text-base mb-1">Masukkan PIN Akun</h3>
                  <p className="text-xs text-slate-600 mb-3">Profil: {pinPromptProfile.name}</p>
                  <input
                    type="password"
                    maxLength={4}
                    autoFocus
                    inputMode="numeric"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="****"
                    className="w-full text-center tracking-[0.5em] text-xl font-extrabold py-2.5 border-2 border-slate-900 rounded-xl mb-2"
                  />
                  {pinError && <p className="text-xs font-bold text-rose-600 mb-2">{pinError}</p>}

                  <button
                    type="button"
                    onClick={() => {
                      setRecoveryMode(true);
                      setPinError('');
                    }}
                    className="w-full text-center text-xs font-extrabold text-slate-600 hover:text-slate-900 underline py-1"
                  >
                    Lupa PIN? Reset pakai Kode Pemulihan
                  </button>

                  <div className="flex gap-2 mt-3">
                    <button
                      type="button"
                      onClick={() => setPinPromptProfile(null)}
                      className="flex-1 py-2.5 rounded-xl border-2 border-slate-900 font-bold text-xs"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl border-2 border-slate-900 bg-yellow-400 font-extrabold text-xs"
                    >
                      Buka Akun
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleRecoverySubmit} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-base">Reset PIN Akun</h3>
                    <button
                      type="button"
                      onClick={() => {
                        setRecoveryMode(false);
                        setPinError('');
                      }}
                      className="text-xs font-bold underline text-slate-600"
                    >
                      Kembali
                    </button>
                  </div>
                  <p className="text-xs text-slate-600">
                    Masukkan Kode Pemulihan untuk profil <span className="font-bold">{pinPromptProfile.name}</span>.
                  </p>

                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">Kode Pemulihan</label>
                    <input
                      type="text"
                      required
                      placeholder="INGET-XXXX-XXXX"
                      value={recoveryCodeInput}
                      onChange={(e) => setRecoveryCodeInput(e.target.value.toUpperCase())}
                      className="w-full px-3 py-2 border-2 border-slate-900 rounded-xl font-mono text-xs font-extrabold uppercase"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold mb-1">
                      PIN Baru (4 Angka, kosongkan jika tanpa PIN)
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      inputMode="numeric"
                      placeholder="****"
                      value={newPinInput}
                      onChange={(e) => setNewPinInput(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-3 py-2 border-2 border-slate-900 rounded-xl text-sm font-extrabold"
                    />
                  </div>

                  {pinError && <p className="text-xs font-bold text-rose-600">{pinError}</p>}

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl border-2 border-slate-900 bg-emerald-400 font-extrabold text-xs"
                  >
                    Simpan PIN Baru
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-6 pt-3 border-t border-slate-200 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-500">
        <ShieldCheck className="w-4 h-4 text-emerald-600" />
        <span>Tersimpan otomatis di perangkatmu meski tab tertutup</span>
      </div>
    </div>
  );
};
