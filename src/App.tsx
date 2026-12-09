import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { Award, Check, Compass, Copy, KeyRound, LogOut, Plus, Radar, Target } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertModal } from './components/AlertModal';
import { AuditTab } from './components/AuditTab';
import { CockpitTab } from './components/CockpitTab';
import { DebriefTab } from './components/DebriefTab';
import { DreamTab } from './components/DreamTab';
import { LoginScreen } from './components/LoginScreen';
import { MenuEditorModal } from './components/MenuEditorModal';
import { QuickInputModal } from './components/QuickInputModal';
import { UndoToast } from './components/UndoToast';
import {
  FIRM_SLANG_WARNINGS,
  SUPPORTIVE_BREADWINNER_MESSAGES,
  THEME_STYLES
} from './constants/presets';
import { buildDreamDelayNudge } from './engine/nudges';
import { evaluateStudentCockpit } from './engine/studentEngine';
import { evaluateWorkerCockpit } from './engine/workerEngine';
import { useFinanceStore } from './store/useFinanceStore';
import {
  AlertState,
  PocketType,
  QuickShortcut,
  TabId,
  TransactionType,
  UndoToastState
} from './types/finance';

export default function App() {
  const store = useFinanceStore();
  const profile = store.activeProfile;
  const lenisRef = useRef<Lenis | null>(null);

  const [activeTab, setActiveTab] = useState<TabId>('cockpit');
  const [showInputModal, setShowInputModal] = useState(false);
  const [showMenuEditor, setShowMenuEditor] = useState(false);
  const [newAccountCodeModal, setNewAccountCodeModal] = useState<string | null>(null);
  const [copiedNewCode, setCopiedNewCode] = useState(false);

  const [alertState, setAlertState] = useState<AlertState>({
    visible: false,
    variant: 'warning',
    title: '',
    message: ''
  });

  const [undoToast, setUndoToast] = useState<UndoToastState>({
    visible: false,
    transactionId: '',
    label: '',
    amount: 0,
    secondsLeft: 7
  });

  // Inisialisasi Lenis Smooth Scroll
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const hasOpenModal =
    showInputModal || showMenuEditor || alertState.visible || Boolean(newAccountCodeModal);

  useEffect(() => {
    if (hasOpenModal) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [hasOpenModal]);

  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: false });
  }, [activeTab, profile?.id]);

  useEffect(() => {
    if (!undoToast.visible) return;
    if (undoToast.secondsLeft <= 0) {
      setUndoToast((prev) => ({ ...prev, visible: false }));
      return;
    }
    const timer = window.setTimeout(() => {
      setUndoToast((prev) => ({ ...prev, secondsLeft: prev.secondsLeft - 1 }));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [undoToast.visible, undoToast.secondsLeft]);

  if (!profile) {
    return (
      <LoginScreen
        profiles={store.profiles}
        onSelectProfile={(id) => {
          store.loginProfile(id);
          setActiveTab('cockpit');
        }}
        onCreateProfile={(input) => {
          const created = store.createProfile(input);
          setActiveTab('cockpit');
          if (created.recoveryCode) {
            setCopiedNewCode(false);
            setNewAccountCodeModal(created.recoveryCode);
          }
          return created;
        }}
        onResetDemos={store.resetDemoProfiles}
        onResetPinWithRecovery={store.resetProfilePinWithRecovery}
      />
    );
  }

  const theme = THEME_STYLES[profile.theme];

  const evaluatePostExpenseAlerts = (params: {
    pocket: PocketType;
    amount: number;
    emotionTag: string;
  }) => {
    if (profile.role === 'worker') {
      const nextWants =
        params.pocket === 'wants'
          ? Math.max(0, profile.workerConfig.pockets.wants - params.amount)
          : profile.workerConfig.pockets.wants;

      const evalAfter = evaluateWorkerCockpit({
        ...profile.workerConfig,
        pockets: {
          ...profile.workerConfig.pockets,
          wants: nextWants
        }
      });

      if (params.emotionTag === '#TulangPunggung') {
        const msg =
          SUPPORTIVE_BREADWINNER_MESSAGES[
            Math.floor(Math.random() * SUPPORTIVE_BREADWINNER_MESSAGES.length)
          ];
        setAlertState({
          visible: true,
          variant: 'empathy',
          title: 'Semangat Pejuang Keluarga 🤍',
          message: msg,
          subtext: `Sisa jatah harian pribadimu sekarang Rp${evalAfter.dailyFuel.toLocaleString('id-ID')}/hari.`
        });
        return;
      }

      if (evalAfter.isDanger && params.pocket === 'wants') {
        const warning =
          FIRM_SLANG_WARNINGS[Math.floor(Math.random() * FIRM_SLANG_WARNINGS.length)];
        const dreamSub = buildDreamDelayNudge(profile.dreamGoals[0], params.amount);
        setAlertState({
          visible: true,
          variant: 'warning',
          title: `Status: ${evalAfter.kalapLevel}`,
          message: warning,
          subtext: dreamSub || `Burn-Rate kamu naik ke ${evalAfter.burnRateIndex}x!`
        });
      }
    } else {
      const nextPockets = {
        ...profile.studentConfig.pockets,
        [params.pocket]: Math.max(0, profile.studentConfig.pockets[params.pocket] - params.amount)
      };

      const evalAfter = evaluateStudentCockpit({
        ...profile.studentConfig,
        pockets: nextPockets
      });

      const dreamSub =
        params.pocket === 'wants' ? buildDreamDelayNudge(profile.dreamGoals[0], params.amount) : null;

      if (evalAfter.isSurvivalMode) {
        const warning =
          FIRM_SLANG_WARNINGS[Math.floor(Math.random() * FIRM_SLANG_WARNINGS.length)];
        setAlertState({
          visible: true,
          variant: 'critical',
          title: 'SURVIVAL MODE AKTIF!',
          message: warning,
          subtext: [evalAfter.mealNudge, dreamSub].filter(Boolean).join(' ')
        });
      } else if (dreamSub) {
        setAlertState({
          visible: true,
          variant: 'warning',
          title: 'Target Impian Ikut Mundur',
          message: dreamSub
        });
      }
    }
  };

  const handleTransactionSubmit = (payload: {
    type: TransactionType;
    pocket: PocketType;
    amount: number;
    emotionTag: string;
    note: string;
    studentDaysForIncome?: number | 'uncertain';
  }) => {
    const created = store.recordTransaction(payload);
    if (!created) return;

    setUndoToast({
      visible: true,
      transactionId: created.id,
      label: created.note,
      amount: created.amount,
      secondsLeft: 7
    });

    if (payload.type === 'expense') {
      evaluatePostExpenseAlerts({
        pocket: payload.pocket,
        amount: payload.amount,
        emotionTag: payload.emotionTag
      });
    }
  };

  const handleQuickShortcut = (item: QuickShortcut) => {
    handleTransactionSubmit({
      type: 'expense',
      pocket: item.pocket,
      amount: item.amount,
      emotionTag: item.emotionTag,
      note: `${item.emoji} ${item.name}`
    });
  };

  const handleUndo = () => {
    if (undoToast.transactionId) {
      store.undoTransaction(undoToast.transactionId);
    }
    setUndoToast((prev) => ({ ...prev, visible: false }));
    setAlertState((prev) => ({ ...prev, visible: false }));
  };

  const navItems: { id: TabId; label: string; title: string; icon: React.ReactNode }[] = [
    { id: 'cockpit', label: 'Kokpit', title: 'Kokpit Keuangan', icon: <Compass className="w-4 h-4" /> },
    { id: 'audit', label: 'Audit', title: 'Audit Pengeluaran', icon: <Radar className="w-4 h-4" /> },
    { id: 'dream', label: 'Impian', title: 'Target Impian & Catatan', icon: <Target className="w-4 h-4" /> },
    { id: 'debrief', label: 'Debrief', title: 'Debrief & Pengaturan', icon: <Award className="w-4 h-4" /> }
  ];

  const activeNavMeta = navItems.find((n) => n.id === activeTab) || navItems[0];

  return (
    <div className={profile.darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-[#FFFDF7] dark:bg-slate-950 text-slate-900 dark:text-white transition-colors">
        {/* === SIDEBAR KHUSUS DESKTOP / PC (>= 1024px) === */}
        <aside className="hidden lg:flex lg:flex-col lg:justify-between lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 bg-white dark:bg-slate-900 border-r-2 border-slate-900 dark:border-slate-800 p-5 z-30">
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold tracking-tight">Inget Uang!!</h1>
              </div>
              <div className="flex items-center gap-2 mt-1.5">
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-slate-900 text-slate-900 ${theme.accentSoft}`}
                >
                  {profile.role === 'worker' ? 'PEKERJA' : 'PELAJAR'}
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 truncate">
                  {profile.name}
                </span>
              </div>
            </div>

            {/* Tombol Utama Catat Cepat di Sidebar */}
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96, x: 2, y: 2 }}
              type="button"
              onClick={() => setShowInputModal(true)}
              className={`w-full py-3 px-4 rounded-2xl border-2 border-slate-900 ${theme.primaryBg} text-slate-900 font-extrabold text-sm shadow-[3px_3px_0px_#0f172a] flex items-center justify-center gap-2`}
            >
              <Plus className="w-5 h-5 stroke-[2.75]" /> Catat Transaksi
            </motion.button>

            {/* Navigasi Vertikal Desktop */}
            <div className="space-y-1.5">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className="relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-extrabold text-left"
                  >
                    {isActive && (
                      <motion.div
                        layoutId="desktop-nav-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        className="absolute inset-0 bg-yellow-300 rounded-2xl border-2 border-slate-900 shadow-[2px_2px_0px_#0f172a]"
                      />
                    )}
                    <span
                      className={`relative z-10 flex items-center gap-3 ${
                        isActive ? 'text-slate-900' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={store.logoutProfile}
            className="w-full py-2.5 px-4 rounded-2xl border-2 border-slate-900 bg-slate-100 dark:bg-slate-800 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-slate-900 dark:text-white font-extrabold text-xs flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" /> Ganti Akun
          </motion.button>
        </aside>

        {/* === KONTEN UTAMA (Adaptif Mobile & Desktop) === */}
        <div className="lg:pl-64">
          <div className="max-w-md lg:max-w-5xl mx-auto px-4 lg:px-8 pt-4 lg:pt-7">
            {/* Header Mobile (< 1024px) */}
            <motion.header
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex lg:hidden items-center justify-between mb-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-extrabold tracking-tight">Inget Uang!!</h1>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-slate-900 text-slate-900 ${theme.accentSoft}`}
                  >
                    {profile.role === 'worker' ? 'PEKERJA' : 'PELAJAR'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Halo, {profile.name}
                </p>
              </div>

              <motion.button
                whileTap={{ scale: 0.94, x: 1, y: 1 }}
                type="button"
                onClick={store.logoutProfile}
                className="text-xs font-extrabold px-3 py-1.5 rounded-xl border-2 border-slate-900 bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-[2px_2px_0px_#0f172a]"
              >
                Ganti Akun
              </motion.button>
            </motion.header>

            {/* Header Desktop (>= 1024px) */}
            <div className="hidden lg:flex items-center justify-between mb-6 pb-4 border-b-2 border-slate-900/10 dark:border-slate-800">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">{activeNavMeta.title}</h2>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Halo {profile.name}, pantau kondisi dompetmu secara real-time di sini.
                </p>
              </div>
              <span className="text-xs font-extrabold px-3 py-1.5 rounded-xl border-2 border-slate-900 bg-white dark:bg-slate-900 shadow-[2px_2px_0px_#0f172a]">
                {profile.transactions.length} Transaksi Tercatat
              </span>
            </div>

            {/* Konten Tab Aktif */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                {activeTab === 'cockpit' && (
                  <div className="responsive-tab-host">
                    <CockpitTab
                      profile={profile}
                      onQuickShortcutClick={handleQuickShortcut}
                      onOpenMenuEditor={() => setShowMenuEditor(true)}
                    />
                  </div>
                )}
                {activeTab === 'audit' && (
                  <div className="responsive-tab-host">
                    <AuditTab profile={profile} />
                  </div>
                )}
                {activeTab === 'dream' && (
                  <DreamTab
                    profile={profile}
                    onAddDreamGoal={store.addDreamGoal}
                    onTopUpDreamGoal={store.topUpDreamGoal}
                    onAddDebt={store.addDebtRecord}
                    onToggleDebt={store.toggleDebtSettled}
                  />
                )}
                {activeTab === 'debrief' && (
                  <DebriefTab
                    profile={profile}
                    onSetTheme={store.setTheme}
                    onToggleDarkMode={store.toggleDarkMode}
                    onLogout={store.logoutProfile}
                    onUpdateCycle={store.updateCycleSettings}
                    onRegenerateRecoveryCode={store.regenerateRecoveryCode}
                    onUpdatePin={store.updateProfilePin}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Notifikasi BATAL */}
        <UndoToast
          toast={undoToast}
          onUndo={handleUndo}
          onDismiss={() => setUndoToast((prev) => ({ ...prev, visible: false }))}
        />

        {/* === BOTTOM NAVIGATION KHUSUS MOBILE (< 1024px) === */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t-2 border-slate-900">
          <div className="max-w-md mx-auto px-3 py-2 flex items-center justify-between">
            {navItems.slice(0, 2).map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className="relative flex flex-col items-center gap-0.5 px-3.5 py-1.5 rounded-xl text-[11px] font-extrabold"
                >
                  {isActive && (
                    <motion.div
                      layoutId="bottom-nav-pill"
                      transition={{ type: 'spring', stiffness: 480, damping: 32 }}
                      className="absolute inset-0 bg-yellow-300 rounded-xl border border-slate-900"
                    />
                  )}
                  <span className={`relative z-10 flex flex-col items-center gap-0.5 ${isActive ? 'text-slate-900' : 'text-slate-500'}`}>
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                </button>
              );
            })}

            <motion.button
              whileHover={{ scale: 1.07, rotate: 6 }}
              whileTap={{ scale: 0.9, rotate: -8 }}
              transition={{ type: 'spring', stiffness: 500, damping: 22 }}
              type="button"
              onClick={() => setShowInputModal(true)}
              aria-label="Catat Transaksi Cepat"
              className={`-mt-7 w-14 h-14 rounded-2xl border-2 border-slate-900 ${theme.primaryBg} text-slate-900 shadow-[3px_3px_0px_#0f172a] flex items-center justify-center`}
            >
              <Plus className="w-7 h-7 stroke-[2.75]" />
            </motion.button>

            {navItems.slice(2).map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className="relative flex flex-col items-center gap-0.5 px-3.5 py-1.5 rounded-xl text-[11px] font-extrabold"
                >
                  {isActive && (
                    <motion.div
                      layoutId="bottom-nav-pill"
                      transition={{ type: 'spring', stiffness: 480, damping: 32 }}
                      className="absolute inset-0 bg-yellow-300 rounded-xl border border-slate-900"
                    />
                  )}
                  <span className={`relative z-10 flex flex-col items-center gap-0.5 ${isActive ? 'text-slate-900' : 'text-slate-500'}`}>
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Modals */}
        <AnimatePresence>
          {showInputModal && (
            <QuickInputModal
              profile={profile}
              onClose={() => setShowInputModal(false)}
              onSubmitTransaction={handleTransactionSubmit}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showMenuEditor && (
            <MenuEditorModal
              role={profile.role}
              shortcuts={profile.shortcuts}
              onSave={store.saveShortcuts}
              onClose={() => setShowMenuEditor(false)}
            />
          )}
        </AnimatePresence>

        <AlertModal
          alert={alertState}
          onClose={() => setAlertState((prev) => ({ ...prev, visible: false }))}
        />

        {/* Modal Kode Pemulihan Saat Profil Baru Dibuat */}
        <AnimatePresence>
          {newAccountCodeModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/70 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.88, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 10 }}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                className="bg-[#FFFDF7] text-slate-900 border-2 border-slate-900 rounded-3xl p-5 w-full max-w-xs shadow-[5px_5px_0px_#0f172a] space-y-3"
              >
                <div className="inline-flex items-center gap-1.5 bg-yellow-300 px-3 py-1 rounded-full border border-slate-900 text-[11px] font-extrabold">
                  <KeyRound className="w-3.5 h-3.5" /> Simpan Kode Pemulihan
                </div>
                <h3 className="text-base font-extrabold">Profil Siap Dipakai!</h3>
                <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                  Catat atau salin kode pemulihan di bawah ini. Jika suatu saat kamu lupa PIN, kode ini dipakai untuk mereset PIN tanpa menghapus catatan keuanganmu.
                </p>

                <div className="p-3 rounded-2xl border-2 border-slate-900 bg-amber-100 flex items-center justify-between gap-2">
                  <span className="font-mono font-extrabold text-sm tracking-wider">
                    {newAccountCodeModal}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(newAccountCodeModal);
                      setCopiedNewCode(true);
                    }}
                    className="px-2.5 py-1.5 rounded-xl border border-slate-900 bg-white text-xs font-extrabold inline-flex items-center gap-1"
                  >
                    {copiedNewCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedNewCode ? 'Tersalin' : 'Salin'}
                  </button>
                </div>

                <motion.button
                  whileTap={{ scale: 0.96, x: 2, y: 2 }}
                  type="button"
                  onClick={() => setNewAccountCodeModal(null)}
                  className="w-full py-2.5 rounded-2xl border-2 border-slate-900 bg-emerald-400 font-extrabold text-xs shadow-[2px_2px_0px_#0f172a]"
                >
                  Sudah Disimpan, Mulai Pakai
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
