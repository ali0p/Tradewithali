'use client';

import Link from 'next/link';
import { Bell, Bot, LineChart, Star } from 'lucide-react';
import { usePathname } from 'next/navigation';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

const navigation = [
  { name: 'Chat', href: '/', icon: Bot },
  { name: 'Watchlist', href: '/watchlist', icon: Star },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="border-b border-border/80 bg-background/95 backdrop-blur-sm">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <LineChart className="h-7 w-7 text-primary" />
            <span className="text-lg font-bold">CryptoClarity AI</span>
          </Link>
          <nav className="hidden items-center gap-4 md:flex">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'text-sm font-medium transition-colors hover:text-primary',
                  pathname === item.href
                    ? 'text-primary'
                    : 'text-muted-foreground'
                )}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon">
                <Bell className="h-5 w-5" />
                <span className="sr-only">Toggle notifications</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80">
              <div className="space-y-4">
                <h4 className="font-medium leading-none">Notifications</h4>
                <div className="grid gap-2">
                  <div className="grid grid-cols-[25px_1fr] items-start pb-4 last:mb-0 last:pb-0">
                    <span className="flex h-2 w-2 translate-y-1.5 rounded-full bg-primary" />
                    <div className="grid gap-1">
                      <p className="text-sm font-medium">
                        Bitcoin just hit $68,000!
                      </p>
                      <p className="text-sm text-muted-foreground">
                        The market is buzzing. Check the latest analysis.
                      </p>
                    </div>
                  </div>
                  <Separator />
                  <div className="grid grid-cols-[25px_1fr] items-start pt-4 last:mb-0 last:pb-0">
                    <span className="flex h-2 w-2 translate-y-1.5 rounded-full bg-primary" />
                    <div className="grid gap-1">
                      <p className="text-sm font-medium">
                        AI predicts Ethereum rise
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Our AI model forecasts a potential short-term increase for ETH.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </header>
  );
}
