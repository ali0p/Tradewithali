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

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 100)}px`;
    }
  }, [pending]);

  return (
    <div className="border-t border-white/5 bg-background/95 backdrop-blur-xl safe-bottom">
      <div className="container mx-auto max-w-4xl p-2 sm:p-2.5">
        {/* Attachment Previews */}
        {(imagePreview || audioUri) && (
          <div className="mb-2 flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-2 px-1">
            {imagePreview && (
              <div className="relative h-10 w-10 overflow-hidden rounded-lg border border-primary/30 shadow-xl">
                <Image 
                  src={imagePreview} 
                  alt="Preview" 
                  fill 
                  className="object-cover" 
                />
                <button
                  type="button"
                  onClick={() => setImagePreview(null)}
                  className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white"
                >
                  <X size={8} />
                </button>
              </div>
            )}
            {audioUri && (
              <div className="flex h-8 items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-2 shadow-xl">
                <Mic size={10} className="text-primary" />
                <span className="text-[8px] font-bold text-zinc-100">Audio</span>
                <button
                  type="button"
                  onClick={() => setAudioUri(null)}
                  className="text-zinc-500 hover:text-white"
                >
                  <X size={10} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Integrated Action Bar - Compact for Mobile */}
        <div className="relative flex items-center gap-1 bg-zinc-900/60 border border-white/10 rounded-2xl p-1 shadow-inner group focus-within:border-primary/20 transition-all">
          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
          <input type="hidden" name="imageUri" value={imagePreview || ''} />
          <input type="hidden" name="audioUri" value={audioUri || ''} />
          
          <div className="flex items-center">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-xl text-zinc-400 hover:text-primary active:scale-90 transition-all"
              onClick={() => {
                fileInputRef.current?.removeAttribute('capture');
                fileInputRef.current?.click();
              }}
              disabled={pending}
            >
              <ImageIcon className="h-4 w-4" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-xl text-zinc-400 hover:text-primary active:scale-90 transition-all"
              onClick={() => {
                fileInputRef.current?.setAttribute('capture', 'environment');
                fileInputRef.current?.click();
              }}
              disabled={pending}
            >
              <Camera className="h-4 w-4" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                "h-8 w-8 rounded-xl active:scale-90 transition-all",
                isRecording ? "text-red-500 animate-pulse bg-red-500/10" : "text-zinc-400 hover:text-primary"
              )}
              onClick={isRecording ? stopRecording : startRecording}
              disabled={pending}
            >
              {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
          </div>

          <Textarea
            ref={textareaRef}
            name="message"
            placeholder={isRecording ? "Recording..." : "Type message..."}
            className="min-h-[32px] max-h-20 w-full resize-none border-none bg-transparent py-1.5 pl-2 pr-2 text-sm leading-tight focus-visible:ring-0 placeholder:text-zinc-600"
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
            className="h-8 w-8 rounded-xl vip-gradient text-background shadow-md disabled:opacity-50 active:scale-95 transition-transform shrink-0"
            disabled={pending || isRecording}
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
