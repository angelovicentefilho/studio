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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Lightbulb, Zap } from 'lucide-react';
import type { Transaction, Category } from '@/lib/types';
import { categorizeTransaction, type CategorizeTransactionOutput } from '@/ai/flows/smart-transaction-categorization';

interface CategorizeTransactionDialogProps {
  transaction: Transaction | null;
  categories: Category[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (transactionId: string, newCategory: string) => void;
}

export function CategorizeTransactionDialog({
  transaction,
  categories,
  isOpen,
  onOpenChange,
  onSave,
}: CategorizeTransactionDialogProps) {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [recommendation, setRecommendation] = useState<CategorizeTransactionOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && transaction) {
      setIsLoading(true);
      setError(null);
      setRecommendation(null);
      setSelectedCategory('');

      const getRecommendation = async () => {
        try {
          const result = await categorizeTransaction({
            transactionDescription: transaction.description,
            availableCategories: categories.map((c) => c.name),
          });
          setRecommendation(result);
          setSelectedCategory(result.recommendedCategory);
        } catch (e) {
          setError('Não foi possível obter uma recomendação da IA.');
          console.error(e);
        } finally {
          setIsLoading(false);
        }
      };

      getRecommendation();
    }
  }, [isOpen, transaction, categories]);

  const handleSave = () => {
    if (transaction && selectedCategory) {
      onSave(transaction.id, selectedCategory);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Categorização Inteligente
          </DialogTitle>
          <DialogDescription>
            Deixe a IA sugerir a melhor categoria para sua transação.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label>Transação</Label>
            <p className="font-semibold text-foreground">{transaction?.description}</p>
            <p className="text-sm text-muted-foreground">
              {transaction && new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(transaction.amount)}
            </p>
          </div>
          
          {isLoading && (
            <div className="space-y-4">
              <Skeleton className="h-8 w-full" />
              <div className="flex items-start space-x-4 rounded-md border p-4">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                </div>
              </div>
            </div>
          )}

          {!isLoading && recommendation && (
            <>
              <div className="flex items-start space-x-4 rounded-md border border-primary/20 bg-primary/5 p-4">
                <Lightbulb className="mt-1 h-5 w-5 text-primary" />
                <div>
                  <h4 className="font-semibold text-primary">Sugestão da IA</h4>
                  <p className="text-sm text-muted-foreground">{recommendation.reasoning}</p>
                </div>
              </div>
              <div>
                <Label htmlFor="category-select">Categoria Recomendada</Label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger id="category-select">
                    <SelectValue placeholder="Selecione uma categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.name}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave} disabled={isLoading || !selectedCategory}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
