'use client';

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { goals as initialGoals } from "@/lib/data";
import type { Goal } from '@/lib/types';
import { GoalCard } from '@/components/goals/goal-card';
import { NewGoalDialog } from '@/components/goals/new-goal-dialog';
import { AddContributionDialog } from '@/components/goals/add-contribution-dialog';

export default function GoalsPage() {
    const [goals, setGoals] = useState<Goal[]>(initialGoals);
    const [isNewGoalDialogOpen, setIsNewGoalDialogOpen] = useState(false);
    const [isAddContributionDialogOpen, setIsAddContributionDialogOpen] = useState(false);
    const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);

    const handleAddGoal = (newGoal: Omit<Goal, 'id' | 'currentAmount'>) => {
        const goalWithId: Goal = {
            ...newGoal,
            id: `goal${Date.now()}`,
            currentAmount: 0,
        };
        setGoals(prev => [...prev, goalWithId]);
    };

    const handleAddContribution = (goalId: string, amount: number) => {
        setGoals(prev => prev.map(g => 
            g.id === goalId ? { ...g, currentAmount: g.currentAmount + amount } : g
        ));
    };

    const handleOpenContributionDialog = (goal: Goal) => {
        setSelectedGoal(goal);
        setIsAddContributionDialogOpen(true);
    }
    
    return (
        <div className="flex flex-col gap-8">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Minhas Metas</h1>
                <Button onClick={() => setIsNewGoalDialogOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Nova Meta
                </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {goals.map(goal => (
                    <GoalCard key={goal.id} goal={goal} onAddContribution={() => handleOpenContributionDialog(goal)} />
                ))}
            </div>

            <NewGoalDialog 
                isOpen={isNewGoalDialogOpen}
                onOpenChange={setIsNewGoalDialogOpen}
                onSave={handleAddGoal}
            />

            <AddContributionDialog
                isOpen={isAddContributionDialogOpen}
                onOpenChange={setIsAddContributionDialogOpen}
                goal={selectedGoal}
                onSave={handleAddContribution}
            />
        </div>
    )
}
