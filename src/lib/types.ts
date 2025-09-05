export type AccountType = "checking" | "savings" | "credit_card" | "investment";

export type TransactionType = "income" | "expense";

export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface Token {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

// Schemas para Contas
export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: string; // Decimal as string
  is_primary: boolean;
  created_at: string;
  updated_at: string;
  is_active: boolean;
}

export interface AccountSummary {
  id: string;
  name: string;
  type: AccountType;
  balance: string;
  is_primary: boolean;
}

export interface CreateAccountRequest {
  name: string;
  type: AccountType;
  balance?: number | string;
  is_primary?: boolean;
}

export interface UpdateAccountRequest {
  name?: string;
  type?: AccountType;
  balance?: number | string;
}

// Schemas para Transações
export interface Transaction {
  id: string;
  account_id: string;
  account_name: string;
  category_id: string;
  category_name: string;
  type: TransactionType;
  amount: string;
  description: string;
  date: string;
  is_recurring: boolean;
  recurrence_frequency?: RecurrenceType | null;
  created_at: string;
  updated_at: string;
}

export interface TransactionSummary {
    id: string;
    account_name: string;
    category_name: string;
    type: TransactionType;
    amount: string;
    description: string;
    date: string;
}

export type RecurrenceType = "weekly" | "monthly" | "quarterly" | "yearly";

export interface CreateTransactionRequest {
  account_id: string;
  category_id: string;
  type: TransactionType;
  amount: number | string;
  description: string;
  date: string;
  is_recurring?: boolean;
  recurrence_frequency?: RecurrenceType | null;
}

// Schemas para Categorias
export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  is_system: boolean;
  created_at: string;
}

// ===============================================================
// As seções abaixo contêm tipos que não foram encontrados no 
// schema do OpenAPI e precisam ser implementados no backend.
// ===============================================================

// Gerenciamento de Metas (Goals)
export type Goal = {
  id: string;
  name: string;
  description?: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
};

// Gerenciamento de Orçamentos (Budgets)
export type Budget = {
    id: string;
    categoryId: string;
    amount: number;
    month: string; // "YYYY-MM"
}
