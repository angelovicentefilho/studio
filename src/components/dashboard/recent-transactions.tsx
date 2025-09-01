import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { Transaction } from "@/lib/types";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";

interface RecentTransactionsProps {
    transactions: Transaction[];
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  const recent = transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  return (
    <Card className="shadow-sm hover:shadow-md transition-shadow">
      <CardHeader>
        <CardTitle>Transações Recentes</CardTitle>
        <CardDescription>As últimas movimentações no período selecionado.</CardDescription>
      </CardHeader>
      <CardContent>
        {recent.length > 0 ? (
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Descrição</TableHead>
                <TableHead className="hidden sm:table-cell">Categoria</TableHead>
                <TableHead className="hidden md:table-cell">Data</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {recent.map((transaction) => (
                <TableRow key={transaction.id}>
                    <TableCell>
                    <div className="flex items-center gap-2">
                        {transaction.type === 'income' ? <ArrowUpRight className="h-4 w-4 text-emerald-500" /> : <ArrowDownLeft className="h-4 w-4 text-red-500" />}
                        <div className="font-medium">{transaction.description}</div>
                    </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                    <Badge variant={transaction.category === 'Uncategorized' ? 'destructive' : 'outline'}>{transaction.category}</Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                    {new Date(transaction.date).toLocaleDateString('pt-BR')}
                    </TableCell>
                    <TableCell className={`text-right font-medium ${transaction.type === 'income' ? 'text-emerald-500' : 'text-foreground'}`}>
                    {transaction.type === 'income' ? '+' : '-'}
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(transaction.amount)}
                    </TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
        ) : (
            <div className="text-center text-muted-foreground py-8">
                Nenhuma transação encontrada neste período.
            </div>
        )}
      </CardContent>
    </Card>
  );
}
