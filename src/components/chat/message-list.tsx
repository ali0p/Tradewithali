'use client';

import { useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import type { Message } from '@/app/actions';
import { ChatMessage } from './chat-message';

type MessageListProps = {
  messages: Message[];
  onEdit?: (id: string, content: string) => void;
  onDelete?: (id: string) => void;
};

export function MessageList({ messages, onEdit, onDelete }: MessageListProps) {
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
      className="flex-1 space-y-6 overflow-y-auto px-4 pb-24 pt-6"
    >
      {messages.map((message) => (
        <ChatMessage 
          key={message.id} 
          {...message} 
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
      {pending && (
        <ChatMessage 
          id="pending"
          role="assistant" 
          content=""
        >
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 animate-bounce rounded-full bg-primary/40 [animation-delay:-0.3s]" />
            <div className="h-2 w-2 animate-bounce rounded-full bg-primary/40 [animation-delay:-0.15s]" />
            <div className="h-2 w-2 animate-bounce rounded-full bg-primary/40" />
          </div>
        </ChatMessage>
      )}
    </div>
  );
}