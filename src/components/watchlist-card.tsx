'use client';

import { ArrowDown, ArrowUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {
  GoldIcon,
  DollarIcon,
  EuroIcon,
  PoundIcon,
  DXYIcon,
} from '@/components/icons';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { cryptoData } from '@/lib/data';

const iconMap = {
  GoldIcon,
  DollarIcon,
  EuroIcon,
  PoundIcon,
  DXYIcon,
};

type WatchlistCardProps = {
  crypto: (typeof cryptoData)[0];
};

export function WatchlistCard({ crypto }: WatchlistCardProps) {
  const isPositiveChange = crypto.change >= 0;
  const Icon = iconMap[crypto.icon as keyof typeof iconMap] || GoldIcon;

  return (
    <Card className="overflow-hidden border-border/50 bg-card/50 transition-all hover:bg-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="flex items-center gap-3 text-base font-semibold">
          <div className="rounded-full bg-background/50 p-2">
            <Icon className="h-6 w-6" />
          </div>
          <div className="flex flex-col">
            <span>{crypto.name}</span>
            <span className="text-xs font-normal text-muted-foreground">{crypto.symbol}</span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-end justify-between">
          <div className="text-2xl font-bold tracking-tight">
            {new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
              minimumFractionDigits: crypto.symbol === 'XAUUSD' ? 2 : 4,
            }).format(crypto.price)}
          </div>
          <div
            className={cn(
              'flex items-center gap-1 text-sm font-medium mb-1',
              isPositiveChange ? 'text-green-500' : 'text-red-500'
            )}
          >
            {isPositiveChange ? (
              <ArrowUp className="h-4 w-4" />
            ) : (
              <ArrowDown className="h-4 w-4" />
            )}
            {Math.abs(crypto.change)}%
          </div>
        </div>
        <div className="mt-4 h-24 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={crypto.chartData}
              margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id={`color-${crypto.id}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor={isPositiveChange ? '#22c55e' : '#ef4444'}
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="95%"
                    stopColor={isPositiveChange ? '#22c55e' : '#ef4444'}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))',
                  borderColor: 'hsl(var(--border))',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                labelStyle={{ fontWeight: 'bold' }}
                formatter={(value: number) => [
                  new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                    minimumFractionDigits: crypto.symbol === 'XAUUSD' ? 2 : 4,
                  }).format(value),
                  'Price',
                ]}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke={isPositiveChange ? '#22c55e' : '#ef4444'}
                strokeWidth={2}
                fillOpacity={1}
                fill={`url(#color-${crypto.id})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
