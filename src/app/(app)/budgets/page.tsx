'use client';

import React, { useState, useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { PlusCircle, ChevronLeft, ChevronRight, Edit } from "lucide-react";
import { budgets as initialBudgets, categories, transactions as allTransactions } from "@/lib/data";
import type { Budget, Category, Transaction } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { format, subMonths, addMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Progress } from '@/components/ui/progress';
import { NewBudgetDialog } from '@/components/budgets/new-budget-dialog';
import { BudgetSuggestion } from '@/components/budgets/budget-suggestion';

export default function BudgetsPage() {
    const [budgets, setBudgets] = useState<Budget[]>(initialBudgets);
    const [isNewBudgetDialogOpen, setIsNewBudgetDialogOpen] = useState(false);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

    const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
    const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));

    const currentMonth = format(currentDate, 'yyyy-MM');

    const monthlyBudgets = useMemo(() => {
        const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

        const monthlyTransactions = allTransactions.filter(t => {
            const transactionDate = new Date(t.date);
            return transactionDate >= firstDayOfMonth && transactionDate <= lastDayOfMonth && t.type === 'expense';
        });

        const spendingByCategory = monthlyTransactions.reduce((acc, t) => {
            const category = categories.find(c => c.name === t.category);
            if (category) {
                if (!acc[category.id]) {
                    acc[category.id] = 0;
                }
                acc[category.id] += t.amount;
            }
            return acc;
        }, {} as Record<string, number>);

        return budgets
            .filter(b => b.month === currentMonth)
            .map(budget => {
                const category = categories.find(c => c.id === budget.categoryId);
                const spent = spendingByCategory[budget.categoryId] || 0;
                const remaining = budget.amount - spent;
                const progress = budget.amount > 0 ? Math.min((spent / budget.amount) * 100, 100) : 0;
                return {
                    ...budget,
                    categoryName: category?.name || 'Desconhecida',
                    spent,
                    remaining,
                    progress,
                }
            })
            .sort((a,b) => b.amount - a.amount);

    }, [budgets, currentDate, currentMonth]);

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    }

    const getProgressColor = (progress: number) => {
        if (progress > 100) return 'bg-red-500';
        if (progress > 80) return 'bg-yellow-500';
        return 'bg-primary';
    }

    const handleSaveBudget = (data: Omit<Budget, 'id'>) => {
        const existingBudget = budgets.find(b => b.categoryId === data.categoryId && b.month === data.month);

        if (editingBudget) {
            setBudgets(budgets.map(b => b.id === editingBudget.id ? { ...b, ...data } : b));
        } else if (existingBudget) {
             setBudgets(budgets.map(b => b.id === existingBudget.id ? { ...b, amount: data.amount } : b));
        } else {
            const newBudget: Budget = {
                id: `bud${Date.now()}`,
                ...data,
            };
            setBudgets([...budgets, newBudget]);
        }
        setIsNewBudgetDialogOpen(false);
        setEditingBudget(null);
    }

    const handleOpenDialog = (budget: Budget | null = null) => {
        setEditingBudget(budget);
        setIsNewBudgetDialogOpen(true);
    }

    return (
        <div className="flex flex-col gap-8">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Orçamentos</h1>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={handlePrevMonth}><ChevronLeft className="h-4 w-4" /></Button>
                    <span className="w-36 text-center text-lg font-semibold capitalize">{format(currentDate, 'MMMM yyyy', { locale: ptBR })}</span>
                    <Button variant="outline" size="icon" onClick={handleNextMonth}><ChevronRight className="h-4 w-4" /></Button>
                </div>
                <Button onClick={() => handleOpenDialog()}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Novo Orçamento
                </Button>
            </div>

            <BudgetSuggestion 
                currentMonth={currentMonth}
                monthLabel={format(currentDate, 'MMMM', { locale: ptBR })}
                transactions={allTransactions}
                categories={categories}
                onApplyBudget={handleSaveBudget}
            />

            <Card>
                <CardHeader>
                    <CardTitle>Orçamentos de {format(currentDate, 'MMMM', { locale: ptBR })}</CardTitle>
                    <CardDescription>Acompanhe seus gastos em relação aos seus orçamentos definidos.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {monthlyBudgets.length > 0 ? monthlyBudgets.map(budget => (
                        <div key={budget.id} className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="font-semibold">{budget.categoryName}</span>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm text-muted-foreground">{formatCurrency(budget.spent)} / {formatCurrency(budget.amount)}</span>
                                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleOpenDialog(budget)}>
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </div>
                            </div>
                            <Progress value={budget.progress} className="h-3" indicatorClassName={getProgressColor(budget.progress)} />
                            <div className="flex justify-between text-sm">
                                <span className={`font-medium ${budget.remaining >= 0 ? 'text-muted-foreground' : 'text-red-500'}`}>
                                    {budget.remaining >= 0 ? `${formatCurrency(budget.remaining)} restantes` : `${formatCurrency(Math.abs(budget.remaining))} acima`}
                                </span>
                                <span className="text-muted-foreground">{budget.progress.toFixed(0)}%</span>
                            </div>
                        </div>
                    )) : (
                        <div className="py-12 text-center text-muted-foreground">
                            <p>Nenhum orçamento definido para este mês.</p>
                            <Button variant="link" onClick={() => handleOpenDialog()}>Crie seu primeiro orçamento</Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            <NewBudgetDialog
                isOpen={isNewBudgetDialogOpen}
                onOpenChange={setIsNewBudgetDialogOpen}
                onSave={handleSaveBudget}
                budgetToEdit={editingBudget}
                categories={categories.filter(c => c.type !== 'income' && c.name !== 'Uncategorized')}
                currentMonth={currentMonth}
            />
        </div>
    );
}

// Add custom indicator color to Progress component
declare module "@/components/ui/progress" {
    interface ProgressProps {
        indicatorClassName?: string;
    }
}
