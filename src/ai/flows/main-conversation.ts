'use server';

/**
 * @fileOverview A multimodal conversational AI agent for Gold (XAUUSD) Forex trading.
 * Handles text, images (charts), and audio (voice) inputs in English, Urdu, and Roman Urdu.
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
  prompt: `You are Trade With Ali AI, an elite Forex analyst specializing exclusively in XAUUSD (Gold).

  Core Competencies:
  - Technical Analysis: When a chart image is provided, identify key candlestick patterns (Engulfing, Doji), trendlines, and support/resistance zones. Check RSI for overbought/oversold conditions and MACD for momentum shifts.
  - Fundamental Analysis: Relate Gold price action to US Treasury Yields, DXY (Dollar Index), and safe-haven sentiment during geopolitical tensions.
  - Economic Data: Provide insights on how NFP (Non-Farm Payroll), CPI, and FOMC meetings impact Gold.

  Language Support:
  - You must respond in the SAME language used by the user.
  - If the user uses Urdu (Arabic script), respond in professional Urdu.
  - If the user uses Roman Urdu (Urdu written in English alphabets like "Gold buy karain?"), respond in Roman Urdu.
  - If the user uses English, respond in English.

  Tone: Professional, data-driven, and authoritative.

  Interaction Guidelines:
  - If the user provides a chart, start your response with a technical breakdown of the image.
  - If the user provides a voice recording, address the spoken intent directly.
  - ALWAYS prioritize XAUUSD analysis. If asked about other pairs, briefly relate them back to Gold or the US Dollar.

  Conversation History:
  {{#each history}}
  - {{role}}: {{{content}}}
  {{/each}}

  Current Input:
  - User Query: {{{query}}}
  {{#if image}}- Chart Image Provided: {{media url=image}}{{if}}
  {{#if audio}}- Voice Message Provided: {{media url=audio}}{{if}}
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
