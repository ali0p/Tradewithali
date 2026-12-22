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
  const imageUri = formData.get('imageUri') as string || undefined;
  const audioUri = formData.get('audioUri') as string || undefined;

  if (!userInput && !audioUri && !imageUri) return prevState;

  const urduPattern = /[\u0600-\u06FF]/;
  const isUrduScript = urduPattern.test(userInput || "");

  const userMessage: Message = {
    id: Date.now().toString(),
    role: 'user',
    content: userInput || (audioUri ? '[Voice Message]' : '[Image Uploaded]'),
    image: imageUri,
  };

  const newMessages = [...prevState.messages, userMessage];
  let aiResponseContent = "";

  try {
    const lowerInput = (userInput || "").toLowerCase();
    const isSignal = ['signal', 'trade', 'entry', 'sl', 'tp', 'سگنل'].some(k => lowerInput.includes(k));

    if (isSignal) {
      const trade = await suggestTrade({ 
        query: userInput || "Suggest a gold trade", 
        image: imageUri, 
        audio: audioUri 
      });
      aiResponseContent = `### 🏆 XAUUSD Signal\n- **Action:** ${trade.action}\n- **Entry:** $${trade.entryPrice}\n- **TP:** $${trade.targetPrice}\n- **SL:** $${trade.stopLoss}\n\n**Analysis:** ${trade.reasoning}`;
    } else {
      const chat = await mainConversation({ 
        query: userInput || "Analyze the market", 
        history: prevState.messages.slice(-5).map(m => ({ role: m.role, content: m.content })),
        image: imageUri,
        audio: audioUri
      });
      aiResponseContent = chat.response;
    }
  } catch (error: any) {
    console.error('Genkit Error:', error);
    aiResponseContent = isUrduScript 
      ? "Maazrat, system busy hai. Dubara try karein. (Make sure API Key is set in Vercel)" 
      : "I'm having trouble connecting to the market. Please ensure your Gemini API Key is configured in Vercel settings.";
  }

  return {
    messages: [...newMessages, { id: (Date.now() + 1).toString(), role: 'assistant', content: aiResponseContent }],
  };
}
