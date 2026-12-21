'use client';

import { useFormStatus } from 'react-dom';
import { Send, Camera, Mic, X, MicOff, Image as ImageIcon } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useRef, useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export function ChatInput() {
  const { pending } = useFormStatus();
  const fileInputRef = useRef<HTMLInputElement>(null);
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

  return (
    <div className="border-t border-white/5 bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto max-w-4xl p-3 sm:p-6 pb-6 sm:pb-8">
        {(imagePreview || audioUri) && (
          <div className="mb-4 flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-2">
            {imagePreview && (
              <div className="relative h-20 w-20 overflow-hidden rounded-xl border border-primary/30 shadow-2xl shadow-primary/10">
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
              <div className="flex h-20 items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 px-3 shadow-xl">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-background">
                  <Mic size={16} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[8px] font-black uppercase tracking-[0.1em] text-primary">Voice Note</span>
                  <span className="text-[10px] font-bold text-zinc-100">Ready</span>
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

        <div className="relative flex items-end gap-2">
          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
          <input type="hidden" name="imageUri" value={imagePreview || ''} />
          <input type="hidden" name="audioUri" value={audioUri || ''} />
          
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-lg text-muted-foreground hover:text-primary transition-all"
              onClick={() => {
                fileInputRef.current?.setAttribute('capture', 'environment');
                fileInputRef.current?.click();
              }}
              disabled={pending}
            >
              <Camera className="h-5 w-5" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-lg text-muted-foreground hover:text-primary transition-all"
              onClick={() => {
                fileInputRef.current?.removeAttribute('capture');
                fileInputRef.current?.click();
              }}
              disabled={pending}
            >
              <ImageIcon className="h-5 w-5" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                "h-10 w-10 rounded-lg transition-all",
                isRecording ? "bg-red-500/20 text-red-500 animate-pulse" : "text-muted-foreground hover:text-primary"
              )}
              onClick={isRecording ? stopRecording : startRecording}
              disabled={pending}
            >
              {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </Button>
          </div>

          <div className="relative flex-1 group">
            <Textarea
              name="message"
              placeholder={isRecording ? "Recording..." : "Analysis request..."}
              className="min-h-[44px] max-h-32 resize-none rounded-xl border-white/5 bg-zinc-900/50 py-3 pl-4 pr-12 focus-visible:ring-primary/20 transition-all text-sm"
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
              className="absolute right-1.5 bottom-1.5 h-8 w-8 rounded-lg vip-gradient text-background shadow-lg shadow-primary/20 disabled:opacity-50"
              disabled={pending || isRecording}
              onClick={() => {
                setTimeout(() => {
                  setImagePreview(null);
                  setAudioUri(null);
                }, 100);
              }}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
