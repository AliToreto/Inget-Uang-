import React from 'react';
import { RotateCcw, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { UndoToastState } from '../types/finance';
import { formatRupiah } from '../utils/formatters';

interface UndoToastProps {
  toast: UndoToastState;
  onUndo: () => void;
  onDismiss: () => void;
}

export const UndoToast: React.FC<UndoToastProps> = ({ toast, onUndo, onDismiss }) => {
  return (
    <AnimatePresence>
      {toast.visible && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
          className="fixed bottom-20 lg:bottom-6 left-0 lg:left-64 right-0 z-40 px-4 pointer-events-none"
        >
          <div className="max-w-md mx-auto pointer-events-auto bg-slate-900 text-white border-2 border-slate-900 rounded-2xl p-3 shadow-[4px_4px_0px_#facc15] overflow-hidden">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold truncate">{toast.label}</p>
                <p className="text-[11px] font-bold text-yellow-300">
                  {formatRupiah(toast.amount)} • {toast.secondsLeft}d
                </p>
              </div>
              <motion.button
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={onUndo}
                className="px-3 py-1.5 rounded-xl bg-yellow-400 text-slate-900 font-extrabold text-xs inline-flex items-center gap-1 shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" /> BATAL
              </motion.button>
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Tutup notifikasi"
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-2 h-1 w-full bg-slate-700 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-yellow-400"
                initial={{ width: '100%' }}
                animate={{ width: `${(toast.secondsLeft / 7) * 100}%` }}
                transition={{ duration: 0.9, ease: 'linear' }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
