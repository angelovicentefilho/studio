'use client';

import api from '@/lib/api';
import type { Account, CreateAccountRequest } from '@/lib/types';

class AccountsService {
  async listAccounts(): Promise<Account[]> {
    const { data } = await api.get<Account[]>('/api/v1/accounts/');
    return data;
  }

  async createAccount(accountData: CreateAccountRequest): Promise<Account> {
    const { data } = await api.post<Account>('/api/v1/accounts/', accountData);
    return data;
  }
}

export const accountsService = new AccountsService();
