import React from 'react';
import {
  AlertTriangle,
  Clock,
  Flame,
  HeartHandshake,
  Pencil,
  ShieldAlert,
  Sparkles,
  Utensils,
  Wallet
} from 'lucide-react';
import { THEME_STYLES } from '../constants/presets';
import { evaluateStudentCockpit } from '../engine/studentEngine';
import { calculateWorkHours, evaluateWorkerCockpit } from '../engine/workerEngine';
import { QuickShortcut, UserProfile } from '../types/finance';
import { formatRupiah, formatShortRupiah } from '../utils/formatters';

interface CockpitTabProps {
  profile: UserProfile;
  onQuickShortcutClick: (item: QuickShortcut) => void;
  onOpenMenuEditor: () => void;
}

export const CockpitTab: React.FC<CockpitTabProps> = ({
  profile,
  onQuickShortcutClick,
  onOpenMenuEditor
}) => {
  const theme = THEME_STYLES[profile.theme];
  const isWorker = profile.role === 'worker';
  const cardBg = profile.darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-900 text-slate-900';
  const subText = profile.darkMode ? 'text-slate-400' : 'text-slate-600';

  const workerEval = isWorker ? evaluateWorkerCockpit(profile.workerConfig) : null;
  const studentEval = !isWorker ? evaluateStudentCockpit(profile.studentConfig) : null;

  return (
    <div className="space-y-4 pb-28">
      {/* Kartu Navigasi Utama */}
      {isWorker && workerEval ? (
        <div
          className={`rounded-3xl border-2 border-slate-900 p-5 shadow-[4px_4px_0px_#0f172a] ${
            workerEval.isDanger ? 'bg-amber-300 text-slate-900' : `${theme.badgeBg} text-slate-900`
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider bg-slate-900 text-white px-2.5 py-1 rounded-full">
              Jatah Jajan Hari Ini
            </span>
            <span
              className={`text-xs font-extrabold px-2.5 py-1 rounded-full border border-slate-900 ${workerEval.kalapBadgeColor}`}
            >
              {workerEval.kalapLevel}
            </span>
          </div>

          <div className="text-3xl font-extrabold tracking-tight my-1">
            {formatRupiah(workerEval.dailyFuel)}
            <span className="text-sm font-bold opacity-80"> / hari</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-bold mt-2 text-slate-900">
            <span className="inline-flex items-center gap-1 bg-white/75 px-2.5 py-1 rounded-xl border border-slate-900/20">
              <Clock className="w-3.5 h-3.5" />
              Setara {calculateWorkHours(workerEval.dailyFuel, profile.workerConfig.hourlyWage)} kerja
            </span>
            <span className="inline-flex items-center gap-1 bg-white/75 px-2.5 py-1 rounded-xl border border-slate-900/20">
              <Flame className="w-3.5 h-3.5" />
              Burn-Rate {workerEval.burnRateIndex}x ({workerEval.remainingDays} hari lagi)
            </span>
          </div>

          {workerEval.projectedZeroDay < profile.workerConfig.cycleDays && (
            <div className="mt-3 bg-slate-900 text-yellow-300 text-xs font-bold px-3 py-2 rounded-2xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>
                Proyeksi Zero-Day: anggaran jajan bisa habis di hari ke-{workerEval.projectedZeroDay} kalau laju ini lanjut.
              </span>
            </div>
          )}
        </div>
      ) : (
        studentEval && (
          <div
            className={`rounded-3xl border-2 border-slate-900 p-5 shadow-[4px_4px_0px_#0f172a] ${
              studentEval.isSurvivalMode ? 'bg-rose-500 text-white' : `${theme.badgeBg} text-slate-900`
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider bg-slate-900 text-white px-2.5 py-1 rounded-full">
                {studentEval.isSurvivalMode ? 'SURVIVAL MODE AKTIF' : 'Daya Tahan Uang Saku'}
              </span>
              <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-white text-slate-900 border border-slate-900">
                {profile.studentConfig.allocationMode === 'fixed_days' ? 'Target Hari' : 'Auto Runway'}
              </span>
            </div>

            <div className="text-3xl font-extrabold tracking-tight my-1">
              Bertahan {studentEval.estimatedRunwayDays} Hari
            </div>
            <p className="text-xs font-bold opacity-90">
              Batas aman belanja: {formatRupiah(studentEval.dailySafeLimit)} / hari
            </p>

            {/* Pengingat Porsi Makan HANYA muncul jika saldo menipis */}
            {studentEval.mealNudge && (
              <div className="mt-3 bg-slate-900 text-yellow-300 text-xs font-bold px-3 py-2.5 rounded-2xl flex items-center gap-2">
                <Utensils className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{studentEval.mealNudge}</span>
              </div>
            )}
          </div>
        )
      )}

      {/* Ringkasan Kantong */}
      <div className={`rounded-3xl border-2 p-4 shadow-[3px_3px_0px_#0f172a] ${cardBg}`}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-extrabold flex items-center gap-1.5">
            <Wallet className="w-4 h-4" /> Kompartemen Saldo
          </h2>
          {isWorker && profile.workerConfig.familySupport > 0 && (
            <span className="text-[11px] font-extrabold bg-emerald-200 text-slate-900 px-2 py-0.5 rounded-lg border border-slate-900 inline-flex items-center gap-1">
              <HeartHandshake className="w-3 h-3" /> Pos Keluarga Terkunci
            </span>
          )}
        </div>

        {isWorker ? (
          <div className="grid grid-cols-3 gap-2">
            <div className="p-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-sky-50 dark:bg-slate-800">
              <div className="text-[11px] font-bold text-slate-500">Operasional</div>
              <div className="text-xs font-extrabold mt-0.5 text-slate-900 dark:text-white">
                {formatShortRupiah(profile.workerConfig.pockets.needs)}
              </div>
            </div>
            <div className="p-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-amber-50 dark:bg-slate-800">
              <div className="text-[11px] font-bold text-slate-500">Bahan Bakar</div>
              <div className="text-xs font-extrabold mt-0.5 text-slate-900 dark:text-white">
                {formatShortRupiah(profile.workerConfig.pockets.wants)}
              </div>
            </div>
            <div className="p-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-emerald-50 dark:bg-slate-800">
              <div className="text-[11px] font-bold text-slate-500">Tabungan</div>
              <div className="text-xs font-extrabold mt-0.5 text-slate-900 dark:text-white">
                {formatShortRupiah(profile.workerConfig.pockets.savings)}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            <div className="p-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-sky-50 dark:bg-slate-800">
              <div className="text-[11px] font-bold text-slate-500">Makan/Kampus</div>
              <div className="text-xs font-extrabold mt-0.5 text-slate-900 dark:text-white">
                {formatShortRupiah(profile.studentConfig.pockets.needs)}
              </div>
            </div>
            <div className="p-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-amber-50 dark:bg-slate-800">
              <div className="text-[11px] font-bold text-slate-500">Jajan Bebas</div>
              <div className="text-xs font-extrabold mt-0.5 text-slate-900 dark:text-white">
                {formatShortRupiah(profile.studentConfig.pockets.wants)}
              </div>
            </div>
            <div className="p-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-emerald-50 dark:bg-slate-800">
              <div className="text-[11px] font-bold text-slate-500">Celengan</div>
              <div className="text-xs font-extrabold mt-0.5 text-slate-900 dark:text-white">
                {formatShortRupiah(profile.studentConfig.pockets.savings)}
              </div>
            </div>
          </div>
        )}

        {isWorker && profile.workerConfig.familySupport > 0 && (
          <div className="mt-2.5 pt-2.5 border-t border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-between text-xs">
            <span className={subText}>Pos Kiriman Keluarga (Aman Terkunci)</span>
            <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
              {formatRupiah(profile.workerConfig.familySupport)}
            </span>
          </div>
        )}
      </div>

      {/* Catat Cepat 1 Ketukan + Tombol Atur Menu */}
      <div className={`rounded-3xl border-2 p-4 shadow-[3px_3px_0px_#0f172a] ${cardBg}`}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-extrabold flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" /> Catat Cepat (1 Ketukan)
          </h2>
          <button
            type="button"
            onClick={onOpenMenuEditor}
            className="text-xs font-extrabold px-2.5 py-1 rounded-xl border border-slate-900 bg-slate-100 hover:bg-yellow-200 text-slate-900 inline-flex items-center gap-1"
          >
            <Pencil className="w-3 h-3" /> Atur Menu
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {profile.shortcuts.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onQuickShortcutClick(item)}
              className="text-left p-3 rounded-2xl border-2 border-slate-900 bg-amber-50/70 dark:bg-slate-800 hover:bg-yellow-200 dark:hover:bg-slate-700 active:scale-[0.98] transition-all flex items-center gap-2.5"
            >
              <span className="text-2xl">{item.emoji}</span>
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate">{item.name}</div>
                <div className="text-xs font-bold text-rose-600 dark:text-rose-400">
                  -{formatShortRupiah(item.amount)}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Riwayat Transaksi Terbaru */}
      <div className={`rounded-3xl border-2 p-4 shadow-[3px_3px_0px_#0f172a] ${cardBg}`}>
        <h2 className="text-sm font-extrabold mb-3">Jejak Transaksi Terakhir</h2>
        {profile.transactions.length === 0 ? (
          <p className={`text-xs font-semibold text-center py-6 ${subText}`}>
            Belum ada catatan transaksi. Tekan tombol + di bawah buat mulai mencatat!
          </p>
        ) : (
          <div className="space-y-2.5">
            {profile.transactions.slice(0, 8).map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between p-2.5 rounded-2xl border border-slate-200 dark:border-slate-700"
              >
                <div className="min-w-0 pr-2">
                  <div className="text-xs font-extrabold truncate">{tx.note}</div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {tx.emotionTag}
                    </span>
                    <span className={`text-[10px] font-semibold ${subText}`}>{tx.dateStr}</span>
                  </div>
                </div>
                <div
                  className={`text-xs font-extrabold whitespace-nowrap ${
                    tx.type === 'expense'
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {tx.type === 'expense' ? '-' : '+'}
                  {formatRupiah(tx.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
