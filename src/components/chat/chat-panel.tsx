'use client';

import { useActionState } from 'react';
import { useEffect, useRef } from 'react';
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
        "Hello! I'm CryptoClarity AI. Ask me for crypto predictions, news, or summaries. For example: 'Which coin is likely to rise today?'",
    },
  ],
};

export function ChatPanel() {
  const [state, formAction] = useActionState(submitQuery, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    // Reset the form after each submission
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
