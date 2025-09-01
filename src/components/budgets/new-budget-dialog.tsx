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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Budget, Category } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface NewBudgetDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (budget: Omit<Budget, 'id'>) => void;
  budgetToEdit?: Budget | null;
  categories: Omit<Category, 'type'>[];
  currentMonth: string;
}

export function NewBudgetDialog({ 
    isOpen, 
    onOpenChange, 
    onSave, 
    budgetToEdit,
    categories,
    currentMonth,
}: NewBudgetDialogProps) {
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const { toast } = useToast();

  const isEditing = !!budgetToEdit;

  useEffect(() => {
    if (isOpen) {
        if (isEditing && budgetToEdit) {
            setCategoryId(budgetToEdit.categoryId);
            setAmount(new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 }).format(budgetToEdit.amount));
        } else {
            resetForm();
        }
    }
  }, [isOpen, isEditing, budgetToEdit]);
  
  const resetForm = () => {
    setCategoryId('');
    setAmount('');
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    value = value.replace(/\D/g, ''); // Remove all non-digits
    if (value === '') {
        setAmount('');
        return;
    }
    // Convert to a number and format to BRL currency string
    const numberValue = parseInt(value, 10) / 100;
    setAmount(new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 }).format(numberValue));
  };
  
  const parseAmount = (value: string): number => {
    if (!value) return 0;
    const numberString = value.replace(/\./g, '').replace(',', '.');
    return parseFloat(numberString) || 0;
  };

  const handleSave = () => {
    const budgetAmount = parseAmount(amount);
    if (!categoryId || budgetAmount <= 0) {
        toast({
            title: "Erro de Validação",
            description: "Por favor, selecione uma categoria e insira um valor maior que zero.",
            variant: "destructive",
        });
        return;
    }
    
    onSave({
        categoryId,
        amount: budgetAmount,
        month: budgetToEdit?.month || currentMonth,
    });
    
    toast({
        title: isEditing ? "Orçamento Atualizado!" : "Orçamento Criado!",
        description: `Seu orçamento foi salvo com sucesso.`,
    });
    
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Orçamento' : 'Novo Orçamento'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Atualize o valor para a categoria selecionada.' : 'Defina um novo limite de gastos para uma categoria.'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="category">Categoria</Label>
            <Select onValueChange={setCategoryId} value={categoryId} disabled={isEditing}>
                <SelectTrigger id="category">
                    <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent>
                    {categories.map(cat => <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>)}
                </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Valor Orçado</Label>
            <Input id="amount" value={amount} onChange={handleAmountChange} placeholder="500,00" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
