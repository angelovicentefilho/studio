'use client';

import React, { useState, useEffect } from 'react';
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
import { Landmark, CreditCard, PiggyBank, PlusCircle, Loader2 } from "lucide-react";
import type { Account, CreateAccountRequest } from '@/lib/types';
import { NewAccountDialog } from '@/components/accounts/new-account-dialog';
import { accountsService } from '@/services/accounts.service';
import { useToast } from '@/hooks/use-toast';

const accountIcons = {
    checking: <Landmark className="h-5 w-5 text-muted-foreground" />,
    savings: <PiggyBank className="h-5 w-5 text-muted-foreground" />,
    credit_card: <CreditCard className="h-5 w-5 text-muted-foreground" />,
    investment: <Landmark className="h-5 w-5 text-muted-foreground" /> // fallback
};

const accountLabels = {
    checking: 'Conta Corrente',
    savings: 'Poupança',
    credit_card: 'Cartão de Crédito',
    investment: 'Investimento'
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isNewAccountDialogOpen, setIsNewAccountDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        setIsLoading(true);
        const fetchedAccounts = await accountsService.listAccounts();
        setAccounts(fetchedAccounts);
      } catch (error) {
        toast({
            variant: 'destructive',
            title: 'Erro ao buscar contas',
            description: 'Não foi possível carregar a lista de contas. Tente novamente mais tarde.'
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchAccounts();
  }, [toast]);

  const handleAddAccount = async (newAccountData: CreateAccountRequest) => {
    try {
        const newAccount = await accountsService.createAccount(newAccountData);
        setAccounts(prev => [...prev, newAccount]);
        setIsNewAccountDialogOpen(false);
        toast({
            title: "Conta Adicionada!",
            description: "Sua nova conta foi criada com sucesso.",
        });
    } catch (error) {
        toast({
            variant: 'destructive',
            title: 'Erro ao criar conta',
            description: 'Não foi possível criar a conta. Verifique os dados e tente novamente.'
        });
    }
  };

  const formatCurrency = (value: string | number) => {
    const numericValue = typeof value === 'string' ? parseFloat(value) : value;
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(numericValue);
  }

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
            {isLoading ? (
                 <div className="flex justify-center items-center h-48">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                 </div>
            ) : (
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Nome da Conta</TableHead>
                    <TableHead className="hidden sm:table-cell">Tipo</TableHead>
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
                            {account.is_primary && <Badge>Principal</Badge>}
                        </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground">{accountLabels[account.type]}</TableCell>
                    <TableCell className={`text-right font-semibold ${parseFloat(account.balance) >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        {formatCurrency(account.balance)}
                    </TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
            )}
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
