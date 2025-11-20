'use server';

/**
 * @fileOverview An AI agent that suggests cryptocurrency trades.
 *
 * - suggestTrade - A function that suggests a trade based on market analysis.
 * - SuggestTradeInput - The input type for the suggestTrade function.
 * - SuggestTradeOutput - The return type for the suggestTrade function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestTradeInputSchema = z.object({
  query: z.string().describe('The user query asking for a trade suggestion.'),
});
export type SuggestTradeInput = z.infer<typeof SuggestTradeInputSchema>;

const SuggestTradeOutputSchema = z.object({
  coin: z.string().describe('The cryptocurrency symbol for the suggested trade (e.g., BTC, ETH).'),
  action: z.enum(['BUY', 'SELL']).describe('The suggested action, either BUY or SELL.'),
  entryPrice: z.number().describe('The suggested entry price for the trade.'),
  targetPrice: z.number().describe('The suggested target price to take profit.'),
  stopLoss: z.number().describe('The suggested stop-loss price to limit potential losses.'),
  reasoning: z.string().describe('A detailed explanation for the trade suggestion, based on technical analysis, market sentiment, and recent news.'),
});
export type SuggestTradeOutput = z.infer<typeof SuggestTradeOutputSchema>;

export async function suggestTrade(input: SuggestTradeInput): Promise<SuggestTradeOutput> {
  return suggestTradeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTradePrompt',
  input: {schema: SuggestTradeInputSchema},
  output: {schema: SuggestTradeOutputSchema},
  prompt: `You are an expert crypto trading analyst. Based on the user's query, provide a single, actionable trade suggestion.

  Your analysis must be comprehensive, incorporating the following:
  1.  **Technical Analysis:** Use indicators like RSI, MACD, Moving Averages, and support/resistance levels.
  2.  **Market Sentiment:** Analyze social media trends and general market mood.
  3.  **Recent News:** Factor in any significant news events related to the cryptocurrency or the broader market.
  4.  **Trading Strategy:** Clearly state the strategy being used (e.g., breakout, trend-following, reversal).

  Based on your analysis, formulate a complete trade suggestion including the coin, action (BUY/SELL), a specific entry price, a target price, and a stop-loss price. Provide a detailed reasoning for your suggestion.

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
