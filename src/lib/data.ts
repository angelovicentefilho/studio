import type { Account, Transaction, Category, Goal, Budget } from './types';
import { format } from 'date-fns';

export const accounts: Account[] = [
  { id: 'acc1', name: 'Conta Corrente - Banco Principal', type: 'checking', initialBalance: 5000, currentBalance: 4530.50, isPrincipal: true },
  { id: 'acc2', name: 'Poupança - Reserva', type: 'savings', initialBalance: 15000, currentBalance: 15250, isPrincipal: false },
  { id: 'acc3', name: 'Cartão de Crédito - Principal', type: 'credit_card', initialBalance: 0, currentBalance: -890.75, isPrincipal: false },
];

export const categories: Category[] = [
  { id: 'cat1', name: 'Alimentação', type: 'expense' },
  { id: 'cat2', name: 'Transporte', type: 'expense' },
  { id: 'cat3', name: 'Moradia', type: 'expense' },
  { id: 'cat4', name: 'Lazer', type: 'expense' },
  { id: 'cat5', name: 'Saúde', type: 'expense' },
  { id: 'cat6', name: 'Salário', type: 'income' },
  { id: 'cat7', name: 'Investimentos', type: 'income' },
  { id: 'cat8', name: 'Outros', type: 'expense' },
  { id: 'cat9', name: 'Uncategorized', type: 'expense' },
];

export const transactions: Transaction[] = [
  { id: 'trn1', accountId: 'acc1', type: 'expense', date: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(), amount: 75.50, description: 'Supermercado Pão de Açúcar', category: 'Alimentação' },
  { id: 'trn2', accountId: 'acc1', type: 'expense', date: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString(), amount: 30.00, description: 'Uber para o trabalho', category: 'Transporte' },
  { id: 'trn3', accountId: 'acc3', type: 'expense', date: new Date(new Date().setDate(new Date().getDate() - 3)).toISOString(), amount: 120.00, description: 'Jantar no restaurante', category: 'Lazer' },
  { id: 'trn4', accountId: 'acc1', type: 'income', date: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(), amount: 3500.00, description: 'Salário de Agosto', category: 'Salário' },
  { id: 'trn5', accountId: 'acc2', type: 'income', date: new Date(new Date().setDate(new Date().getDate() - 4)).toISOString(), amount: 250.00, description: 'Rendimento Poupança', category: 'Investimentos' },
  { id: 'trn6', accountId: 'acc1', type: 'expense', date: new Date(new Date().setDate(new Date().getDate() - 6)).toISOString(), amount: 1500.00, description: 'Aluguel', category: 'Moradia' },
  { id: 'trn7', accountId: 'acc3', type: 'expense', date: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString(), amount: 50.25, description: 'Farmácia', category: 'Saúde' },
  { id: 'trn8', accountId: 'acc1', type: 'expense', date: new Date().toISOString(), amount: 45.00, description: 'Spotify', category: 'Uncategorized' },
  { id: 'trn9', accountId: 'acc3', type: 'expense', date: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(), amount: 25.00, description: 'Cafeteria do Zé', category: 'Alimentação' },
  { id: 'trn10', accountId: 'acc1', type: 'expense', date: new Date(new Date().setDate(new Date().getDate() - 10)).toISOString(), amount: 200, description: 'AWS Service Bill', category: 'Uncategorized' },
];

export const goals: Goal[] = [
    {
      id: 'goal1',
      name: 'Viagem para a Europa',
      description: 'Economizar para uma viagem de 15 dias pela Itália e França.',
      targetAmount: 25000,
      currentAmount: 7500,
      deadline: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString(),
    },
    {
      id: 'goal2',
      name: 'Fundo de Emergência',
      description: 'Ter o equivalente a 6 meses de despesas guardado.',
      targetAmount: 30000,
      currentAmount: 15250,
      deadline: new Date(new Date().setFullYear(new Date().getFullYear() + 2)).toISOString(),
    },
    {
        id: 'goal3',
        name: 'Carro Novo',
        description: 'Entrada para um carro novo.',
        targetAmount: 40000,
        currentAmount: 10000,
        deadline: new Date(new Date().setFullYear(new Date().getFullYear() + 3)).toISOString(),
      },
  ];

  const currentMonth = format(new Date(), 'yyyy-MM');

  export const budgets: Budget[] = [
    { id: 'bud1', categoryId: 'cat1', amount: 800, month: currentMonth }, // Alimentação
    { id: 'bud2', categoryId: 'cat2', amount: 200, month: currentMonth }, // Transporte
    { id: 'bud3', categoryId: 'cat4', amount: 400, month: currentMonth }, // Lazer
    { id: 'bud4', categoryId: 'cat5', amount: 300, month: currentMonth }, // Saúde
    { id: 'bud5', categoryId: 'cat8', amount: 150, month: currentMonth }, // Outros
  ]
  
