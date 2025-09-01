'use client';

import React, { useState, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { ArrowDownLeft, ArrowUpRight, PlusCircle, ListFilter, Zap, MoreHorizontal } from 'lucide-react';
import { transactions as initialTransactions, categories, accounts } from '@/lib/data';
import type { Transaction } from '@/lib/types';
import { CategorizeTransactionDialog } from '@/components/transactions/categorize-transaction-dialog';
import { NewTransactionDialog } from '@/components/transactions/new-transaction-dialog';
import { DeleteTransactionDialog } from '@/components/transactions/delete-transaction-dialog';
import { useToast } from '@/hooks/use-toast';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [filter, setFilter] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  
  const [categorizeDialogOpen, setCategorizeDialogOpen] = useState(false);
  const [newTransactionDialogOpen, setNewTransactionDialogOpen] = useState(false);
  const [deleteTransactionDialogOpen, setDeleteTransactionDialogOpen] = useState(false);

  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const { toast } = useToast();

  const handleCategorizeClick = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setCategorizeDialogOpen(true);
  };

  const handleEditClick = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setNewTransactionDialogOpen(true);
  };
  
  const handleDeleteClick = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setDeleteTransactionDialogOpen(true);
  };

  const handleSaveCategory = (transactionId: string, newCategory: string) => {
    setTransactions(prev => 
      prev.map(t => t.id === transactionId ? { ...t, category: newCategory } : t)
    );
    toast({
      title: "Categoria Atualizada!",
      description: `A transação foi movida para a categoria "${newCategory}".`,
    });
  };

  const handleSaveTransaction = (transaction: Omit<Transaction, 'id'> | Transaction) => {
    if ('id' in transaction) {
      // Editing existing transaction
      setTransactions(prev => 
        prev.map(t => (t.id === transaction.id ? transaction : t))
      );
      toast({
        title: "Transação Atualizada!",
        description: "Sua transação foi atualizada com sucesso.",
      });
    } else {
      // Adding new transaction
      const newTransactionWithId: Transaction = {
          ...transaction,
          id: `trn${Date.now()}`,
      };
      setTransactions(prev => [newTransactionWithId, ...prev]);
      toast({
          title: "Transação Adicionada!",
          description: "Sua nova transação foi registrada com sucesso.",
      });
    }
  };

  const handleDeleteTransaction = (transactionId: string) => {
    setTransactions(prev => prev.filter(t => t.id !== transactionId));
    toast({
      title: "Transação Excluída!",
      description: "A transação foi removida com sucesso.",
    });
  };

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((t) =>
        t.description.toLowerCase().includes(filter.toLowerCase())
      )
      .filter((t) =>
        selectedCategories.length === 0 || selectedCategories.includes(t.category)
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, filter, selectedCategories]);

  const handleNewTransactionDialogClose = (open: boolean) => {
    if (!open) {
      setSelectedTransaction(null);
    }
    setNewTransactionDialogOpen(open);
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Transações</h1>
        <div className="flex items-center gap-2">
          <Button onClick={() => setNewTransactionDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Nova Transação
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Histórico de Transações</CardTitle>
          <div className="flex items-center justify-between pt-4">
            <Input
              placeholder="Filtrar por descrição..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="max-w-sm"
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <ListFilter className="mr-2 h-4 w-4" />
                  Categorias
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Filtrar por Categoria</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {categories.map((category) => (
                  <DropdownMenuCheckboxItem
                    key={category.id}
                    checked={selectedCategories.includes(category.name)}
                    onCheckedChange={() => {
                      setSelectedCategories((prev) =>
                        prev.includes(category.name)
                          ? prev.filter((c) => c !== category.name)
                          : [...prev, category.name]
                      );
                    }}
                  >
                    {category.name}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Descrição</TableHead>
                <TableHead className="hidden sm:table-cell">Conta</TableHead>
                <TableHead className="hidden md:table-cell">Data</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead><span className="sr-only">Ações</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.map((transaction) => {
                const account = accounts.find(a => a.id === transaction.accountId);
                return (
                  <TableRow key={transaction.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {transaction.type === 'income' ? <ArrowUpRight className="h-5 w-5 text-emerald-500" /> : <ArrowDownLeft className="h-5 w-5 text-red-500" />}
                        <span className="font-medium">{transaction.description}</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground">{account?.name}</TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">
                      {new Date(transaction.date).toLocaleDateString('pt-BR')}
                    </TableCell>
                    <TableCell>
                      {transaction.category === 'Uncategorized' ? (
                        <Button variant="outline" size="sm" onClick={() => handleCategorizeClick(transaction)}>
                          <Zap className="mr-2 h-4 w-4 text-primary" />
                          Categorizar
                        </Button>
                      ) : (
                        <Badge variant="secondary">{transaction.category}</Badge>
                      )}
                    </TableCell>
                    <TableCell className={`text-right font-semibold ${transaction.type === 'income' ? 'text-emerald-600' : 'text-foreground'}`}>
                      {transaction.type === 'income' ? '+' : '-'}
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(transaction.amount)}
                    </TableCell>
                    <TableCell className="text-right">
                       <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Ações</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEditClick(transaction)}>
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteClick(transaction)}>
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <CategorizeTransactionDialog 
        isOpen={categorizeDialogOpen}
        onOpenChange={setCategorizeDialogOpen}
        transaction={selectedTransaction}
        categories={categories}
        onSave={handleSaveCategory}
      />

      <NewTransactionDialog
        isOpen={newTransactionDialogOpen}
        onOpenChange={handleNewTransactionDialogClose}
        accounts={accounts}
        categories={categories}
        onSave={handleSaveTransaction}
        transactionToEdit={selectedTransaction}
      />

      <DeleteTransactionDialog
        isOpen={deleteTransactionDialogOpen}
        onOpenChange={setDeleteTransactionDialogOpen}
        transaction={selectedTransaction}
        onConfirm={handleDeleteTransaction}
      />
    </div>
  );
}
