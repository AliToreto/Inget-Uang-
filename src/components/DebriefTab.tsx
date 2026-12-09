import React, { useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Eye,
  EyeOff,
  FileSpreadsheet,
  KeyRound,
  LogOut,
  Moon,
  Palette,
  RefreshCw,
  Sliders,
  Sun
} from 'lucide-react';
import { motion } from 'motion/react';
import { THEME_STYLES } from '../constants/presets';
import { analyzeEmotionAudit } from '../engine/nudges';
import { evaluateStudentCockpit } from '../engine/studentEngine';
import { evaluateWorkerCockpit } from '../engine/workerEngine';
import { ThemeId, UserProfile } from '../types/finance';
import { exportProfileTransactionsCsv } from '../utils/exportCsv';
import { formatRupiah } from '../utils/formatters';
import { RupiahInput } from './RupiahInput';

interface DebriefTabProps {
  profile: UserProfile;
  onSetTheme: (theme: ThemeId) => void;
  onToggleDarkMode: () => void;
  onLogout: () => void;
  onUpdateCycle: (updates: {
    elapsedDays?: number;
    familySupport?: number;
    studentDays?: number;
    mealPrice?: number;
  }) => void;
  onRegenerateRecoveryCode: () => string | null;
  onUpdatePin: (newPin: string) => void;
}

export const DebriefTab: React.FC<DebriefTabProps> = ({
  profile,
  onSetTheme,
  onToggleDarkMode,
  onLogout,
  onUpdateCycle,
  onRegenerateRecoveryCode,
  onUpdatePin
}) => {
  const [showRecoveryCode, setShowRecoveryCode] = useState(false);
  const [copiedRecovery, setCopiedRecovery] = useState(false);
  const [pinDraft, setPinDraft] = useState(profile.pin || '');
  const [securityMsg, setSecurityMsg] = useState('');

  const isWorker = profile.role === 'worker';
  const theme = THEME_STYLES[profile.theme];
  const audit = analyzeEmotionAudit(profile.transactions, profile.role);
  const workerEval = isWorker ? evaluateWorkerCockpit(profile.workerConfig) : null;
  const studentEval = !isWorker ? evaluateStudentCockpit(profile.studentConfig) : null;

  const cardBg = profile.darkMode
    ? 'bg-slate-900 border-slate-700 text-white'
    : 'bg-white border-slate-900 text-slate-900';

  const handleCopyRecovery = () => {
    if (!profile.recoveryCode) return;
    navigator.clipboard?.writeText(profile.recoveryCode);
    setCopiedRecovery(true);
    window.setTimeout(() => setCopiedRecovery(false), 2000);
  };

  const handleRegenerateCode = () => {
    const next = onRegenerateRecoveryCode();
    if (next) {
      setShowRecoveryCode(true);
      setSecurityMsg('Kode pemulihan baru berhasil dibuat!');
    }
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinDraft.length > 0 && pinDraft.length < 4) {
      setSecurityMsg('PIN harus 4 angka atau kosongkan sama sekali.');
      return;
    }
    onUpdatePin(pinDraft);
    setSecurityMsg(pinDraft ? 'PIN 4 angka berhasil disimpan!' : 'PIN akun dinonaktifkan.');
  };

  return (
    <div className="space-y-4 pb-28 lg:pb-8 lg:grid lg:grid-cols-2 lg:gap-5 lg:space-y-0 lg:items-start">
      {/* Executive Debrief Card (Full Width di PC) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`lg:col-span-2 rounded-3xl border-2 border-slate-900 p-5 shadow-[4px_4px_0px_#0f172a] ${theme.badgeBg} text-slate-900`}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-extrabold uppercase bg-slate-900 text-white px-2.5 py-1 rounded-full inline-flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-yellow-300" /> Executive Debrief
          </span>
          <span className="text-xs font-extrabold">{profile.name}</span>
        </div>

        <h2 className="text-xl font-extrabold mt-1">
          {isWorker
            ? `Status Kalap: ${workerEval?.kalapLevel}`
            : `Runway Uang Saku: ${studentEval?.estimatedRunwayDays} Hari`}
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mt-3">
          <div className="bg-white/85 rounded-2xl p-3 border border-slate-900">
            <div className="text-[11px] font-bold text-slate-600">Total Transaksi</div>
            <div className="text-base font-extrabold">{profile.transactions.length}x</div>
          </div>
          <div className="bg-white/85 rounded-2xl p-3 border border-slate-900">
            <div className="text-[11px] font-bold text-slate-600">Pemicu Utama</div>
            <div className="text-sm font-extrabold truncate">{audit.topTag || '-'}</div>
          </div>
          <div className="bg-white/85 rounded-2xl p-3 border border-slate-900">
            <div className="text-[11px] font-bold text-slate-600">Tabungan / Celengan</div>
            <div className="text-sm font-extrabold">
              {formatRupiah(
                isWorker ? profile.workerConfig.pockets.savings : profile.studentConfig.pockets.savings
              )}
            </div>
          </div>
          <div className="bg-white/85 rounded-2xl p-3 border border-slate-900">
            <div className="text-[11px] font-bold text-slate-600">
              {isWorker ? 'Jatah Harian' : 'Batas Aman Harian'}
            </div>
            <div className="text-sm font-extrabold">
              {formatRupiah(isWorker ? workerEval?.dailyFuel || 0 : studentEval?.dailySafeLimit || 0)}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Kalibrasi Siklus */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className={`rounded-3xl border-2 p-4 shadow-[3px_3px_0px_#0f172a] ${cardBg} space-y-3`}
      >
        <h3 className="text-sm font-extrabold flex items-center gap-1.5">
          <Sliders className="w-4 h-4" /> Kalibrasi Siklus & Parameter
        </h3>

        {isWorker ? (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold mb-1">Hari Berjalan (1-29)</label>
              <input
                type="number"
                min={1}
                max={29}
                value={profile.workerConfig.elapsedDays}
                onChange={(e) =>
                  onUpdateCycle({ elapsedDays: Math.min(29, Math.max(1, Number(e.target.value) || 1)) })
                }
                className="w-full px-3 py-2 rounded-xl border-2 border-slate-900 text-xs font-extrabold bg-white text-slate-900"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">Pos Keluarga</label>
              <RupiahInput
                showPrefix
                value={profile.workerConfig.familySupport}
                onValueChange={(val) => onUpdateCycle({ familySupport: Math.max(0, val) })}
                placeholder="0"
                className="w-full pr-3 py-2 rounded-xl border-2 border-slate-900 text-xs font-extrabold bg-white text-slate-900"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold mb-1">Target Sisa Hari</label>
              <input
                type="number"
                min={1}
                max={60}
                value={profile.studentConfig.remainingDays}
                onChange={(e) =>
                  onUpdateCycle({ studentDays: Math.max(1, Number(e.target.value) || 1) })
                }
                className="w-full px-3 py-2 rounded-xl border-2 border-slate-900 text-xs font-extrabold bg-white text-slate-900"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">Patokan 1x Makan</label>
              <RupiahInput
                showPrefix
                value={profile.studentConfig.mealPriceBenchmark}
                onValueChange={(val) => onUpdateCycle({ mealPrice: Math.max(5000, val || 5000) })}
                placeholder="15.000"
                className="w-full pr-3 py-2 rounded-xl border-2 border-slate-900 text-xs font-extrabold bg-white text-slate-900"
              />
            </div>
          </div>
        )}
      </motion.div>

      {/* Tema & Tampilan */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className={`rounded-3xl border-2 p-4 shadow-[3px_3px_0px_#0f172a] ${cardBg} space-y-3`}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold flex items-center gap-1.5">
            <Palette className="w-4 h-4" /> Tema Aplikasi
          </h3>
          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={onToggleDarkMode}
            className="px-3 py-1.5 rounded-xl border-2 border-slate-900 bg-slate-100 text-slate-900 text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            {profile.darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {profile.darkMode ? 'Mode Terang' : 'Mode Gelap'}
          </motion.button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(THEME_STYLES) as ThemeId[]).map((id) => (
            <motion.button
              key={id}
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={() => onSetTheme(id)}
              className={`py-2 px-2 rounded-xl border-2 border-slate-900 text-xs font-extrabold ${
                THEME_STYLES[id].badgeBg
              } text-slate-900 ${profile.theme === id ? 'ring-2 ring-offset-2 ring-slate-900' : 'opacity-75'}`}
            >
              {THEME_STYLES[id].name}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Keamanan PIN & Kode Pemulihan */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className={`rounded-3xl border-2 p-4 shadow-[3px_3px_0px_#0f172a] ${cardBg} space-y-3`}
      >
        <h3 className="text-sm font-extrabold flex items-center gap-1.5">
          <KeyRound className="w-4 h-4 text-amber-500" /> Keamanan PIN & Kode Pemulihan
        </h3>

        <div className="p-3 rounded-2xl border-2 border-slate-900 bg-amber-50 dark:bg-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
              Kode Pemulihan Akun
            </span>
            <button
              type="button"
              onClick={() => setShowRecoveryCode(!showRecoveryCode)}
              className="text-[11px] font-extrabold underline inline-flex items-center gap-1 text-slate-700 dark:text-yellow-300"
            >
              {showRecoveryCode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showRecoveryCode ? 'Sembunyikan' : 'Tampilkan'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <code className="font-mono text-xs font-extrabold tracking-wider bg-white dark:bg-slate-900 text-slate-900 dark:text-yellow-300 px-2.5 py-1.5 rounded-xl border border-slate-900 flex-1">
              {showRecoveryCode ? profile.recoveryCode || 'BELUM-ADA' : 'INGET-••••-••••'}
            </code>
            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={handleCopyRecovery}
              className="px-2.5 py-1.5 rounded-xl border border-slate-900 bg-yellow-300 text-slate-900 text-xs font-extrabold inline-flex items-center gap-1"
            >
              {copiedRecovery ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedRecovery ? 'Tersalin' : 'Salin'}
            </motion.button>
            <motion.button
              whileTap={{ rotate: 180 }}
              type="button"
              onClick={handleRegenerateCode}
              title="Buat ulang kode pemulihan baru"
              className="p-1.5 rounded-xl border border-slate-900 bg-white text-slate-900"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </motion.button>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400">
            Simpan kode ini di catatan HP untuk mereset PIN jika suatu saat lupa.
          </p>
        </div>

        <form onSubmit={handleSavePin} className="flex items-end gap-2">
          <div className="flex-1">
            <label className="block text-[11px] font-bold mb-1">
              Atur / Ubah PIN 4 Angka (Kosongkan = Tanpa PIN)
            </label>
            <input
              type="password"
              maxLength={4}
              inputMode="numeric"
              placeholder="****"
              value={pinDraft}
              onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, ''))}
              className="w-full px-3 py-2 rounded-xl border-2 border-slate-900 text-xs font-extrabold bg-white text-slate-900"
            />
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            type="submit"
            className="px-4 py-2 rounded-xl border-2 border-slate-900 bg-emerald-400 text-slate-900 font-extrabold text-xs"
          >
            Simpan PIN
          </motion.button>
        </form>

        {securityMsg && <p className="text-xs font-bold text-emerald-600">{securityMsg}</p>}
      </motion.div>

      {/* Ekspor & Keluar Akun */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className={`rounded-3xl border-2 p-4 shadow-[3px_3px_0px_#0f172a] ${cardBg} space-y-2.5`}
      >
        <h3 className="text-sm font-extrabold mb-1">Laporan & Akun</h3>

        <motion.button
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={() => exportProfileTransactionsCsv(profile)}
          className="w-full py-2.5 px-3 rounded-2xl border-2 border-slate-900 bg-emerald-300 text-slate-900 font-extrabold text-xs inline-flex items-center justify-center gap-1.5"
        >
          <FileSpreadsheet className="w-4 h-4" /> Ekspor Catatan ke Excel / CSV
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={onLogout}
          className="w-full py-3 px-4 rounded-2xl border-2 border-slate-900 bg-rose-500 text-white font-extrabold text-xs inline-flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" /> Ganti Akun / Keluar ke Layar Login
        </motion.button>
      </motion.div>
    </div>
  );
};
