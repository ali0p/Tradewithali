import { ChatPanel } from '@/components/chat/chat-panel';

export default function Home() {
  return (
    <div className="flex h-screen w-full flex-col overflow-hidden">
      <ChatPanel />
    </div>
  );
}
