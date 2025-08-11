
'use client';

import { useState, useEffect, useMemo } from 'react';
import type { PortfolioItem } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Image from 'next/image';
import { 
  Download, Gift, TrendingUp, UploadCloud, Zap, Loader2, AlertCircle, RefreshCw, LucideIcon, Coins, ShieldCheck, DollarSign, BarChart2, Info, HelpCircle, BookOpen, Target, Activity, Wallet
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useWallet } from '@/hooks/useWallet';
import { ethers, MaxUint256 } from 'ethers';
import {
  withdrawTokens,
  claimRewards,
  getStakedBalance,
  getPendingRewards,
} from '@/lib/stakingService';
import { STAKING_TOKEN_DECIMALS } from '@/lib/contractDetails';

interface ClientPortfolioActionsProps {
  portfolioItems: PortfolioItem[];
}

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

export default function ClientPortfolioActions({ portfolioItems: initialPortfolioItems }: ClientPortfolioActionsProps) {
  const { toast } = useToast();
  const { signer, account, provider, isCorrectNetwork, connectWallet } = useWallet();
  
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>(initialPortfolioItems);
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
  const [actionType, setActionType] = useState<'withdraw' | 'claim' | null>(null);
  const [amount, setAmount] = useState('');
  const [isTxLoading, setIsTxLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);

  const displayedPortfolioItems = useMemo(() => {
    // Only show items where the user has a staked balance > 0
    return portfolioItems.filter(item => item.stakedAmount > 0);
  }, [portfolioItems]);

  const totalPortfolioValue = useMemo(() => displayedPortfolioItems.reduce((sum, item) => sum + item.currentValue, 0), [displayedPortfolioItems]);
  const totalRewardsEarned = useMemo(() => displayedPortfolioItems.reduce((sum, item) => sum + item.rewardsEarned, 0), [displayedPortfolioItems]);

  const fetchItemData = async (item: PortfolioItem): Promise<Partial<PortfolioItem> | null> => {
    if (item.protocol.isNativeStaking && provider && account && isItemContractConfigured(item)) {
      try {
        const [staked, rewards] = await Promise.all([
            getStakedBalance(provider, item.protocol.contractAddress!, account, item.asset.decimals!),
            getPendingRewards(provider, item.protocol.contractAddress!, account, item.asset.decimals!)
        ]);

        const stakedNum = parseFloat(staked);
        const rewardsNum = parseFloat(rewards);
        // This is a simplification. Real value depends on a price oracle.
        // For now, let's assume 1 token = $1 for value calculation.
        const assetPrice = 1; 

        return { 
          stakedAmount: stakedNum,
          stakedAmountRaw: ethers.parseUnits(staked, item.asset.decimals!).toString(),
          rewardsEarned: rewardsNum,
          rewardsEarnedRaw: ethers.parseUnits(rewards, item.asset.decimals!).toString(),
          currentValue: stakedNum * assetPrice, 
        };
      } catch (e) {
        console.error(`Error fetching data for portfolio item ${item.id}:`, e);
        return { stakedAmount: 0, rewardsEarned: 0, currentValue: 0 };
      }
    }
    return null;
  };

  const refreshAllPortfolioData = async () => {
    if (!provider || !account) return;
    setIsRefreshing(true); 
    toast({ title: "Refreshing Portfolio Data", description: "Fetching latest on-chain balances..."});
    
    const updatedItems = await Promise.all(
      portfolioItems.map(async (item) => {
        const updates = await fetchItemData(item);
        return updates ? { ...item, ...updates } : item;
      })
    );
    setPortfolioItems(updatedItems);

    setIsRefreshing(false);
    toast({ title: "Portfolio Refreshed", description: "On-chain data updated."});
  };

  useEffect(() => {
    if (provider && account && isCorrectNetwork) {
      const timer = setTimeout(() => {
        refreshAllPortfolioData();
      }, 500);
      
      const intervalId = setInterval(refreshAllPortfolioData, 60000);
      
      return () => {
        clearTimeout(timer);
        clearInterval(intervalId);
      };
    } else {
      // If wallet disconnects, reset portfolio to initial state
      setPortfolioItems(initialPortfolioItems);
    }
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider, account, isCorrectNetwork]); 


  const handleActionClick = (item: PortfolioItem, type: 'withdraw' | 'claim') => {
    setSelectedItem(item);
    setActionType(type);
    setAmount('');
    setDialogError(null);
  };

  const confirmAction = async () => {
    if (!selectedItem || !actionType) return;
    if (!signer || !account) {
      toast({ title: "Wallet Not Connected", description: "Please connect your wallet to proceed.", variant: "destructive" });
      connectWallet();
      return;
    }
     if (!isCorrectNetwork) {
      toast({ title: "Wrong Network", description: "Please switch to the correct network.", variant: "destructive" });
      return;
    }
    if (!isItemContractConfigured(selectedItem)) {
      toast({ title: "Action Not Available", description: `This protocol is not correctly configured.`, variant: "destructive" });
      return;
    }

    setDialogError(null);
    setIsTxLoading(true);

    try {
      let tx: ethers.TransactionResponse | null = null;
      const tokenDecimals = selectedItem.asset.decimals || STAKING_TOKEN_DECIMALS;
      const readableAmount = parseFloat(amount);

      if (actionType === 'withdraw') {
        if (!amount || readableAmount <= 0) {
          setDialogError("Please enter a valid amount to withdraw.");
          setIsTxLoading(false);
          return;
        }
        const currentStaked = selectedItem.stakedAmount; 
        if (readableAmount > currentStaked) {
           setDialogError(`Withdraw amount exceeds staked balance. You have ${currentStaked.toFixed(4)} ${selectedItem.asset.symbol} staked.`);
           setIsTxLoading(false);
           return;
        }
        tx = await withdrawTokens(signer, selectedItem.protocol.contractAddress!, amount, tokenDecimals);
        toast({ title: "Withdraw Transaction Sent", description: `Withdrawing ${amount} ${selectedItem.asset.symbol}. Waiting for confirmation...` });
      } else if (actionType === 'claim') {
         const currentRewards = selectedItem.rewardsEarned;
         if (currentRewards <= 0) {
            setDialogError(`No rewards to claim for ${selectedItem.asset.symbol} from ${selectedItem.protocol.name}.`);
            setIsTxLoading(false);
            return;
         }
        tx = await claimRewards(signer, selectedItem.protocol.contractAddress!);
        toast({ title: "Claim Rewards Transaction Sent", description: `Claiming rewards for ${selectedItem.asset.symbol}. Waiting for confirmation...` });
      }

      if (tx) {
        await tx.wait();
        toast({
          title: "Transaction Successful!",
          description: `${actionType.charAt(0).toUpperCase() + actionType.slice(1)} of ${actionType !== 'claim' ? (amount + ' ' + (selectedItem.asset.symbol || 'tokens')) : 'rewards'} confirmed.`,
        });
        const updates = await fetchItemData(selectedItem);
        if (updates) {
          setPortfolioItems(prevItems => prevItems.map(it => it.id === selectedItem.id ? {...it, ...updates} : it));
        }
        setSelectedItem(null);
        setActionType(null);
        setAmount('');
      }
    } catch (e: any) {
      console.error("Portfolio action error:", e);
      const message = e.reason || e.message || "Transaction failed. Check console.";
      toast({ title: "Transaction Failed", description: message, variant: "destructive" });
      setDialogError(message.substring(0,100) + (message.length > 100 ? "..." : ""));
    } finally {
      setIsTxLoading(false);
    }
  };
  
  const isItemContractConfigured = (item: PortfolioItem) => 
    item.protocol.isNativeStaking &&
    item.protocol.contractAddress && ethers.isAddress(item.protocol.contractAddress) &&
    item.asset.address && ethers.isAddress(item.asset.address);


  return (
    <>
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xl font-medium font-headline">Total Staked Value</CardTitle>
            <DollarSign className="h-6 w-6 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-primary">${totalPortfolioValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <p className="text-xs text-muted-foreground mt-1">Live from your staked assets (assuming 1 token = $1)</p>
          </CardContent>
        </Card>
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xl font-medium font-headline">Total Rewards Earned</CardTitle>
            <Gift className="h-6 w-6 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-green-500">${totalRewardsEarned.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <p className="text-xs text-muted-foreground mt-1">Live from your staked assets (assuming 1 token = $1)</p>
          </CardContent>
        </Card>
      </section>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Your Staked Assets</CardTitle>
          <CardDescription>Manage your deposits, withdrawals, and claim rewards. Data is fetched live from the blockchain.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Asset</TableHead>
                <TableHead>Protocol</TableHead>
                <TableHead className="text-right">Staked Amount</TableHead>
                <TableHead className="text-right">Current Value (USD)</TableHead>
                <TableHead className="text-right">Rewards Earned</TableHead>
                <TableHead className="text-right">APY</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!account ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10">
                    <Wallet className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                    <p className="font-semibold">Connect Your Wallet</p>
                    <p className="text-muted-foreground text-sm">Please connect your wallet to view your portfolio.</p>
                  </TableCell>
                </TableRow>
              ) : displayedPortfolioItems.length === 0 ? (
                 <TableRow>
                  <TableCell colSpan={7} className="text-center py-10">
                    <Info className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                    <p className="font-semibold">No Staked Assets</p>
                    <p className="text-muted-foreground text-sm">You have not staked any assets in the YieldZen protocol yet.</p>
                  </TableCell>
                </TableRow>
              ) : displayedPortfolioItems.map((item) => {
                const isConfigured = isItemContractConfigured(item);
                const displayStakedAmount = item.stakedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 });
                const displayRewardsEarned = item.rewardsEarned.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 });
                
                const rewardsUnit = item.protocol.isNativeStaking ? item.asset.symbol : 'USD';
                const stakedUnit = item.asset.symbol || item.asset.name;
                const ProtocolIcon = iconMap[item.protocol.iconName] || Zap;

                return (
                <TableRow key={item.id} className="hover:bg-muted/50 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Image src={item.asset.iconUrl} alt={item.asset.name} width={24} height={24} className="rounded-full" data-ai-hint={item.asset.dataAiHint || 'token icon'} />
                      <span className="font-medium">{item.asset.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                     <div className="flex items-center gap-1">
                        <ProtocolIcon className="h-4 w-4 text-muted-foreground" />
                        {item.protocol.name}
                        {!isConfigured && item.protocol.isNativeStaking && <AlertCircle className="h-3 w-3 text-destructive" title="Contract not configured" />}
                     </div>
                  </TableCell>
                  <TableCell className="text-right">{displayStakedAmount} {stakedUnit !== 'USD' ? stakedUnit : ''}</TableCell>
                  <TableCell className="text-right text-green-600 font-semibold">${item.currentValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                  <TableCell className="text-right text-blue-600 font-semibold">{displayRewardsEarned} {rewardsUnit}</TableCell>
                  <TableCell className="text-right">{item.apy.toFixed(2)}%</TableCell>
                  <TableCell className="text-center">
                    <div className="flex gap-2 justify-center">
                       {item.protocol.isNativeStaking ? (
                        <>
                          <Button variant="outline" size="sm" onClick={() => handleActionClick(item, 'withdraw')} className="hover:bg-primary/10 transition-colors" disabled={!account || !isCorrectNetwork || !isConfigured || item.stakedAmount <= 0}>
                            <UploadCloud className="h-4 w-4 mr-1" /> Withdraw
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleActionClick(item, 'claim')} className="hover:bg-primary/10 transition-colors" disabled={!account || !isCorrectNetwork || !isConfigured || item.rewardsEarned <= 0}>
                            <Gift className="h-4 w-4 mr-1" /> Claim
                          </Button>
                        </>
                       ) : null }
                    </div>
                  </TableCell>
                </TableRow>
              )})}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="justify-end space-x-2">
            <Button variant="outline" onClick={refreshAllPortfolioData} disabled={isRefreshing || !account}>
                <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}/> Refresh Data
            </Button>
            <Button disabled={!account}>
                <Download className="mr-2 h-4 w-4"/> Export Report
            </Button>
        </CardFooter>
      </Card>

      {selectedItem && actionType && (
        <Dialog open={!!selectedItem && !!actionType} onOpenChange={(isOpen) => { if(!isOpen) { setSelectedItem(null); setActionType(null); setDialogError(null); }}}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-headline">
                {actionType === 'withdraw' && `Withdraw ${selectedItem.asset.symbol} from ${selectedItem.protocol.name}`}
                {actionType === 'claim' && `Claim ${selectedItem.asset.symbol} Rewards from ${selectedItem.protocol.name}`}
              </DialogTitle>
              <DialogDescription>
                {actionType === 'withdraw' && `Enter amount of ${selectedItem.asset.symbol} to withdraw. Available: ${selectedItem.stakedAmount.toFixed(4)} ${selectedItem.asset.symbol}`}
                {actionType === 'claim' && `You are about to claim approx. ${selectedItem.rewardsEarned.toFixed(6)} ${selectedItem.asset.symbol} in rewards.`}
                {!account && " Please connect your wallet."}
                {account && !isCorrectNetwork && " Please switch to the correct network."}
              </DialogDescription>
            </DialogHeader>
            {actionType === 'withdraw' && (
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="amount-portfolio" className="text-right">Amount</Label>
                  <Input
                    id="amount-portfolio"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="col-span-3"
                    placeholder={`Max: ${selectedItem.stakedAmount.toFixed(4)}`}
                    disabled={isTxLoading || !account || !isCorrectNetwork || !isItemContractConfigured(selectedItem)}
                  />
                </div>
              </div>
            )}
            {dialogError && (
               <p className="text-sm text-destructive flex items-center gap-1"><AlertCircle size={16}/> {dialogError}</p>
            )}
            <DialogFooter>
              <DialogClose asChild>
                 <Button variant="outline" onClick={() => { setSelectedItem(null); setActionType(null); }} disabled={isTxLoading}>Cancel</Button>
              </DialogClose>
              <Button onClick={confirmAction} className="bg-primary hover:bg-primary/90" disabled={isTxLoading || !account || !isCorrectNetwork || !isItemContractConfigured(selectedItem)}>
                {isTxLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2"/> : null}
                {isTxLoading ? 'Processing...' : `Confirm ${actionType.charAt(0).toUpperCase() + actionType.slice(1)}`}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

    