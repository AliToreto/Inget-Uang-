import { EmotionTagItem, QuickShortcut, ThemeId, UserProfile, UserRole } from '../types/finance';

export const STORAGE_KEY = 'inget_uang_profiles_v3';

export const THEME_STYLES: Record<
  ThemeId,
  {
    name: string;
    primaryBg: string;
    primaryText: string;
    accentSoft: string;
    badgeBg: string;
  }
> = {
  yellow: {
    name: 'Kuning Kalap',
    primaryBg: 'bg-yellow-400 hover:bg-yellow-300',
    primaryText: 'text-slate-900',
    accentSoft: 'bg-yellow-100 text-slate-900',
    badgeBg: 'bg-yellow-400'
  },
  green: {
    name: 'Hijau Santuy',
    primaryBg: 'bg-emerald-400 hover:bg-emerald-300',
    primaryText: 'text-slate-900',
    accentSoft: 'bg-emerald-100 text-emerald-950',
    badgeBg: 'bg-emerald-400'
  },
  purple: {
    name: 'Ungu Nyala',
    primaryBg: 'bg-violet-400 hover:bg-violet-300',
    primaryText: 'text-slate-900',
    accentSoft: 'bg-violet-100 text-violet-950',
    badgeBg: 'bg-violet-400'
  }
};

export const WORKER_EMOTION_TAGS: EmotionTagItem[] = [
  { tag: '#StresKerja', label: 'Stres Kerja', emoji: '🤯' },
  { tag: '#TulangPunggung', label: 'Tulang Punggung', emoji: '🤍', isSupportive: true },
  { tag: '#SelfReward', label: 'Self Reward', emoji: '🎁' },
  { tag: '#SosialKantor', label: 'Sosial Kantor', emoji: '🍻' },
  { tag: '#NgopiKerja', label: 'Ngopi Kerja', emoji: '☕' },
  { tag: '#DiskonMalam', label: 'Diskon Malam', emoji: '🌙' },
  { tag: '#FOMO', label: 'FOMO Tren', emoji: '🔥' }
];

export const STUDENT_EMOTION_TAGS: EmotionTagItem[] = [
  { tag: '#LaparMata', label: 'Lapar Mata', emoji: '👀' },
  { tag: '#IkutTeman', label: 'Ikut Teman', emoji: '👯' },
  { tag: '#BebanTugas', label: 'Beban Tugas', emoji: '📚' },
  { tag: '#NongkrongKampus', label: 'Nongkrong Kampus', emoji: '🧋' },
  { tag: '#JajanKantin', label: 'Jajan Kantin', emoji: '🍢' },
  { tag: '#DiskonMalam', label: 'Diskon Malam', emoji: '🌙' }
];

export function getEmotionTagsByRole(role: UserRole): EmotionTagItem[] {
  return role === 'worker' ? WORKER_EMOTION_TAGS : STUDENT_EMOTION_TAGS;
}

export const DEFAULT_WORKER_SHORTCUTS: QuickShortcut[] = [
  { id: 'ws_1', emoji: '☕', name: 'Kopi Kerja', amount: 24000, pocket: 'wants', emotionTag: '#NgopiKerja' },
  { id: 'ws_2', emoji: '🛵', name: 'Ojol Pulang', amount: 18000, pocket: 'needs', emotionTag: '#StresKerja' },
  { id: 'ws_3', emoji: '🍱', name: 'Makan Siang', amount: 30000, pocket: 'needs', emotionTag: '#StresKerja' },
  { id: 'ws_4', emoji: '🤍', name: 'Kirim Rumah', amount: 150000, pocket: 'needs', emotionTag: '#TulangPunggung' }
];

export const DEFAULT_STUDENT_SHORTCUTS: QuickShortcut[] = [
  { id: 'ss_1', emoji: '🍛', name: 'Makan Warteg', amount: 15000, pocket: 'needs', emotionTag: '#JajanKantin' },
  { id: 'ss_2', emoji: '🧋', name: 'Es Boba / Kopi', amount: 22000, pocket: 'wants', emotionTag: '#NongkrongKampus' },
  { id: 'ss_3', emoji: '🍢', name: 'Jajan Sore', amount: 12000, pocket: 'wants', emotionTag: '#LaparMata' },
  { id: 'ss_4', emoji: '📄', name: 'Print Tugas', amount: 10000, pocket: 'needs', emotionTag: '#BebanTugas' }
];

export const FIRM_SLANG_WARNINGS: string[] = [
  'Woyy inget duit luu! Jatah harian udah mepet banget nih, rem dulu jajan impulsifnya!',
  'Heii duit sisa segini masih doyan jajan yaa? Coba tahan dulu sebelum tanggal tua makin perih!',
  'Hehh inget besok makan apaan kalo sekarang jajan banyak begini! Tarik napas, tutup keranjangnya dulu!'
];

export const SUPPORTIVE_BREADWINNER_MESSAGES: string[] = [
  'Keren banget udah selalu ada buat keluarga 🤍 Tapi inget, yang jaga keluarga juga butuh dijaga. Pelan-pelan atur napas sisa saldo buat dirimu sendiri ya.',
  'Terima kasih udah jadi sandaran keluarga 🤍 Pengeluaran ini mulia banget. Yuk pastiin pos kebutuhan harianmu sendiri tetap aman sampai gajian berikutnya.'
];

export const DEMO_PROFILES: UserProfile[] = [
  {
    id: 'demo_worker_budi',
    studentConfig: {
      allocationMode: 'fixed_days' as const,
      remainingDays: 7,
      avgDailySpend: 30000,
      mealPriceBenchmark: 15000,
      pockets: { needs: 0, wants: 0, savings: 0 }
    },
    name: 'Budi (Pekerja Umum)',
    role: 'worker',
    pin: '',
    isDemo: true,
    demoBadge: 'Demo Pekerja',
    theme: 'yellow',
    darkMode: false,
    workerConfig: {
      monthlyIncome: 7500000,
      fixedBills: 2500000,
      familySupport: 0,
      hourlyWage: 46875,
      cycleDays: 30,
      elapsedDays: 15,
      pockets: {
        needs: 1100000,
        wants: 680000,
        savings: 1500000
      },
      initialWantsBudget: 1500000
    },
    shortcuts: DEFAULT_WORKER_SHORTCUTS.slice(0, 3),
    transactions: [
      {
        id: 'tx_b1',
        type: 'expense',
        pocket: 'wants',
        amount: 340000,
        emotionTag: '#StresKerja',
        note: 'Kopi dan pesan makan lembur minggu ini',
        dateStr: '2026-12-01',
        timestamp: '2026-12-01T19:20:00Z'
      },
      {
        id: 'tx_b2',
        type: 'expense',
        pocket: 'wants',
        amount: 280000,
        emotionTag: '#SosialKantor',
        note: 'Nongkrong Jumat malam bareng tim',
        dateStr: '2026-12-02',
        timestamp: '2026-12-02T21:10:00Z'
      },
      {
        id: 'tx_b3',
        type: 'expense',
        pocket: 'wants',
        amount: 200000,
        emotionTag: '#DiskonMalam',
        note: 'Checkout keranjang tengah malam',
        dateStr: '2026-12-03',
        timestamp: '2026-12-03T11:05:00Z'
      }
    ],
    dreamGoals: [
      {
        id: 'dg_b1',
        title: 'Laptop Kerja Baru',
        emoji: '💻',
        targetAmount: 10000000,
        currentAmount: 3500000,
        dailySavingTarget: 50000
      }
    ],
    debts: [
      {
        id: 'db_b1',
        person: 'Andi Kantor',
        amount: 150000,
        kind: 'receivable',
        dueText: 'Janji transfer besok',
        settled: false
      }
    ]
  },
  {
    id: 'demo_worker_rani',
    studentConfig: {
      allocationMode: 'fixed_days' as const,
      remainingDays: 7,
      avgDailySpend: 30000,
      mealPriceBenchmark: 15000,
      pockets: { needs: 0, wants: 0, savings: 0 }
    },
    name: 'Rani (Pekerja Sandwich)',
    role: 'worker',
    pin: '',
    isDemo: true,
    demoBadge: 'Demo Sandwich',
    theme: 'green',
    darkMode: false,
    workerConfig: {
      monthlyIncome: 8000000,
      fixedBills: 2000000,
      familySupport: 2200000,
      hourlyWage: 50000,
      cycleDays: 30,
      elapsedDays: 16,
      pockets: {
        needs: 950000,
        wants: 520000,
        savings: 1000000
      },
      initialWantsBudget: 1200000
    },
    shortcuts: DEFAULT_WORKER_SHORTCUTS,
    transactions: [
      {
        id: 'tx_r1',
        type: 'expense',
        pocket: 'wants',
        amount: 450000,
        emotionTag: '#TulangPunggung',
        note: 'Tambahan biaya berobat dan vitamin orang tua',
        dateStr: '2026-12-01',
        timestamp: '2026-12-01T14:00:00Z'
      },
      {
        id: 'tx_r2',
        type: 'expense',
        pocket: 'wants',
        amount: 230000,
        emotionTag: '#NgopiKerja',
        note: 'Kopi dan makan siang cepat di kantor',
        dateStr: '2026-12-03',
        timestamp: '2026-12-03T13:15:00Z'
      }
    ],
    dreamGoals: [
      {
        id: 'dg_r1',
        title: 'Dana Darurat Keluarga',
        emoji: '🛡️',
        targetAmount: 15000000,
        currentAmount: 6000000,
        dailySavingTarget: 40000
      }
    ],
    debts: []
  },
  {
    id: 'demo_student_dika',
    workerConfig: {
      monthlyIncome: 0,
      fixedBills: 0,
      familySupport: 0,
      hourlyWage: 1000,
      cycleDays: 30,
      elapsedDays: 1,
      pockets: { needs: 0, wants: 0, savings: 0 },
      initialWantsBudget: 100000
    },
    name: 'Dika (Pelajar / Mahasiswa)',
    role: 'student',
    pin: '',
    isDemo: true,
    demoBadge: 'Demo Pelajar',
    theme: 'purple',
    darkMode: false,
    studentConfig: {
      allocationMode: 'uncertain',
      remainingDays: 7,
      avgDailySpend: 35000,
      mealPriceBenchmark: 15000,
      pockets: {
        needs: 95000,
        wants: 48000,
        savings: 80000
      }
    },
    shortcuts: DEFAULT_STUDENT_SHORTCUTS,
    transactions: [
      {
        id: 'tx_d1',
        type: 'expense',
        pocket: 'wants',
        amount: 32000,
        emotionTag: '#NongkrongKampus',
        note: 'Es kopi susu dan cemilan bareng teman kelas',
        dateStr: '2026-12-02',
        timestamp: '2026-12-02T16:30:00Z'
      },
      {
        id: 'tx_d2',
        type: 'expense',
        pocket: 'needs',
        amount: 15000,
        emotionTag: '#JajanKantin',
        note: 'Nasi ayam kantin kampus',
        dateStr: '2026-12-03',
        timestamp: '2026-12-03T12:15:00Z'
      }
    ],
    dreamGoals: [
      {
        id: 'dg_d1',
        title: 'TWS Bluetooth',
        emoji: '🎧',
        targetAmount: 350000,
        currentAmount: 140000,
        dailySavingTarget: 10000
      }
    ],
    debts: [
      {
        id: 'db_d1',
        person: 'Raka Sekelas',
        amount: 25000,
        kind: 'receivable',
        dueText: 'Talangan parkir dan es teh',
        settled: false
      }
    ]
  }
];
