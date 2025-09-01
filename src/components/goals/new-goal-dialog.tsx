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
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import type { Goal } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarIcon, Sparkles, Loader2 } from 'lucide-react';
import { createGoalFromPrompt } from '@/ai/flows/smart-goal-creation-flow';
import { Separator } from '../ui/separator';

interface NewGoalDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (goal: Omit<Goal, 'id' | 'currentAmount'>) => void;
}

export function NewGoalDialog({ isOpen, onOpenChange, onSave }: NewGoalDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState<Date | undefined>();
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    value = value.replace(/\D/g, '');
    if (value === '') {
        setTargetAmount('');
        return;
    }
    const numberValue = parseInt(value, 10) / 100;
    setTargetAmount(new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(numberValue).replace('R$', '').trim());
  };

  const parseAmount = (value: string): number => {
    if (!value) return 0;
    const numberString = value.replace(/\./g, '').replace(',', '.');
    return parseFloat(numberString) || 0;
  };
  
  const resetForm = () => {
    setName('');
    setDescription('');
    setTargetAmount('');
    setDeadline(undefined);
    setPrompt('');
  };
  
  const handleGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    try {
      const result = await createGoalFromPrompt({
        prompt,
        currentDate: new Date().toISOString(),
      });
      setName(result.name);
      setDescription(result.description || '');
      setTargetAmount(new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 }).format(result.targetAmount));
      setDeadline(new Date(result.deadline));
      toast({
        title: "Meta Sugerida pela IA!",
        description: "Os campos foram preenchidos. Revise e salve.",
      })
    } catch (error) {
      console.error(error);
      toast({
        title: "Erro",
        description: "Não foi possível gerar a meta com a IA. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };


  const handleSave = () => {
    if (!name || !targetAmount || !deadline) {
        toast({
            title: "Erro",
            description: "Nome, Valor Alvo e Prazo são obrigatórios.",
            variant: "destructive",
        });
        return;
    }

    onSave({
      name,
      description,
      targetAmount: parseAmount(targetAmount),
      deadline: deadline.toISOString(),
    });
    
    toast({
        title: "Meta Adicionada!",
        description: `Sua meta "${name}" foi criada com sucesso.`,
    });

    onOpenChange(false);
    resetForm();
  };
  
  // Reset form when dialog is closed
  useEffect(() => {
    if (!isOpen) {
        resetForm();
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Nova Meta Financeira</DialogTitle>
          <DialogDescription>
            Defina um objetivo e acompanhe seu progresso.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="ai-prompt">Descreva sua meta (IA)</Label>
              <div className="flex items-center gap-2">
                 <Input 
                  id="ai-prompt" 
                  value={prompt} 
                  onChange={(e) => setPrompt(e.target.value)} 
                  placeholder="Ex: Comprar um carro novo em 3 anos" 
                  disabled={isGenerating}
                />
                 <Button onClick={handleGenerate} disabled={!prompt || isGenerating} size="icon">
                    {isGenerating ? <Loader2 className="animate-spin" /> : <Sparkles />}
                    <span className="sr-only">Gerar com IA</span>
                 </Button>
              </div>
            </div>
            
            <Separator className="my-4" />
            
            <div className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome da Meta</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Viagem, Carro Novo"/>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Descrição (Opcional)</Label>
                <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ex: Viagem de 15 dias para a Itália" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="targetAmount">Valor Alvo</Label>
                <Input id="targetAmount" value={targetAmount} onChange={handleAmountChange} placeholder="1.000,00" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deadline">Prazo Final</Label>
                <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        id="deadline"
                        variant={"outline"}
                        className={cn(
                        "w-full justify-start text-left font-normal",
                        !deadline && "text-muted-foreground"
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {deadline ? format(deadline, "PPP", { locale: ptBR }) : <span>Selecione uma data</span>}
                    </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                        <Calendar
                            mode="single"
                            selected={deadline}
                            onSelect={setDeadline}
                            initialFocus
                            disabled={(date) => date < new Date()}
                        />
                    </PopoverContent>
                </Popover>
              </div>
            </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave}>Salvar Meta</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
