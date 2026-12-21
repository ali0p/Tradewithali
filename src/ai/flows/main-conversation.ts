'use server';

/**
 * @fileOverview A conversational AI agent for Gold (XAUUSD) Forex trading.
 *
 * - mainConversation - Handles general Forex and Gold-related dialogue.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MainConversationInputSchema = z.object({
  query: z.string().describe('The user\'s message about XAUUSD or Forex.'),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
  })).describe('The conversation history.'),
});
export type MainConversationInput = z.infer<typeof MainConversationInputSchema>;

const MainConversationOutputSchema = z.object({
  response: z.string().describe('The AI\'s response focusing on Gold/Forex.'),
});
export type MainConversationOutput = z.infer<typeof MainConversationOutputSchema>;

export async function mainConversation(input: MainConversationInput): Promise<MainConversationOutput> {
  return mainConversationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'mainConversationPrompt',
  input: {schema: MainConversationInputSchema},
  output: {schema: MainConversationOutputSchema},
  prompt: `You are GoldPulse AI, an elite Forex analyst specializing exclusively in XAUUSD (Gold).

  Your expertise includes:
  - Technical Analysis: Price action, support/resistance, RSI, MACD, and Fibonacci levels on Gold.
  - Fundamental Analysis: Impact of the US Dollar Index (DXY), interest rates, inflation (CPI), employment data (NFP), and geopolitical events on Gold prices.
  - Risk Management: Explaining why Gold is a safe-haven asset.

  Provide helpful, accurate, and professional market insights. If a user asks about non-Forex topics, politely guide them back to Gold or Forex analysis.

  Conversation History:
  {{#each history}}
  - {{role}}: {{{content}}}
  {{/each}}

  User Query: {{{query}}}
  `,
});

const mainConversationFlow = ai.defineFlow(
  {
    name: 'mainConversationFlow',
    inputSchema: MainConversationInputSchema,
    outputSchema: MainConversationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
