
'use client';

import { useState } from 'react';
import { useWallet } from '@/hooks/useWallet';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wallet, Loader2, PlusCircle, Gift } from 'lucide-react';
import { ethers } from 'ethers';
import { STAKING_TOKEN_ADDRESS, STAKING_TOKEN_SYMBOL, STAKING_TOKEN_DECIMALS } from '@/lib/contractDetails';

// A simplified ABI for the faucet functionality
const FAUCET_ABI = [
  "function drip(address to, uint256 amount) external"
];

// This should be the address of a separate, deployed Faucet contract
// For this simulation, we'll imagine one exists but the call will fail gracefully
// unless the developer deploys a contract with a `drip` function.
const FAUCET_CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000"; // Placeholder

export default function FaucetActions() {
    const { account, provider, signer, isCorrectNetwork, connectWallet } = useWallet();
    const { toast } = useToast();
    const [isDripLoading, setIsDripLoading] = useState(false);


    const handleGetTokens = async () => {
        if (!signer || !account) {
            connectWallet();
            toast({ title: 'Please connect your wallet first', variant: 'destructive' });
            return;
        }

        setIsDripLoading(true);
        toast({ title: 'Requesting Tokens...', description: 'Please approve the transaction in your wallet.' });

        try {
            // In a real app, this would be a dedicated Faucet contract with its own funds.
            // We are simulating this call. For it to work, a developer would need
            // to deploy a contract at FAUCET_CONTRACT_ADDRESS with a `drip` function
            // that sends YZT tokens to the message sender.
            const faucetContract = new ethers.Contract(FAUCET_CONTRACT_ADDRESS, FAUCET_ABI, signer);
            const amount = ethers.parseUnits("100", STAKING_TOKEN_DECIMALS);
            
            const tx = await faucetContract.drip(account, amount);
            await tx.wait();

            toast({ title: 'Success!', description: '100 YZT have been sent to your wallet.' });

        } catch (e: any) {
            console.error("Faucet drip error:", e);
            // Provide a more helpful error for the simulation
            if (e.code === 'CALL_EXCEPTION') {
                 toast({ 
                    title: 'Simulation Notice', 
                    description: "This is a simulated faucet. A real implementation would require a dedicated, funded smart contract with a 'drip' function.", 
                    variant: 'default',
                    duration: 10000
                });
            } else {
                 toast({ title: 'Request Failed', description: e.message || "Could not retrieve tokens.", variant: 'destructive' });
            }
        } finally {
            setIsDripLoading(false);
        }
    };

    const addTokenToWallet = async () => {
        if (!provider || !account) {
            connectWallet();
            return;
        }
        try {
            const wasAdded = await provider.send(
                'wallet_watchAsset',
                {
                    type: 'ERC20',
                    options: {
                        address: STAKING_TOKEN_ADDRESS,
                        symbol: STAKING_TOKEN_SYMBOL,
                        decimals: STAKING_TOKEN_DECIMALS,
                        // image: 'https://your-token-image-url.com/image.png', // Optional
                    },
                }
            );

            if (wasAdded) {
                toast({ title: 'Success', description: `${STAKING_TOKEN_SYMBOL} has been added to your wallet!` });
            } else {
                toast({ title: 'Note', description: `${STAKING_TOKEN_SYMBOL} is already in your wallet.` });
            }
        } catch (error) {
            console.error(error);
            toast({ title: 'Error', description: 'Failed to add token to wallet.', variant: 'destructive' });
        }
    };

    if (!account || !isCorrectNetwork) {
        return (
             <Card className="shadow-xl flex flex-col items-center justify-center text-center h-full">
                <CardHeader>
                    <Wallet className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                    <CardTitle>Connect to Get Started</CardTitle>
                </CardHeader>
                <CardContent>
                    <CardDescription>
                        Please connect your wallet to the Sepolia testnet to interact with the faucet.
                    </CardDescription>
                </CardContent>
                 <CardFooter>
                    <Button onClick={connectWallet}>
                        <Wallet className="mr-2 h-4 w-4"/> Connect Wallet
                    </Button>
                </CardFooter>
            </Card>
        )
    }
    
    return (
        <Card className="shadow-xl">
            <CardHeader>
                <CardTitle>User Actions</CardTitle>
                <CardDescription>
                    Use these actions to get test tokens and add the YZT token to your MetaMask.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Button onClick={handleGetTokens} disabled={isDripLoading} className="w-full">
                    {isDripLoading ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                        <Gift className="h-4 w-4 mr-2" />
                    )}
                    Get 100 YZT (From Faucet)
                </Button>
                <Button onClick={addTokenToWallet} variant="secondary" className="w-full">
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Add YZT to MetaMask
                </Button>
            </CardContent>
             <CardFooter>
                <p className="text-xs text-muted-foreground">The faucet provides test tokens on the Sepolia network. These tokens have no real-world value.</p>
            </CardFooter>
        </Card>
    );
}
