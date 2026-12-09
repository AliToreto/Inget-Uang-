import { DreamGoal, Transaction, UserRole } from '../types/finance';
import { formatRupiah } from '../utils/formatters';

export function buildDreamDelayNudge(
  activeGoal: DreamGoal | undefined,
  wantExpenseAmount: number
): string | null {
  if (!activeGoal || wantExpenseAmount <= 0 || activeGoal.dailySavingTarget <= 0) {
    return null;
  }
  const delayedDays = Math.max(1, Math.ceil(wantExpenseAmount / activeGoal.dailySavingTarget));
  return `Jajan ${formatRupiah(wantExpenseAmount)} ini bikin target "${activeGoal.title}" mundur sekitar ${delayedDays} hari.`;
}

export interface EmotionAuditSummary {
  items: Array<{
    tag: string;
    total: number;
    count: number;
    percentage: number;
  }>;
  totalTracked: number;
  topTag: string | null;
  isBreadwinnerDominant: boolean;
  diagnosisTitle: string;
  diagnosisDescription: string;
}

export function analyzeEmotionAudit(
  transactions: Transaction[],
  role: UserRole
): EmotionAuditSummary {
  const expenses = transactions.filter((t) => t.type === 'expense');
  const map = new Map<string, { total: number; count: number }>();

  let totalTracked = 0;
  for (const tx of expenses) {
    totalTracked += tx.amount;
    const prev = map.get(tx.emotionTag) || { total: 0, count: 0 };
    map.set(tx.emotionTag, { total: prev.total + tx.amount, count: prev.count + 1 });
  }

  const items = Array.from(map.entries())
    .map(([tag, info]) => ({
      tag,
      total: info.total,
      count: info.count,
      percentage: totalTracked > 0 ? Math.round((info.total / totalTracked) * 100) : 0
    }))
    .sort((a, b) => b.total - a.total);

  const top = items[0] || null;
  const isBreadwinnerDominant = role === 'worker' && top?.tag === '#TulangPunggung';

  if (!top) {
    return {
      items: [],
      totalTracked: 0,
      topTag: null,
      isBreadwinnerDominant: false,
      diagnosisTitle: 'Belum Ada Jejak Emosi',
      diagnosisDescription: 'Catat pengeluaran pertamamu supaya radar pemicu belanja mulai membaca polamu.'
    };
  }

  if (isBreadwinnerDominant) {
    return {
      items,
      totalTracked,
      topTag: top.tag,
      isBreadwinnerDominant: true,
      diagnosisTitle: 'Beban Tanggungan Utama 🤍',
      diagnosisDescription:
        'Pengeluaran terbesarmu dipakai untuk menopang keluarga. Kamu hebat banget udah berjuang sejauh ini, tetap sisihkan ruang napas buat kebutuhanmu sendiri ya.'
    };
  }

  return {
    items,
    totalTracked,
    topTag: top.tag,
    isBreadwinnerDominant: false,
    diagnosisTitle: `Pemicu Terbesar: ${top.tag}`,
    diagnosisDescription: `${top.percentage}% pengeluaranmu dipicu oleh ${top.tag}. Coba kasih jeda 15 menit sebelum checkout atau jajan di momen ini.`
  };
}
