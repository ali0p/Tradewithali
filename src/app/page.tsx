import { ChatPanel } from '@/components/chat/chat-panel';
import { Header } from '@/components/layout/header';

export default function Home() {
  return (
    <div className="flex h-screen w-full flex-col">
      <Header />
      <main className="flex-1 overflow-hidden">
        <ChatPanel />
      </main>
      <footer className="border-t bg-background/50 py-1.5 text-center text-[10px] font-medium tracking-tight text-muted-foreground/60">
        GoldPulse AI • Developed Exclusively for Your Personal Forex Trading
      </footer>
    </div>
  );
}
