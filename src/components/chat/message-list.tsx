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
      // Use requestAnimationFrame for smoother scrolling on mobile
      requestAnimationFrame(() => {
        listRef.current?.scrollTo({
          top: listRef.current.scrollHeight,
          behavior: 'smooth'
        });
      });
    }
  }, [messages, pending]);

  return (
    <div
      ref={listRef}
      className="flex-1 space-y-4 overflow-y-auto px-3 sm:px-4 pb-20 pt-4 scrollbar-hide"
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
        <div className="flex items-start gap-3 mb-8">
          <div className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg bg-primary/20 text-primary">
            <div className="flex items-center space-x-1">
              <div className="h-1 w-1 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
              <div className="h-1 w-1 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
              <div className="h-1 w-1 animate-bounce rounded-full bg-primary" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
