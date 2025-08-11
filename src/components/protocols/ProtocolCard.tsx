

'use client';

import type { Protocol } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { 
  DollarSign, ShieldCheck, BarChart2, Zap, Info, TrendingUp, DownloadCloud, UploadCloud, Gift, Loader2, AlertCircle, Coins, LucideIcon, HelpCircle, BookOpen, Target, Activity 
} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { useState, useEffect } from 'react';
import { useWallet } from '@/hooks/useWallet';
import { ethers, MaxUint256 } from 'ethers';
import { 
  approveStakingToken, 
  stakeTokens, 
  withdrawTokens, 
  claimRewards,
  checkAllowance,
  getStakedBalance,
  getPendingRewards,
  getTokenBalance,
  getTotalStaked,
} from '@/lib/stakingService';
import { STAKING_TOKEN_DECIMALS } from '@/lib/contractDetails'; 
import { YIELDZEN_STAKING_ABI } from '@/lib/contractDetails';

// A minimal ABI for our new Adapter contract
const ADAPTER_ABI = [
    "function stake(uint256) external",
    "function withdraw(uint256) external",
    "function stakes(address) view returns (uint256)",
    "function stakingToken() view returns (address)"
];


const iconMap: Record<string, LucideIcon> = {
  Coins,
  Zap,
  TrendingUp,
  ShieldCheck,
  DollarSign,
  BarChart2,
  Info,
  HelpCircle,
  BookOpen,
  Target,
  Activity,
};

interface ProtocolCardProps {
  protocol: Protocol;
}

export default function ProtocolCard({ protocol }: ProtocolCardProps) {
  const { toast } = useToast();
  const { signer, account, provider, isCorrectNetwork, connectWallet } = useWallet();

  const [amount, setAmount] = useState('');
  const [actionType, setActionType] = useState<'deposit' | 'withdraw' | 'claim' | null>(null);
  const [isTxLoading, setIsTxLoading] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);

  const [userStakedBalance, setUserStakedBalance] = useState<string | null>(null);
  const [userPendingRewards, setUserPendingRewards] = useState<string | null>(null);
  const [userTokenBalance, setUserTokenBalance] = useState<string | null>(null);
  const [protocolTotalStaked, setProtocolTotalStaked] = useState<string | null>(null);
  
  const tokenDecimals = protocol.stakingTokenDecimals || STAKING_TOKEN_DECIMALS;
  const ProtocolIcon = iconMap[protocol.iconName] || Zap; 

  const isNativeStaking = protocol.isNativeStaking;

  const isContractReady = isNativeStaking 
    ? protocol.contractAddress && ethers.isAddress(protocol.contractAddress) && protocol.stakingTokenAddress && ethers.isAddress(protocol.stakingTokenAddress)
    : protocol.adapterAddress && ethers.isAddress(protocol.adapterAddress) && protocol.stakingTokenAddress && ethers.isAddress(protocol.stakingTokenAddress);
    
  const contractAddress = isNativeStaking ? protocol.contractAddress : protocol.adapterAddress;
  const contractAbi = isNativeStaking ? YIELDZEN_STAKING_ABI : ADAPTER_ABI;


  useEffect(() => {
    const fetchContractData = async () => {
      if (isContractReady && provider && account && contractAddress) {
        try {
          const contract = new ethers.Contract(contractAddress, contractAbi, provider);
          
          let stakedPromise, rewardsPromise, totalStakedPromise;
          
          if(isNativeStaking) {
            stakedPromise = getStakedBalance(provider, contractAddress, account, tokenDecimals);
            rewardsPromise = getPendingRewards(provider, contractAddress, account, tokenDecimals);
            totalStakedPromise = getTotalStaked(provider, contractAddress, tokenDecimals);
          } else {
            // For adapter contracts, we use a different way to get staked balance,
            // or assume a simpler model if the function doesn't exist.
            // Here we assume adapters *might* have `stakes`, if not it will fail gracefully in the service.
            // A better real-world adapter would have a dedicated balance function.
            stakedPromise = getStakedBalance(provider, contractAddress, account, tokenDecimals);
            rewardsPromise = Promise.resolve("0"); // Adapters don't have rewards in this model
            // For adapters, let's use the mock TVL as total staked for display purposes, as they lack a `totalStaked` function.
            totalStakedPromise = Promise.resolve(null); // Will cause mock data to be used
          }

          const tokenBalPromise = getTokenBalance(provider, protocol.stakingTokenAddress!, account, tokenDecimals);

          const [staked, rewards, tokenBal, totalStakedOnProtocol] = await Promise.all([
             stakedPromise,
             rewardsPromise,
             tokenBalPromise,
             totalStakedPromise
          ]);

          setUserStakedBalance(staked);
          setUserPendingRewards(rewards);
          setUserTokenBalance(tokenBal);
          if (totalStakedOnProtocol) {
            setProtocolTotalStaked(totalStakedOnProtocol);
          } else {
             setProtocolTotalStaked(protocol.tvl > 0 ? (protocol.tvl / 1_000_000).toFixed(1) + 'M' : "0");
          }

        } catch (e) {
          console.error(`Error fetching data for ${protocol.name}:`, e);
          setUserStakedBalance("0"); 
          setUserPendingRewards("0");
          setUserTokenBalance("0");
          setProtocolTotalStaked(protocol.tvl > 0 ? (protocol.tvl / 1_000_000).toFixed(1) + 'M' : "0");
        }
      } else { // If not ready, reset/show placeholder values
          setUserStakedBalance("0");
          setUserPendingRewards("0");
          setUserTokenBalance("0");
          setProtocolTotalStaked(protocol.tvl > 0 ? (protocol.tvl / 1_000_000).toFixed(1) + 'M' : "0");
      }
    };

    fetchContractData();
    const intervalId = setInterval(fetchContractData, 30000); 
    return () => clearInterval(intervalId);

  }, [protocol, provider, account, tokenDecimals, isContractReady, contractAddress, contractAbi, isNativeStaking]);


  const handleAction = async () => {
    if (!isContractReady || !contractAddress) {
      toast({title: "Protocol Not Configured", description: `This protocol is not set up for transactions.`, variant: "destructive"});
      return;
    }

    if (!signer || !account) {
      toast({ title: "Wallet Not Connected", description: "Please connect your wallet to proceed.", variant: "destructive" });
      connectWallet(); 
      return;
    }
    if (!isCorrectNetwork) {
      toast({ title: "Wrong Network", description: "Please switch to the correct network to interact with this protocol.", variant: "destructive" });
      return;
    }

    setDialogError(null);
    setIsTxLoading(true);

    try {
      let tx: ethers.TransactionResponse | null = null;
      const readableAmount = parseFloat(amount);
      const contract = new ethers.Contract(contractAddress, contractAbi, signer);

      if (actionType === 'deposit') {
        if (!amount || readableAmount <= 0) {
          setDialogError("Please enter a valid amount to deposit.");
          setIsTxLoading(false);
          return;
        }
        if (userTokenBalance && readableAmount > parseFloat(userTokenBalance)) {
          setDialogError(`Insufficient ${protocol.stakingTokenSymbol} balance. You have ${userTokenBalance}.`);
          setIsTxLoading(false);
          return;
        }

        const allowance = await checkAllowance(provider!, protocol.stakingTokenAddress!, account, contractAddress);
        const parsedAmount = ethers.parseUnits(amount, tokenDecimals);
        
        if (allowance < parsedAmount) {
          toast({ title: "Approval Required", description: `Approving ${protocol.name} to spend your ${protocol.stakingTokenSymbol}...` });
          const approveTx = await approveStakingToken(signer, protocol.stakingTokenAddress!, contractAddress, amount, tokenDecimals); 
          await approveTx.wait();
          toast({ title: "Approval Successful", description: `${protocol.stakingTokenSymbol} approved. You can now deposit.` });
        }
        
        tx = await contract.stake(parsedAmount);
        toast({ title: "Deposit Transaction Sent", description: `Depositing ${amount} ${protocol.stakingTokenSymbol}. Waiting for confirmation...` });
      
      } else if (actionType === 'withdraw') {
        if (!amount || readableAmount <= 0) {
          setDialogError("Please enter a valid amount to withdraw.");
          setIsTxLoading(false);
          return;
        }
        if (userStakedBalance && readableAmount > parseFloat(userStakedBalance)) {
          setDialogError(`Withdraw amount exceeds staked balance. You have ${userStakedBalance} ${protocol.stakingTokenSymbol} staked.`);
          setIsTxLoading(false);
          return;
        }
        const parsedAmount = ethers.parseUnits(amount, tokenDecimals);
        tx = await contract.withdraw(parsedAmount);
        toast({ title: "Withdraw Transaction Sent", description: `Withdrawing ${amount} ${protocol.stakingTokenSymbol}. Waiting for confirmation...` });
      
      } else if (actionType === 'claim' && isNativeStaking) {
        if (userPendingRewards && parseFloat(userPendingRewards) <= 0) {
           setDialogError(`No rewards to claim.`);
           setIsTxLoading(false);
           return;
        }
        tx = await claimRewards(signer, contractAddress);
        toast({ title: "Claim Rewards Transaction Sent", description: "Waiting for confirmation..." });
      }

      if (tx) {
        await tx.wait(); 
        toast({
          title: "Transaction Successful!",
          description: `${actionType?.charAt(0).toUpperCase()}${actionType?.slice(1)} of ${actionType !== 'claim' ? (amount + ' ' + (protocol.stakingTokenSymbol || 'tokens')) : 'rewards'} confirmed.`,
        });
        
         setAmount('');
         setActionType(null); // Close dialog on success
      }
    } catch (e: any) {
      console.error("Transaction error:", e);
      const message = e.reason || e.message || "Transaction failed. Please check console for details.";
      toast({ title: "Transaction Failed", description: message, variant: "destructive" });
      setDialogError(message.substring(0, 100) + (message.length > 100 ? "..." : ""));
    } finally {
      setIsTxLoading(false);
    }
  };

  const riskColorMap = {
    Low: 'bg-green-500 hover:bg-green-600',
    Medium: 'bg-yellow-500 hover:bg-yellow-600',
    High: 'bg-red-500 hover:bg-red-600',
  };
  
  const ActionButton = ({ type, children, icon, disabled = false }: { type: 'deposit' | 'withdraw' | 'claim', children: React.ReactNode, icon: React.ReactNode, disabled?: boolean }) => (
    <DialogTrigger asChild onClick={() => { if (isContractReady && account && isCorrectNetwork) {setActionType(type); setAmount(''); setDialogError(null);} else if (!isContractReady) { toast({title: "Contract Not Configured", description: "Please ensure contract addresses are set correctly.", variant: "destructive"})} else if (!account) { connectWallet(); }}}>
      <Button 
        variant="outline" 
        size="sm" 
        className="flex-1 hover:bg-primary/10 transition-colors" 
        disabled={disabled || !account || !isCorrectNetwork || !isContractReady}
      >
        {icon} {children}
      </Button>
    </DialogTrigger>
  );

  const currentDialogAsset = protocol.stakingTokenSymbol || protocol.assets[0]?.name;

  return (
    <Card className="flex flex-col h-full hover:shadow-2xl transition-shadow duration-300 transform hover:-translate-y-1">
      <CardHeader>
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <ProtocolIcon className="h-10 w-10 text-primary" />
            <div>
              <CardTitle className="font-headline text-2xl">{protocol.name}</CardTitle>
              <CardDescription className="text-sm">{protocol.category}</CardDescription>
            </div>
          </div>
          <div className="flex flex-col items-end space-y-1">
            {protocol.isGasless && ( 
              <Badge variant="secondary" className="bg-accent text-accent-foreground text-xs">
                <Zap className="h-3 w-3 mr-1" /> Gasless
              </Badge>
            )}
            {!isContractReady && <Badge variant="destructive" className="text-xs"><AlertCircle className="h-3 w-3 mr-1" /> Not Configured</Badge>}
           </div>
        </div>
        <p className="text-sm text-muted-foreground min-h-[40px]">{protocol.description}</p>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-muted-foreground flex items-center"><BarChart2 className="h-4 w-4 mr-1 text-primary" /> APY</span>
          <span className="text-lg font-semibold text-green-500">{protocol.apy.toFixed(2)}%</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-muted-foreground flex items-center"><DollarSign className="h-4 w-4 mr-1 text-primary" /> TVL</span>
          <span className="text-lg font-semibold">
            {protocolTotalStaked && (isContractReady && isNativeStaking) ? `${parseFloat(protocolTotalStaked).toLocaleString(undefined, {maximumFractionDigits: 2})} ${protocol.stakingTokenSymbol}` : `$${(protocol.tvl / 1_000_000).toFixed(1)}M`}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-muted-foreground flex items-center"><ShieldCheck className="h-4 w-4 mr-1 text-primary" /> Risk</span>
          <Badge className={`${riskColorMap[protocol.riskLevel]} text-white`}>{protocol.riskLevel}</Badge>
        </div>
        <div>
          <span className="text-sm font-medium text-muted-foreground">Assets:</span>
          <div className="flex flex-wrap gap-2 mt-1">
            {protocol.assets.map(asset => (
              <Badge key={asset.id} variant="outline" className="flex items-center gap-1">
                <Image src={asset.iconUrl} alt={asset.name} width={16} height={16} className="rounded-full" data-ai-hint={asset.dataAiHint || 'token icon'} />
                {asset.name}
              </Badge>
            ))}
          </div>
        </div>
        {account && isContractReady && (
          <div className="text-xs border-t pt-2 mt-2 space-y-1">
              <div className="flex justify-between"><span>Your Staked:</span> <span>{userStakedBalance !== null ? `${parseFloat(userStakedBalance).toFixed(4)} ${protocol.stakingTokenSymbol}` : 'Loading...'}</span></div>
              {isNativeStaking && <div className="flex justify-between"><span>Pending Rewards:</span> <span>{userPendingRewards !== null ? `${parseFloat(userPendingRewards).toFixed(6)} ${protocol.stakingTokenSymbol}` : 'Loading...'}</span></div>}
              <div className="flex justify-between"><span>Your Wallet:</span> <span>{userTokenBalance !== null ? `${parseFloat(userTokenBalance).toFixed(4)} ${protocol.stakingTokenSymbol}` : 'Loading...'}</span></div>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex-col space-y-3 pt-4">
        <Dialog open={!!actionType} onOpenChange={(isOpen) => { if(!isOpen) { setActionType(null); setAmount(''); setDialogError(null); }}}>
          <div className="flex gap-2 w-full">
            <ActionButton type="deposit" icon={<DownloadCloud className="h-4 w-4 mr-1" />}>Deposit</ActionButton>
            <ActionButton type="withdraw" icon={<UploadCloud className="h-4 w-4 mr-1" />}>Withdraw</ActionButton>
          </div>
           <ActionButton type="claim" icon={<Gift className="h-4 w-4 mr-1" />} disabled={!isNativeStaking}>Claim Rewards</ActionButton>
          
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-headline">
                {actionType === 'deposit' && `Deposit ${currentDialogAsset} to ${protocol.name}`}
                {actionType === 'withdraw' && `Withdraw ${currentDialogAsset} from ${protocol.name}`}
                {actionType === 'claim' && `Claim ${currentDialogAsset} Rewards from ${protocol.name}`}
              </DialogTitle>
              <DialogDescription>
                {actionType === 'deposit' && `Enter amount of ${currentDialogAsset} to deposit. Available: ${userTokenBalance || '0.00'}`}
                {actionType === 'withdraw' && `Enter amount of ${currentDialogAsset} to withdraw. Staked: ${userStakedBalance || '0.00'}`}
                {actionType === 'claim' && `You are about to claim approx. ${userPendingRewards || '0.00'} ${currentDialogAsset} in rewards.`}
                 {!account && " Please connect your wallet."}
                 {account && !isCorrectNetwork && " Please switch to the correct network."}
                 {!isContractReady && " Contract details not configured or invalid."}
              </DialogDescription>
            </DialogHeader>
            { (actionType === 'deposit' || actionType === 'withdraw') && (
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="amount-protocolcard" className="text-right">
                    Amount
                  </Label>
                  <Input
                    id="amount-protocolcard"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="col-span-3"
                    placeholder={`e.g., 100 ${currentDialogAsset || ''}`}
                    disabled={isTxLoading || !account || !isCorrectNetwork || !isContractReady }
                  />
                </div>
              </div>
            )}
            {dialogError && (
              <p className="text-sm text-destructive flex items-center gap-1"><AlertCircle size={16}/> {dialogError}</p>
            )}
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" disabled={isTxLoading}>Cancel</Button>
              </DialogClose>
              <Button onClick={handleAction} className="bg-primary hover:bg-primary/90" disabled={isTxLoading || !account || !isCorrectNetwork || !isContractReady }>
                {isTxLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                {isTxLoading ? 'Processing...' : (actionType === 'claim' ? 'Claim' : 'Confirm')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Button variant="link" asChild className="text-sm text-primary hover:text-primary/80 w-full">
          <Link href={protocol.detailsLink} className="flex items-center justify-center">
            <Info className="h-4 w-4 mr-1" /> Learn More
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

    

    