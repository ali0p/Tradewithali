'use client';

import { MessageSquare, Plus, Trash2, History } from 'lucide-react';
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
    <div className="flex h-full w-64 flex-col border-r bg-card/30 backdrop-blur-md">
      <div className="p-4">
        <Button 
          onClick={onNewChat}
          className="w-full justify-start gap-2 rounded-xl"
          variant="outline"
        >
          <Plus size={18} />
          New Trade Analysis
        </Button>
      </div>
      
      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="px-4 py-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          <History size={12} />
          Recent Chats
        </div>
        <ScrollArea className="flex-1 px-2">
          <div className="space-y-1 py-2">
            {threads.map((thread) => (
              <div
                key={thread.id}
                className={cn(
                  "group relative flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-all hover:bg-accent cursor-pointer",
                  activeThreadId === thread.id ? "bg-accent text-primary" : "text-muted-foreground"
                )}
                onClick={() => onSelectThread(thread.id)}
              >
                <MessageSquare size={16} className="mr-2 shrink-0" />
                <span className="truncate pr-6">{thread.title}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteThread(thread.id);
                  }}
                  className="absolute right-2 opacity-0 group-hover:opacity-100 hover:text-destructive transition-opacity"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            {threads.length === 0 && (
              <div className="px-4 py-8 text-center text-xs text-muted-foreground">
                No recent history
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      <div className="p-4 border-t bg-background/50">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
            AH
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-xs font-semibold truncate">Ali Hassan</span>
            <span className="text-[10px] text-muted-foreground">Pro Trader</span>
          </div>
        </div>
      </div>
    </div>
  );
}