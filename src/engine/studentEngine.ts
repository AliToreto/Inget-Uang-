import { StudentConfig } from '../types/finance';

export interface StudentEvaluation {
  totalSpendable: number;
  dailySafeLimit: number;
  estimatedRunwayDays: number;
  isSurvivalMode: boolean;
  remainingMeals: number;
  mealNudge: string | null;
}

export function evaluateStudentCockpit(config: StudentConfig): StudentEvaluation {
  const totalSpendable = Math.max(0, config.pockets.needs + config.pockets.wants);
  const mealPrice = Math.max(5000, config.mealPriceBenchmark || 15000);

  let estimatedRunwayDays = 0;
  let dailySafeLimit = 0;

  if (config.allocationMode === 'fixed_days' && config.remainingDays > 0) {
    estimatedRunwayDays = config.remainingDays;
    dailySafeLimit = Math.floor(totalSpendable / config.remainingDays);
  } else {
    const baselineSpend = config.avgDailySpend > 0 ? config.avgDailySpend : mealPrice * 2;
    estimatedRunwayDays = Math.max(0, Math.floor(totalSpendable / baselineSpend));
    dailySafeLimit = Math.floor(baselineSpend);
  }

  // Aturan kontekstual: Konversi Porsi Makan HANYA muncul jika saldo menipis (<= 3 hari atau jatah < 2x makan)
  const isSurvivalMode = estimatedRunwayDays <= 3 || dailySafeLimit < mealPrice * 2;
  const remainingMeals = Math.floor(totalSpendable / mealPrice);

  const mealNudge = isSurvivalMode
    ? `Saldo menipis: sisa uangmu setara ${remainingMeals}x porsi makan (estimasi bertahan ${estimatedRunwayDays} hari).`
    : null;

  return {
    totalSpendable,
    dailySafeLimit,
    estimatedRunwayDays,
    isSurvivalMode,
    remainingMeals,
    mealNudge
  };
}
