import React, { useState } from 'react';
import { CheckCircle2, Circle, HandCoins, Plus, Target } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { DebtRecord, DreamGoal, UserProfile } from '../types/finance';
import { formatRupiah } from '../utils/formatters';
import { RupiahInput } from './RupiahInput';

interface DreamTabProps {
  profile: UserProfile;
  onAddDreamGoal: (goal: Omit<DreamGoal, 'id'>) => void;
  onTopUpDreamGoal: (goalId: string, amount: number) => void;
  onAddDebt: (debt: Omit<DebtRecord, 'id' | 'settled'>) => void;
  onToggleDebt: (debtId: string) => void;
}

export const DreamTab: React.FC<DreamTabProps> = ({
  profile,
  onAddDreamGoal,
  onTopUpDreamGoal,
  onAddDebt,
  onToggleDebt
}) => {
  const [showDreamForm, setShowDreamForm] = useState(false);
  const [title, setTitle] = useState('');
  const [emoji, setEmoji] = useState('🎯');
  const [targetAmount, setTargetAmount] = useState(1000000);
  const [dailySavingTarget, setDailySavingTarget] = useState(25000);
  const [topUpAmounts, setTopUpAmounts] = useState<Record<string, number>>({});

  const [showDebtForm, setShowDebtForm] = useState(false);
  const [person, setPerson] = useState('');
  const [debtAmount, setDebtAmount] = useState(0);
  const [debtKind, setDebtKind] = useState<'receivable' | 'payable'>('receivable');
  const [dueText, setDueText] = useState('Akhir bulan');

  const cardBg = profile.darkMode
    ? 'bg-slate-900 border-slate-700 text-white'
    : 'bg-white border-slate-900 text-slate-900';

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || targetAmount <= 0) return;
    onAddDreamGoal({
      title: title.trim(),
      emoji: emoji || '🎯',
      targetAmount,
      currentAmount: 0,
      dailySavingTarget: Math.max(5000, dailySavingTarget)
    });
    setTitle('');
    setTargetAmount(1000000);
    setShowDreamForm(false);
  };

  const handleCreateDebt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!person.trim() || debtAmount <= 0) return;
    onAddDebt({
      person: person.trim(),
      amount: debtAmount,
      kind: debtKind,
      dueText: dueText.trim() || '-'
    });
    setPerson('');
    setDebtAmount(0);
    setShowDebtForm(false);
  };

  return (
    <div className="space-y-4 pb-28 lg:pb-8 lg:grid lg:grid-cols-2 lg:gap-5 lg:space-y-0 lg:items-start">
      {/* Kolom Kiri: Target Impian */}
      <div className={`rounded-3xl border-2 p-4 lg:p-5 shadow-[3px_3px_0px_#0f172a] ${cardBg} space-y-3`}>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold flex items-center gap-1.5">
            <Target className="w-4 h-4 text-emerald-500" /> Target Impian
          </h2>
          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={() => setShowDreamForm((v) => !v)}
            className="px-3 py-1.5 rounded-xl border-2 border-slate-900 bg-yellow-300 text-slate-900 text-xs font-extrabold inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah
          </motion.button>
        </div>

        <AnimatePresence>
          {showDreamForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleCreateGoal}
              className="overflow-hidden p-3 rounded-2xl border-2 border-slate-900 bg-yellow-50 text-slate-900 space-y-2.5"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  value={emoji}
                  onChange={(e) => setEmoji(e.target.value)}
                  className="w-12 text-center py-2 rounded-xl border-2 border-slate-900 bg-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Contoh: Beli Laptop Baru"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl border-2 border-slate-900 bg-white text-xs font-bold"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-extrabold mb-1">Target Harga</label>
                  <RupiahInput
                    showPrefix
                    value={targetAmount}
                    onValueChange={setTargetAmount}
                    placeholder="1.000.000"
                    className="w-full pr-2 py-2 rounded-xl border-2 border-slate-900 bg-white text-xs font-extrabold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold mb-1">Nabung/Hari</label>
                  <RupiahInput
                    showPrefix
                    value={dailySavingTarget}
                    onValueChange={setDailySavingTarget}
                    placeholder="25.000"
                    className="w-full pr-2 py-2 rounded-xl border-2 border-slate-900 bg-white text-xs font-extrabold"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-xl border-2 border-slate-900 bg-emerald-400 font-extrabold text-xs"
              >
                Simpan Target
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {profile.dreamGoals.length === 0 ? (
          <p className="text-xs font-semibold text-slate-500 text-center py-4">
            Belum ada target impian. Yuk buat satu biar makin semangat nabung!
          </p>
        ) : (
          <div className="space-y-3">
            {profile.dreamGoals.map((goal, idx) => {
              const pct = Math.min(100, Math.round((goal.currentAmount / Math.max(1, goal.targetAmount)) * 100));
              const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
              const estDays = Math.ceil(remaining / Math.max(1, goal.dailySavingTarget));
              const draftTopUp = topUpAmounts[goal.id] || 0;

              return (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="p-3.5 rounded-2xl border-2 border-slate-900 bg-emerald-50/70 dark:bg-slate-800 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-extrabold text-sm">
                        {goal.emoji} {goal.title}
                      </div>
                      <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        {formatRupiah(goal.currentAmount)} / {formatRupiah(goal.targetAmount)}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full border border-slate-900 bg-emerald-300 text-slate-900 text-[11px] font-extrabold">
                      {pct}%
                    </span>
                  </div>

                  <div className="h-3 w-full rounded-full bg-white dark:bg-slate-950 border-2 border-slate-900 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.7, ease: 'easeOut' }}
                      className="h-full bg-emerald-400"
                    />
                  </div>

                  <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {remaining === 0
                      ? '🎉 Target tercapai!'
                      : `Estimasi tercapai dalam ±${estDays} hari (${formatRupiah(goal.dailySavingTarget)}/hari)`}
                  </div>

                  <div className="flex gap-2">
                    <div className="flex-1">
                      <RupiahInput
                        showPrefix
                        value={draftTopUp}
                        onValueChange={(val) =>
                          setTopUpAmounts((prev) => ({ ...prev, [goal.id]: val }))
                        }
                        placeholder="50.000"
                        className="w-full pr-2.5 py-1.5 rounded-xl border-2 border-slate-900 bg-white text-slate-900 text-xs font-extrabold"
                      />
                    </div>
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      type="button"
                      onClick={() => {
                        if (draftTopUp <= 0) return;
                        onTopUpDreamGoal(goal.id, draftTopUp);
                        setTopUpAmounts((prev) => ({ ...prev, [goal.id]: 0 }));
                      }}
                      className="px-3.5 py-1.5 rounded-xl border-2 border-slate-900 bg-yellow-300 text-slate-900 font-extrabold text-xs"
                    >
                      + Tabung
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Kolom Kanan: Catatan Hutang & Piutang */}
      <div className={`rounded-3xl border-2 p-4 lg:p-5 shadow-[3px_3px_0px_#0f172a] ${cardBg} space-y-3`}>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold flex items-center gap-1.5">
            <HandCoins className="w-4 h-4 text-amber-500" /> Catatan Talangan & Piutang
          </h2>
          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={() => setShowDebtForm((v) => !v)}
            className="px-3 py-1.5 rounded-xl border-2 border-slate-900 bg-sky-300 text-slate-900 text-xs font-extrabold inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Catat
          </motion.button>
        </div>

        <AnimatePresence>
          {showDebtForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleCreateDebt}
              className="overflow-hidden p-3 rounded-2xl border-2 border-slate-900 bg-sky-50 text-slate-900 space-y-2.5"
            >
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setDebtKind('receivable')}
                  className={`py-1.5 rounded-xl border-2 border-slate-900 text-xs font-extrabold ${
                    debtKind === 'receivable' ? 'bg-emerald-300' : 'bg-white'
                  }`}
                >
                  Teman Utang ke Aku
                </button>
                <button
                  type="button"
                  onClick={() => setDebtKind('payable')}
                  className={`py-1.5 rounded-xl border-2 border-slate-900 text-xs font-extrabold ${
                    debtKind === 'payable' ? 'bg-rose-300' : 'bg-white'
                  }`}
                >
                  Aku Utang ke Teman
                </button>
              </div>
              <input
                type="text"
                required
                placeholder="Nama orang"
                value={person}
                onChange={(e) => setPerson(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border-2 border-slate-900 bg-white text-xs font-bold"
              />
              <div className="grid grid-cols-2 gap-2">
                <RupiahInput
                  showPrefix
                  required
                  value={debtAmount}
                  onValueChange={setDebtAmount}
                  placeholder="50.000"
                  className="w-full pr-2 py-2 rounded-xl border-2 border-slate-900 bg-white text-xs font-extrabold"
                />
                <input
                  type="text"
                  placeholder="Jatuh tempo"
                  value={dueText}
                  onChange={(e) => setDueText(e.target.value)}
                  className="px-3 py-2 rounded-xl border-2 border-slate-900 bg-white text-xs font-bold"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-xl border-2 border-slate-900 bg-slate-900 text-white font-extrabold text-xs"
              >
                Simpan Catatan
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {profile.debts.length === 0 ? (
          <p className="text-xs font-semibold text-slate-500 text-center py-3">
            Bersih! Tidak ada catatan utang atau talangan.
          </p>
        ) : (
          <div className="space-y-2">
            {profile.debts.map((debt) => (
              <motion.button
                key={debt.id}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => onToggleDebt(debt.id)}
                className={`w-full text-left p-3 rounded-2xl border-2 border-slate-900 flex items-center justify-between gap-2 transition-opacity ${
                  debt.settled
                    ? 'opacity-55 bg-slate-100 dark:bg-slate-800'
                    : debt.kind === 'receivable'
                      ? 'bg-emerald-50 dark:bg-slate-800'
                      : 'bg-rose-50 dark:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {debt.settled ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400 shrink-0" />
                  )}
                  <div>
                    <div className={`text-xs font-extrabold ${debt.settled ? 'line-through' : ''}`}>
                      {debt.person}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500">
                      {debt.kind === 'receivable' ? 'Piutang' : 'Utang'} • {debt.dueText}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-extrabold">{formatRupiah(debt.amount)}</span>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
