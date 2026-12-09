import { UserProfile } from '../types/finance';

export function downloadProfileBackupJson(profile: UserProfile): void {
  const payload = {
    app: 'Inget Uang!!',
    version: '3.0',
    exportedAt: new Date().toISOString(),
    profile
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = profile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.href = url;
  link.download = `backup-inget-uang-${safeName}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseProfileBackupJson(rawText: string): UserProfile | null {
  try {
    const parsed = JSON.parse(rawText);
    const candidate = parsed?.profile ? parsed.profile : parsed;
    if (
      candidate &&
      typeof candidate.name === 'string' &&
      (candidate.role === 'worker' || candidate.role === 'student') &&
      Array.isArray(candidate.transactions)
    ) {
      return {
        ...candidate,
        id: `restored_${Date.now()}`,
        isDemo: false
      };
    }
    return null;
  } catch {
    return null;
  }
}
