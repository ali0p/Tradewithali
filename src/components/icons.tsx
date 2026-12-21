import type { SVGProps } from 'react';
import { Coins, DollarSign, Globe, BarChart3, TrendingUp, Landmark } from 'lucide-react';

export const GoldIcon = (props: SVGProps<SVGSVGElement>) => (
  <Landmark className="text-yellow-500" {...(props as any)} />
);

export const DollarIcon = (props: SVGProps<SVGSVGElement>) => (
  <DollarSign className="text-green-500" {...(props as any)} />
);

export const EuroIcon = (props: SVGProps<SVGSVGElement>) => (
  <Globe className="text-blue-500" {...(props as any)} />
);

export const PoundIcon = (props: SVGProps<SVGSVGElement>) => (
  <BarChart3 className="text-purple-500" {...(props as any)} />
);

export const BitcoinIcon = GoldIcon; // Fallback
export const EthereumIcon = DollarIcon; // Fallback
export const SolanaIcon = EuroIcon; // Fallback
export const CardanoIcon = PoundIcon; // Fallback
export const AvalancheIcon = (props: SVGProps<SVGSVGElement>) => (
  <TrendingUp className="text-red-500" {...(props as any)} />
);
export const ChainlinkIcon = (props: SVGProps<SVGSVGElement>) => (
  <Coins className="text-orange-500" {...(props as any)} />
);
