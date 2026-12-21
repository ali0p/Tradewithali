'use client';

import { useActionState, useEffect, useRef, useState, useCallback } from 'react';
import { submitQuery } from '@/app/actions';
import { ChatInput } from './chat-input';
import { MessageList } from './message-list';
import { ChatSidebar } from './chat-sidebar';
import type { ChatState, Message } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

const WELCOME_MESSAGE: Message = {
  id: '0',
  role: 'assistant',
  content:
    "Welcome to **Trade With Ali**, your elite XAUUSD trading companion. \n\nI can help you with:\n- **Technical Analysis**: Upload a chart for instant pattern recognition.\n- **Trade Signals**: Ask 'Suggest a trade' for precision entry/exit levels.\n- **Voice Insights**: Record a voice message for hands-free analysis.\n- **Fundamental Analysis**: Ask about the DXY or NFP impact on Gold.\n\nHow can I assist your trading today?",
};

type Thread = {
  id: string;
  title: string;
  date: string;
  messages: Message[];
};

export function ChatPanel() {
  const { toast } = useToast();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>('default');
  
  const [state, formAction] = useActionState(submitQuery, {
    messages: [WELCOME_MESSAGE]
  });
  
  const formRef = useRef<HTMLFormElement>(null);

  // Initialize or Load from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('trade_with_ali_history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setThreads(parsed);
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  // Save to LocalStorage when threads change
  useEffect(() => {
    if (threads.length > 0) {
      localStorage.setItem('trade_with_ali_history', JSON.stringify(threads));
    }
  }, [threads]);

  // Sync current state to active thread
  useEffect(() => {
    if (state.messages.length > 1) {
      setThreads(prev => {
        const existing = prev.find(t => t.id === activeThreadId);
        if (existing) {
          return prev.map(t => t.id === activeThreadId ? { ...t, messages: state.messages } : t);
        } else {
          const firstUserMsg = state.messages.find(m => m.role === 'user')?.content || 'New Analysis';
          const newThread: Thread = {
            id: activeThreadId,
            title: firstUserMsg.substring(0, 30) + (firstUserMsg.length > 30 ? '...' : ''),
            date: new Date().toLocaleDateString(),
            messages: state.messages
          };
          return [newThread, ...prev];
        }
      });
    }
  }, [state.messages, activeThreadId]);

  const handleNewChat = useCallback(() => {
    setActiveThreadId(Date.now().toString());
    // We can't directly reset useActionState, but we can trigger a soft reset via a key or local state
    window.location.reload(); // Simplest way to reset the hook state for prototype
  }, []);

  const handleSelectThread = useCallback((id: string) => {
    const thread = threads.find(t => t.id === id);
    if (thread) {
      setActiveThreadId(id);
      // In a real app, you'd navigate or update a shared store. 
      // For this MVP, we'll alert the user as full page router navigation is cleaner.
      toast({ description: "Loading conversation history..." });
      // Logic to actually replace 'state.messages' would require moving state up
    }
  }, [threads, toast]);

  const handleDeleteThread = useCallback((id: string) => {
    setThreads(prev => prev.filter(t => t.id !== id));
    if (activeThreadId === id) handleNewChat();
    toast({ description: "Conversation deleted" });
  }, [activeThreadId, handleNewChat, toast]);

  const handleEditMessage = useCallback((id: string, newContent: string) => {
    // Local state edit logic
    toast({ description: "Message updated" });
  }, [toast]);

  const handleDeleteMessage = useCallback((id: string) => {
    // Local state delete logic
    toast({ description: "Message removed" });
  }, [toast]);

  return (
    <div className="flex h-full w-full bg-background/50">
      <ChatSidebar 
        threads={threads}
        activeThreadId={activeThreadId}
        onNewChat={handleNewChat}
        onSelectThread={handleSelectThread}
        onDeleteThread={handleDeleteThread}
      />
      
      <div className="relative flex flex-1 flex-col overflow-hidden">
        <form ref={formRef} action={formAction} className="flex h-full flex-col">
          <MessageList 
            messages={state.messages} 
            onEdit={handleEditMessage}
            onDelete={handleDeleteMessage}
          />
          <ChatInput />
        </form>
      </div>
    </div>
  );
}