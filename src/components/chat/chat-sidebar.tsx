'use client';

import { MessageSquare, Plus, Trash2, History, LayoutDashboard, Settings, Sliders, Globe, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
    <div className="flex h-full w-full flex-col border-r border-white/5 bg-card/20 backdrop-blur-xl md:w-72">
      <div className="p-4 sm:p-6 space-y-4">
        <Button 
          onClick={onNewChat}
          className="w-full justify-start gap-3 rounded-xl vip-gradient text-background font-bold shadow-lg shadow-primary/10 hover:opacity-90"
        >
          <Plus size={18} />
          New Analysis
        </Button>
      </div>
      
      <div className="flex-1 overflow-hidden flex flex-col px-3 sm:px-4">
        <div className="px-2 py-3 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
          <History size={12} />
          Recent Operations
        </div>
        <ScrollArea className="flex-1">
          <div className="space-y-1 pb-6">
            {threads.map((thread) => (
              <div
                key={thread.id}
                className={cn(
                  "group relative flex items-center rounded-xl px-3 py-2 text-sm font-medium transition-all cursor-pointer border border-transparent",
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

      <div className="p-4 mt-auto border-t border-white/5 bg-black/20 space-y-4">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="ghost" className="w-full justify-start gap-3 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all h-10 text-xs">
              <Settings size={16} />
              Terminal Settings
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-zinc-950 border-white/10 text-white max-w-[90vw] sm:max-w-md rounded-2xl sm:rounded-3xl">
            <DialogHeader>
              <DialogTitle className="vip-text-gradient text-lg sm:text-xl font-black uppercase tracking-tighter">Terminal Configurations</DialogTitle>
              <DialogDescription className="text-zinc-500 text-xs sm:text-sm">
                Adjust your VIP trading preferences and risk parameters.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 sm:space-y-6 py-4">
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                  <Sliders size={12} /> Risk Management
                </Label>
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="balance" className="text-[10px] sm:text-xs text-zinc-400">Balance ($)</Label>
                    <Input id="balance" type="number" defaultValue="1000" className="bg-white/5 border-white/10 rounded-xl h-9 text-xs" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="risk" className="text-[10px] sm:text-xs text-zinc-400">Risk (%)</Label>
                    <Input id="risk" type="number" defaultValue="1" className="bg-white/5 border-white/10 rounded-xl h-9 text-xs" />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                  <Globe size={12} /> Language Preference
                </Label>
                <Select defaultValue="mixed">
                  <SelectTrigger className="bg-white/5 border-white/10 rounded-xl h-9 text-xs">
                    <SelectValue placeholder="Select Language" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-white/10">
                    <SelectItem value="mixed">Auto-Detect</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="ur">Urdu Script</SelectItem>
                    <SelectItem value="roman">Roman Urdu</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                  <Shield size={12} /> Analysis Mode
                </Label>
                <Select defaultValue="standard">
                  <SelectTrigger className="bg-white/5 border-white/10 rounded-xl h-9 text-xs">
                    <SelectValue placeholder="Select Mode" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-white/10">
                    <SelectItem value="standard">Standard Precision</SelectItem>
                    <SelectItem value="aggressive">Aggressive Scalping</SelectItem>
                    <SelectItem value="conservative">Conservative Swing</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button className="w-full vip-gradient text-background font-black rounded-xl h-10 text-xs">
              Save Configurations
            </Button>
          </DialogContent>
        </Dialog>

        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5 border border-white/5">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-primary to-yellow-600 flex items-center justify-center text-background text-[10px] font-black shadow-inner">
            AH
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-[11px] font-black tracking-tight vip-text-gradient uppercase truncate">Ali Hassan</span>
            <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">Master Trader</span>
          </div>
        </div>
      </div>
    </div>
  );
}
