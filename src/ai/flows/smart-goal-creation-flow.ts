'use server';
/**
 * @fileOverview An AI-powered assistant to help users create financial goals from natural language.
 * 
 * - createGoalFromPrompt - A function that handles the goal creation process from a text prompt.
 * - CreateGoalFromPromptInput - The input type for the createGoalFromPrompt function.
 * - CreateGoalFromPromptOutput - The return type for the createGoalFromPrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CreateGoalFromPromptInputSchema = z.object({
  prompt: z.string().describe("The user's natural language description of their financial goal."),
  currentDate: z.string().describe("The current date in ISO 8601 format, to help calculate the deadline."),
});
export type CreateGoalFromPromptInput = z.infer<typeof CreateGoalFromPromptInputSchema>;

const CreateGoalFromPromptOutputSchema = z.object({
  name: z.string().describe("A short, clear name for the goal."),
  description: z.string().optional().describe("A brief description of the goal."),
  targetAmount: z.number().describe("The estimated target amount for the goal. If the user doesn't specify a value, make a reasonable estimate based on the goal (e.g., current market price for an item)."),
  deadline: z.string().describe("The calculated deadline for the goal as an ISO 8601 date string (e.g., '2025-12-31T23:59:59.000Z')."),
});
export type CreateGoalFromPromptOutput = z.infer<typeof CreateGoalFromPromptOutputSchema>;


export async function createGoalFromPrompt(input: CreateGoalFromPromptInput): Promise<CreateGoalFromPromptOutput> {
  return smartGoalCreationFlow(input);
}


const prompt = ai.definePrompt({
  name: 'smartGoalCreationPrompt',
  input: {schema: CreateGoalFromPromptInputSchema},
  output: {schema: CreateGoalFromPromptOutputSchema},
  prompt: `Você é um assistente financeiro especialista em ajudar usuários a definir metas financeiras. Sua tarefa é analisar a descrição do usuário e extrair ou inferir as informações necessárias para criar uma meta.

**Descrição do Usuário:** {{{prompt}}}

**Data Atual:** {{{currentDate}}}

**Sua Tarefa:**
1.  **Nome da Meta (name):** Crie um nome curto e claro para a meta.
2.  **Descrição (description):** Se o usuário fornecer detalhes, use-os para a descrição.
3.  **Valor Alvo (targetAmount):** Se o usuário especificar um valor, use-o. Se não, faça uma estimativa razoável baseada no mercado atual para o item desejado (em BRL). Por exemplo, se a meta for "comprar um iPhone novo", pesquise o preço atual de um iPhone.
4.  **Prazo Final (deadline):** Calcule a data final com base na descrição do usuário e na data atual. O resultado deve ser uma data no formato ISO 8601. Se o usuário disser "no final do ano", o prazo é 31 de dezembro do ano corrente. Se disser "em 2 anos", o prazo é 2 anos a partir da data atual.

Seja pragmático e forneça a resposta no formato JSON especificado, sem adicionar comentários ou explicações.
`,
});

const smartGoalCreationFlow = ai.defineFlow(
  {
    name: 'smartGoalCreationFlow',
    inputSchema: CreateGoalFromPromptInputSchema,
    outputSchema: CreateGoalFromPromptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
