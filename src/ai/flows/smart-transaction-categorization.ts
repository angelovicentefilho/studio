'use server';
/**
 * @fileOverview An AI-powered tool that offers smart categorization of uncategorized transactions.
 *
 * - categorizeTransaction - A function that handles the transaction categorization process.
 * - CategorizeTransactionInput - The input type for the categorizeTransaction function.
 * - CategorizeTransactionOutput - The return type for the categorizeTransaction function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CategorizeTransactionInputSchema = z.object({
  transactionDescription: z
    .string()
    .describe('The description of the uncategorized transaction.'),
  availableCategories: z
    .string()
    .array()
    .describe('The list of available categories to choose from.'),
  userPastTransactions: z
    .string()
    .array()
    .optional()
    .describe('Past transactions of the user with their categories'),
});
export type CategorizeTransactionInput = z.infer<typeof CategorizeTransactionInputSchema>;

const CategorizeTransactionOutputSchema = z.object({
  recommendedCategory: z
    .string()
    .describe('The AI-recommended category for the transaction.'),
  confidenceScore: z
    .number()
    .optional()
    .describe('A score indicating the confidence level of the AI in its recommendation (0-1).'),
  reasoning: z
    .string()
    .optional()
    .describe('The AI reasoning behind the category recommendation.'),
});
export type CategorizeTransactionOutput = z.infer<typeof CategorizeTransactionOutputSchema>;

export async function categorizeTransaction(
  input: CategorizeTransactionInput
): Promise<CategorizeTransactionOutput> {
  return categorizeTransactionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'categorizeTransactionPrompt',
  input: {schema: CategorizeTransactionInputSchema},
  output: {schema: CategorizeTransactionOutputSchema},
  prompt: `You are an expert financial advisor specializing in categorizing user transactions.

You will receive a transaction description and a list of available categories.
Your task is to recommend the most appropriate category for the transaction.
If userPastTransactions are available, learn the user spending habbits.

Transaction Description: {{{transactionDescription}}}
Available Categories: {{#each availableCategories}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
User Past Transactions: {{#each userPastTransactions}}{{{this}}}\n{{/each}}

Based on the transaction description and available categories, recommend the most suitable category.
Include your reasoning for the recommendation in the reasoning field.
Also, provide a confidence score (0-1) for your recommendation in the confidenceScore field.
Make sure that your answer is in JSON format.
`,
});

const categorizeTransactionFlow = ai.defineFlow(
  {
    name: 'categorizeTransactionFlow',
    inputSchema: CategorizeTransactionInputSchema,
    outputSchema: CategorizeTransactionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
