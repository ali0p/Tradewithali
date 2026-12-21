'use client';

import { useFormStatus } from 'react-dom';
import { Send, Camera, Mic, X, MicOff, Image as ImageIcon, Sparkles } from 'lucide-react';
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
    <div className="absolute bottom-0 left-0 w-full border-t border-white/5 bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto max-w-4xl p-6">
        {(imagePreview || audioUri) && (
          <div className="mb-6 flex flex-wrap gap-3 animate-in fade-in slide-in-from-bottom-2">
            {imagePreview && (
              <div className="relative h-24 w-24 overflow-hidden rounded-2xl border border-primary/30 shadow-2xl shadow-primary/10">
                <Image 
                  src={imagePreview} 
                  alt="Preview" 
                  fill 
                  className="object-cover" 
                />
                <button
                  type="button"
                  onClick={() => setImagePreview(null)}
                  className="absolute right-1.5 top-1.5 rounded-full bg-black/60 p-1 text-white hover:bg-black transition-colors"
                >
                  <X size={12} />
                </button>
              </div>
            )}
            {audioUri && (
              <div className="flex h-24 items-center gap-4 rounded-2xl border border-primary/30 bg-primary/5 px-4 shadow-xl">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-background shadow-lg shadow-primary/20">
                  <Mic size={18} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary">Voice Sequence</span>
                  <span className="text-xs font-bold text-zinc-100">Authenticated Audio</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAudioUri(null)}
                  className="ml-2 rounded-lg bg-white/5 p-1.5 text-zinc-400 hover:text-white transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>
        )}

        <div className="relative flex items-center gap-3">
          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
          <input type="hidden" name="imageUri" value={imagePreview || ''} />
          <input type="hidden" name="audioUri" value={audioUri || ''} />
          
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/5 border border-white/5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-11 w-11 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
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
              className="h-11 w-11 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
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
                "h-11 w-11 rounded-xl transition-all",
                isRecording ? "bg-red-500/20 text-red-500 animate-pulse border border-red-500/20 shadow-lg shadow-red-500/10" : "text-muted-foreground hover:text-primary hover:bg-primary/10"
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
              placeholder={isRecording ? "Recording Secure Feed..." : "Initiate Analysis Request..."}
              className="min-h-[52px] max-h-40 resize-none rounded-2xl border-white/5 bg-zinc-900/50 py-4 pl-5 pr-14 focus-visible:ring-primary/20 transition-all group-hover:bg-zinc-900/80"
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
              className="absolute right-2 top-1/2 h-9 w-9 -translate-y-1/2 rounded-xl vip-gradient text-background shadow-lg shadow-primary/20 transition-transform hover:scale-105 active:scale-95 disabled:opacity-50"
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
