'use server';
/**
 * @fileOverview An AI-powered assistant to help users with budget planning.
 * 
 * - getBudgetRecommendations - A function that handles budget recommendations.
 * - BudgetRecommendationInput - The input type for the getBudgetRecommendations function.
 * - BudgetRecommendationOutput - The return type for the getBudgetRecommendations function.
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

const BudgetRecommendationInputSchema = z.object({
  pastTransactions: z.array(TransactionSchema).describe("The user's transactions from previous months."),
  categories: z.array(z.string()).describe("The list of available expense categories."),
  month: z.string().describe("The month for which the budget is being planned (e.g., 'Agosto de 2024')."),
});
export type BudgetRecommendationInput = z.infer<typeof BudgetRecommendationInputSchema>;

const RecommendedBudgetSchema = z.object({
    category: z.string().describe("The category for the recommended budget."),
    amount: z.number().describe("The suggested budget amount for that category."),
    reasoning: z.string().describe("A brief explanation for the recommendation."),
});

const BudgetRecommendationOutputSchema = z.object({
  recommendations: z.array(RecommendedBudgetSchema).describe("A list of budget recommendations for different categories."),
  savingTips: z.array(z.string()).describe("A list of actionable saving tips based on spending habits."),
});
export type BudgetRecommendationOutput = z.infer<typeof BudgetRecommendationOutputSchema>;


export async function getBudgetRecommendations(input: BudgetRecommendationInput): Promise<BudgetRecommendationOutput> {
  return budgetRecommendationFlow(input);
}


const prompt = ai.definePrompt({
  name: 'budgetRecommendationPrompt',
  input: {schema: BudgetRecommendationInputSchema},
  output: {schema: BudgetRecommendationOutputSchema},
  prompt: `Você é um consultor financeiro especialista em planejamento orçamentário. Sua tarefa é analisar o histórico de transações de um usuário para sugerir um orçamento para o mês de {{{month}}}.

**Histórico de Transações:**
{{#each pastTransactions}}
- {{{description}}}: R$ {{{amount}}} (Categoria: {{{category}}}, Data: {{{date}}})
{{/each}}

**Categorias de Despesa Disponíveis:** {{#each categories}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

**Sua Tarefa:**
1.  **Analisar os Gastos:** Calcule o gasto médio mensal para as principais categorias de despesa com base no histórico fornecido.
2.  **Recomendar Orçamentos (recommendations):** Para cada categoria principal (ex: Alimentação, Transporte, Lazer), sugira um valor de orçamento realista. Forneça um breve motivo ('reasoning') para cada sugestão (ex: "Baseado na sua média de gastos" ou "Um pouco reduzido para incentivar economia"). Não crie recomendações para 'Salário' ou outras categorias de receita.
3.  **Dicas de Economia (savingTips):** Com base nos padrões de gastos, forneça 2 a 3 dicas práticas e acionáveis para o usuário reduzir despesas no próximo mês.

Seja pragmático e forneça a resposta no formato JSON especificado, sem adicionar comentários ou explicações.
`,
});

const budgetRecommendationFlow = ai.defineFlow(
  {
    name: 'budgetRecommendationFlow',
    inputSchema: BudgetRecommendationInputSchema,
    outputSchema: BudgetRecommendationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
