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
        "Welcome to **Trade With Ali**, your elite XAUUSD trading companion. \n\nI can help you with:\n- **Technical Analysis**: Upload a chart for instant pattern recognition.\n- **Trade Signals**: Ask 'Suggest a trade' for precision entry/exit levels.\n- **Voice Insights**: Record a voice message for hands-free analysis.\n- **Fundamental Analysis**: Ask about the DXY or NFP impact on Gold.\n\nHow can I assist your trading today?",
    },
  ],
};

export function ChatPanel() {
  const [state, formAction] = useActionState(submitQuery, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    // Reset form fields after submission
    if (formRef.current) {
      formRef.current.reset();
    }
  }, [state.messages.length]);

  return (
    <div className="relative flex h-full flex-col bg-background/50">
      <form ref={formRef} action={formAction} className="flex h-full flex-col">
        <MessageList messages={state.messages} />
        <ChatInput />
      </form>
    </div>
  );
}
