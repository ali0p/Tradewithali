import { Header } from '@/components/layout/header';
import { WatchlistCard } from '@/components/watchlist-card';
import { cryptoData } from '@/lib/data';

export default function WatchlistPage() {
  return (
    <div className="flex h-screen w-full flex-col">
      <Header />
      <main className="flex-1 overflow-y-auto">
        <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="mb-2 text-2xl font-bold tracking-tight">
            Market Watch
          </h1>
          <p className="mb-6 text-muted-foreground">
            Live prices for Gold (XAUUSD) and key Forex correlations.
          </p>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cryptoData.map((crypto) => (
              <WatchlistCard key={crypto.id} crypto={crypto} />
            ))}
          </div>
        </div>
      </main>
      <footer className="border-t bg-background/50 py-1.5 text-center text-[10px] font-medium tracking-tight text-muted-foreground/60">
        GoldPulse AI • Developed Exclusively for Your Personal Forex Trading
      </footer>
    </div>
  );
}
