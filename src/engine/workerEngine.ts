import { WorkerConfig } from '../types/finance';

export interface WorkerEvaluation {
  remainingDays: number;
  dailyFuel: number;
  idealDailyFuel: number;
  burnRateIndex: number;
  kalapLevel: 'Kalem' | 'Aman' | 'Mulai Kalap' | 'KALAP!';
  kalapBadgeColor: string;
  projectedZeroDay: number;
  lockedTotal: number;
  totalLiquid: number;
  isDanger: boolean;
}

export function evaluateWorkerCockpit(config: WorkerConfig): WorkerEvaluation {
  const remainingDays = Math.max(1, config.cycleDays - config.elapsedDays);
  const dailyFuel = Math.max(0, Math.floor(config.pockets.wants / remainingDays));
  const idealDailyFuel = Math.max(1, Math.floor(config.initialWantsBudget / Math.max(1, config.cycleDays)));

  const spentWants = Math.max(0, config.initialWantsBudget - config.pockets.wants);
  const spentRatio = config.initialWantsBudget > 0 ? spentWants / config.initialWantsBudget : 0;
  const timeRatio = Math.max(0.05, config.elapsedDays / Math.max(1, config.cycleDays));

  const burnRateIndex = Number((spentRatio / timeRatio).toFixed(2));

  let kalapLevel: WorkerEvaluation['kalapLevel'] = 'Kalem';
  let kalapBadgeColor = 'bg-emerald-400 text-slate-900';

  if (burnRateIndex >= 1.35 || config.pockets.wants <= 0) {
    kalapLevel = 'KALAP!';
    kalapBadgeColor = 'bg-rose-500 text-white';
  } else if (burnRateIndex >= 1.05) {
    kalapLevel = 'Mulai Kalap';
    kalapBadgeColor = 'bg-amber-400 text-slate-900';
  } else if (burnRateIndex >= 0.75) {
    kalapLevel = 'Aman';
    kalapBadgeColor = 'bg-sky-300 text-slate-900';
  }

  const dailyBurnActual = config.elapsedDays > 0 ? spentWants / config.elapsedDays : idealDailyFuel;
  const projectedZeroDay =
    dailyBurnActual > 0
      ? Math.min(config.cycleDays + 10, Math.max(1, Math.round(config.initialWantsBudget / dailyBurnActual)))
      : config.cycleDays;

  const lockedTotal = config.fixedBills + config.familySupport;
  const totalLiquid = config.pockets.needs + config.pockets.wants;
  const isDanger = kalapLevel === 'Mulai Kalap' || kalapLevel === 'KALAP!';

  return {
    remainingDays,
    dailyFuel,
    idealDailyFuel,
    burnRateIndex,
    kalapLevel,
    kalapBadgeColor,
    projectedZeroDay,
    lockedTotal,
    totalLiquid,
    isDanger
  };
}

export function calculateWorkHours(amount: number, hourlyWage: number): string {
  if (!hourlyWage || hourlyWage <= 0) return '0,0 jam';
  const hours = amount / hourlyWage;
  return `${hours.toFixed(1).replace('.', ',')} jam`;
}
