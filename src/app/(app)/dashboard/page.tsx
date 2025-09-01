'use client';

import { useState } from "react";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { SpendingChart } from "@/components/dashboard/spending-chart";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { GoalsOverview } from "@/components/dashboard/goals-overview";
import { FinancialInsights } from "@/components/dashboard/financial-insights";
import { accounts, transactions as allTransactions, goals } from "@/lib/data";
import { DollarSign, ArrowUp, ArrowDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format, subMonths, addMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function DashboardPage() {
  const [currentDate, setCurrentDate] = useState(new Date());

  const handlePrevMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };
  
  const totalBalance = accounts.reduce((sum, acc) => sum + acc.currentBalance, 0);
  
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

  const transactions = allTransactions.filter(t => {
    const transactionDate = new Date(t.date);
    return transactionDate >= firstDayOfMonth && transactionDate <= lastDayOfMonth;
  });
  
  const monthlyIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  }
  
  const formattedMonth = format(currentDate, 'MMMM yyyy', { locale: ptBR });

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={handlePrevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-lg font-semibold w-36 text-center capitalize">
            {formattedMonth}
          </span>
          <Button variant="outline" size="icon" onClick={handleNextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <SummaryCard 
          title="Saldo Total"
          value={formatCurrency(totalBalance)}
          icon={DollarSign}
        />
        <SummaryCard 
          title="Receitas do Mês"
          value={formatCurrency(monthlyIncome)}
          icon={ArrowUp}
          trendDirection="up"
        />
        <SummaryCard 
          title="Despesas do Mês"
          value={formatCurrency(monthlyExpenses)}
          icon={ArrowDown}
          trendDirection="down"
        />
      </div>

      <FinancialInsights transactions={transactions} month={formattedMonth} />
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="lg:col-span-4">
          <RecentTransactions transactions={transactions} />
        </div>
        <div className="lg:col-span-3">
          <SpendingChart transactions={transactions} />
        </div>
      </div>
      <div>
        <GoalsOverview goals={goals} />
      </div>
    </div>
  );
}
