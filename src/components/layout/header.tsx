'use client';

import Link from 'next/link';
import { TrendingUp, ShieldCheck, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';

type HeaderProps = {
  onMenuClick?: () => void;
};

export function Header({ onMenuClick }: HeaderProps) {
  return (
    <header className="border-b border-white/5 bg-background/80 backdrop-blur-md sticky top-0 z-50 safe-top">
      <div className="container mx-auto flex h-14 max-w-7xl items-center justify-between px-3 sm:px-6">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-10 w-10 text-muted-foreground hover:text-primary rounded-xl"
            onClick={onMenuClick}
          >
            <Menu className="h-5 w-5" />
          </Button>

          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative hidden xs:block">
              <TrendingUp className="h-6 w-6 text-primary" />
              <div className="absolute -inset-1 bg-primary/20 blur-sm rounded-full -z-10"></div>
            </div>
            <div className="flex flex-col">
              <span className="text-sm sm:text-lg font-black tracking-tighter vip-text-gradient uppercase italic leading-none">
                Trade With Ali
              </span>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="relative flex h-1 w-1">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1 w-1 bg-green-500"></span>
                </span>
                <span className="text-[7px] uppercase tracking-[0.1em] font-bold text-green-500/80">
                  Live Execution
                </span>
              </div>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden xs:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20">
            <ShieldCheck className="h-2.5 w-2.5 text-primary" />
            <span className="text-[8px] font-bold uppercase text-primary">VIP</span>
          </div>
          <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-primary to-yellow-600 flex items-center justify-center border border-background shadow-md text-background text-[10px] font-black">
            AH
          </div>
        </div>
      </div>
    </header>
  );
}
