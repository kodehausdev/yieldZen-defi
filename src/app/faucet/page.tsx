
'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@/hooks/useWallet';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Droplets, Wallet, Loader2, AlertCircle } from 'lucide-react';
import { ethers } from 'ethers';
import { STAKING_TOKEN_ADDRESS, STAKING_TOKEN_SYMBOL, STAKING_TOKEN_DECIMALS } from '@/lib/contractDetails';
import { ERC20_ABI } from '@/lib/contractDetails'; // For adding token to wallet
import FaucetActions from '@/components/faucet/FaucetActions';


export default function FaucetPage() {
  const { account, provider, signer, isCorrectNetwork } = useWallet();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [isCheckingOwner, setIsCheckingOwner] = useState(true);

  // The YZT contract is ownable, so we need its ABI to call `owner()`
  // For this simulation, we'll use a minimal ABI with just the owner function.
  const tokenContractAbi = [
      "function owner() view returns (address)",
      "function mint(address, uint256)"
  ];

  useEffect(() => {
    const checkOwnership = async () => {
      if (account && provider) {
        setIsCheckingOwner(true);
        try {
          const tokenContract = new ethers.Contract(STAKING_TOKEN_ADDRESS, tokenContractAbi, provider);
          const contractOwner = await tokenContract.owner();
          setIsOwner(ethers.getAddress(account) === ethers.getAddress(contractOwner));
        } catch (error) {
          console.error("Could not verify contract ownership:", error);
          setIsOwner(false);
        } finally {
            setIsCheckingOwner(false);
        }
      } else {
        setIsOwner(false);
        setIsCheckingOwner(false);
      }
    };
    checkOwnership();
  }, [account, provider]);


  const mintTokens = async () => {
    if (!signer || !account) {
      toast({ title: 'Wallet not connected', description: 'Please connect your wallet first.', variant: 'destructive' });
      return;
    }
    if (!isOwner) {
        toast({ title: 'Permission Denied', description: 'Only the contract owner can mint new tokens.', variant: 'destructive' });
        return;
    }

    setIsLoading(true);
    try {
      const tokenContract = new ethers.Contract(STAKING_TOKEN_ADDRESS, tokenContractAbi, signer);
      const amount = ethers.parseUnits("1000", STAKING_TOKEN_DECIMALS); // Mint 1000 tokens for distribution
      const tx = await tokenContract.mint(account, amount);
      
      toast({ title: 'Transaction Sent', description: 'Minting 1000 YZT to your address...' });
      
      await tx.wait();
      
      toast({ title: 'Success!', description: '1000 YZT minted to your wallet. You can now distribute them.' });

    } catch (e: any) {
      console.error(e);
      toast({ title: 'Minting Failed', description: e.reason || e.message || "An error occurred.", variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="space-y-8">
      <section className="text-center py-10 bg-card rounded-xl shadow-lg">
        <Droplets className="h-16 w-16 text-primary mx-auto mb-4" />
        <h1 className="font-headline text-5xl font-bold mb-4">YZT Token Faucet</h1>
        <p className="text-xl text-foreground/80 max-w-2xl mx-auto">
          Get testnet YZT tokens to try out staking on the YieldZen platform.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <FaucetActions />

        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle>Owner Actions</CardTitle>
            <CardDescription>
                These actions are only available to the owner of the YZT token contract.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isCheckingOwner ? (
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
            ) : isOwner ? (
              <div className="space-y-4">
                 <p className="text-sm text-green-600 font-medium">You are the owner of the YZT contract.</p>
                 <p className="text-muted-foreground text-sm">Use this action to mint a large batch of tokens to your own wallet. You can then transfer these tokens to other users for testing purposes, simulating an airdrop.</p>
                <Button onClick={mintTokens} disabled={!account || !isCorrectNetwork || isLoading} className="w-full">
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Mint 1,000 YZT to Your Wallet
                </Button>
              </div>
            ) : (
                <div className="flex items-center gap-2 text-muted-foreground">
                    <AlertCircle className="h-4 w-4" />
                    <p>You are not the contract owner.</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
