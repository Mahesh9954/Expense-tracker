export type TransactionType = 'income' | 'expense';

export type Category =
  | 'food'
  | 'transport'
  | 'shopping'
  | 'entertainment'
  | 'health'
  | 'salary'
  | 'freelance'
  | 'investment'
  | 'utilities'
  | 'education'
  | 'travel'
  | 'other';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  description: string;
  date: string; // ISO string
  note?: string;
}

export interface Budget {
  category: Category;
  limit: number;
  period: 'monthly' | 'weekly';
}

export interface DailyStats {
  income: number;
  expense: number;
  balance: number;
}

export type AppPage = 'dashboard' | 'transactions' | 'analytics' | 'budget' | 'goals' | 'settings';
