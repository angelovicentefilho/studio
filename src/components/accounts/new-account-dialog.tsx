'use client';

import { useState } from 'react';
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
import { Switch } from '@/components/ui/switch';
import type { Account } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface NewAccountDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (account: Omit<Account, 'id' | 'currentBalance'>) => void;
}

export function NewAccountDialog({ isOpen, onOpenChange, onSave }: NewAccountDialogProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<'checking' | 'savings' | 'credit_card'>('checking');
  const [initialBalance, setInitialBalance] = useState('');
  const [isPrincipal, setIsPrincipal] = useState(false);
  const { toast } = useToast();

  const handleBalanceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    value = value.replace(/\D/g, ''); // Remove non-digit characters
    value = (parseInt(value, 10) / 100).toFixed(2); // Divide by 100 and format
    
    if (isNaN(parseFloat(value))) {
        setInitialBalance('');
        return;
    }
    
    // Format to BRL currency string for display, but keep number for state
    const formattedValue = new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: 2,
    }).format(parseFloat(value));

    setInitialBalance(formattedValue);
  };

  const parseBalance = (value: string): number => {
    if (!value) return 0;
    const numberString = value.replace(/\./g, '').replace(',', '.');
    return parseFloat(numberString) || 0;
  };

  const handleSave = () => {
    if (!name) {
        toast({
            title: "Erro",
            description: "O nome da conta é obrigatório.",
            variant: "destructive",
        });
        return;
    }

    onSave({
      name,
      type,
      initialBalance: parseBalance(initialBalance),
      isPrincipal,
    });
    
    toast({
        title: "Conta Adicionada!",
        description: "Sua nova conta foi criada com sucesso.",
    });

    // Reset state
    setName('');
    setType('checking');
    setInitialBalance('');
    setIsPrincipal(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Nova Conta</DialogTitle>
          <DialogDescription>
            Adicione uma nova conta para gerenciar suas finanças.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Nome
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="type" className="text-right">
              Tipo
            </Label>
            <Select onValueChange={(value) => setType(value as any)} defaultValue={type}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Selecione um tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="checking">Conta Corrente</SelectItem>
                <SelectItem value="savings">Poupança</SelectItem>
                <SelectItem value="credit_card">Cartão de Crédito</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="initial-balance" className="text-right">
              Saldo Inicial
            </Label>
            <Input
              id="initial-balance"
              type="text"
              value={initialBalance}
              onChange={handleBalanceChange}
              placeholder="0,00"
              className="col-span-3"
            />
          </div>
           <div className="flex items-center space-x-2 justify-end">
            <Label htmlFor="principal-switch">Conta Principal?</Label>
            <Switch id="principal-switch" checked={isPrincipal} onCheckedChange={setIsPrincipal} />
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
