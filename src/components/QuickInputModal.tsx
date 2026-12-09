import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, X } from 'lucide-react';
import { motion } from 'motion/react';
import { PocketType, TransactionType, UserProfile } from '../types/finance';
import { RupiahInput } from './RupiahInput';

interface QuickInputModalProps {
  profile: UserProfile;
  onClose: () => void;
  onSubmitTransaction: (payload: {
    type: TransactionType;
    pocket: PocketType;
    amount: number;
    emotionTag: string;
    note: string;
    studentDaysForIncome?: number | 'uncertain';
  }) => void;
}

const WORKER_EXPENSE_TAGS = [
  { tag: '#WajibBayar', label: 'Wajib', emoji: '🧾' },
  { tag: '#NgopiCantik', label: 'Ngopi', emoji: '☕' },
  { tag: '#SelfReward', label: 'Self Reward', emoji: '🎁' },
  { tag: '#LaparMata', label: 'Lapar Mata', emoji: '👀' },
  { tag: '#BiarWaras', label: 'Biar Waras', emoji: '🧘' },
  { tag: '#TulangPunggung', label: 'Keluarga', emoji: '🤍' }
];

const STUDENT_EXPENSE_TAGS = [
  { tag: '#MakanWajib', label: 'Makan', emoji: '🍛' },
  { tag: '#JajanKantin', label: 'Jajan', emoji: '🍡' },
  { tag: '#Nongkrong', label: 'Nongkrong', emoji: '🧋' },
  { tag: '#TugasKuliah', label: 'Tugas', emoji: '📚' },
  { tag: '#FOMO', label: 'FOMO', emoji: '🔥' },
  { tag: '#NabungTipis', label: 'Tabung', emoji: '🪙' }
];

const INCOME_TAGS = [
  { tag: '#Gajian', label: 'Gajian', emoji: '💸' },
  { tag: '#UangSaku', label: 'Uang Saku', emoji: '🎒' },
  { tag: '#BonusCuan', label: 'Bonus', emoji: '✨' },
  { tag: '#SideHustle', label: 'Sampingan', emoji: '🚀' }
];

const QUICK_NOMINALS = [15000, 25000, 50000, 100000];

export const QuickInputModal: React.FC<QuickInputModalProps> = ({
  profile,
  onClose,
  onSubmitTransaction
}) => {
  const isWorker = profile.role === 'worker';
  const [type, setType] = useState<TransactionType>('expense');
  const [pocket, setPocket] = useState<PocketType>('wants');
  const [amount, setAmount] = useState<number>(0);
  const [emotionTag, setEmotionTag] = useState<string>(
    isWorker ? WORKER_EXPENSE_TAGS[1].tag : STUDENT_EXPENSE_TAGS[0].tag
  );
  const [note, setNote] = useState('');
  const [studentIncomeDays, setStudentIncomeDays] = useState<number | 'uncertain'>(7);

  const activeTags =
    type === 'income'
      ? INCOME_TAGS
      : isWorker
        ? WORKER_EXPENSE_TAGS
        : STUDENT_EXPENSE_TAGS;

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    if (nextType === 'income') {
      setEmotionTag(isWorker ? '#Gajian' : '#UangSaku');
    } else {
      setEmotionTag(isWorker ? WORKER_EXPENSE_TAGS[1].tag : STUDENT_EXPENSE_TAGS[0].tag);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) return;

    onSubmitTransaction({
      type,
      pocket,
      amount,
      emotionTag,
      note,
      studentDaysForIncome: !isWorker && type === 'income' ? studentIncomeDays : undefined
    });
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-slate-900/65 backdrop-blur-[2px] z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        data-lenis-prevent
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-[#FFFDF7] text-slate-900 border-t-2 sm:border-2 border-slate-900 rounded-t-3xl sm:rounded-3xl p-5 shadow-[0_-4px_0px_#0f172a] sm:shadow-[5px_5px_0px_#0f172a]"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-extrabold">Catat Cepat</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl border-2 border-slate-900 bg-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Toggle Pengeluaran / Pemasukan dengan Sliding Pill */}
          <div className="grid grid-cols-2 p-1 bg-slate-200 rounded-2xl border-2 border-slate-900 relative">
            {(['expense', 'income'] as const).map((tab) => {
              const active = type === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => handleTypeSwitch(tab)}
                  className="relative py-2 rounded-xl text-xs font-extrabold z-10 flex items-center justify-center gap-1.5"
                >
                  {active && (
                    <motion.div
                      layoutId="txTypePill"
                      transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                      className={`absolute inset-0 rounded-xl border-2 border-slate-900 ${
                        tab === 'expense' ? 'bg-rose-400' : 'bg-emerald-400'
                      }`}
                    />
                  )}
                  <span className={`relative z-10 flex items-center gap-1 ${active ? 'text-slate-900' : 'text-slate-600'}`}>
                    {tab === 'expense' ? (
                      <>
                        <ArrowUpRight className="w-4 h-4" /> Pengeluaran
                      </>
                    ) : (
                      <>
                        <ArrowDownLeft className="w-4 h-4" /> Pemasukan
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Input Nominal dengan Auto Titik Ribuan */}
          <div>
            <label className="block text-xs font-extrabold mb-1">Nominal</label>
            <RupiahInput
              showPrefix
              autoFocus
              required
              value={amount}
              onValueChange={setAmount}
              placeholder="15.000"
              className="w-full pr-4 py-3 rounded-2xl border-2 border-slate-900 bg-white text-2xl font-extrabold tracking-tight focus:outline-none focus:bg-yellow-50"
            />
            <div className="grid grid-cols-4 gap-1.5 mt-2">
              {QUICK_NOMINALS.map((val) => (
                <motion.button
                  key={val}
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  onClick={() => setAmount((prev) => prev + val)}
                  className="py-1.5 rounded-xl border-2 border-slate-900 bg-yellow-100 hover:bg-yellow-300 text-[11px] font-extrabold"
                >
                  +{(val / 1000).toLocaleString('id-ID')}rb
                </motion.button>
              ))}
            </div>
          </div>

          {/* Pilihan Kantong */}
          {!(type === 'income' && !isWorker) && (
            <div>
              <label className="block text-xs font-extrabold mb-1.5">Pos Kantong</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'needs' as const, label: 'Kebutuhan' },
                  { id: 'wants' as const, label: 'Keinginan' },
                  { id: 'savings' as const, label: 'Tabungan' }
                ].map((p) => (
                  <motion.button
                    key={p.id}
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={() => setPocket(p.id)}
                    className={`py-2 px-2 rounded-xl border-2 border-slate-900 text-xs font-extrabold ${
                      pocket === p.id ? 'bg-slate-900 text-yellow-300' : 'bg-white text-slate-900'
                    }`}
                  >
                    {p.label}
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* Durasi Uang Saku Pelajar saat Pemasukan */}
          {!isWorker && type === 'income' && (
            <div className="bg-violet-50 border-2 border-slate-900 rounded-2xl p-3">
              <label className="block text-xs font-extrabold mb-1.5">
                Pemasukan ini untuk berapa hari ke depan?
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: '7 Hr', val: 7 as const },
                  { label: '14 Hr', val: 14 as const },
                  { label: '30 Hr', val: 30 as const },
                  { label: 'Gak Pasti', val: 'uncertain' as const }
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setStudentIncomeDays(opt.val)}
                    className={`py-1.5 rounded-xl border-2 border-slate-900 text-[11px] font-extrabold ${
                      studentIncomeDays === opt.val ? 'bg-slate-900 text-white' : 'bg-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tag Emosi */}
          <div>
            <label className="block text-xs font-extrabold mb-1.5">Tag / Alasan</label>
            <div className="flex flex-wrap gap-1.5">
              {activeTags.map((item) => (
                <motion.button
                  key={item.tag}
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  onClick={() => setEmotionTag(item.tag)}
                  className={`px-2.5 py-1.5 rounded-xl border-2 border-slate-900 text-xs font-extrabold ${
                    emotionTag === item.tag ? 'bg-yellow-300 shadow-[2px_2px_0px_#0f172a]' : 'bg-white'
                  }`}
                >
                  {item.emoji} {item.label}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Catatan Singkat */}
          <div>
            <label className="block text-xs font-extrabold mb-1">Catatan Singkat (Opsional)</label>
            <input
              type="text"
              placeholder={type === 'expense' ? 'Contoh: Kopi susu gula aren' : 'Contoh: Kiriman ortu'}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-900 bg-white text-sm font-bold"
            />
          </div>

          <motion.button
            whileTap={{ scale: 0.97, x: 2, y: 2 }}
            type="submit"
            disabled={amount <= 0}
            className="w-full py-3.5 rounded-2xl border-2 border-slate-900 bg-emerald-400 disabled:opacity-50 text-slate-900 font-extrabold text-sm shadow-[3px_3px_0px_#0f172a]"
          >
            Simpan Transaksi
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
};
