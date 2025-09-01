'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import type { Goal } from "@/lib/types";
import { Target, TrendingUp } from "lucide-react";
import Link from 'next/link';

interface GoalsOverviewProps {
    goals: Goal[];
}

export function GoalsOverview({ goals }: GoalsOverviewProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  }

  return (
    <Card className="shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
            <CardTitle className="flex items-center gap-2">
                <Target className="h-6 w-6" />
                <span>Metas em Andamento</span>
            </CardTitle>
            <CardDescription>Acompanhe o progresso das suas metas financeiras.</CardDescription>
        </div>
        <Link href="/goals" passHref>
            <Button variant="outline">
                <TrendingUp className="mr-2 h-4 w-4" />
                Ver Todas
            </Button>
        </Link>
      </CardHeader>
      <CardContent className="grid gap-6">
        {goals.length > 0 ? (
            goals.slice(0, 3).map(goal => {
                const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
                return (
                    <div key={goal.id} className="space-y-2">
                        <div className="flex justify-between items-baseline">
                            <h3 className="font-semibold">{goal.name}</h3>
                            <span className="text-sm font-medium text-muted-foreground">
                                {formatCurrency(goal.currentAmount)} / <span className="text-foreground">{formatCurrency(goal.targetAmount)}</span>
                            </span>
                        </div>
                        <Progress value={progress} aria-label={`${goal.name} progresso`} className="h-3" />
                    </div>
                )
            })
        ) : (
            <div className="text-center text-muted-foreground py-8">
                <p>Você ainda não tem nenhuma meta.</p>
                 <Link href="/goals" passHref>
                    <Button variant="link">Que tal criar uma agora?</Button>
                </Link>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
