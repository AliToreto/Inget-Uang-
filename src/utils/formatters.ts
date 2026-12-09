export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const prefix = safe < 0 ? '-Rp' : 'Rp';
  return prefix + Math.abs(safe).toLocaleString('id-ID');
}

export function formatShortRupiah(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1000000) {
    return `Rp${(amount / 1000000).toFixed(1).replace('.0', '')}jt`;
  }
  if (abs >= 1000) {
    return `Rp${Math.round(amount / 1000)}rb`;
  }
  return formatRupiah(amount);
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
