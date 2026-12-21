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
    // Clear input value to allow the same file to be selected again if needed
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
      console.error('Error accessing microphone:', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="absolute bottom-0 left-0 w-full border-t bg-background">
      <div className="container mx-auto max-w-3xl p-4">
        {(imagePreview || audioUri) && (
          <div className="mb-4 flex flex-wrap gap-2">
            {imagePreview && (
              <div className="relative h-20 w-20 overflow-hidden rounded-lg border border-border">
                <Image 
                  src={imagePreview} 
                  alt="Preview" 
                  fill 
                  className="object-cover" 
                />
                <button
                  type="button"
                  onClick={() => setImagePreview(null)}
                  className="absolute right-1 top-1 rounded-full bg-background/80 p-0.5 text-foreground hover:bg-background shadow-sm"
                >
                  <X size={14} />
                </button>
              </div>
            )}
            {audioUri && (
              <div className="flex h-20 items-center gap-2 rounded-lg border border-border bg-muted/30 px-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-primary">
                  <Mic size={16} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Voice Recorded</span>
                  <span className="text-xs font-medium">Ready to analyze</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAudioUri(null)}
                  className="ml-2 rounded-full bg-background/80 p-0.5 text-foreground hover:bg-background"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>
        )}

        <div className="relative flex items-center gap-1.5">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />
          <input type="hidden" name="imageUri" value={imagePreview || ''} />
          <input type="hidden" name="audioUri" value={audioUri || ''} />
          
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-10 w-10 shrink-0 rounded-full text-muted-foreground hover:text-primary"
              title="Camera"
              onClick={() => {
                // On mobile this often defaults to camera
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
              className="h-10 w-10 shrink-0 rounded-full text-muted-foreground hover:text-primary"
              title="Gallery"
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
                "h-10 w-10 shrink-0 rounded-full transition-all",
                isRecording ? "animate-pulse bg-red-500/10 text-red-500" : "text-muted-foreground hover:text-primary"
              )}
              title={isRecording ? "Stop Recording" : "Voice Message"}
              onClick={isRecording ? stopRecording : startRecording}
              disabled={pending}
            >
              {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </Button>
          </div>

          <div className="relative flex-1">
            <Textarea
              name="message"
              placeholder={isRecording ? "Recording audio..." : "Ask Trade With Ali..."}
              className="min-h-[44px] max-h-32 resize-none rounded-2xl border-border/80 bg-input py-3 pl-4 pr-12 focus-visible:ring-primary/20"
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
              className="absolute right-2 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full transition-transform hover:scale-105 active:scale-95"
              disabled={pending || isRecording}
              aria-label="Send message"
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
