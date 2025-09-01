import { SummaryCard } from "@/components/dashboard/summary-card";
import { SpendingChart } from "@/components/dashboard/spending-chart";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { accounts, transactions } from "@/lib/data";
import { DollarSign, ArrowUp, ArrowDown } from "lucide-react";

export default function DashboardPage() {
  const totalBalance = accounts.reduce((sum, acc) => sum + acc.currentBalance, 0);
  
  const now = new Date();
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const monthlyIncome = transactions
    .filter(t => t.type === 'income' && new Date(t.date) >= firstDayOfMonth)
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpenses = transactions
    .filter(t => t.type === 'expense' && new Date(t.date) >= firstDayOfMonth)
    .reduce((sum, t) => sum + t.amount, 0);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <SummaryCard 
          title="Saldo Total"
          value={formatCurrency(totalBalance)}
          icon={DollarSign}
          trend="+2.1% desde o mês passado"
          trendDirection="up"
        />
        <SummaryCard 
          title="Receitas do Mês"
          value={formatCurrency(monthlyIncome)}
          icon={ArrowUp}
          trend="+15% desde o mês passado"
          trendDirection="up"
        />
        <SummaryCard 
          title="Despesas do Mês"
          value={formatCurrency(monthlyExpenses)}
          icon={ArrowDown}
          trend="-5% desde o mês passado"
          trendDirection="down"
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="lg:col-span-4">
          <RecentTransactions transactions={transactions} />
        </div>
        <div className="lg:col-span-3">
          <SpendingChart transactions={transactions} />
        </div>
      </div>
    </div>
  );
}
