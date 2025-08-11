
import type { LucideIcon } from 'lucide-react';

export interface Asset {
  id: string;
  name: string;
  iconUrl: string;
  dataAiHint?: string;
  type: 'Stablecoin' | 'Cryptocurrency' | 'LP Token' | 'Other';
  address?: string; // Address of the ERC20 token
  decimals?: number;
  symbol?: string;
}

export interface Protocol {
  id:string;
  name: string;
  iconName: string; // Changed from LucideIcon to string
  description: string;
  assets: Asset[]; // For real contracts, this might often be a single staking token
  apy: number; // Can be a placeholder; actual APY might be dynamic
  tvl: number; // Can be a placeholder; actual TVL from contract
  category: 'Lending' | 'Yield Farming' | 'Staking' | 'Yield Optimizer' | 'Other' | 'Native Staking';
  riskLevel: 'Low' | 'Medium' | 'High';
  isGasless: boolean; 
  detailsLink: string;

  // Fields for real smart contract integration
  isNativeStaking: boolean; // True if this protocol uses the main YZStaking contract
  stakingTokenAddress: string; // Address of the specific token to stake for this protocol
  stakingTokenSymbol: string;
  stakingTokenDecimals: number;
  
  // Use contractAddress for native staking, and adapterAddress for external protocols
  contractAddress?: string; 
  adapterAddress?: string;
}

export interface PortfolioItem {
  id: string;
  protocol: Protocol; // This will include contractAddress if it's a real protocol
  asset: Asset; // The asset staked, will include its address and decimals
  stakedAmount: number; // in asset's own unit, e.g., 10 ETH or 5000 USDC - for UI display
  stakedAmountRaw?: string; // Raw BigNumber string from contract
  currentValue: number; // in USD (may require oracle for real-time, placeholder for now)
  rewardsEarned: number; // in USD (may require oracle/calculation, placeholder for now)
  rewardsEarnedRaw?: string; // Raw BigNumber string from contract for rewards
  apy: number;
}

export interface PerformanceDataPoint {
  date: string;
  value: number; // Portfolio value in USD
}

export interface EducationalResource {
  id: string;
  title: string;
  iconName: string; // Changed from LucideIcon to string
  content: string;
  category: string;
  keywords: string[];
}
