'use server';

import { suggestTrade } from '@/ai/flows/suggest-trade';
import { mainConversation } from '@/ai/flows/main-conversation';
import { cryptoData } from '@/lib/data';

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

export type ChatState = {
  messages: Message[];
};

export async function submitQuery(
  prevState: ChatState,
  formData: FormData
): Promise<ChatState> {
  const userInput = formData.get('message') as string;

  if (!userInput) {
    return prevState;
  }

  const userMessage: Message = {
    id: Date.now().toString(),
    role: 'user',
    content: userInput,
  };

  const newMessages: Message[] = [...prevState.messages, userMessage];

  // A slight delay to simulate thinking and improve UX
  await new Promise(resolve => setTimeout(resolve, 1000));

  let aiResponseContent = "Sorry, I can't answer that right now.";

  try {
    const lowerCaseInput = userInput.toLowerCase();
    const containsUrdu = /[\u0600-\u06FF]/.test(userInput);
    const instruction = containsUrdu ? ' Respond in Urdu.' : '';

    if (lowerCaseInput.includes('suggest a trade') || (containsUrdu && userInput.includes('تجارت تجویز کریں'))) {
      const tradeSuggestion = await suggestTrade({ query: userInput + instruction });
      const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
      
      aiResponseContent = `**Trade Suggestion: ${tradeSuggestion.coin}**\n
- **Action:** ${tradeSuggestion.action}
- **Entry Price:** ${formatCurrency(tradeSuggestion.entryPrice)}
- **Target Price:** ${formatCurrency(tradeSuggestion.targetPrice)}
- **Stop-Loss:** ${formatCurrency(tradeSuggestion.stopLoss)}\n
**Reasoning:** ${tradeSuggestion.reasoning}`;

    } else {
        const history = prevState.messages.map(m => ({ role: m.role, content: m.content }));
        const conversationResponse = await mainConversation({ query: userInput + instruction, history });
        aiResponseContent = conversationResponse.response;
    }
  } catch (error) {
    console.error(error);
    aiResponseContent = 'An error occurred while processing your request. Please try again.';
  }

  const aiMessage: Message = {
    id: (Date.now() + 1).toString(),
    role: 'assistant',
    content: aiResponseContent,
  };

  return {
    messages: [...newMessages, aiMessage],
  };
}
