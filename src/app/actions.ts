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

  // Ensure we have at least one form of input
  if (!userInput && !audioUri && !imageUri) {
    return prevState;
  }

  const userMessage: Message = {
    id: Date.now().toString(),
    role: 'user',
    content: userInput || (audioUri ? '[Voice Message Captured]' : '[Chart Image Uploaded]'),
    image: imageUri || undefined,
  };

  const newMessages: Message[] = [...prevState.messages, userMessage];

  let aiResponseContent = "Analyzing the XAUUSD market dynamics...";

  try {
    const lowerCaseInput = (userInput || "").toLowerCase();
    const urduPattern = /[\u0600-\u06FF]/;
    const isUrdu = urduPattern.test(userInput || "");
    const languageInstruction = isUrdu ? ' Please respond in Urdu.' : ' Please respond in English.';

    const tradeKeywords = ['suggest', 'trade', 'signal', 'entry', 'buy', 'sell', 'gold', 'xauusd', 'تجارت', 'سگنل'];
    const isTradeQuery = tradeKeywords.some(keyword => lowerCaseInput.includes(keyword)) || 
                         (isUrdu && (userInput.includes('تجارت') || userInput.includes('سگنل') || userInput.includes('سونا')));

    if (isTradeQuery && lowerCaseInput.includes('suggest')) {
      const tradeSuggestion = await suggestTrade({ 
        query: (userInput || "Suggest a professional gold trade setup") + languageInstruction,
        image: imageUri || undefined,
        audio: audioUri || undefined
      });
      
      aiResponseContent = `### 🏆 XAUUSD Professional Signal\n
- **Action:** ${tradeSuggestion.action}
- **Entry Price:** $${tradeSuggestion.entryPrice.toFixed(2)}
- **Take Profit (TP):** $${tradeSuggestion.targetPrice.toFixed(2)}
- **Stop Loss (SL):** $${tradeSuggestion.stopLoss.toFixed(2)}\n
**Market Analysis:**\n${tradeSuggestion.reasoning}`;

    } else {
        const history = prevState.messages.map(m => ({ role: m.role, content: m.content }));
        const conversationResponse = await mainConversation({ 
          query: (userInput || "Perform technical analysis on this input") + languageInstruction, 
          history,
          image: imageUri || undefined,
          audio: audioUri || undefined
        });
        aiResponseContent = conversationResponse.response;
    }
  } catch (error) {
    console.error('AI Processing Error:', error);
    aiResponseContent = isUrdu 
      ? 'مارکیٹ ڈیٹا یا میڈیا کے تجزیہ میں کچھ مسئلہ پیش آیا ہے۔ براہ کرم دوبارہ کوشش کریں۔' 
      : 'There was an issue processing your market query or media files. Please ensure the chart is clear and try again.';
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
