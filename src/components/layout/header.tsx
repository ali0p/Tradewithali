'use client';

import Link from 'next/link';
import { Bell, Bot, TrendingUp, Star, User } from 'lucide-react';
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
  { name: 'Analysis', href: '/', icon: Bot },
  { name: 'Markets', href: '/watchlist', icon: Star },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="border-b border-border/80 bg-background/95 backdrop-blur-sm">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <TrendingUp className="h-7 w-7 text-primary" />
            <div className="flex flex-col">
              <span className="text-lg font-bold leading-none">GoldPulse AI</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-primary/80">Personal Edition</span>
            </div>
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

        <div className="flex items-center gap-2">
          <div className="mr-2 hidden items-center gap-2 rounded-full bg-accent/50 px-3 py-1 md:flex">
            <User className="h-3.5 w-3.5 text-primary" />
            <span className="text-[11px] font-medium text-muted-foreground">User Workspace</span>
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon">
                <Bell className="h-5 w-5" />
                <span className="sr-only">Toggle notifications</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80">
              <div className="space-y-4">
                <h4 className="font-medium leading-none">Gold Market Alerts</h4>
                <div className="grid gap-2">
                  <div className="grid grid-cols-[25px_1fr] items-start pb-4 last:mb-0 last:pb-0">
                    <span className="flex h-2 w-2 translate-y-1.5 rounded-full bg-primary" />
                    <div className="grid gap-1">
                      <p className="text-sm font-medium">
                        Gold Breaks $2,700 Resistance!
                      </p>
                      <p className="text-sm text-muted-foreground">
                        XAUUSD is showing strong bullish momentum following US CPI data.
                      </p>
                    </div>
                  </div>
                  <Separator />
                  <div className="grid grid-cols-[25px_1fr] items-start pt-4 last:mb-0 last:pb-0">
                    <span className="flex h-2 w-2 translate-y-1.5 rounded-full bg-primary" />
                    <div className="grid gap-1">
                      <p className="text-sm font-medium">
                        NFP Report Incoming
                      </p>
                      <p className="text-sm text-muted-foreground">
                        High volatility expected for Gold in the next 2 hours.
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
