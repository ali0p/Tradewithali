'use client';

import Link from 'next/link';
import { Bell, Bot, TrendingUp, Circle } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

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
];

type Notification = {
  id: number;
  title: string;
  description: string;
  time: string;
  isNew: boolean;
};

export function Header() {
  const pathname = usePathname();
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 1,
      title: 'XAUUSD Bullish Breakout',
      description: 'Gold just crossed $2,695 resistance with strong volume.',
      time: 'Just now',
      isNew: true,
    },
    {
      id: 2,
      title: 'DXY Index Update',
      description: 'Dollar index showing weakness, supporting Gold prices.',
      time: '4 mins ago',
      isNew: false,
    },
    {
      id: 3,
      title: 'High Impact News',
      description: 'US Unemployment Claims data coming in 1 hour. Expect volatility.',
      time: '12 mins ago',
      isNew: false,
    },
  ]);

  // Simulate live updates
  useEffect(() => {
    const timer = setTimeout(() => {
      setNotifications(prev => [
        {
          id: Date.now(),
          title: 'Market Momentum Alert',
          description: 'XAUUSD testing daily highs. Watch for a retest.',
          time: 'Just now',
          isNew: true,
        },
        ...prev.map(n => ({ ...n, isNew: false, time: n.time === 'Just now' ? '2 mins ago' : n.time })),
      ].slice(0, 4));
    }, 45000);

    return () => clearTimeout(timer);
  }, [notifications]);

  return (
    <header className="border-b border-border/80 bg-background/95 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <TrendingUp className="h-7 w-7 text-primary" />
            <div className="flex flex-col">
              <span className="text-lg font-bold leading-none">Trade With Ali</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                <span className="text-[10px] uppercase tracking-wider font-bold text-green-500/80">Market Live</span>
              </div>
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
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {notifications.some(n => n.isNew) && (
                  <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary border-2 border-background" />
                )}
                <span className="sr-only">Toggle notifications</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0 overflow-hidden rounded-xl border-border/50">
              <div className="bg-muted/30 px-4 py-3 border-b border-border/50">
                <h4 className="font-bold text-sm flex items-center gap-2">
                  Live Trading Alerts
                  <span className="bg-primary/10 text-primary text-[10px] px-1.5 py-0.5 rounded uppercase tracking-tighter">XAUUSD</span>
                </h4>
              </div>
              <div className="max-h-[350px] overflow-y-auto">
                {notifications.map((n, index) => (
                  <div key={n.id}>
                    <div className={cn(
                      "p-4 transition-colors hover:bg-muted/20",
                      n.isNew && "bg-primary/5"
                    )}>
                      <div className="flex justify-between items-start mb-1">
                        <p className="text-sm font-bold leading-none text-foreground">
                          {n.title}
                        </p>
                        <span className="text-[10px] text-muted-foreground font-medium whitespace-nowrap ml-2">
                          {n.time}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {n.description}
                      </p>
                    </div>
                    {index < notifications.length - 1 && <Separator className="opacity-50" />}
                  </div>
                ))}
              </div>
              <div className="p-2 border-t border-border/50 bg-muted/10 text-center">
                <Button variant="ghost" size="sm" className="w-full text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary">
                  View All Events
                </Button>
              </div>
            </PopoverContent>
          </Popover>
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 text-primary text-[10px] font-bold">
            AH
          </div>
        </div>
      </div>
    </header>
  );
}
