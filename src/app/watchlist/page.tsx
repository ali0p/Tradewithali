import { Header } from '@/components/layout/header';
import { WatchlistCard } from '@/components/watchlist-card';
import { cryptoData } from '@/lib/data';

export default function WatchlistPage() {
  return (
    <div className="flex h-screen w-full flex-col">
      <Header />
      <main className="flex-1 overflow-y-auto">
        <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="mb-6 text-2xl font-bold tracking-tight">
            My Watchlist
          </h1>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cryptoData.map((crypto) => (
              <WatchlistCard key={crypto.id} crypto={crypto} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
