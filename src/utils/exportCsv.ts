import { UserProfile } from '../types/finance';

export function exportProfileTransactionsCsv(profile: UserProfile): void {
  const headers = ['Tanggal', 'Tipe', 'Kantong', 'Nominal (Rp)', 'Tag Emosi', 'Catatan'];
  const rows = profile.transactions.map((tx) => [
    tx.dateStr,
    tx.type === 'expense' ? 'Pengeluaran' : 'Pemasukan',
    tx.pocket === 'needs' ? 'Kebutuhan' : tx.pocket === 'wants' ? 'Keinginan/Jajan' : 'Tabungan',
    String(tx.amount),
    tx.emotionTag,
    `"${(tx.note || '').replace(/"/g, '""')}"`
  ]);

  const csvContent =
    'data:text/csv;charset=utf-8,' +
    [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  const safeName = profile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `inget-uang-${safeName}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
