'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/smart-transaction-categorization.ts';
import '@/ai/flows/expense-analysis-flow.ts';
import '@/ai/flows/smart-goal-creation-flow.ts';
import '@/ai/flows/budget-recommendation-flow.ts';
