
import type { Protocol, PortfolioItem, EducationalResource, PerformanceDataPoint } from '@/types';
import { YIELDZEN_STAKING_CONTRACT_ADDRESS, STAKING_TOKEN_ADDRESS, STAKING_TOKEN_SYMBOL, STAKING_TOKEN_DECIMALS } from './contractDetails';

// Note: For external protocols, you would deploy a new StakingAdapter for each one and
// put its address in the `adapterAddress` field.
const MOCK_ADAPTER_ADDRESS_1 = "0x1234567890123456789012345678901234567890"; // Replace with real deployed adapter address
const MOCK_ADAPTER_ADDRESS_2 = "0x0987654321098765432109876543210987654321"; // Replace with real deployed adapter address


export const mockProtocols: Protocol[] = [
  {
    id: 'yzs-1', // Unique ID for YieldZen Staking
    name: 'YieldZen Native Stake',
    iconName: 'Coins', 
    description: `Stake your ${STAKING_TOKEN_SYMBOL} tokens directly with YieldZen's core staking contract to earn rewards.`,
    assets: [
      { 
        id: STAKING_TOKEN_SYMBOL.toLowerCase(), 
        name: STAKING_TOKEN_SYMBOL, 
        iconUrl: 'https://placehold.co/32x32.png',
        dataAiHint: 'yieldzen token', 
        type: 'Cryptocurrency',
        address: STAKING_TOKEN_ADDRESS,
        decimals: STAKING_TOKEN_DECIMALS,
        symbol: STAKING_TOKEN_SYMBOL,
      }
    ],
    apy: 7.5, 
    tvl: 0, // This will be fetched live from the contract
    category: 'Native Staking',
    riskLevel: 'Medium', 
    isGasless: false, 
    detailsLink: '/learn/yieldzen-native-staking', 
    contractAddress: YIELDZEN_STAKING_CONTRACT_ADDRESS,
    stakingTokenAddress: STAKING_TOKEN_ADDRESS,
    stakingTokenSymbol: STAKING_TOKEN_SYMBOL,
    stakingTokenDecimals: STAKING_TOKEN_DECIMALS,
    isNativeStaking: true,
  },
  {
    id: 'p2',
    name: 'Aura Swap (Simulated)',
    iconName: 'TrendingUp',
    description: 'Simulated DEX. Deposit YZT into the Aura Swap Adapter contract.',
    assets: [
       { 
        id: STAKING_TOKEN_SYMBOL.toLowerCase(), 
        name: STAKING_TOKEN_SYMBOL, 
        iconUrl: 'https://placehold.co/32x32.png',
        dataAiHint: 'yieldzen token', 
        type: 'Cryptocurrency',
        address: STAKING_TOKEN_ADDRESS,
        decimals: STAKING_TOKEN_DECIMALS,
        symbol: STAKING_TOKEN_SYMBOL,
      }
    ],
    apy: 25.2,
    tvl: 3000000,
    category: 'Yield Farming',
    riskLevel: 'Medium',
    isGasless: false, // Direct interaction with adapter
    detailsLink: '/learn/aura-swap',
    adapterAddress: MOCK_ADAPTER_ADDRESS_1, // Represents the deployed StakingAdapter for this protocol
    stakingTokenAddress: STAKING_TOKEN_ADDRESS,
    stakingTokenSymbol: STAKING_TOKEN_SYMBOL,
    stakingTokenDecimals: STAKING_TOKEN_DECIMALS,
    isNativeStaking: false,
  },
  {
    id: 'p3',
    name: 'Nova Stake (Simulated)',
    iconName: 'ShieldCheck',
    description: 'Simulated Staking. Deposit YZT into the Nova Stake Adapter contract.',
    assets: [
       { 
        id: STAKING_TOKEN_SYMBOL.toLowerCase(), 
        name: STAKING_TOKEN_SYMBOL, 
        iconUrl: 'https://placehold.co/32x32.png',
        dataAiHint: 'yieldzen token', 
        type: 'Cryptocurrency',
        address: STAKING_TOKEN_ADDRESS,
        decimals: STAKING_TOKEN_DECIMALS,
        symbol: STAKING_TOKEN_SYMBOL,
      }
    ],
    apy: 8.0,
    tvl: 20000000,
    category: 'Staking',
    riskLevel: 'Low',
    isGasless: false,
    detailsLink: '/learn/nova-stake',
    adapterAddress: MOCK_ADAPTER_ADDRESS_2, // Represents a different deployed StakingAdapter
    stakingTokenAddress: STAKING_TOKEN_ADDRESS,
    stakingTokenSymbol: STAKING_TOKEN_SYMBOL,
    stakingTokenDecimals: STAKING_TOKEN_DECIMALS,
    isNativeStaking: false,
  },
];

export const mockPortfolioItems: PortfolioItem[] = [
   {
    id: 'pf-yzs-1',
    protocol: mockProtocols.find(p => p.id === 'yzs-1')!, 
    asset: mockProtocols.find(p => p.id === 'yzs-1')!.assets[0],
    stakedAmount: 0, 
    currentValue: 0, 
    rewardsEarned: 0, 
    apy: mockProtocols.find(p => p.id === 'yzs-1')!.apy,
  },
];

export const mockPerformanceData: PerformanceDataPoint[] = [
  { date: '2023-01-01', value: 10000 },
  { date: '2023-02-01', value: 10500 },
  { date: '2023-03-01', value: 11000 },
  { date: '2023-04-01', value: 10800 },
  { date: '2023-05-01', value: 11500 },
  { date: '2023-06-01', value: 12000 },
  { date: '2023-07-01', value: 12200 },
];

export const mockEducationalResources: EducationalResource[] = [
  {
    id: 'yieldzen-native-staking',
    title: `About YieldZen ${STAKING_TOKEN_SYMBOL} Staking`,
    iconName: 'Coins',
    content: `Learn how to stake your ${STAKING_TOKEN_SYMBOL} tokens using YieldZen's native smart contract. This involves interacting directly with the blockchain to secure your tokens and earn rewards based on the current reward rate set in the contract. Ensure your wallet is connected to the correct network.`,
    category: 'Protocols',
    keywords: ['YieldZen', STAKING_TOKEN_SYMBOL, 'staking', 'native contract'],
  },
  {
    id: 'what-is-staking',
    title: 'What is Staking?',
    iconName: 'ShieldCheck',
    content: 'Staking is the process of actively participating in transaction validation (similar to mining) on a proof-of-stake (PoS) blockchain. On these blockchains, anyone with a minimum-required balance of a specific cryptocurrency can validate transactions and earn staking rewards.',
    category: 'Basics',
    keywords: ['staking', 'proof-of-stake', 'rewards'],
  },
  {
    id: 'understanding-yield-farming',
    title: 'Understanding Yield Farming',
    iconName: 'TrendingUp',
    content: 'Yield farming, also referred to as liquidity mining, is a way to generate rewards with cryptocurrency holdings. In simple terms, it means locking up cryptocurrencies and getting rewards. Yield farmers use decentralized applications (dApps) to maximize their returns.',
    category: 'Basics',
    keywords: ['yield farming', 'liquidity mining', 'dApps'],
  },
  {
    id: 'risks-in-defi',
    title: 'Risks in DeFi',
    iconName: 'HelpCircle',
    content: 'While DeFi offers exciting opportunities, it also comes with risks. These include smart contract vulnerabilities, impermanent loss in liquidity pools, regulatory uncertainty, and market volatility. Always do your own research (DYOR).',
    category: 'Risks',
    keywords: ['risks', 'smart contracts', 'impermanent loss', 'DYOR'],
  },
  {
    id: 'aura-swap',
    title: 'About Aura Swap (Simulated)',
    iconName: 'TrendingUp',
    content: 'Aura Swap is presented here as a simulated protocol. Interactions are handled through a dedicated "Adapter" smart contract. This pattern allows YieldZen to securely interact with external protocols without requiring direct integration, showcasing how a real-world DeFi aggregator works.',
    category: 'Protocols',
    keywords: ['Aura Swap', 'Adapter', 'simulation'],
  },
  {
    id: 'nova-stake',
    title: 'About Nova Stake (Simulated)',
    iconName: 'ShieldCheck',
    content: 'Nova Stake is presented here as a simulated protocol. Interactions are handled through a dedicated "Adapter" smart contract. This demonstrates how YieldZen can expand to include various staking platforms by creating specific adapters for each one.',
    category: 'Protocols',
    keywords: ['Nova Stake', 'Adapter', 'simulation'],
  },
   {
    id: 'what-are-gasless-transactions',
    title: 'What are Gasless Transactions?',
    iconName: 'Zap',
    content: 'Gasless transactions, often implemented via meta-transactions, allow users to interact with blockchains without directly paying gas fees. In YieldZen, we sponsor these fees for certain actions, making your DeFi experience smoother and more cost-effective. Note: Direct interaction with the YieldZen Staking contract will incur gas fees.',
    category: 'Concepts',
    keywords: ['gasless', 'meta-transactions', 'sponsored transactions'],
  },
  {
    id: 'understanding-apy-apr',
    title: 'Understanding APY and APR',
    iconName: 'BarChart',
    content: 'APR (Annual Percentage Rate) is the annual rate of interest without taking compounding into account. APY (Annual Percentage Yield) includes the effects of compounding interest. APY is generally higher and reflects the true potential return.',
    category: 'Concepts',
    keywords: ['APY', 'APR', 'interest', 'compounding'],
  },
  {
    id: 'what-are-liquidity-pools',
    title: 'What are Liquidity Pools?',
    iconName: 'Target',
    content: 'Liquidity pools are collections of tokens locked in a smart contract. They are used to facilitate decentralized trading by providing liquidity. Users who provide tokens to a liquidity pool are called liquidity providers (LPs) and earn rewards.',
    category: 'Concepts',
    keywords: ['liquidity pools', 'LP tokens', 'AMM'],
  },
];
