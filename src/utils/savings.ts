import { AppState, SavingsContribution, SavingsGoal, Transaction } from '../types';

export function getGoalSavedAmount(
  goalId: string,
  contributions: SavingsContribution[]
): number {
  const sum = contributions
    .filter((c) => c.goalId === goalId)
    .reduce((acc, c) => acc + c.amount, 0);
  return Math.max(0, Math.round(sum * 100) / 100);
}

export function getTotalSavedInGoals(
  goals: SavingsGoal[],
  contributions: SavingsContribution[]
): number {
  const sum = goals.reduce(
    (acc, goal) => acc + getGoalSavedAmount(goal.id, contributions),
    0
  );
  return Math.round(sum * 100) / 100;
}

export function getTotalNetContributions(contributions: SavingsContribution[]): number {
  const sum = contributions.reduce((acc, c) => acc + c.amount, 0);
  return Math.round(sum * 100) / 100;
}

export function computeAvailableBalance(
  transactions: Transaction[],
  contributions: SavingsContribution[]
): number {
  const totalIn = transactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalOut = transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const netContrib = getTotalNetContributions(contributions);
  return Math.round((totalIn - totalOut - netContrib) * 100) / 100;
}

export function computeStateAvailableBalance(state: AppState): number {
  return computeAvailableBalance(state.transactions, state.savingsContributions ?? []);
}

export function getGoalProgressPercent(savedAmount: number, targetAmount: number): number {
  if (targetAmount <= 0) return 0;
  return Math.min(100, Math.round((savedAmount / targetAmount) * 100));
}

export function isGoalCompleted(goal: SavingsGoal, savedAmount: number): boolean {
  return savedAmount >= goal.targetAmount && goal.targetAmount > 0;
}

export function getContributionLabel(
  contribution: SavingsContribution,
  goals: SavingsGoal[]
): string {
  const goalName =
    goals.find((g) => g.id === contribution.goalId)?.name ??
    contribution.goalName ??
    'هدف';
  return contribution.amount >= 0 ? `ادخار: ${goalName}` : `استرجاع من: ${goalName}`;
}

export function sortGoalsForDisplay(
  goals: SavingsGoal[],
  contributions: SavingsContribution[]
): { goal: SavingsGoal; savedAmount: number; pct: number; completed: boolean }[] {
  return goals
    .map((goal) => {
      const savedAmount = getGoalSavedAmount(goal.id, contributions);
      const completed = isGoalCompleted(goal, savedAmount);
      const pct = getGoalProgressPercent(savedAmount, goal.targetAmount);
      return { goal, savedAmount, pct, completed };
    })
    .sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      if (!a.completed) {
        // Active goals: closest to completion first
        const ratioA = a.goal.targetAmount > 0 ? a.savedAmount / a.goal.targetAmount : 0;
        const ratioB = b.goal.targetAmount > 0 ? b.savedAmount / b.goal.targetAmount : 0;
        if (ratioB !== ratioA) return ratioB - ratioA;
        return b.goal.createdAt.localeCompare(a.goal.createdAt);
      }
      return (b.goal.completedAt ?? b.goal.createdAt).localeCompare(
        a.goal.completedAt ?? a.goal.createdAt
      );
    });
}
