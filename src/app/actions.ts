'use server';

import { suggestTrade } from '@/ai/flows/suggest-trade';
import { mainConversation } from '@/ai/flows/main-conversation';

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  image?: string;
};

export type ChatState = {
  messages: Message[];
};

export async function submitQuery(
  prevState: ChatState,
  formData: FormData
): Promise<ChatState> {
  const userInput = formData.get('message') as string;
  const imageUri = formData.get('imageUri') as string;
  const audioUri = formData.get('audioUri') as string;

  if (!userInput && !audioUri && !imageUri) {
    return prevState;
  }

  const userMessage: Message = {
    id: Date.now().toString(),
    role: 'user',
    content: userInput || (audioUri ? '[Voice Message]' : '[Image Analysis Request]'),
    image: imageUri || undefined,
  };

  const newMessages: Message[] = [...prevState.messages, userMessage];

  let aiResponseContent = "I'm analyzing the markets for you...";

  try {
    const lowerCaseInput = (userInput || "").toLowerCase();
    const containsUrdu = /[\u0600-\u06FF]/.test(userInput || "");
    const instruction = containsUrdu ? ' Respond in Urdu.' : '';

    const isTradeQuery = lowerCaseInput.includes('suggest a trade') || 
                         lowerCaseInput.includes('trade gold') || 
                         lowerCaseInput.includes('xauusd signal') ||
                         (containsUrdu && (userInput.includes('تجارت') || userInput.includes('سگنل')));

    if (isTradeQuery) {
      const tradeSuggestion = await suggestTrade({ 
        query: (userInput || "Suggest a gold trade") + instruction,
        image: imageUri || undefined,
        audio: audioUri || undefined
      });
      
      aiResponseContent = `### 🏆 XAUUSD Trade Signal\n
- **Action:** ${tradeSuggestion.action}
- **Entry:** $${tradeSuggestion.entryPrice.toFixed(2)}
- **TP (Take Profit):** $${tradeSuggestion.targetPrice.toFixed(2)}
- **SL (Stop Loss):** $${tradeSuggestion.stopLoss.toFixed(2)}\n
**Market Rationale:**\n${tradeSuggestion.reasoning}`;

    } else {
        const history = prevState.messages.map(m => ({ role: m.role, content: m.content }));
        const conversationResponse = await mainConversation({ 
          query: (userInput || "Analyze this") + instruction, 
          history,
          image: imageUri || undefined,
          audio: audioUri || undefined
        });
        aiResponseContent = conversationResponse.response;
    }
  } catch (error) {
    console.error(error);
    aiResponseContent = 'There was an issue analyzing the market data or media. Please try again.';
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
