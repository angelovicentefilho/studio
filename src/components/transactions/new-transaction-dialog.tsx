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
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import type { Transaction, Account, Category } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface NewTransactionDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (transaction: Omit<Transaction, 'id'> | Transaction) => void;
  accounts: Account[];
  categories: Category[];
  transactionToEdit?: Transaction | null;
}

export function NewTransactionDialog({ 
    isOpen, 
    onOpenChange, 
    onSave, 
    accounts, 
    categories, 
    transactionToEdit 
}: NewTransactionDialogProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState<Date | undefined>();
  const [accountId, setAccountId] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const { toast } = useToast();

  const isEditing = !!transactionToEdit;

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    value = value.replace(/\D/g, ''); // Remove non-digit characters
    
    if (value === '') {
        setAmount('');
        return;
    }

    const numberValue = parseInt(value, 10) / 100;
    
    const formattedValue = new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: 2,
    }).format(numberValue);

    setAmount(formattedValue);
  };

  const parseAmount = (value: string): number => {
    if (!value) return 0;
    const numberString = value.replace(/\./g, '').replace(',', '.');
    return parseFloat(numberString) || 0;
  };

  useEffect(() => {
    if (isOpen) {
      if (isEditing && transactionToEdit) {
        setDescription(transactionToEdit.description);
        setAmount(new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 }).format(transactionToEdit.amount));
        setDate(new Date(transactionToEdit.date));
        setAccountId(transactionToEdit.accountId);
        const category = categories.find(c => c.name === transactionToEdit.category);
        setCategoryId(category?.id || '');
        setType(transactionToEdit.type);
      } else {
          resetForm();
      }
    }
  }, [isOpen, transactionToEdit, isEditing, categories]);


  const resetForm = () => {
    setDescription('');
    setAmount('');
    setDate(new Date());
    setAccountId('');
    setCategoryId('');
    setType('expense');
  }

  const handleSave = () => {
    if (!description || amount === '' || !date || !accountId || !categoryId) {
         toast({
            title: "Erro de Validação",
            description: "Por favor, preencha todos os campos obrigatórios.",
            variant: "destructive",
        });
        return;
    }
    
    const categoryName = categories.find(c => c.id === categoryId)?.name || 'Outros';

    const transactionData = {
        description,
        amount: parseAmount(amount),
        date: date.toISOString(),
        accountId,
        category: categoryName,
        type,
    };

    if(isEditing && transactionToEdit) {
        onSave({ ...transactionData, id: transactionToEdit.id });
    } else {
        onSave(transactionData);
    }
    
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Transação' : 'Nova Transação'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Atualize as informações da sua transação.' : 'Adicione uma nova receita ou despesa.'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">Descrição</Label>
            <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="amount" className="text-right">Valor</Label>
            <Input id="amount" type="text" value={amount} onChange={handleAmountChange} placeholder="0,00" className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="date" className="text-right">Data</Label>
             <Popover>
                <PopoverTrigger asChild>
                <Button
                    variant={"outline"}
                    className={cn(
                    "col-span-3 justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                    )}
                >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP", { locale: ptBR }) : <span>Selecione uma data</span>}
                </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                    <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        initialFocus
                    />
                </PopoverContent>
            </Popover>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="type" className="text-right">Tipo</Label>
            <Select onValueChange={(v) => setType(v as any)} value={type}>
                <SelectTrigger className="col-span-3"><SelectValue /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="expense">Despesa</SelectItem>
                    <SelectItem value="income">Receita</SelectItem>
                </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="account" className="text-right">Conta</Label>
            <Select onValueChange={setAccountId} value={accountId}>
                <SelectTrigger className="col-span-3"><SelectValue placeholder="Selecione uma conta" /></SelectTrigger>
                <SelectContent>
                    {accounts.map(acc => <SelectItem key={acc.id} value={acc.id}>{acc.name}</SelectItem>)}
                </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="category" className="text-right">Categoria</Label>
            <Select onValueChange={setCategoryId} value={categoryId}>
                <SelectTrigger className="col-span-3"><SelectValue placeholder="Selecione uma categoria" /></SelectTrigger>
                <SelectContent>
                    {categories.filter(c => c.name !== 'Uncategorized').map(cat => <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>)}
                </SelectContent>
            </Select>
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
