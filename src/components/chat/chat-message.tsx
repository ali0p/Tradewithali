import { Bot, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Message } from '@/app/actions';
import ReactMarkdown from 'react-markdown';

type ChatMessageProps = Partial<Message> & {
  children?: React.ReactNode;
  status?: 'pending' | 'error' | 'idle';
};

export function ChatMessage({
  role = 'assistant',
  content,
  children,
}: ChatMessageProps) {
  const isAssistant = role === 'assistant';

  return (
    <div
      className={cn(
        'flex items-start gap-4',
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
      <div
        className={cn(
          'max-w-[80%] rounded-lg px-4 py-3',
          isAssistant ? 'bg-card' : 'bg-primary text-primary-foreground'
        )}
      >
        <div className="prose prose-sm prose-invert max-w-none text-current">
          {content ? (
            <ReactMarkdown
              components={{
                p: ({ node, ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                strong: ({ node, ...props }) => <strong className="font-semibold" {...props} />,
              }}
            >
              {content}
            </ReactMarkdown>
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  );
}
