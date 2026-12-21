import type { SVGProps } from 'react';
import { Coins, DollarSign, Globe, BarChart3, TrendingUp, Landmark, Gauge } from 'lucide-react';

export const GoldIcon = (props: SVGProps<SVGSVGElement>) => (
  <Landmark className="text-yellow-500" {...(props as any)} />
);

export const DollarIcon = (props: SVGProps<SVGSVGElement>) => (
  <Gauge className="text-blue-400" {...(props as any)} />
);

export const EuroIcon = (props: SVGProps<SVGSVGElement>) => (
  <Globe className="text-blue-500" {...(props as any)} />
);

export const PoundIcon = (props: SVGProps<SVGSVGElement>) => (
  <BarChart3 className="text-purple-500" {...(props as any)} />
);

export const DXYIcon = (props: SVGProps<SVGSVGElement>) => (
  <TrendingUp className="text-green-500" {...(props as any)} />
);

export const BitcoinIcon = GoldIcon; 
export const EthereumIcon = DollarIcon;
export const SolanaIcon = EuroIcon;
export const CardanoIcon = PoundIcon;
export const AvalancheIcon = DXYIcon;
export const ChainlinkIcon = (props: SVGProps<SVGSVGElement>) => (
  <Coins className="text-orange-500" {...(props as any)} />
);
