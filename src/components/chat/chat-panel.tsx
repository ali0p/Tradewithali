'use client';

import { useActionState, useEffect, useRef, useState, useCallback } from 'react';
import { submitQuery } from '@/app/actions';
import { ChatInput } from './chat-input';
import { MessageList } from './message-list';
import { ChatSidebar } from './chat-sidebar';
import type { ChatState, Message } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Header } from '@/components/layout/header';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent } from '@/components/ui/sheet';

const WELCOME_MESSAGE: Message = {
  id: '0',
  role: 'assistant',
  content:
    "Assalam-o-Alaikum, **Ali Bhai**! 🏆 \n\nTrade With Ali is live and ready for XAUUSD analysis. Share a chart, send a voice note, or just ask: *'Market kahan ja rahi hai?'*",
};

type Thread = {
  id: string;
  title: string;
  date: string;
  messages: Message[];
};

export function ChatPanel() {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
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
          const title = firstUserMsg.length > 30 ? firstUserMsg.substring(0, 30) + '...' : firstUserMsg;
          const newThread: Thread = {
            id: activeThreadId,
            title: title || 'New Analysis',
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
    window.location.reload(); 
  }, []);

  const handleSelectThread = useCallback((id: string) => {
    const thread = threads.find(t => t.id === id);
    if (thread) {
      setActiveThreadId(id);
      setIsSidebarOpen(false);
      toast({ description: "Loading conversation history..." });
    }
  }, [threads, toast]);

  const handleDeleteThread = useCallback((id: string) => {
    setThreads(prev => prev.filter(t => t.id !== id));
    if (activeThreadId === id) handleNewChat();
    toast({ description: "Conversation deleted" });
  }, [activeThreadId, handleNewChat, toast]);

  const handleEditMessage = useCallback((id: string, newContent: string) => {
    toast({ description: "Message updated" });
  }, [toast]);

  const handleDeleteMessage = useCallback((id: string) => {
    toast({ description: "Message removed" });
  }, [toast]);

  return (
    <div className="flex h-screen w-full flex-col">
      <Header onMenuClick={() => setIsSidebarOpen(true)} />
      
      <main className="flex-1 overflow-hidden relative flex bg-background/50">
        {/* Desktop Sidebar */}
        {!isMobile && (
          <ChatSidebar 
            threads={threads}
            activeThreadId={activeThreadId}
            onNewChat={handleNewChat}
            onSelectThread={handleSelectThread}
            onDeleteThread={handleDeleteThread}
          />
        )}

        {/* Mobile Sidebar (Drawer) */}
        {isMobile && (
          <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
            <SheetContent side="left" className="p-0 w-72 bg-zinc-950 border-white/5">
              <ChatSidebar 
                threads={threads}
                activeThreadId={activeThreadId}
                onNewChat={handleNewChat}
                onSelectThread={handleSelectThread}
                onDeleteThread={handleDeleteThread}
              />
            </SheetContent>
          </Sheet>
        )}
        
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
      </main>
      
      <footer className="border-t bg-background/50 py-1.5 text-center text-[10px] font-medium tracking-tight text-muted-foreground/60">
        Trade With Ali • Developed by NextGenDeveloper Ali Hassan
      </footer>
    </div>
  );
}
