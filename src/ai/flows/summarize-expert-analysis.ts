'use server';

/**
 * @fileOverview Summarizes expert analysis for a given cryptocurrency.
 *
 * - summarizeExpertAnalysis - A function that summarizes expert analysis for a cryptocurrency.
 * - SummarizeExpertAnalysisInput - The input type for the summarizeExpertAnalysis function.
 * - SummarizeExpertAnalysisOutput - The return type for the summarizeExpertAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeExpertAnalysisInputSchema = z.object({
  cryptoName: z.string().describe('The name of the cryptocurrency to summarize expert analysis for.'),
  expertAnalysis: z.string().describe('The expert analysis to summarize.'),
});
export type SummarizeExpertAnalysisInput = z.infer<typeof SummarizeExpertAnalysisInputSchema>;

const SummarizeExpertAnalysisOutputSchema = z.object({
  summary: z.string().describe('A summary of the expert analysis for the given cryptocurrency.'),
});
export type SummarizeExpertAnalysisOutput = z.infer<typeof SummarizeExpertAnalysisOutputSchema>;

export async function summarizeExpertAnalysis(input: SummarizeExpertAnalysisInput): Promise<SummarizeExpertAnalysisOutput> {
  return summarizeExpertAnalysisFlow(input);
}

const summarizeExpertAnalysisPrompt = ai.definePrompt({
  name: 'summarizeExpertAnalysisPrompt',
  input: {schema: SummarizeExpertAnalysisInputSchema},
  output: {schema: SummarizeExpertAnalysisOutputSchema},
  prompt: `Summarize the following expert analysis for {{cryptoName}}:\n\n{{expertAnalysis}}`,
});

const summarizeExpertAnalysisFlow = ai.defineFlow(
  {
    name: 'summarizeExpertAnalysisFlow',
    inputSchema: SummarizeExpertAnalysisInputSchema,
    outputSchema: SummarizeExpertAnalysisOutputSchema,
  },
  async input => {
    const {output} = await summarizeExpertAnalysisPrompt(input);
    return output!;
  }
);
