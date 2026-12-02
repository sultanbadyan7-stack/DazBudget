export type PageId =
  | 'dashboard'
  | 'expenses'
  | 'income'
  | 'goals'
  | 'installments'
  | 'subscriptions'
  | 'categories'
  | 'reports'
  | 'settings';

export type TransactionType = 'expense' | 'income';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  date: string; // YYYY-MM-DD
  categoryId: string;
  description: string;
  createdAt: string;
  sourceRef?: string; // e.g. installment payment or subscription payment reference
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  targetDate?: string; // YYYY-MM-DD
  createdAt: string;
  completedAt?: string;
}

export interface SavingsContribution {
  id: string;
  goalId: string;
  goalName?: string; // preserved snapshot for read-only history if goal is later deleted
  amount: number; // positive = set aside (deducted from balance), negative = taken back (returned to balance)
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  isDefault: boolean;
}

export interface InstallmentPayment {
  number: number;
  dueDate: string; // YYYY-MM-DD
  status: 'paid' | 'remaining';
  paidAt?: string;
}

export interface Installment {
  id: string;
  name: string;
  totalAmount: number;
  count: number;
  monthlyAmount: number;
  startDate: string; // YYYY-MM-DD
  payments: InstallmentPayment[];
}

export type BillingCycle = 'monthly' | 'yearly';
export type SubscriptionStatus = 'active' | 'paused';

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  cycle: BillingCycle;
  nextDueDate: string; // YYYY-MM-DD
  status: SubscriptionStatus;
}

export type CurrencyCode = 'SAR' | 'AED' | 'EGP' | 'KWD' | 'JOD' | 'USD' | 'EUR';
export type DateFormatPattern = 'YYYY-MM-DD' | 'DD/MM/YYYY' | 'DD-MM-YYYY' | 'D MMMM YYYY';
export type ThemeMode = 'light' | 'dark';

export interface AppSettings {
  currency: CurrencyCode;
  dateFormat: DateFormatPattern;
  theme?: ThemeMode;
}

export interface AppState {
  transactions: Transaction[];
  categories: Category[];
  installments: Installment[];
  subscriptions: Subscription[];
  goals: SavingsGoal[];
  savingsContributions: SavingsContribution[];
  settings: AppSettings;
}

export interface BannerMessage {
  type: 'success' | 'error';
  text: string;
}
