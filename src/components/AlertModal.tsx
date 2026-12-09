import React from 'react';
import { AlertTriangle, HeartHandshake, Siren } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertState } from '../types/finance';

interface AlertModalProps {
  alert: AlertState;
  onClose: () => void;
}

export const AlertModal: React.FC<AlertModalProps> = ({ alert, onClose }) => {
  const isEmpathy = alert.variant === 'empathy';
  const isCritical = alert.variant === 'critical';

  const headerBg = isEmpathy
    ? 'bg-emerald-300'
    : isCritical
      ? 'bg-rose-400 text-white'
      : 'bg-yellow-300';

  return (
    <AnimatePresence>
      {alert.visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 bg-slate-900/65 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.86, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 12 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="bg-[#FFFDF7] text-slate-900 border-2 border-slate-900 rounded-3xl w-full max-w-xs overflow-hidden shadow-[5px_5px_0px_#0f172a]"
          >
            <div className={`px-5 py-3.5 border-b-2 border-slate-900 flex items-center gap-2 ${headerBg}`}>
              <motion.div
                initial={{ rotate: -15, scale: 0.8 }}
                animate={{ rotate: [0, -10, 10, 0], scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                {isEmpathy ? (
                  <HeartHandshake className="w-5 h-5" />
                ) : isCritical ? (
                  <Siren className="w-5 h-5" />
                ) : (
                  <AlertTriangle className="w-5 h-5" />
                )}
              </motion.div>
              <h3 className="font-extrabold text-sm tracking-tight">{alert.title}</h3>
            </div>

            <div className="p-5 space-y-3">
              <p className="text-sm font-bold leading-relaxed text-slate-800">{alert.message}</p>
              {alert.subtext && (
                <p className="text-xs font-semibold text-slate-600 bg-slate-100 border border-slate-900 rounded-xl p-2.5">
                  {alert.subtext}
                </p>
              )}

              <motion.button
                whileTap={{ scale: 0.96, x: 2, y: 2 }}
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-2xl border-2 border-slate-900 bg-slate-900 text-white font-extrabold text-xs shadow-[2px_2px_0px_#facc15]"
              >
                Oke, Mengerti!
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
