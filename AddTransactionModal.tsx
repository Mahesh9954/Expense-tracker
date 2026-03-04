import { Transaction, DailyStats, Category } from '../types';

export const getCategoryEmoji = (category: Category): string => {
  const map: Record<Category, string> = {
    food: '🍔',
    transport: '🚗',
    shopping: '🛍️',
    entertainment: '🎮',
    health: '💊',
    salary: '💰',
    freelance: '💼',
    investment: '📈',
    utilities: '⚡',
    education: '📚',
    travel: '✈️',
    other: '✨',
  };
  return map[category] || '✨';
};

export const getCategoryLabel = (category: Category): string => {
  const map: Record<Category, string> = {
    food: 'Food & Dining',
    transport: 'Transport',
    shopping: 'Shopping',
    entertainment: 'Entertainment',
    health: 'Health',
    salary: 'Salary',
    freelance: 'Freelance',
    investment: 'Investment',
    utilities: 'Utilities',
    education: 'Education',
    travel: 'Travel',
    other: 'Other',
  };
  return map[category] || 'Other';
};

export const getCategoryColor = (category: Category): string => {
  const map: Record<Category, string> = {
    food: '#f97316',
    transport: '#6366f1',
    shopping: '#ec4899',
    entertainment: '#8b5cf6',
    health: '#10b981',
    salary: '#22c55e',
    freelance: '#3b82f6',
    investment: '#f59e0b',
    utilities: '#06b6d4',
    education: '#a855f7',
    travel: '#14b8a6',
    other: '#94a3b8',
  };
  return map[category] || '#94a3b8';
};

export const getDailyStats = (transactions: Transaction[], dateStr: string): DailyStats => {
  const dayTxns = transactions.filter((t) => t.date.startsWith(dateStr));
  const income = dayTxns.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = dayTxns.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  return { income, expense, balance: income - expense };
};

export const getTotalStats = (transactions: Transaction[]) => {
  const income = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  return { income, expense, balance: income - expense };
};

export const getRangeStats = (transactions: Transaction[], from: string, to: string) => {
  const filtered = transactions.filter((t) => {
    const d = t.date.split('T')[0];
    return d >= from && d <= to;
  });
  const income = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const byCategory: Record<string, number> = {};
  filtered.forEach((t) => {
    byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
  });
  return { income, expense, balance: income - expense, transactions: filtered, byCategory };
};

export const getYesterdayDateStr = (): string => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
};

export const getTodayDateStr = (): string => {
  return new Date().toISOString().split('T')[0];
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
};

export const formatTime = (isoString: string): string => {
  return new Date(isoString).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatDate = (isoString: string): string => {
  return new Date(isoString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const formatDateShort = (dateStr: string): string => {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
};

export const guessCategory = (text: string): Category => {
  const lower = text.toLowerCase();
  if (/food|eat|lunch|dinner|breakfast|burger|pizza|coffee|cafe|restaurant|snack|meal|grocery/.test(lower)) return 'food';
  if (/uber|lyft|taxi|bus|train|metro|transport|gas|fuel|car|ride|commute/.test(lower)) return 'transport';
  if (/shop|mall|amazon|buy|purchase|cloth|shirt|shoe|store/.test(lower)) return 'shopping';
  if (/movie|netflix|game|play|entertain|cinema|concert|music|spotify/.test(lower)) return 'entertainment';
  if (/doctor|gym|medicine|pharmacy|health|hospital|clinic|drug/.test(lower)) return 'health';
  if (/salary|paycheck|wage|payroll/.test(lower)) return 'salary';
  if (/freelance|client|project|gig|contract/.test(lower)) return 'freelance';
  if (/invest|stock|crypto|dividend|portfolio/.test(lower)) return 'investment';
  if (/electricity|water|rent|internet|bill|utilities/.test(lower)) return 'utilities';
  if (/school|course|book|tuition|learn|class/.test(lower)) return 'education';
  if (/flight|hotel|trip|vacation|travel|airbnb/.test(lower)) return 'travel';
  return 'other';
};

export const ALL_CATEGORIES: Category[] = [
  'food', 'transport', 'shopping', 'entertainment', 'health',
  'salary', 'freelance', 'investment', 'utilities', 'education', 'travel', 'other',
];

export const INCOME_CATEGORIES: Category[] = ['salary', 'freelance', 'investment', 'other'];
export const EXPENSE_CATEGORIES: Category[] = ['food', 'transport', 'shopping', 'entertainment', 'health', 'utilities', 'education', 'travel', 'other'];
