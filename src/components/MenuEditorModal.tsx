import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { motion } from 'motion/react';
import { QuickShortcut, UserRole } from '../types/finance';
import { RupiahInput } from './RupiahInput';

interface MenuEditorModalProps {
  role: UserRole;
  shortcuts: QuickShortcut[];
  onSave: (shortcuts: QuickShortcut[]) => void;
  onClose: () => void;
}

export const MenuEditorModal: React.FC<MenuEditorModalProps> = ({
  role,
  shortcuts,
  onSave,
  onClose
}) => {
  const [items, setItems] = useState<QuickShortcut[]>(shortcuts);

  const updateItem = (id: string, patch: Partial<QuickShortcut>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `sc_${Date.now()}`,
        emoji: '🍜',
        name: 'Menu Baru',
        amount: 20000,
        pocket: 'wants',
        emotionTag: role === 'worker' ? '#SelfReward' : '#JajanKantin'
      }
    ]);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(items.filter((it) => it.name.trim() && it.amount > 0));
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
        className="w-full max-w-md max-h-[88vh] overflow-y-auto bg-[#FFFDF7] text-slate-900 border-t-2 sm:border-2 border-slate-900 rounded-t-3xl sm:rounded-3xl p-5 shadow-[0_-4px_0px_#0f172a]"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-extrabold">Atur Tombol Cepat</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl border-2 border-slate-900 bg-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-3 rounded-2xl border-2 border-slate-900 bg-white space-y-2"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.emoji}
                  onChange={(e) => updateItem(item.id, { emoji: e.target.value })}
                  className="w-12 text-center py-1.5 rounded-xl border-2 border-slate-900 text-base"
                />
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) => updateItem(item.id, { name: e.target.value })}
                  placeholder="Nama menu"
                  className="flex-1 px-2.5 py-1.5 rounded-xl border-2 border-slate-900 text-xs font-extrabold"
                />
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="p-2 rounded-xl border-2 border-slate-900 bg-rose-100 text-rose-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <RupiahInput
                  showPrefix
                  value={item.amount}
                  onValueChange={(val) => updateItem(item.id, { amount: val })}
                  placeholder="15.000"
                  className="w-full pr-2.5 py-1.5 rounded-xl border-2 border-slate-900 text-xs font-extrabold bg-white"
                />
                <select
                  value={item.pocket}
                  onChange={(e) =>
                    updateItem(item.id, { pocket: e.target.value as 'needs' | 'wants' })
                  }
                  className="px-2.5 py-1.5 rounded-xl border-2 border-slate-900 text-xs font-extrabold bg-white"
                >
                  <option value="needs">Kebutuhan</option>
                  <option value="wants">Keinginan</option>
                </select>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addItem}
            className="w-full py-2.5 rounded-2xl border-2 border-dashed border-slate-900 bg-yellow-50 text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Tambah Tombol Cepat
          </button>

          <motion.button
            whileTap={{ scale: 0.97, x: 2, y: 2 }}
            type="submit"
            className="w-full py-3 rounded-2xl border-2 border-slate-900 bg-emerald-400 font-extrabold text-sm shadow-[3px_3px_0px_#0f172a]"
          >
            Simpan Perubahan
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
};
