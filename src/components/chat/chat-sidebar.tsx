'use client';

import { MessageSquare, Plus, Trash2, History, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

type ChatThread = {
  id: string;
  title: string;
  date: string;
};

type ChatSidebarProps = {
  threads: ChatThread[];
  activeThreadId: string;
  onNewChat: () => void;
  onSelectThread: (id: string) => void;
  onDeleteThread: (id: string) => void;
};

export function ChatSidebar({
  threads,
  activeThreadId,
  onNewChat,
  onSelectThread,
  onDeleteThread,
}: ChatSidebarProps) {
  return (
    <div className="flex h-full w-72 flex-col border-r border-white/5 bg-card/20 backdrop-blur-xl">
      <div className="p-6 space-y-4">
        <Button 
          onClick={onNewChat}
          className="w-full justify-start gap-3 rounded-xl vip-gradient text-background font-bold shadow-lg shadow-primary/10 hover:opacity-90"
        >
          <Plus size={18} />
          New Analysis
        </Button>
      </div>
      
      <div className="flex-1 overflow-hidden flex flex-col px-4">
        <div className="px-2 py-3 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
          <History size={12} />
          Recent Operations
        </div>
        <ScrollArea className="flex-1">
          <div className="space-y-1.5 pb-6">
            {threads.map((thread) => (
              <div
                key={thread.id}
                className={cn(
                  "group relative flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all cursor-pointer border border-transparent",
                  activeThreadId === thread.id 
                    ? "bg-primary/10 border-primary/20 text-primary shadow-sm" 
                    : "text-muted-foreground hover:bg-white/5"
                )}
                onClick={() => onSelectThread(thread.id)}
              >
                <MessageSquare size={16} className="mr-3 shrink-0 opacity-70" />
                <span className="truncate pr-6 text-xs">{thread.title}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteThread(thread.id);
                  }}
                  className="absolute right-3 opacity-0 group-hover:opacity-100 hover:text-destructive transition-opacity"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            {threads.length === 0 && (
              <div className="px-4 py-12 text-center">
                <LayoutDashboard className="h-8 w-8 mx-auto text-muted-foreground/20 mb-2" />
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground/40 font-bold">
                  No History
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      <div className="p-6 mt-auto border-t border-white/5 bg-black/20">
        <div className="flex items-center gap-4 p-3 rounded-2xl bg-white/5 border border-white/5">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-primary to-yellow-600 flex items-center justify-center text-background text-sm font-black shadow-inner">
            AH
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-xs font-black tracking-tight vip-text-gradient uppercase">Ali Hassan</span>
            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Master Trader</span>
          </div>
        </div>
      </div>
    </div>
  );
}
