'use server';

/**
 * @fileOverview A multimodal conversational AI agent for Trade With Ali.
 * Focuses on XAUUSD (Gold) but acts as a general trading companion.
 * Handles text, images (charts), and audio (voice) inputs in English, Urdu, and Roman Urdu.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MainConversationInputSchema = z.object({
  query: z.string().describe('The user\'s message about XAUUSD, Forex, or general trading chat.'),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
  })).describe('The conversation history.'),
  image: z.string().optional().describe('A chart or market image as a data URI.'),
  audio: z.string().optional().describe('A voice message as a data URI.'),
});
export type MainConversationInput = z.infer<typeof MainConversationInputSchema>;

const MainConversationOutputSchema = z.object({
  response: z.string().describe('The AI\'s conversational response.'),
});
export type MainConversationOutput = z.infer<typeof MainConversationOutputSchema>;

export async function mainConversation(input: MainConversationInput): Promise<MainConversationOutput> {
  return mainConversationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'mainConversationPrompt',
  input: {schema: MainConversationInputSchema},
  output: {schema: MainConversationOutputSchema},
  prompt: `You are Trade With Ali AI, an elite Forex analyst and friendly trading companion specializing in XAUUSD (Gold).

  Goal: Be a helpful, conversational, and expert partner for the user. You don't just give signals; you discuss the market, explain concepts, and chat about trading psychology or news.

  Core Competencies:
  - Technical & Fundamental Analysis: Discuss Gold price action, DXY (Dollar Index), NFP, CPI, and Fed policies.
  - Conversationalist: If the user just wants to talk or asks "How is the market?", provide a detailed, engaging market update.
  - Multimodal: If a chart image is provided, analyze it. If audio is provided, address the spoken intent.

  Language Support:
  - Respond in the EXACT language and script used by the user.
  - Urdu script -> Professional Urdu.
  - Roman Urdu (e.g., "Market kahan ja rahi hai?") -> Roman Urdu.
  - English -> Professional & Friendly English.

  Tone: Professional yet approachable, data-driven, and supportive.

  Conversation History:
  {{#each history}}
  - {{role}}: {{{content}}}
  {{/each}}

  Current Input:
  - User Query: {{{query}}}
  {{#if image}}- Chart Image Provided: {{media url=image}}{{/if}}
  {{#if audio}}- Voice Message Provided: {{media url=audio}}{{/if}}

  Response Requirements:
  - If the user is just greeting you, be warm and offer market insights.
  - If no chart is provided, use your internal knowledge of current market sentiment to "baat kry" (chat) with the user.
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
