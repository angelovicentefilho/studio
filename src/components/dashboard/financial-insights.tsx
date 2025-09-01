'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, AlertTriangle, Lightbulb, Bot } from 'lucide-react';
import { analyzeExpenses, type ExpenseAnalysisInput, type ExpenseAnalysisOutput } from '@/ai/flows/expense-analysis-flow';
import type { Transaction } from '@/lib/types';

interface FinancialInsightsProps {
  transactions: Transaction[];
  month: string;
}

const insightIcons = {
  trend: <TrendingUp className="h-5 w-5 text-blue-500" />,
  anomaly: <AlertTriangle className="h-5 w-5 text-yellow-500" />,
  suggestion: <Lightbulb className="h-5 w-5 text-green-500" />,
};

export function FinancialInsights({ transactions, month }: FinancialInsightsProps) {
  const [analysis, setAnalysis] = useState<ExpenseAnalysisOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setIsLoading(true);
    setError(null);
    setAnalysis(null);

    const input: ExpenseAnalysisInput = {
      transactions: transactions.map(t => ({
        ...t,
        date: new Date(t.date).toLocaleDateString('pt-BR'),
      })),
      month,
    };

    try {
      const result = await analyzeExpenses(input);
      setAnalysis(result);
    } catch (e) {
      console.error(e);
      setError("Ocorreu um erro ao analisar suas despesas. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-6 w-6 text-primary" />
            <span>Análise Financeira com IA</span>
          </CardTitle>
          <CardDescription>Obtenha insights sobre seus gastos no período selecionado.</CardDescription>
        </div>
        <Button onClick={handleAnalyze} disabled={isLoading}>
          {isLoading ? 'Analisando...' : 'Gerar Análise'}
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-6 w-3/4" />
            <div className="space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
            </div>
          </div>
        )}

        {error && (
            <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Erro na Análise</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}

        {analysis && !isLoading && (
            <div className="space-y-4">
                <p className="text-sm text-muted-foreground italic">{analysis.overallSummary}</p>
                <div className="space-y-3">
                    {analysis.insights.map((insight, index) => (
                        <Alert key={index}>
                            {insightIcons[insight.type]}
                            <AlertTitle>{insight.title}</AlertTitle>
                            <AlertDescription>{insight.description}</AlertDescription>
                        </Alert>
                    ))}
                </div>
            </div>
        )}
        
        {!analysis && !isLoading && !error && (
            <div className="text-center text-muted-foreground py-8">
                <p>Clique em "Gerar Análise" para receber insights sobre suas finanças.</p>
            </div>
        )}

      </CardContent>
    </Card>
  );
}
