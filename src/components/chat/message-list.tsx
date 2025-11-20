'use client';

import { useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import type { Message } from '@/app/actions';
import { ChatMessage } from './chat-message';

type MessageListProps = {
  messages: Message[];
};

export function MessageList({ messages }: MessageListProps) {
  const { pending } = useFormStatus();
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, pending]);

  return (
    <div
      ref={listRef}
      className="flex-1 space-y-6 overflow-y-auto px-4 pb-20 pt-6"
    >
      {messages.map((message, index) => (
        <ChatMessage key={index} {...message} />
      ))}
      {pending && (
        <ChatMessage role="assistant" status="pending">
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
            <div className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
            <div className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" />
          </div>
        </ChatMessage>
      )}
    </div>
  );
}
