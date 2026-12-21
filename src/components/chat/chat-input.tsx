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
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [pending]);

  return (
    <div className="border-t border-white/5 bg-background/95 backdrop-blur-xl safe-bottom">
      <div className="container mx-auto max-w-4xl p-3 sm:p-4">
        {/* Attachment Previews */}
        {(imagePreview || audioUri) && (
          <div className="mb-2 flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-2">
            {imagePreview && (
              <div className="relative h-14 w-14 overflow-hidden rounded-xl border border-primary/30 shadow-2xl">
                <Image 
                  src={imagePreview} 
                  alt="Preview" 
                  fill 
                  className="object-cover" 
                />
                <button
                  type="button"
                  onClick={() => setImagePreview(null)}
                  className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"
                >
                  <X size={10} />
                </button>
              </div>
            )}
            {audioUri && (
              <div className="flex h-14 items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-2 shadow-xl">
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary text-background">
                  <Mic size={12} />
                </div>
                <span className="text-[9px] font-bold text-zinc-100">Voice Note</span>
                <button
                  type="button"
                  onClick={() => setAudioUri(null)}
                  className="rounded-lg bg-white/5 p-1 text-zinc-400"
                >
                  <X size={10} />
                </button>
              </div>
            )}
          </div>
        )}

        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/60 shadow-inner">
          <Textarea
            ref={textareaRef}
            name="message"
            placeholder={isRecording ? "Recording audio..." : "Type your analysis request..."}
            className="min-h-[48px] max-h-32 w-full resize-none border-none bg-transparent py-3 pl-4 pr-4 text-sm leading-tight focus-visible:ring-0"
            required={!imagePreview && !audioUri}
            disabled={pending || isRecording}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
          />

          {/* Integrated Actions Footer inside the box */}
          <div className="flex items-center justify-between border-t border-white/5 bg-black/20 p-2">
            <div className="flex items-center gap-1">
              <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
              <input type="hidden" name="imageUri" value={imagePreview || ''} />
              <input type="hidden" name="audioUri" value={audioUri || ''} />
              
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-lg text-zinc-400 hover:text-primary active:scale-95"
                title="Gallery"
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
                className="h-9 w-9 rounded-lg text-zinc-400 hover:text-primary active:scale-95"
                title="Camera"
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
                  "h-9 w-9 rounded-lg transition-all active:scale-95",
                  isRecording ? "bg-red-500/20 text-red-500 animate-pulse" : "text-zinc-400 hover:text-primary"
                )}
                title="Voice Message"
                onClick={isRecording ? stopRecording : startRecording}
                disabled={pending}
              >
                {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
            </div>

            <Button
              type="submit"
              size="icon"
              className="h-9 w-9 rounded-lg vip-gradient text-background shadow-lg shadow-primary/20 disabled:opacity-50 active:scale-95 transition-transform"
              disabled={pending || isRecording}
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
