'use client';

import { Bot, User, Copy, Edit2, Trash2, Check } from 'lucide-react';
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
      description: "Message copied to clipboard",
    });
  };

  const handleSaveEdit = () => {
    if (onEdit) onEdit(id, editValue);
    setIsEditing(false);
  };

  return (
    <div
      className={cn(
        'group flex items-start gap-4',
        !isAssistant && 'flex-row-reverse'
      )}
    >
      <div
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
          isAssistant ? 'bg-primary/10 text-primary' : 'bg-accent'
        )}
      >
        {isAssistant ? <Bot size={20} /> : <User size={20} />}
      </div>
      <div className="relative max-w-[80%] space-y-2">
        <div
          className={cn(
            'rounded-lg px-4 py-3',
            isAssistant ? 'bg-card' : 'bg-primary text-primary-foreground shadow-lg'
          )}
        >
          {image && (
            <div className="mb-3 relative aspect-video w-full overflow-hidden rounded-md border border-border/50 bg-muted">
              <Image 
                src={image} 
                alt="Uploaded chart" 
                fill 
                className="object-contain" 
              />
            </div>
          )}
          
          {isEditing ? (
            <div className="space-y-2">
              <textarea
                className="w-full min-h-[60px] bg-background/50 text-foreground rounded border border-border p-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
              />
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                <Button size="sm" onClick={handleSaveEdit}>Save</Button>
              </div>
            </div>
          ) : (
            <div className="prose prose-sm prose-invert max-w-none text-current">
              <ReactMarkdown
                components={{
                  p: ({ node, ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                  strong: ({ node, ...props }) => <strong className="font-semibold" {...props} />,
                }}
              >
                {content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        <div className={cn(
          "flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100",
          !isAssistant && "flex-row-reverse"
        )}>
          <button
            onClick={handleCopy}
            className="p-1 text-muted-foreground hover:text-primary transition-colors"
            title="Copy"
          >
            {isCopied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
          </button>
          {!isAssistant && (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="p-1 text-muted-foreground hover:text-primary transition-colors"
                title="Edit"
              >
                <Edit2 size={14} />
              </button>
              <button
                onClick={() => onDelete?.(id)}
                className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                title="Delete"
              >
                <Trash2 size={14} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}