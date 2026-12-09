import React from 'react';
import { Calendar, HeartHandshake, Radar } from 'lucide-react';
import { getEmotionTagsByRole } from '../constants/presets';
import { analyzeEmotionAudit } from '../engine/nudges';
import { calculateWorkHours } from '../engine/workerEngine';
import { UserProfile } from '../types/finance';
import { formatRupiah } from '../utils/formatters';

interface AuditTabProps {
  profile: UserProfile;
}

export const AuditTab: React.FC<AuditTabProps> = ({ profile }) => {
  const isWorker = profile.role === 'worker';
  const roleTags = getEmotionTagsByRole(profile.role);
  const audit = analyzeEmotionAudit(profile.transactions, profile.role);

  const cardBg = profile.darkMode
    ? 'bg-slate-900 border-slate-700 text-white'
    : 'bg-white border-slate-900 text-slate-900';

  // Kalender 14 hari terakhir
  const last14Days = Array.from({ length: 14 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - idx));
    const iso = d.toISOString().slice(0, 10);
    const daySpend = profile.transactions
      .filter((t) => t.type === 'expense' && t.dateStr === iso)
      .reduce((acc, cur) => acc + cur.amount, 0);
    return {
      dayNum: d.getDate(),
      iso,
      spend: daySpend
    };
  });

  return (
    <div className="space-y-4 pb-28">
      {/* Diagnosis Utama */}
      <div
        className={`rounded-3xl border-2 border-slate-900 p-5 shadow-[4px_4px_0px_#0f172a] ${
          audit.isBreadwinnerDominant ? 'bg-emerald-300 text-slate-900' : 'bg-yellow-300 text-slate-900'
        }`}
      >
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase mb-1">
          {audit.isBreadwinnerDominant ? (
            <HeartHandshake className="w-4 h-4" />
          ) : (
            <Radar className="w-4 h-4" />
          )}
          <span>Radar Perilaku ({isWorker ? 'Khusus Pekerja' : 'Khusus Pelajar'})</span>
        </div>
        <h2 className="text-lg font-extrabold">{audit.diagnosisTitle}</h2>
        <p className="text-xs font-semibold mt-1 leading-relaxed">{audit.diagnosisDescription}</p>
      </div>

      {/* Breakdown Tag Emosi Terpisah */}
      <div className={`rounded-3xl border-2 p-4 shadow-[3px_3px_0px_#0f172a] ${cardBg}`}>
        <h3 className="text-sm font-extrabold mb-3">
          Peta Pemicu Emosi ({isWorker ? 'Mode Pekerja' : 'Mode Pelajar'})
        </h3>

        {audit.items.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            Belum ada data pengeluaran untuk diaudit.
          </p>
        ) : (
          <div className="space-y-3">
            {audit.items.map((item) => {
              const meta = roleTags.find((t) => t.tag === item.tag);
              const isBreadwinner = item.tag === '#TulangPunggung';
              return (
                <div key={item.tag} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span>
                      {meta?.emoji || '🏷️'} {item.tag} ({item.count}x)
                    </span>
                    <span>
                      {formatRupiah(item.total)} ({item.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-900">
                    <div
                      className={`h-full ${isBreadwinner ? 'bg-emerald-400' : 'bg-amber-400'}`}
                      style={{ width: `${Math.min(100, item.percentage)}%` }}
                    />
                  </div>
                  {isWorker && (
                    <div className="text-[11px] font-semibold text-slate-500">
                      Setara {calculateWorkHours(item.total, profile.workerConfig.hourlyWage)} waktu kerja
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Kalender Kalap 14 Hari */}
      <div className={`rounded-3xl border-2 p-4 shadow-[3px_3px_0px_#0f172a] ${cardBg}`}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-extrabold flex items-center gap-1.5">
            <Calendar className="w-4 h-4" /> Ritme 14 Hari Terakhir
          </h3>
          <span className="text-[11px] font-bold text-slate-500">Hijau = No-Spend</span>
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {last14Days.map((d) => {
            let tone = 'bg-emerald-200 text-slate-900';
            if (d.spend > 150000) tone = 'bg-rose-500 text-white';
            else if (d.spend > 40000) tone = 'bg-amber-300 text-slate-900';
            else if (d.spend > 0) tone = 'bg-sky-200 text-slate-900';

            return (
              <div
                key={d.iso}
                className={`p-2 rounded-xl border border-slate-900 text-center ${tone}`}
                title={`${d.iso}: ${formatRupiah(d.spend)}`}
              >
                <div className="text-xs font-extrabold">{d.dayNum}</div>
                <div className="text-[9px] font-bold mt-0.5">
                  {d.spend === 0 ? '0' : `${Math.round(d.spend / 1000)}k`}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
