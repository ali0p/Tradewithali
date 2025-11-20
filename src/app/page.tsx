import { ChatPanel } from '@/components/chat/chat-panel';
import { Header } from '@/components/layout/header';

export default function Home() {
  return (
    <div className="flex h-screen w-full flex-col">
      <Header />
      <main className="flex-1 overflow-hidden">
        <ChatPanel />
      </main>
    </div>
  );
}
