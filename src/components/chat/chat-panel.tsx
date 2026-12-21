'use client';

import { useActionState, useEffect, useRef } from 'react';
import { submitQuery } from '@/app/actions';
import { ChatInput } from './chat-input';
import { MessageList } from './message-list';
import type { ChatState } from '@/app/actions';

const initialState: ChatState = {
  messages: [
    {
      id: '0',
      role: 'assistant',
      content:
        "Welcome to **GoldPulse AI**. I am your specialized XAUUSD market assistant. Get real-time Gold news, technical analysis, and trade signals. Ask me 'Suggest a trade for Gold' or ask about the impact of the DXY on XAUUSD.",
    },
  ],
};

export function ChatPanel() {
  const [state, formAction] = useActionState(submitQuery, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    formRef.current?.reset();
  }, [state.messages.length]);

  return (
    <div className="relative flex h-full flex-col">
      <form ref={formRef} action={formAction} className="flex h-full flex-col">
        <MessageList messages={state.messages} />
        <ChatInput />
      </form>
    </div>
  );
}
