'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Lightbulb, Sparkles, Bot, CheckCircle } from 'lucide-react';
import { getBudgetRecommendations, type BudgetRecommendationInput, type BudgetRecommendationOutput } from '@/ai/flows/budget-recommendation-flow';
import type { Transaction, Category, Budget } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { subMonths, format } from 'date-fns';

interface BudgetSuggestionProps {
  transactions: Transaction[];
  categories: Category[];
  monthLabel: string;
  currentMonth: string; // "YYYY-MM"
  onApplyBudget: (budget: Omit<Budget, 'id'>) => void;
}

export function BudgetSuggestion({ transactions, categories, monthLabel, currentMonth, onApplyBudget }: BudgetSuggestionProps) {
  const [recommendation, setRecommendation] = useState<BudgetRecommendationOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleAnalyze = async () => {
    setIsLoading(true);
    setError(null);
    setRecommendation(null);
    
    // Get transactions from the last 3 months for better analysis
    const threeMonthsAgo = subMonths(new Date(), 3);
    const pastTransactions = transactions.filter(t => new Date(t.date) >= threeMonthsAgo && t.type === 'expense');

    if(pastTransactions.length === 0) {
        setError("Não há dados de transações suficientes dos últimos 3 meses para gerar uma recomendação.");
        setIsLoading(false);
        return;
    }

    const input: BudgetRecommendationInput = {
      pastTransactions: pastTransactions.map(t => ({...t, date: format(new Date(t.date), 'dd/MM/yyyy')})),
      categories: categories.filter(c => c.type === 'expense').map(c => c.name),
      month: monthLabel,
    };

    try {
      const result = await getBudgetRecommendations(input);
      setRecommendation(result);
    } catch (e) {
      console.error(e);
      setError("Ocorreu um erro ao gerar as sugestões. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = (categoryName: string, amount: number) => {
    const category = categories.find(c => c.name === categoryName);
    if (category) {
        onApplyBudget({
            categoryId: category.id,
            amount: amount,
            month: currentMonth,
        });
        toast({
            title: "Orçamento Aplicado!",
            description: `Um orçamento de ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount)} foi definido para ${categoryName}.`,
            action: <CheckCircle className="h-5 w-5 text-green-500" />
        });
        
        // Remove the applied recommendation from the list
        if (recommendation) {
            setRecommendation({
                ...recommendation,
                recommendations: recommendation.recommendations.filter(rec => rec.category !== categoryName)
            });
        }
    }
  }

  return (
    <Card className="shadow-sm hover:shadow-md transition-shadow bg-card/80 border-primary/20">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-6 w-6 text-primary" />
            <span>Sugestão de Orçamento com IA</span>
          </CardTitle>
          <CardDescription>Receba recomendações de orçamento para {monthLabel} com base em seus gastos.</CardDescription>
        </div>
        <Button onClick={handleAnalyze} disabled={isLoading}>
          {isLoading ? <><Sparkles className="mr-2 h-4 w-4 animate-spin" /> Gerando...</> : <><Sparkles className="mr-2 h-4 w-4" /> Gerar Sugestão</>}
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-6 w-3/4 mt-4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
        )}

        {error && (
            <Alert variant="destructive">
                <AlertTitle>Erro</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}

        {recommendation && !isLoading && (
            <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                    <h4 className="font-semibold">Orçamentos Recomendados</h4>
                    {recommendation.recommendations.length > 0 ? recommendation.recommendations.map((rec, index) => (
                        <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-background">
                            <div>
                                <p className="font-medium">{rec.category} - <span className="text-primary font-bold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(rec.amount)}</span></p>
                                <p className="text-xs text-muted-foreground">{rec.reasoning}</p>
                            </div>
                            <Button size="sm" variant="outline" onClick={() => handleApply(rec.category, rec.amount)}>Aplicar</Button>
                        </div>
                    )) : <p className="text-sm text-muted-foreground text-center py-4">Todas as sugestões foram aplicadas.</p>}
                </div>
                 <div className="space-y-3">
                    <h4 className="font-semibold">Dicas de Economia</h4>
                     {recommendation.savingTips.map((tip, index) => (
                        <Alert key={index} className="border-amber-500/30 bg-amber-500/5">
                            <Lightbulb className="h-5 w-5 text-amber-500" />
                            <AlertDescription>{tip}</AlertDescription>
                        </Alert>
                    ))}
                </div>
            </div>
        )}
        
        {!recommendation && !isLoading && !error && (
            <div className="text-center text-muted-foreground py-8">
                <p>Clique em "Gerar Sugestão" para receber um plano orçamentário inteligente.</p>
            </div>
        )}

      </CardContent>
    </Card>
  );
}
