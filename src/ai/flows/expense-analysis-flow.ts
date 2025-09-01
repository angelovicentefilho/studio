'use server';
/**
 * @fileOverview An AI-powered financial analyst that provides insights into user's monthly expenses.
 *
 * - analyzeExpenses - A function that handles the expense analysis process.
 * - ExpenseAnalysisInput - The input type for the analyzeExpenses function.
 * - ExpenseAnalysisOutput - The return type for the analyzeExpenses function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TransactionSchema = z.object({
    description: z.string(),
    amount: z.number(),
    category: z.string(),
    date: z.string(),
    type: z.enum(['income', 'expense']),
});

const ExpenseAnalysisInputSchema = z.object({
  transactions: z.array(TransactionSchema).describe("The user's transactions for the selected month."),
  month: z.string().describe("The month being analyzed (e.g., 'Janeiro de 2024')."),
});
export type ExpenseAnalysisInput = z.infer<typeof ExpenseAnalysisInputSchema>;

const InsightSchema = z.object({
    type: z.enum(['trend', 'anomaly', 'suggestion']).describe("The type of insight: 'trend' for spending patterns, 'anomaly' for unusual transactions, or 'suggestion' for savings tips."),
    title: z.string().describe("A short, catchy title for the insight."),
    description: z.string().describe("A detailed description of the insight, explaining the finding."),
});

const ExpenseAnalysisOutputSchema = z.object({
  overallSummary: z.string().describe("A brief, two-sentence summary of the user's financial health for the month."),
  insights: z.array(InsightSchema).describe("A list of financial insights, anomalies, and suggestions."),
});
export type ExpenseAnalysisOutput = z.infer<typeof ExpenseAnalysisOutputSchema>;


export async function analyzeExpenses(input: ExpenseAnalysisInput): Promise<ExpenseAnalysisOutput> {
  return expenseAnalysisFlow(input);
}


const prompt = ai.definePrompt({
  name: 'expenseAnalysisPrompt',
  input: {schema: ExpenseAnalysisInputSchema},
  output: {schema: ExpenseAnalysisOutputSchema},
  prompt: `Você é um assistente financeiro especialista em análise de despesas. Sua tarefa é analisar a lista de transações de um usuário para o mês de {{{month}}} e fornecer um resumo geral, insights, detecção de anomalias e sugestões de economia.

Seja conciso, direto e útil. Aja como um consultor financeiro amigável.

**Transações do Mês:**
{{#each transactions}}
- {{{description}}}: R$ {{{amount}}} (Categoria: {{{category}}}, Data: {{{date}}}, Tipo: {{{type}}})
{{/each}}

**Sua Análise:**

1.  **Resumo Geral:** Escreva um resumo de duas frases sobre a saúde financeira do usuário este mês.
2.  **Insights e Anomalias:** Analise os gastos e identifique:
    *   **Tendências (trends):** Maiores categorias de gastos, aumentos ou diminuições significativas em relação a um padrão (se houver dados para comparação).
    *   **Anomalias (anomalies):** Cobranças que parecem duplicadas (mesma descrição e valor em datas próximas), gastos muito fora do padrão, ou assinaturas recorrentes que possam ser otimizadas.
    *   **Sugestões (suggestions):** Dê dicas práticas e acionáveis para o usuário economizar dinheiro com base nos seus hábitos de consumo.

Para cada item encontrado, crie um objeto no array 'insights' com um tipo ('trend', 'anomaly', 'suggestion'), um título curto e uma descrição clara.

Gere pelo menos 3 insights variados. Forneça a resposta no formato JSON especificado.
`,
});

const expenseAnalysisFlow = ai.defineFlow(
  {
    name: 'expenseAnalysisFlow',
    inputSchema: ExpenseAnalysisInputSchema,
    outputSchema: ExpenseAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
