'use client';

import Link from 'next/link';
import { Bot, TrendingUp } from 'lucide-react';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/utils';

const navigation = [
  { name: 'Analysis', href: '/', icon: Bot },
];

export function Header() {
  const pathname = usePathname();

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
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 text-primary text-[10px] font-bold">
            AH
          </div>
        </div>
      </div>
    </header>
  );
}
