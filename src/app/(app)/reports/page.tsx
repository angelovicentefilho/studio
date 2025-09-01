'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Download } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useToast } from '@/hooks/use-toast';


export default function ReportsPage() {
    const [date, setDate] = useState<Date | undefined>(new Date());
    const { toast } = useToast();

    const handleExport = () => {
        toast({
            title: "Função em desenvolvimento",
            description: "A exportação de relatórios estará disponível em breve.",
        });
    }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
            <CardHeader>
                <CardTitle>Extrato por Período</CardTitle>
                <CardDescription>
                    Exporte um extrato detalhado de suas transações em um período específico.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label>Período</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                        <Button
                            variant={"outline"}
                            className={cn(
                            "w-full justify-start text-left font-normal",
                            !date && "text-muted-foreground"
                            )}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {date ? format(date, "PPP") : <span>Selecione uma data</span>}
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
                 <Button className="w-full" onClick={handleExport}>
                    <Download className="mr-2 h-4 w-4" />
                    Exportar PDF
                 </Button>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Gastos por Categoria</CardTitle>
                <CardDescription>
                    Analise a distribuição de suas despesas por categoria.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="space-y-2">
                    <Label>Mês</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                        <Button
                            variant={"outline"}
                            className={cn(
                            "w-full justify-start text-left font-normal",
                            !date && "text-muted-foreground"
                            )}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {date ? format(date, "MMMM yyyy") : <span>Selecione um mês</span>}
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
                 <Button className="w-full" onClick={handleExport}>
                    <Download className="mr-2 h-4 w-4" />
                    Exportar CSV
                 </Button>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
