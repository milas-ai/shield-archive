export interface CrystalEstimatorInput {
  targetDateStr: string;
  currentCrystals: number;
  timelineReward: number;
  teamBattleReward: number;
  otherworldlyReward: number;
  currentCheckinDay: number;
}

export interface CrystalEstimationResult {
  days: number;
  dailyBaseTotal: number;
  thursdayExtraTotal: number;
  timelineTotal: number;
  zombieTotal: number;
  teamBattleTotal: number;
  otherworldlyTotal: number;
  monthlyCheckinTotal: number;
  totalGained: number;
  finalCrystalCount: number;
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const BASE_TBA_DATE = new Date(2026, 6, 16);
const BASE_OWB_DATE = new Date(2026, 6, 18);
const SATURDAY = 6
const THURSDAY = 4

const parseLocalDate = (dateStr: string): Date => {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const estimateCrystals = (
  input: CrystalEstimatorInput
): { result?: CrystalEstimationResult; error?: string } => {
  if (!input.targetDateStr) {
    return { error: 'Please select a target date.' };
  }

  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetDate = parseLocalDate(input.targetDateStr);

  if (isNaN(targetDate.getTime())) {
    return { error: 'Invalid date format. Please use YYYY-MM-DD.' };
  }

  if (targetDate <= startDate) {
    return { error: "I'm not a time machine!" };
  }

  const days = Math.round((targetDate.getTime() - startDate.getTime()) / MS_PER_DAY);

  let dailyBaseTotal = 0;
  let thursdayExtraTotal = 0;
  let timelineTotal = 0;
  let zombieTotal = 0;
  let teamBattleTotal = 0;
  let otherworldlyTotal = 0;
  let monthlyCheckinTotal = 0;

  for (let i = 1; i <= days; i++) {
    const currentDay = new Date(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate() + i
    );
    const weekday = currentDay.getDay();

    dailyBaseTotal += 25;

    if (weekday === THURSDAY) {
      thursdayExtraTotal += 30;
      timelineTotal += input.timelineReward;

      const daysSinceTBA = Math.round(
        (currentDay.getTime() - BASE_TBA_DATE.getTime()) / MS_PER_DAY
      );
      if (daysSinceTBA % 14 === 0) {
        teamBattleTotal += input.teamBattleReward;
      }
    }

    if (weekday === SATURDAY) {
      zombieTotal += 20;
    }

    const daysSinceOWB = Math.round(
      (currentDay.getTime() - BASE_OWB_DATE.getTime()) / MS_PER_DAY
    );
    if (daysSinceOWB > 0 && daysSinceOWB % 56 === 0) {
      otherworldlyTotal += input.otherworldlyReward;
    }

    const checkinPosition = (input.currentCheckinDay + i) % 28;
    if (checkinPosition === 10 || checkinPosition === 18 || checkinPosition === 24) {
      monthlyCheckinTotal += 100;
    }
  }

  const totalGained =
    dailyBaseTotal +
    thursdayExtraTotal +
    timelineTotal +
    zombieTotal +
    teamBattleTotal +
    otherworldlyTotal +
    monthlyCheckinTotal;

  return {
    result: {
      days,
      dailyBaseTotal,
      thursdayExtraTotal,
      timelineTotal,
      zombieTotal,
      teamBattleTotal,
      otherworldlyTotal,
      monthlyCheckinTotal,
      totalGained,
      finalCrystalCount: input.currentCrystals + totalGained,
    },
  };
};