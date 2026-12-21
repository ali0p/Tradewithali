'use client';

import { useFormStatus } from 'react-dom';
import { Send } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

export function ChatInput() {
  const { pending } = useFormStatus();

  return (
    <div className="absolute bottom-0 left-0 w-full border-t bg-background">
      <div className="container mx-auto max-w-3xl p-4">
        <div className="relative">
          <Textarea
            name="message"
            placeholder="Ask about XAUUSD trends, US data impact, or Gold signals..."
            className="min-h-[48px] resize-none rounded-2xl border-border/80 bg-input pr-16"
            required
            disabled={pending}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <Button
            type="submit"
            size="icon"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full"
            disabled={pending}
            aria-label="Send message"
          >
            <Send className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
