'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Goal } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface AddContributionDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  goal: Goal | null;
  onSave: (goalId: string, amount: number) => void;
}

export function AddContributionDialog({ isOpen, onOpenChange, goal, onSave }: AddContributionDialogProps) {
  const [amount, setAmount] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    if (!isOpen) {
      setAmount('');
    }
  }, [isOpen]);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    value = value.replace(/\D/g, '');
    if (value === '') {
        setAmount('');
        return;
    }
    const numberValue = parseInt(value, 10) / 100;
    setAmount(new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(numberValue).replace('R$', '').trim());
  };

  const parseAmount = (value: string): number => {
    if (!value) return 0;
    const numberString = value.replace(/\./g, '').replace(',', '.');
    return parseFloat(numberString) || 0;
  };

  const handleSave = () => {
    const contributionAmount = parseAmount(amount);
    if (!goal || contributionAmount <= 0) {
        toast({
            title: "Erro",
            description: "O valor da contribuição deve ser maior que zero.",
            variant: "destructive",
        });
        return;
    }

    onSave(goal.id, contributionAmount);
    
    toast({
        title: "Contribuição Adicionada!",
        description: `Você adicionou ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(contributionAmount)} à sua meta "${goal.name}".`,
    });

    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Adicionar Contribuição</DialogTitle>
          <DialogDescription>
            Quanto você deseja adicionar à sua meta "{goal?.name}"?
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Valor da Contribuição</Label>
            <Input id="amount" value={amount} onChange={handleAmountChange} placeholder="100,00" autoFocus />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave}>Salvar Contribuição</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
