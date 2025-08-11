

'use client';
import { ethers, type Signer, type Provider, Contract, MaxUint256 } from 'ethers';
import { YIELDZEN_STAKING_ABI, ERC20_ABI } from './contractDetails';

const getStakingContract = (address: string, signerOrProvider: Signer | Provider) => {
  return new Contract(address, YIELDZEN_STAKING_ABI, signerOrProvider);
};

const getErc20Contract = (address: string, signerOrProvider: Signer | Provider) => {
  return new Contract(address, ERC20_ABI, signerOrProvider);
};

export const approveStakingToken = async (
  signer: Signer,
  tokenAddress: string,
  spenderAddress: string,
  amount: string, // Amount in human-readable format, e.g., "100.5"
  tokenDecimals: number
): Promise<ethers.TransactionResponse> => {
  if (!ethers.isAddress(tokenAddress) || !ethers.isAddress(spenderAddress)) {
    console.error("approveStakingToken: Invalid token or spender address provided.");
    throw new Error("Invalid token or spender address for approval.");
  }
  const tokenContract = getErc20Contract(tokenAddress, signer);
  const amountToApprove = ethers.parseUnits(amount, tokenDecimals);
  const tx = await tokenContract.approve(spenderAddress, amountToApprove);
  return tx;
};

export const checkAllowance = async (
  provider: Provider,
  tokenAddress: string,
  ownerAddress: string,
  spenderAddress: string
): Promise<bigint> => {
  if (!ethers.isAddress(tokenAddress) || !ethers.isAddress(ownerAddress) || !ethers.isAddress(spenderAddress)) {
    console.warn("checkAllowance: Invalid address provided.", { tokenAddress, ownerAddress, spenderAddress });
    return 0n;
  }
  const tokenContract = getErc20Contract(tokenAddress, provider);
  const allowance = await tokenContract.allowance(ownerAddress, spenderAddress);
  return allowance;
};


export const stakeTokens = async (
  signer: Signer,
  contractAddress: string,
  amount: string, // Amount in human-readable format
  tokenDecimals: number
): Promise<ethers.TransactionResponse> => {
  if (!ethers.isAddress(contractAddress)) {
    console.error("stakeTokens: Invalid contract address provided.");
    throw new Error("Invalid contract address for staking.");
  }
  const stakingContract = getStakingContract(contractAddress, signer);
  const amountToStake = ethers.parseUnits(amount, tokenDecimals);
  const tx = await stakingContract.stake(amountToStake);
  return tx;
};

export const withdrawTokens = async (
  signer: Signer,
  contractAddress: string,
  amount: string, // Amount in human-readable format
  tokenDecimals: number
): Promise<ethers.TransactionResponse> => {
  if (!ethers.isAddress(contractAddress)) {
    console.error("withdrawTokens: Invalid contract address provided.");
    throw new Error("Invalid contract address for withdrawing.");
  }
  const stakingContract = getStakingContract(contractAddress, signer);
  const amountToWithdraw = ethers.parseUnits(amount, tokenDecimals);
  const tx = await stakingContract.withdraw(amountToWithdraw);
  return tx;
};

export const claimRewards = async (
  signer: Signer,
  contractAddress: string
): Promise<ethers.TransactionResponse> => {
  if (!ethers.isAddress(contractAddress)) {
    console.error("claimRewards: Invalid contract address provided.");
    throw new Error("Invalid contract address for claiming rewards.");
  }
  const stakingContract = getStakingContract(contractAddress, signer);
  const tx = await stakingContract.claimRewards();
  return tx;
};

export const getStakedBalance = async (
  provider: Provider,
  contractAddress: string,
  userAddress: string,
  tokenDecimals: number
): Promise<string> => {
  if (!ethers.isAddress(contractAddress) || !ethers.isAddress(userAddress)) {
    console.warn("getStakedBalance: Invalid contract or user address provided.", { contractAddress, userAddress });
    return "0";
  }
  const stakingContract = getStakingContract(contractAddress, provider);
  try {
    const stakeInfo = await stakingContract.stakes(userAddress);
    // stakeInfo can be a struct, so we must check for the amount property.
    if (stakeInfo && typeof stakeInfo.amount !== 'undefined') {
      return ethers.formatUnits(stakeInfo.amount, tokenDecimals);
    }
    // If the function returns a single value (like in a simple adapter)
    return ethers.formatUnits(stakeInfo, tokenDecimals);
  } catch (error) {
    // This happens if the 'stakes' function doesn't exist, e.g. on a simple adapter
    // console.warn(`Could not call 'stakes' on ${contractAddress}. Assuming 0 balance.`, error);
    return "0";
  }
};

export const getPendingRewards = async (
  provider: Provider,
  contractAddress: string,
  userAddress: string,
  tokenDecimals: number
): Promise<string> => {
  if (!ethers.isAddress(contractAddress) || !ethers.isAddress(userAddress)) {
    console.warn("getPendingRewards: Invalid contract or user address provided.", { contractAddress, userAddress });
    return "0";
  }
  const stakingContract = getStakingContract(contractAddress, provider);
  try {
    const rewards = await stakingContract.getPendingRewards(userAddress);
    return ethers.formatUnits(rewards, tokenDecimals);
  } catch (error) {
    // This happens if getPendingRewards doesn't exist, e.g. on an adapter
    // console.warn(`Could not call 'getPendingRewards' on ${contractAddress}. Assuming 0 rewards.`);
    return "0";
  }
};

export const getTokenBalance = async (
  provider: Provider,
  tokenAddress: string,
  userAddress: string,
  tokenDecimals: number
): Promise<string> => {
  if (!ethers.isAddress(tokenAddress) || !ethers.isAddress(userAddress)) {
    console.warn("getTokenBalance: Invalid token or user address provided.", { tokenAddress, userAddress });
    return "0";
  }
  const tokenContract = getErc20Contract(tokenAddress, provider);
  const balance = await tokenContract.balanceOf(userAddress);
  return ethers.formatUnits(balance, tokenDecimals);
};

export const getTotalStaked = async (
  provider: Provider,
  contractAddress: string,
  tokenDecimals: number
): Promise<string> => {
  if (!ethers.isAddress(contractAddress)) {
    console.warn("getTotalStaked: Invalid contract address provided.", { contractAddress });
    return "0";
  }
  const stakingContract = getStakingContract(contractAddress, provider);
  try {
    const totalStakedAmount = await stakingContract.totalStaked();
    return ethers.formatUnits(totalStakedAmount, tokenDecimals);
  } catch(e) {
    // This happens if totalStaked doesn't exist, e.g. on an adapter
    // console.warn(`Could not call 'totalStaked' on ${contractAddress}. Assuming 0 total staked.`);
    return "0";
  }
};

    