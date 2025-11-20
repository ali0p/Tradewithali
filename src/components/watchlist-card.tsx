'use client';

import { ArrowDown, ArrowUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {
  BitcoinIcon,
  EthereumIcon,
  SolanaIcon,
  CardanoIcon,
  AvalancheIcon,
  ChainlinkIcon,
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
  BitcoinIcon,
  EthereumIcon,
  SolanaIcon,
  CardanoIcon,
  AvalancheIcon,
  ChainlinkIcon,
};

type WatchlistCardProps = {
  crypto: (typeof cryptoData)[0];
};

export function WatchlistCard({ crypto }: WatchlistCardProps) {
  const isPositiveChange = crypto.change >= 0;
  const Icon = iconMap[crypto.icon as keyof typeof iconMap] || BitcoinIcon;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="flex items-center gap-3 text-base font-medium">
          <Icon className="h-7 w-7" />
          {crypto.name}
          <span className="text-sm text-muted-foreground">{crypto.symbol}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="text-2xl font-bold">
            {new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
            }).format(crypto.price)}
          </div>
          <div
            className={cn(
              'flex items-center gap-1 text-sm font-medium',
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
        <div className="mt-4 h-24">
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
                    stopColor={
                      isPositiveChange ? 'var(--color-green)' : 'var(--color-red)'
                    }
                    stopOpacity={0.4}
                  />

                  <stop
                    offset="95%"
                    stopColor={
                      isPositiveChange ? 'var(--color-green)' : 'var(--color-red)'
                    }
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))',
                  borderColor: 'hsl(var(--border))',
                  fontSize: '12px',
                }}
                labelStyle={{ fontWeight: 'bold' }}
                formatter={(value: number) => [
                  new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                  }).format(value),
                  'Price',
                ]}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke={isPositiveChange ? 'var(--color-green)' : 'var(--color-red)'}
                strokeWidth={2}
                fillOpacity={1}
                fill={`url(#color-${crypto.id})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <style jsx>{`
          :root {
            --color-green: #22c55e;
            --color-red: #ef4444;
          }
        `}</style>
      </CardContent>
    </Card>
  );
}
