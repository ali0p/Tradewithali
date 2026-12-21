'use client';

import { Bot, User, Copy, Edit2, Trash2, Check, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Message } from '@/app/actions';
import ReactMarkdown from 'react-markdown';
import Image from 'next/image';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

type ChatMessageProps = Message & {
  onDelete?: (id: string) => void;
  onEdit?: (id: string, newContent: string) => void;
};

export function ChatMessage({
  id,
  role = 'assistant',
  content,
  image,
  onDelete,
  onEdit,
}: ChatMessageProps) {
  const isAssistant = role === 'assistant';
  const { toast } = useToast();
  const [isCopied, setIsCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(content);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    toast({
      description: "Analysis copied",
    });
  };

  const handleSaveEdit = () => {
    if (onEdit) onEdit(id, editValue);
    setIsEditing(false);
  };

  return (
    <div
      className={cn(
        'group flex items-start gap-2 sm:gap-4 mb-6 sm:mb-8 w-full',
        !isAssistant && 'flex-row-reverse'
      )}
    >
      <div
        className={cn(
          'flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg sm:rounded-xl shadow-lg transition-transform',
          isAssistant 
            ? 'bg-gradient-to-tr from-primary to-yellow-600 text-background' 
            : 'bg-zinc-800 text-zinc-400 border border-white/5'
        )}
      >
        {isAssistant ? <Sparkles size={14} className="sm:size-18" /> : <User size={14} className="sm:size-18" />}
      </div>
      
      <div className={cn(
        "relative max-w-[88%] sm:max-w-[85%] space-y-1.5 sm:space-y-2",
        !isAssistant && "text-right"
      )}>
        <div
          className={cn(
            'rounded-2xl px-4 py-3 sm:px-5 sm:py-4 shadow-xl border backdrop-blur-md transition-all',
            isAssistant 
              ? 'bg-zinc-900/60 border-white/5 text-zinc-100' 
              : 'bg-primary border-primary/20 text-background font-medium'
          )}
        >
          {image && (
            <div className="mb-3 relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black/40">
              <Image 
                src={image} 
                alt="Market Analysis Chart" 
                fill 
                className="object-contain" 
              />
            </div>
          )}
          
          {isEditing ? (
            <div className="space-y-3">
              <textarea
                className="w-full min-h-[80px] bg-black/40 text-foreground rounded-xl border border-white/10 p-3 text-sm focus:outline-none"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
              />
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="ghost" className="text-[10px] uppercase font-bold" onClick={() => setIsEditing(false)}>Cancel</Button>
                <Button size="sm" className="text-[10px] uppercase font-bold bg-primary text-background" onClick={handleSaveEdit}>Save</Button>
              </div>
            </div>
          ) : (
            <div className={cn(
              "prose prose-sm prose-invert max-w-none prose-p:leading-relaxed prose-strong:text-primary text-[13px] sm:text-sm",
              !isAssistant && "prose-p:text-background prose-strong:text-background font-semibold"
            )}>
              <ReactMarkdown
                components={{
                  p: ({ node, ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                  strong: ({ node, ...props }) => <strong className="font-black" {...props} />,
                  h3: ({ node, ...props }) => <h3 className="text-primary font-black uppercase tracking-wider text-[10px] sm:text-xs mb-2 mt-1" {...props} />,
                }}
              >
                {content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        <div className={cn(
          "flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100 px-1 py-0.5",
          !isAssistant && "flex-row-reverse"
        )}>
          <button
            onClick={handleCopy}
            className="p-1.5 text-muted-foreground/60 hover:text-primary active:text-primary transition-colors bg-white/5 rounded-lg"
          >
            {isCopied ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
          </button>
          {!isAssistant && (
            <>
              <button onClick={() => setIsEditing(true)} className="p-1.5 text-muted-foreground/60 hover:text-primary rounded-lg bg-white/5">
                <Edit2 size={12} />
              </button>
              <button onClick={() => onDelete?.(id)} className="p-1.5 text-muted-foreground/60 hover:text-destructive rounded-lg bg-white/5">
                <Trash2 size={12} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
