'use server';

/**
 * @fileOverview AI agent that suggests XAUUSD (Gold) trade setups using multimodal inputs.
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
  entryPrice: z.number().describe('Suggested entry price.'),
  targetPrice: z.number().describe('Take profit target.'),
  stopLoss: z.number().describe('Stop-loss level.'),
  reasoning: z.string().describe('Analysis based on technicals (including chart if provided) and fundamentals.'),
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

  If the user provided a chart image, look for patterns like double tops, head and shoulders, or trendline breakouts.
  Factor in the DXY strength and upcoming news.

  User Query: {{{query}}}
  {{#if image}}Chart Reference: {{media url=image}}{{/if}}
  {{#if audio}}Voice Intent: {{media url=audio}}{{/if}}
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
