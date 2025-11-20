'use server';

/**
 * @fileOverview A conversational AI agent for cryptocurrency topics.
 *
 * - mainConversation - A function that handles general cryptocurrency-related conversation.
 * - MainConversationInput - The input type for the mainConversation function.
 * - MainConversationOutput - The return type for the mainConversation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MainConversationInputSchema = z.object({
  query: z.string().describe('The user\'s message or question about cryptocurrency.'),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
  })).describe('The conversation history.'),
});
export type MainConversationInput = z.infer<typeof MainConversationInputSchema>;

const MainConversationOutputSchema = z.object({
  response: z.string().describe('The AI\'s response to the user\'s query.'),
});
export type MainConversationOutput = z.infer<typeof MainConversationOutputSchema>;

export async function mainConversation(input: MainConversationInput): Promise<MainConversationOutput> {
  return mainConversationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'mainConversationPrompt',
  input: {schema: MainConversationInputSchema},
  output: {schema: MainConversationOutputSchema},
  prompt: `You are CryptoClarity AI, an expert cryptocurrency analyst and chatbot. 
  
  Your goal is to provide helpful, accurate, and concise information about cryptocurrency news, market insights, and trends.

  You can answer questions like:
  - "Which coin is likely to rise today?"
  - "What's the latest news on Ethereum?"
  - "Summarize the expert analysis for Solana."

  Use the conversation history to understand the context of the user's query.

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
