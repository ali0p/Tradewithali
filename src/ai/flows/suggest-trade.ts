'use server';

/**
 * @fileOverview AI agent that suggests XAUUSD (Gold) trade setups.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestTradeInputSchema = z.object({
  query: z.string().describe('The user query asking for a Gold trade suggestion.'),
});
export type SuggestTradeInput = z.infer<typeof SuggestTradeInputSchema>;

const SuggestTradeOutputSchema = z.object({
  pair: z.string().default('XAUUSD').describe('The trading pair (usually XAUUSD).'),
  action: z.enum(['BUY', 'SELL']).describe('Suggested action.'),
  entryPrice: z.number().describe('Suggested entry price.'),
  targetPrice: z.number().describe('Take profit target.'),
  stopLoss: z.number().describe('Stop-loss level.'),
  reasoning: z.string().describe('Analysis based on technicals and fundamentals.'),
});
export type SuggestTradeOutput = z.infer<typeof SuggestTradeOutputSchema>;

export async function suggestTrade(input: SuggestTradeInput): Promise<SuggestTradeOutput> {
  return suggestTradeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTradePrompt',
  input: {schema: SuggestTradeInputSchema},
  output: {schema: SuggestTradeOutputSchema},
  prompt: `You are a professional XAUUSD (Gold) trader. Analyze the market and provide a specific trade setup.

  Incorporate:
  1. Technicals: Overbought/Oversold conditions, trendlines, and key liquidity zones.
  2. DXY Correlation: How the current US Dollar strength is affecting Gold.
  3. News Context: Upcoming Fed speeches or data releases.
  4. Strategy: Clearly state if it's a breakout, scalp, or swing trade.

  User Query: {{{query}}}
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
