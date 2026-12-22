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
      reader.onloadend = () => setImagePreview(reader.result as string);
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
      mediaRecorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => setAudioUri(reader.result as string);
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
      <div className="container mx-auto max-w-4xl p-2 sm:p-2.5">
        {(imagePreview || audioUri) && (
          <div className="mb-2 flex flex-wrap gap-2 px-1">
            {imagePreview && (
              <div className="relative h-12 w-12 overflow-hidden rounded-xl border border-primary/30 shadow-lg">
                <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                <button type="button" onClick={() => setImagePreview(null)} className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white">
                  <X size={10} />
                </button>
              </div>
            )}
            {audioUri && (
              <div className="flex h-8 items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3">
                <Mic size={12} className="text-primary" />
                <span className="text-[10px] font-black uppercase text-zinc-100">Voice Note</span>
                <button type="button" onClick={() => setAudioUri(null)} className="text-zinc-500 hover:text-white">
                  <X size={12} />
                </button>
              </div>
            )}
          </div>
        )}

        <div className="relative flex items-center gap-1.5 bg-zinc-900/60 border border-white/10 rounded-[22px] p-1.5 shadow-inner transition-all focus-within:border-primary/30">
          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
          <input type="hidden" name="imageUri" value={imagePreview || ''} />
          <input type="hidden" name="audioUri" value={audioUri || ''} />
          
          <div className="flex items-center">
            <Button type="button" variant="ghost" size="icon" className="h-9 w-9 rounded-full text-zinc-400 hover:text-primary hover:bg-white/5" onClick={() => fileInputRef.current?.click()} disabled={pending}>
              <ImageIcon className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="h-9 w-9 rounded-full text-zinc-400 hover:text-primary hover:bg-white/5" onClick={() => { fileInputRef.current?.setAttribute('capture', 'environment'); fileInputRef.current?.click(); }} disabled={pending}>
              <Camera className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="icon" className={cn("h-9 w-9 rounded-full transition-all", isRecording ? "text-red-500 animate-pulse bg-red-500/10" : "text-zinc-400 hover:text-primary hover:bg-white/5")} onClick={isRecording ? stopRecording : startRecording} disabled={pending}>
              {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
          </div>

          <Textarea
            ref={textareaRef}
            name="message"
            placeholder={isRecording ? "Recording audio..." : "Type market query..."}
            className="min-h-[36px] max-h-32 w-full resize-none border-none bg-transparent py-2 px-1 text-sm focus-visible:ring-0 placeholder:text-zinc-600"
            required={!imagePreview && !audioUri}
            disabled={pending || isRecording}
          />

          <Button type="submit" size="icon" className="h-9 w-9 rounded-full vip-gradient text-background shadow-lg shrink-0 hover:scale-105 active:scale-95 transition-transform" disabled={pending || isRecording}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
