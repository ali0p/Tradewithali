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
  const imageUriRaw = formData.get('imageUri') as string;
  const audioUriRaw = formData.get('audioUri') as string;

  const imageUri = imageUriRaw || undefined;
  const audioUri = audioUriRaw || undefined;

  // Ensure we have at least one form of input
  if (!userInput && !audioUri && !imageUri) {
    return prevState;
  }

  const urduPattern = /[\u0600-\u06FF]/;
  const isUrduScript = urduPattern.test(userInput || "");

  const userMessage: Message = {
    id: Date.now().toString(),
    role: 'user',
    content: userInput || (audioUri ? '[Voice Message Captured]' : '[Chart Image Uploaded]'),
    image: imageUri,
  };

  const newMessages: Message[] = [...prevState.messages, userMessage];

  let aiResponseContent = "Analyzing the XAUUSD market dynamics...";

  try {
    const lowerCaseInput = (userInput || "").toLowerCase();
    // Broad instruction to match user language and script
    const languageInstruction = " (Respond in the same language and script as the query: English, Urdu, or Roman Urdu).";

    const tradeKeywords = ['suggest', 'trade', 'signal', 'entry', 'buy', 'sell', 'gold', 'xauusd', 'تجارت', 'سگنل', 'lena', 'lenay', 'khareed', 'farokht'];
    const isTradeQuery = tradeKeywords.some(keyword => lowerCaseInput.includes(keyword));

    if (isTradeQuery && (lowerCaseInput.includes('suggest') || lowerCaseInput.includes('تجویز') || lowerCaseInput.includes('do'))) {
      const tradeSuggestion = await suggestTrade({ 
        query: (userInput || "Suggest a professional gold trade setup") + languageInstruction,
        image: imageUri,
        audio: audioUri
      });
      
      const actionLabel = tradeSuggestion.action;
      
      aiResponseContent = `### 🏆 XAUUSD Professional Signal\n
- **Action:** ${actionLabel}
- **Entry Price:** $${tradeSuggestion.entryPrice.toFixed(2)}
- **Take Profit (TP):** $${tradeSuggestion.targetPrice.toFixed(2)}
- **Stop Loss (SL):** $${tradeSuggestion.stopLoss.toFixed(2)}\n
**Market Analysis:**\n${tradeSuggestion.reasoning}`;

    } else {
        const history = prevState.messages.map(m => ({ role: m.role, content: m.content }));
        const conversationResponse = await mainConversation({ 
          query: (userInput || "Perform technical analysis on this input") + languageInstruction, 
          history,
          image: imageUri,
          audio: audioUri
        });
        aiResponseContent = conversationResponse.response;
    }
  } catch (error) {
    console.error('AI Processing Error:', error);
    aiResponseContent = isUrduScript 
      ? 'مارکیٹ ڈیٹا یا میڈیا کے تجزیہ میں کچھ مسئلہ پیش آیا ہے۔ براہ کرم دوبارہ کوشش کریں۔' 
      : 'Market data analysis error. Please try again or re-upload your chart. (Technical issue occurred).';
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
