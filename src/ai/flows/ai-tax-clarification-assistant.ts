'use server';
/**
 * @fileOverview An AI-powered tool that interprets complex Russian tax regulations and provides simplified explanations.
 *
 * - aiTaxClarificationAssistant - A function that processes user queries about tax regulations and figures.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { AiSettings } from '@/lib/types';

const BusinessProfileSchema = z.object({
  legalEntityType: z.enum(['OOO_USN', 'OOO_NDS', 'IP']).describe('Legal entity type.'),
  inn: z.string().describe('Company tax identification number.'),
  region: z.string().describe('The region of business operation.'),
  usnType: z.enum(['income', 'income_expense']).optional().describe('Type of USN tax regime.'),
  usnRate: z.number().optional().describe('USN tax rate in percentage.'),
  hasEmployees: z.boolean().describe('Whether the company has employees.'),
  employeeCount: z.number().int().min(0).describe('Number of employees.'),
  isSmallBusiness: z.boolean().describe('Whether the company is classified as a small business.'),
  usesPatent: z.boolean().optional().describe('Whether the individual entrepreneur uses a patent tax system.'),
  reducedRates: z.boolean().describe('Whether the company qualifies for reduced tax rates.'),
  itCompany: z.boolean().describe('Whether the company is an IT company.'),
});

const AITaxClarificationAssistantInputSchema = z.object({
  question: z.string().describe('The user\'s specific question.'),
  businessProfile: BusinessProfileSchema.describe('The user\'s business profile details.'),
  calculatedFiguresContext: z.string().optional().describe('Optional: context of calculated figures.'),
  aiConfig: z.any().optional().describe('AI Configuration from user settings.'),
});

export type AITaxClarificationAssistantInput = z.infer<typeof AITaxClarificationAssistantInputSchema>;

const AITaxClarificationAssistantOutputSchema = z.object({
  explanation: z.string().describe('A simplified and clear explanation.'),
});

export type AITaxClarificationAssistantOutput = z.infer<typeof AITaxClarificationAssistantOutputSchema>;

export async function aiTaxClarificationAssistant(input: AITaxClarificationAssistantInput): Promise<AITaxClarificationAssistantOutput> {
  const config = input.aiConfig as AiSettings;
  
  // Динамически выбираем модель и параметры на основе настроек пользователя
  const model = config?.provider === 'ollama' ? `ollama/${config.model}` : (config?.model || 'googleai/gemini-2.5-flash');

  const { output } = await ai.generate({
    model,
    system: config?.systemPrompt || 'Вы — экспертный ИИ-ассистент по налогам РФ.',
    config: {
      temperature: config?.temperature ?? 0.7,
      topP: config?.topP ?? 0.9,
      maxOutputTokens: config?.numCtx ?? 2048,
    },
    prompt: `
Бизнес-профиль пользователя:
Тип: ${input.businessProfile.legalEntityType}
ИНН: ${input.businessProfile.inn}
Регион: ${input.businessProfile.region}
${input.businessProfile.usnType ? `УСН: ${input.businessProfile.usnType} (${input.businessProfile.usnRate}%)` : ''}
Сотрудники: ${input.businessProfile.hasEmployees ? input.businessProfile.employeeCount : 'Нет'}
МСП: ${input.businessProfile.isSmallBusiness ? 'Да' : 'Нет'}
IT-компания: ${input.businessProfile.itCompany ? 'Да' : 'Нет'}

Вопрос: ${input.question}

${input.calculatedFiguresContext ? `Контекст расчетов: ${input.calculatedFiguresContext}` : ''}

Дайте подробный и понятный ответ, учитывая специфику законодательства РФ на 2025 год.
`,
    output: { schema: AITaxClarificationAssistantOutputSchema }
  });

  return output!;
}
