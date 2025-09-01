'use client';

import React, { useState } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Landmark, CreditCard, PiggyBank, PlusCircle } from "lucide-react";
import { accounts as initialAccounts } from "@/lib/data";
import type { Account } from '@/lib/types';
import { NewAccountDialog } from '@/components/accounts/new-account-dialog';

const accountIcons = {
    checking: <Landmark className="h-5 w-5 text-muted-foreground" />,
    savings: <PiggyBank className="h-5 w-5 text-muted-foreground" />,
    credit_card: <CreditCard className="h-5 w-5 text-muted-foreground" />,
};

const accountLabels = {
    checking: 'Conta Corrente',
    savings: 'Poupança',
    credit_card: 'Cartão de Crédito',
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>(initialAccounts);
  const [isNewAccountDialogOpen, setIsNewAccountDialogOpen] = useState(false);

  const handleAddAccount = (newAccount: Omit<Account, 'id' | 'currentBalance'>) => {
    const newAccountWithId: Account = {
        ...newAccount,
        id: `acc${Date.now()}`,
        currentBalance: newAccount.initialBalance,
    };
    setAccounts(prev => [...prev, newAccountWithId]);
    setIsNewAccountDialogOpen(false);
  };


  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Contas</h1>
        <Button onClick={() => setIsNewAccountDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Nova Conta
        </Button>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Minhas Contas</CardTitle>
          <CardDescription>
            Gerencie todas as suas contas financeiras em um só lugar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome da Conta</TableHead>
                <TableHead className="hidden sm:table-cell">Tipo</TableHead>
                <TableHead className="hidden md:table-cell">Saldo Inicial</TableHead>
                <TableHead className="text-right">Saldo Atual</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accounts.map((account) => (
                <TableRow key={account.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                        {accountIcons[account.type]}
                        <span className="font-medium">{account.name}</span>
                        {account.isPrincipal && <Badge>Principal</Badge>}
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-muted-foreground">{accountLabels[account.type]}</TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(account.initialBalance)}
                  </TableCell>
                  <TableCell className={`text-right font-semibold ${account.currentBalance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(account.currentBalance)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <NewAccountDialog
        isOpen={isNewAccountDialogOpen}
        onOpenChange={setIsNewAccountDialogOpen}
        onSave={handleAddAccount}
       />
    </div>
  );
}
