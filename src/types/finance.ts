export type UserRole = 'worker' | 'student';
export type ThemeId = 'yellow' | 'green' | 'purple';
export type PocketType = 'needs' | 'wants' | 'savings';
export type TransactionType = 'expense' | 'income';
export type StudentAllocationMode = 'fixed_days' | 'uncertain';
export type TabId = 'cockpit' | 'audit' | 'dream' | 'debrief';

export interface EmotionTagItem {
  tag: string;
    label: string;
      emoji: string;
        isSupportive?: boolean;
        }

        export interface QuickShortcut {
          id: string;
            emoji: string;
              name: string;
                amount: number;
                  pocket: Exclude<PocketType, 'savings'>;
                    emotionTag: string;
                    }

                    export interface Transaction {
                      id: string;
                        type: TransactionType;
                          pocket: PocketType;
                            amount: number;
                              emotionTag: string;
                                note: string;
                                  dateStr: string;
                                    timestamp: string;
                                    }

                                    export interface DreamGoal {
                                      id: string;
                                        title: string;
                                          emoji: string;
                                            targetAmount: number;
                                              currentAmount: number;
                                                dailySavingTarget: number;
                                                }

                                                export interface DebtRecord {
                                                  id: string;
                                                    person: string;
                                                      amount: number;
                                                        kind: 'receivable' | 'payable';
                                                          dueText: string;
                                                            settled: boolean;
                                                            }

                                                            export interface WorkerConfig {
                                                              monthlyIncome: number;
                                                                fixedBills: number;
                                                                  familySupport: number;
                                                                    hourlyWage: number;
                                                                      cycleDays: number;
                                                                        elapsedDays: number;
                                                                          pockets: {
                                                                              needs: number;
                                                                                  wants: number;
                                                                                      savings: number;
                                                                                        };
                                                                                          initialWantsBudget: number;
                                                                                          }

                                                                                          export interface StudentConfig {
                                                                                            allocationMode: StudentAllocationMode;
                                                                                              remainingDays: number;
                                                                                                avgDailySpend: number;
                                                                                                  mealPriceBenchmark: number;
                                                                                                    pockets: {
                                                                                                        needs: number;
                                                                                                            wants: number;
                                                                                                                savings: number;
                                                                                                                  };
                                                                                                                  }

                                                                                                                  export interface UserProfile {
                                                                                                                    id: string;
                                                                                                                      name: string;
                                                                                                                        role: UserRole;
                                                                                                                          pin: string;
                                                                                                                            recoveryCode?: string;
                                                                                                                              isDemo?: boolean;
                                                                                                                                demoBadge?: string;
                                                                                                                                  theme: ThemeId;
                                                                                                                                    darkMode: boolean;
                                                                                                                                      workerConfig: WorkerConfig;
                                                                                                                                        studentConfig: StudentConfig;
                                                                                                                                          shortcuts: QuickShortcut[];
                                                                                                                                            transactions: Transaction[];
                                                                                                                                              dreamGoals: DreamGoal[];
                                                                                                                                                debts: DebtRecord[];
                                                                                                                                                }

                                                                                                                                                export interface AlertState {
                                                                                                                                                  visible: boolean;
                                                                                                                                                    variant: 'warning' | 'empathy' | 'critical';
                                                                                                                                                      title: string;
                                                                                                                                                        message: string;
                                                                                                                                                          subtext?: string;
                                                                                                                                                          }

                                                                                                                                                          export interface UndoToastState {
                                                                                                                                                            visible: boolean;
                                                                                                                                                              transactionId: string;
                                                                                                                                                                label: string;
                                                                                                                                                                  amount: number;
                                                                                                                                                                    secondsLeft: number;
                                                                                                                                                                    }
