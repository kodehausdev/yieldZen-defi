
// IMPORTANT: Replace these with your actual deployed contract addresses and details.
// You will get these after deploying your smart contracts.

// Address of the deployed YieldZenStaking contract
export const YIELDZEN_STAKING_CONTRACT_ADDRESS = '0x343563daD0A17349886BF841BA3a1c22a205C595'; 

// Address of the ERC20 token that will be staked (e.g., your custom YZT or a common token like USDC)
export const STAKING_TOKEN_ADDRESS = '0xaE49c183BEf7dB9582897Ecd9117AbeF05348d5f'; 
export const STAKING_TOKEN_SYMBOL = 'YZT'; // Example symbol, update to your token's symbol
export const STAKING_TOKEN_DECIMALS = 18; // Standard for most ERC20 tokens

// ABI for the YieldZenStaking contract
// This should be generated from your contract compilation (e.g., by Hardhat or Foundry)
// For now, a minimal ABI based on the provided Solidity code:
export const YIELDZEN_STAKING_ABI = [
  "constructor(address)",
  "error OwnableInvalidOwner(address)",
  "error OwnableUnauthorizedAccount(address)",
  "error ReentrancyGuardReentrantCall()",
  "event OwnershipTransferred(address indexed,address indexed)",
  "event RewardRateSet(uint256)",
  "event RewardsClaimed(address indexed,uint256)",
  "event Staked(address indexed,uint256)",
  "event Withdrawn(address indexed,uint256)",
  "function claimRewards()",
  "function getPendingRewards(address) view returns (uint256)",
  "function lastUpdateTime() view returns (uint256)",
  "function owner() view returns (address)",
  "function renounceOwnership()",
  "function rewardPerToken() view returns (uint256)",
  "function rewardPerTokenStored() view returns (uint256)",
  "function rewardRate() view returns (uint256)",
  "function setRewardRate(uint256)",
  "function stake(uint256)",
  "function stakes(address) view returns (uint256,uint256)",
  "function stakingToken() view returns (address)",
  "function totalStaked() view returns (uint256)",
  "function transferOwnership(address)",
  "function withdraw(uint256)"
];

// Standard ABI for ERC20 functions needed (balanceOf, approve, allowance)
export const ERC20_ABI = [
  "constructor(string,string,uint256)",
  "error ERC20InsufficientAllowance(address,uint256,uint256)",
  "error ERC20InsufficientBalance(address,uint256,uint256)",
  "error ERC20InvalidApprover(address)",
  "error ERC20InvalidReceiver(address)",
  "error ERC20InvalidSender(address)",
  "error ERC20InvalidSpender(address)",
  "error OwnableInvalidOwner(address)",
  "error OwnableUnauthorizedAccount(address)",
  "event Approval(address indexed,address indexed,uint256)",
  "event OwnershipTransferred(address indexed,address indexed)",
  "event Transfer(address indexed,address indexed,uint256)",
  "function allowance(address,address) view returns (uint256)",
  "function approve(address,uint256) returns (bool)",
  "function balanceOf(address) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function mint(address,uint256)",
  "function name() view returns (string)",
  "function owner() view returns (address)",
  "function renounceOwnership()",
  "function symbol() view returns (string)",
  "function totalSupply() view returns (uint256)",
  "function transfer(address,uint256) returns (bool)",
  "function transferFrom(address,address,uint256) returns (bool)",
  "function transferOwnership(address)"
];

// NOTE: You should replace YIELDZEN_STAKING_CONTRACT_ADDRESS and STAKING_TOKEN_ADDRESS
// with actual addresses once your contracts are deployed to a testnet or mainnet.
// The ABIs provided here are minimal; a full ABI from compilation is recommended for production.
