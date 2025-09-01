export type Account = {
  id: string;
  name: string;
  type: 'checking' | 'savings' | 'credit_card';
  initialBalance: number;
  currentBalance: number;
  isPrincipal: boolean;
};

export type Transaction = {
  id: string;
  accountId: string;
  type: 'income' | 'expense';
  date: string;
  amount: number;
  description: string;
  category: string;
};

export type Category = {
  id: string;
  name: string;
  type?: 'income' | 'expense';
};

export type Goal = {
  id: string;
  name: string;
  description?: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
};

export type Budget = {
    id: string;
    categoryId: string;
    amount: number;
    month: string; // "YYYY-MM"
}
