'use server';

import { getCryptoPrediction } from '@/ai/flows/get-crypto-prediction';
import { summarizeExpertAnalysis } from '@/ai/flows/summarize-expert-analysis';
import { suggestTrade } from '@/ai/flows/suggest-trade';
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

    } else if (lowerCaseInput.includes('predict') || lowerCaseInput.includes('rise') || (containsUrdu && (userInput.includes('پیشین گوئی') || userInput.includes('بڑھے')))) {
      const prediction = await getCryptoPrediction({ query: userInput + instruction });
      aiResponseContent = `Based on my analysis, **${prediction.coin}** shows potential for a short-term price increase. \n\n**Reasoning:** ${prediction.reason}`;
       if (containsUrdu) {
        aiResponseContent = `میرے تجزیے کی بنیاد پر، **${prediction.coin}** میں قلیل مدتی قیمت میں اضافے کا امکان ہے۔ \n\n**وجہ:** ${prediction.reason}`;
      }
    } else if (lowerCaseInput.includes('news') || (containsUrdu && userInput.includes('خبر'))) {
      const coin = cryptoData.find(c => lowerCaseInput.includes(c.name.toLowerCase()));
      if (coin) {
        aiResponseContent = `Here's the latest on ${coin.name}: Market sentiment is cautiously optimistic following recent protocol upgrades. Trading volume has seen a 15% increase in the last 24 hours. Analysts are watching for a potential breakout above the ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(coin.price * 1.1)} resistance level.`;
      } else {
        aiResponseContent = "Which cryptocurrency's news are you interested in? For example: 'Latest news on Bitcoin'.";
        if (containsUrdu) {
            aiResponseContent = "آپ کس کریپٹو کرنسی کی خبروں میں دلچسپی رکھتے ہیں؟ مثال کے طور پر: 'بٹ کوائن کی تازہ ترین خبریں'۔";
        }
      }
    } else if (lowerCaseInput.includes('summarize') || (containsUrdu && userInput.includes('خلاصہ'))) {
      const coin = cryptoData.find(c => lowerCaseInput.includes(c.name.toLowerCase()));
      if (coin) {
        const expertAnalysisText = `Recent technical analysis for ${coin.name} (${coin.symbol}) indicates a bullish divergence on the 4-hour chart, suggesting upward momentum may be building. On-chain data reveals an increase in whale accumulation over the past 7 days. However, the broader macroeconomic environment presents some headwinds, with regulatory uncertainty remaining a key concern for institutional investors. Key support is at ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(coin.price * 0.9)}, while resistance is at ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(coin.price * 1.1)}.`;
        const summary = await summarizeExpertAnalysis({ cryptoName: coin.name, expertAnalysis: expertAnalysisText + instruction });
        aiResponseContent = `**AI Summary of Expert Analysis for ${coin.name}:**\n\n${summary.summary}`;
      } else {
        aiResponseContent = "Which cryptocurrency's analysis would you like me to summarize?";
        if (containsUrdu) {
            aiResponseContent = "آپ کس کریپٹو کرنسی کے تجزیے کا خلاصہ چاہتے ہیں؟";
        }
      }
    } else {
        aiResponseContent = "I'm ready to help! You can ask me for predictions ('Which coin will rise?'), news ('Latest on Ethereum'), or a summary of expert analysis ('Summarize the analysis for Solana').";
        if (containsUrdu) {
            aiResponseContent = "میں مدد کے لیے تیار ہوں! آپ مجھ سے پیشین گوئیاں ('کون سا سکہ بڑھے گا؟')، خبریں ('ایتھریم پر تازہ ترین')، یا ماہرین کے تجزیے کا خلاصہ ('سولانا کے تجزیے کا خلاصہ') مانگ سکتے ہیں۔";
        }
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
