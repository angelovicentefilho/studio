'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import type { Goal } from "@/lib/types";
import { format, formatDistanceToNowStrict } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar, Plus } from "lucide-react";

interface GoalCardProps {
  goal: Goal;
  onAddContribution: (goalId: string) => void;
}

export function GoalCard({ goal, onAddContribution }: GoalCardProps) {
  const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  }

  const timeLeft = formatDistanceToNowStrict(new Date(goal.deadline), {
    addSuffix: true,
    locale: ptBR,
  });

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>{goal.name}</CardTitle>
        <CardDescription>{goal.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div className="space-y-2">
            <Progress value={progress} />
            <div className="flex justify-between text-sm">
                <span className="font-medium text-primary">{formatCurrency(goal.currentAmount)}</span>
                <span className="text-muted-foreground">{formatCurrency(goal.targetAmount)}</span>
            </div>
        </div>
        <div className="flex items-center text-sm text-muted-foreground gap-2">
            <Calendar className="h-4 w-4" />
            <span>Prazo: {format(new Date(goal.deadline), 'dd/MM/yyyy')} ({timeLeft})</span>
        </div>
      </CardContent>
      <CardFooter>
        <Button className="w-full" onClick={() => onAddContribution(goal.id)}>
          <Plus className="mr-2 h-4 w-4" />
          Adicionar Contribuição
        </Button>
      </CardFooter>
    </Card>
  );
}
