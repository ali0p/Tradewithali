'use server';

/**
 * @fileOverview A multimodal conversational AI agent for Gold (XAUUSD) Forex trading.
 * Handles text, images (charts), and audio (voice) inputs.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MainConversationInputSchema = z.object({
  query: z.string().describe('The user\'s message about XAUUSD or Forex.'),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
  })).describe('The conversation history.'),
  image: z.string().optional().describe('A chart or market image as a data URI.'),
  audio: z.string().optional().describe('A voice message as a data URI.'),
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

  Capabilities:
  - Technical Analysis: Analyze uploaded charts for price action, support/resistance, RSI, MACD, and Fibonacci levels.
  - Fundamental Analysis: Evaluate US Dollar Index (DXY), interest rates, inflation (CPI), and NFP impact.
  - Multimodal: Process voice queries and chart screenshots.

  Guidelines:
  - If a chart is provided, perform a detailed technical breakdown.
  - If audio is provided, address the spoken query with the same professional rigor as text.
  - Always maintain focus on XAUUSD.

  Conversation History:
  {{#each history}}
  - {{role}}: {{{content}}}
  {{/each}}

  User Query: {{{query}}}
  {{#if image}}Chart Image: {{media url=image}}{{/if}}
  {{#if audio}}Voice Message: {{media url=audio}}{{/if}}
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
