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
    content: userInput || (audioUri ? '[Voice Message]' : '[Image Uploaded]'),
    image: imageUri,
  };

  const newMessages: Message[] = [...prevState.messages, userMessage];

  let aiResponseContent = "";

  try {
    const lowerCaseInput = (userInput || "").toLowerCase();
    const languageInstruction = " (Respond in the same language and script as the user).";

    // Detect if the user is explicitly asking for a "Trade Signal" or "Suggestion"
    const signalKeywords = ['signal', 'trade setup', 'suggest a trade', 'entry price', 'sl tp', 'سگنل', 'trade do', 'trade setup btao'];
    const isSignalRequest = signalKeywords.some(keyword => lowerCaseInput.includes(keyword));

    if (isSignalRequest) {
      const tradeSuggestion = await suggestTrade({ 
        query: (userInput || "Suggest a professional gold trade setup") + languageInstruction,
        image: imageUri,
        audio: audioUri
      });
      
      aiResponseContent = `### 🏆 XAUUSD Precision Signal\n
- **Action:** ${tradeSuggestion.action}
- **Entry:** $${tradeSuggestion.entryPrice.toFixed(2)}
- **Take Profit:** $${tradeSuggestion.targetPrice.toFixed(2)}
- **Stop Loss:** $${tradeSuggestion.stopLoss.toFixed(2)}\n
**Reasoning:**\n${tradeSuggestion.reasoning}`;

    } else {
        // Fallback to conversational multimodal chat
        const history = prevState.messages.slice(-6).map(m => ({ 
          role: m.role, 
          content: m.content 
        }));
        
        const conversationResponse = await mainConversation({ 
          query: (userInput || "Let's discuss the market") + languageInstruction, 
          history,
          image: imageUri,
          audio: audioUri
        });
        aiResponseContent = conversationResponse.response;
    }
  } catch (error) {
    console.error('AI Processing Error:', error);
    aiResponseContent = isUrduScript 
      ? 'معذرت، مارکیٹ ڈیٹا کے تجزیہ میں کچھ مسئلہ ہوا ہے۔ دوبارہ کوشش کریں علی بھائی۔' 
      : 'I encountered an error analyzing the market data. Let\'s try that again, Ali.';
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
