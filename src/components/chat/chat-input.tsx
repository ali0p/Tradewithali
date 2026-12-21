'use client';

import { useFormStatus } from 'react-dom';
import { Send, Camera, Mic, X, MicOff, Image as ImageIcon } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export function ChatInput() {
  const { pending } = useFormStatus();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          setAudioUri(reader.result as string);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(track => track.stop());
      };
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Mic access denied', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Adjust textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [pending]);

  return (
    <div className="border-t border-white/5 bg-background/95 backdrop-blur-xl safe-bottom">
      <div className="container mx-auto max-w-4xl p-3 sm:p-6 pb-4 sm:pb-8">
        {/* Attachment Previews */}
        {(imagePreview || audioUri) && (
          <div className="mb-3 flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-2">
            {imagePreview && (
              <div className="relative h-16 w-16 overflow-hidden rounded-xl border border-primary/30 shadow-2xl shadow-primary/10">
                <Image 
                  src={imagePreview} 
                  alt="Preview" 
                  fill 
                  className="object-cover" 
                />
                <button
                  type="button"
                  onClick={() => setImagePreview(null)}
                  className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-black transition-colors"
                >
                  <X size={10} />
                </button>
              </div>
            )}
            {audioUri && (
              <div className="flex h-16 items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 px-3 shadow-xl">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-background">
                  <Mic size={14} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[7px] font-black uppercase tracking-[0.1em] text-primary leading-none mb-0.5">Voice Note</span>
                  <span className="text-[9px] font-bold text-zinc-100 leading-none">Ready to analyze</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAudioUri(null)}
                  className="rounded-lg bg-white/5 p-1 text-zinc-400 hover:text-white"
                >
                  <X size={12} />
                </button>
              </div>
            )}
          </div>
        )}

        <div className="relative flex flex-col gap-3">
          {/* Quick Toolbar for Mobile */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide py-1">
            <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
            <input type="hidden" name="imageUri" value={imagePreview || ''} />
            <input type="hidden" name="audioUri" value={audioUri || ''} />
            
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="flex-shrink-0 gap-2 rounded-full border-white/10 bg-white/5 text-xs text-zinc-400 hover:text-primary active:scale-95 transition-all"
              onClick={() => {
                fileInputRef.current?.removeAttribute('capture');
                fileInputRef.current?.click();
              }}
              disabled={pending}
            >
              <ImageIcon className="h-4 w-4" />
              Gallery
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="flex-shrink-0 gap-2 rounded-full border-white/10 bg-white/5 text-xs text-zinc-400 hover:text-primary active:scale-95 transition-all"
              onClick={() => {
                fileInputRef.current?.setAttribute('capture', 'environment');
                fileInputRef.current?.click();
              }}
              disabled={pending}
            >
              <Camera className="h-4 w-4" />
              Camera
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className={cn(
                "flex-shrink-0 gap-2 rounded-full border-white/10 text-xs transition-all active:scale-95",
                isRecording ? "bg-red-500/20 text-red-500 border-red-500/30 animate-pulse" : "bg-white/5 text-zinc-400 hover:text-primary"
              )}
              onClick={isRecording ? stopRecording : startRecording}
              disabled={pending}
            >
              {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              {isRecording ? "Recording..." : "Voice"}
            </Button>
          </div>

          <div className="relative flex items-center gap-2">
            <div className="relative flex-1">
              <Textarea
                ref={textareaRef}
                name="message"
                placeholder={isRecording ? "Recording audio..." : "Analysis request..."}
                className="min-h-[48px] max-h-32 resize-none rounded-2xl border-white/10 bg-zinc-900/60 py-3 pl-4 pr-12 focus-visible:ring-primary/20 transition-all text-sm leading-tight shadow-inner"
                required={!imagePreview && !audioUri}
                disabled={pending || isRecording}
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
                className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9 rounded-xl vip-gradient text-background shadow-lg shadow-primary/20 disabled:opacity-50 active:scale-95 transition-transform"
                disabled={pending || isRecording}
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
