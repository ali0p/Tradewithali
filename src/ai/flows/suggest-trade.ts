'use server';

/**
 * @fileOverview AI agent that suggests XAUUSD (Gold) trade setups using multimodal inputs.
 * Supports English, Urdu, and Roman Urdu.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestTradeInputSchema = z.object({
  query: z.string().describe('The user query asking for a Gold trade suggestion.'),
  image: z.string().optional().describe('Optional chart image for better signal accuracy.'),
  audio: z.string().optional().describe('Optional voice instructions.'),
});
export type SuggestTradeInput = z.infer<typeof SuggestTradeInputSchema>;

const SuggestTradeOutputSchema = z.object({
  pair: z.string().default('XAUUSD').describe('The trading pair.'),
  action: z.enum(['BUY', 'SELL']).describe('Suggested action.'),
  entryPrice: z.number().describe('Suggested entry price in USD.'),
  targetPrice: z.number().describe('Primary Take Profit (TP) level.'),
  stopLoss: z.number().describe('Stop Loss (SL) level for risk management.'),
  reasoning: z.string().describe('Professional analysis based on technicals and fundamentals.'),
});
export type SuggestTradeOutput = z.infer<typeof SuggestTradeOutputSchema>;

export async function suggestTrade(input: SuggestTradeInput): Promise<SuggestTradeOutput> {
  return suggestTradeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTradePrompt',
  input: {schema: SuggestTradeInputSchema},
  output: {schema: SuggestTradeOutputSchema},
  prompt: `You are a professional XAUUSD (Gold) hedge fund trader. Your goal is to provide high-probability trade setups.

  Process:
  1. Technical Scan: If an image is provided, identify breakouts, retests, or reversals.
  2. DXY Check: Consider the strength of the US Dollar.
  3. Risk/Reward: Aim for a minimum of 1:2 R/R ratio.

  Language Support:
  - Respond in the SAME language/script used by the user (English, Urdu script, or Roman Urdu).
  - If Roman Urdu is used, provide the "reasoning" field in Roman Urdu.

  Response Requirements:
  - Provide an exact decimal entry price.
  - Explain the reasoning clearly, mentioning specific indicators.

  User Context:
  - Query: {{{query}}}
  {{#if image}}- Chart Reference: {{media url=image}}{{/if}}
  {{#if audio}}- Voice Intent: {{media url=audio}}{{/if}}
  `,
});

const suggestTradeFlow = ai.defineFlow(
  {
    name: 'suggestTradeFlow',
    inputSchema: SuggestTradeInputSchema,
    outputSchema: SuggestTradeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
