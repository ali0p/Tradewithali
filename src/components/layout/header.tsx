'use client';

import Link from 'next/link';
import { TrendingUp, ShieldCheck, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type HeaderProps = {
  onMenuClick?: () => void;
};

export function Header({ onMenuClick }: HeaderProps) {
  return (
    <header className="border-b border-white/5 bg-background/80 backdrop-blur-md sticky top-0 z-50">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-4 sm:gap-8">
          {/* Mobile Menu Trigger */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-10 w-10 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-xl"
            onClick={onMenuClick}
          >
            <Menu className="h-6 w-6" />
          </Button>

          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative">
              <TrendingUp className="h-7 w-7 sm:h-8 sm:w-8 text-primary transition-transform group-hover:scale-110" />
              <div className="absolute -inset-1 bg-primary/20 blur-sm rounded-full -z-10 animate-pulse"></div>
            </div>
            <div className="flex flex-col">
              <span className="text-lg sm:text-xl font-black tracking-tighter vip-text-gradient uppercase italic leading-none">
                Trade With Ali
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500"></span>
                </span>
                <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.2em] font-bold text-green-500/80">
                  Market Execution Live
                </span>
              </div>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
            <ShieldCheck className="h-3 w-3 text-primary" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">VIP Access</span>
          </div>
          <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-gradient-to-tr from-primary to-yellow-600 flex items-center justify-center border-2 border-background shadow-lg shadow-primary/20 text-background text-xs font-black">
            AH
          </div>
        </div>
      </div>
    </header>
  );
}
