'use client';

import { useFormStatus } from 'react-dom';
import { Send, Camera, Mic, X, MicOff } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useRef, useState } from 'react';
import Image from 'next/image';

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
                  onClick={() => setImagePreview(null)}
                  className="absolute right-1 top-1 rounded-full bg-background/80 p-0.5 text-foreground hover:bg-background"
                >
                  <X size={14} />
                </button>
              </div>
            )}
            {audioUri && (
              <div className="flex h-20 items-center gap-2 rounded-lg border border-border bg-muted/30 px-3">
                <span className="text-xs font-medium">Audio Recorded</span>
                <button
                  onClick={() => setAudioUri(null)}
                  className="rounded-full bg-background/80 p-0.5 text-foreground hover:bg-background"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>
        )}

        <div className="relative flex items-center gap-2">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />
          <input type="hidden" name="imageUri" value={imagePreview || ''} />
          <input type="hidden" name="audioUri" value={audioUri || ''} />
          
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="shrink-0 rounded-full"
            onClick={() => fileInputRef.current?.click()}
            disabled={pending}
          >
            <Camera className="h-5 w-5" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={cn(
              "shrink-0 rounded-full",
              isRecording && "animate-pulse text-red-500"
            )}
            onClick={isRecording ? stopRecording : startRecording}
            disabled={pending}
          >
            {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </Button>

          <div className="relative flex-1">
            <Textarea
              name="message"
              placeholder={isRecording ? "Recording audio..." : "Ask about Gold or upload a chart..."}
              className="min-h-[48px] resize-none rounded-2xl border-border/80 bg-input pr-12"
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
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full"
              disabled={pending || isRecording}
              aria-label="Send message"
              onClick={() => {
                // Clear previews after a short delay to allow form submission
                setTimeout(() => {
                  setImagePreview(null);
                  setAudioUri(null);
                }, 100);
              }}
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
