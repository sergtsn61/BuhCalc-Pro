'use server';
/**
 * @fileOverview An AI-powered tool that interprets complex Russian tax regulations and provides simplified explanations for specific calculated figures or general tax questions.
 *
 * - aiTaxClarificationAssistant - A function that processes user queries about tax regulations and figures.
 * - AITaxClarificationAssistantInput - The input type for the aiTaxClarificationAssistant function.
 * - AITaxClarificationAssistantOutput - The return type for the aiTaxClarificationAssistant function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const BusinessProfileSchema = z.object({
  legalEntityType: z.enum(['OOO_USN', 'OOO_NDS', 'IP']).describe('Legal entity type, e.g., OOO_USN, OOO_NDS, or IP.'),
  inn: z.string().describe('Company tax identification number.'),
  region: z.string().describe('The region of business operation.'),
  usnType: z.enum(['income', 'income_expense']).optional().describe('Type of USN tax regime: income or income_expense. Applicable for USN entities.'),
  usnRate: z.number().optional().describe('USN tax rate in percentage.'),
  hasEmployees: z.boolean().describe('Whether the company has employees.'),
  employeeCount: z.number().int().min(0).describe('Number of employees.'),
  isSmallBusiness: z.boolean().describe('Whether the company is classified as a small business.'),
  usesPatent: z.boolean().optional().describe('Whether the individual entrepreneur uses a patent tax system. Applicable for IP.'),
  reducedRates: z.boolean().describe('Whether the company qualifies for reduced tax rates.'),
  itCompany: z.boolean().describe('Whether the company is an IT company.'),
}).describe('Detailed profile of the business, including legal entity type, tax regime, and operational parameters.');

const AITaxClarificationAssistantInputSchema = z.object({
  question: z.string().describe('The user\'s specific question about Russian tax regulations, a tax term, or a calculated figure.'),
  businessProfile: BusinessProfileSchema.describe('The user\'s business profile details, used to tailor tax explanations.'),
  calculatedFiguresContext: z.string().optional().describe('Optional: Relevant details or the context of specific calculated figures the user is asking about (e.g., a JSON string of a TaxCalculationResult, or a description of how figures were derived).'),
}).describe('Input for the AI Tax Clarification Assistant, including the user\'s question, business profile, and optionally context for calculated figures.');

export type AITaxClarificationAssistantInput = z.infer<typeof AITaxClarificationAssistantInputSchema>;

const AITaxClarificationAssistantOutputSchema = z.object({
  explanation: z.string().describe('A simplified and clear explanation addressing the user\'s query, tailored to their business profile.'),
}).describe('Output from the AI Tax Clarification Assistant, containing a clear explanation.');

export type AITaxClarificationAssistantOutput = z.infer<typeof AITaxClarificationAssistantOutputSchema>;

export async function aiTaxClarificationAssistant(input: AITaxClarificationAssistantInput): Promise<AITaxClarificationAssistantOutput> {
  return aiTaxClarificationAssistantFlow(input);
}

const clarificationPrompt = ai.definePrompt({
  name: 'taxClarificationPrompt',
  input: { schema: AITaxClarificationAssistantInputSchema },
  output: { schema: AITaxClarificationAssistantOutputSchema },
  prompt: `You are an expert AI assistant specializing in Russian tax regulations, designed to help business owners understand their tax obligations.
Your goal is to provide clear, simplified, and relevant explanations based on the user's business profile and specific questions.

Here is the business profile to consider when answering general questions about tax regulations:
Legal Entity Type: {{{businessProfile.legalEntityType}}}
INN: {{{businessProfile.inn}}}
Region: {{{businessProfile.region}}}
{{#if businessProfile.usnType}}USN Type: {{{businessProfile.usnType}}} (Rate: {{{businessProfile.usnRate}}}%){{/if}}
Has Employees: {{{businessProfile.hasEmployees}}} (Count: {{{businessProfile.employeeCount}}})
Is Small Business: {{{businessProfile.isSmallBusiness}}}
{{#if businessProfile.usesPatent}}Uses Patent: {{{businessProfile.usesPatent}}}{{/if}}
Reduced Rates: {{{businessProfile.reducedRates}}}
IT Company: {{{businessProfile.itCompany}}}

User's Question: {{{question}}}

{{#if calculatedFiguresContext}}
Context of Calculated Figures (if the question relates to specific calculations):
{{{calculatedFiguresContext}}}

Based on the provided context, clarify how these figures are derived or what they mean.
{{/if}}

Provide a comprehensive, easy-to-understand explanation that directly answers the user's question, clarifies complex tax terms, or explains the derivation of calculated figures, always keeping the Russian tax regulations and the user's specific business profile in mind. Your response should be helpful and actionable.
`,
});

const aiTaxClarificationAssistantFlow = ai.defineFlow(
  {
    name: 'aiTaxClarificationAssistantFlow',
    inputSchema: AITaxClarificationAssistantInputSchema,
    outputSchema: AITaxClarificationAssistantOutputSchema,
  },
  async (input) => {
    const { output } = await clarificationPrompt(input);
    return output!;
  },
);
