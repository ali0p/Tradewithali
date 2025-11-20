'use server';

/**
 * @fileOverview A cryptocurrency prediction AI agent.
 *
 * - getCryptoPrediction - A function that handles the cryptocurrency prediction process.
 * - GetCryptoPredictionInput - The input type for the getCryptoPrediction function.
 * - GetCryptoPredictionOutput - The return type for the getCryptoPrediction function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetCryptoPredictionInputSchema = z.object({
  query: z.string().describe('The user query about cryptocurrency prediction.'),
});
export type GetCryptoPredictionInput = z.infer<typeof GetCryptoPredictionInputSchema>;

const GetCryptoPredictionOutputSchema = z.object({
  coin: z.string().describe('The cryptocurrency coin that is likely to rise today.'),
  reason: z.string().describe('The reasons for the predicted rise, based on trading volume, price trends, social media sentiment, and market news.'),
});
export type GetCryptoPredictionOutput = z.infer<typeof GetCryptoPredictionOutputSchema>;

export async function getCryptoPrediction(input: GetCryptoPredictionInput): Promise<GetCryptoPredictionOutput> {
  return getCryptoPredictionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getCryptoPredictionPrompt',
  input: {schema: GetCryptoPredictionInputSchema},
  output: {schema: GetCryptoPredictionOutputSchema},
  prompt: `You are an expert cryptocurrency analyst. A user is asking you which coin is likely to rise today and why.

  Consider recent trading volume, price trends, social media sentiment, and the latest market news.

  Query: {{{query}}}
  `,
});

const getCryptoPredictionFlow = ai.defineFlow(
  {
    name: 'getCryptoPredictionFlow',
    inputSchema: GetCryptoPredictionInputSchema,
    outputSchema: GetCryptoPredictionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
