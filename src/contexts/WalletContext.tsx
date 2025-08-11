
'use client';

import type {ReactNode} from 'react';
import React, {createContext, useState, useEffect, useCallback, useRef} from 'react';
import {ethers, BrowserProvider, Signer as EthersSigner} from 'ethers';

export interface WalletContextType {
  provider: BrowserProvider | null;
  signer: EthersSigner | null;
  account: string | null;
  chainId: bigint | null;
  balance: string | null; // Balance of native currency (e.g., ETH)
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  isLoading: boolean;
  error: string | null;
  targetChainId: string; // e.g., '0x1' for Ethereum Mainnet, '0xaa36a7' for Sepolia
  isCorrectNetwork: boolean | null;
  switchNetwork: () => Promise<void>;
}

export const WalletContext = createContext<WalletContextType | null>(null);

interface WalletProviderProps {
  children: ReactNode;
  targetChainId?: string; // Allow overriding default target chain
}

// Default to Sepolia testnet, update as needed for your target deployment network
const DEFAULT_TARGET_CHAIN_ID = process.env.NEXT_PUBLIC_TARGET_CHAIN_ID || '0xaa36a7'; // Sepolia

export const WalletProvider: React.FC<WalletProviderProps> = ({ children, targetChainId: propTargetChainId }) => {
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [signer, setSigner] = useState<EthersSigner | null>(null);
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<bigint | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const targetChainId = propTargetChainId || DEFAULT_TARGET_CHAIN_ID;
  const [isCorrectNetwork, setIsCorrectNetwork] = useState<boolean | null>(null);

  const isConnectingRef = useRef(false);


  const resetState = useCallback(() => {
    setProvider(null);
    setSigner(null);
    setAccount(null);
    setChainId(null);
    setBalance(null);
    setIsLoading(false);
    setError(null);
    setIsCorrectNetwork(null);
    localStorage.removeItem('walletConnected');
  }, []);

  const initWallet = useCallback(async (ethProvider: ethers.Eip1193Provider) => {
    isConnectingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const browserProvider = new ethers.BrowserProvider(ethProvider);
      setProvider(browserProvider);

      const accounts = await browserProvider.send('eth_requestAccounts', []);
      if (accounts.length === 0) {
        setError("No accounts found. Please create an account in your wallet.");
        resetState();
        return;
      }
      const currentAccount = accounts[0];
      setAccount(currentAccount);

      const currentSigner = await browserProvider.getSigner(currentAccount);
      setSigner(currentSigner);

      const network = await browserProvider.getNetwork();
      setChainId(network.chainId);
      setIsCorrectNetwork(network.chainId === BigInt(targetChainId));

      const bal = await browserProvider.getBalance(currentAccount);
      setBalance(ethers.formatEther(bal));

      localStorage.setItem('walletConnected', 'true');
    } catch (err: any) {
      console.error("Error initializing wallet:", err);
      setError(err.reason || err.message || "Failed to connect wallet.");
      resetState();
    } finally {
      setIsLoading(false);
      isConnectingRef.current = false;
    }
  }, [resetState, targetChainId]);

  const connectWallet = useCallback(async () => {
    if (typeof window.ethereum === 'undefined') {
      setError("MetaMask is not installed. Please install it to connect.");
      return;
    }
    if (isConnectingRef.current) return;
    await initWallet(window.ethereum);
  }, [initWallet]);

  const disconnectWallet = useCallback(() => {
    resetState();
  }, [resetState]);

  const switchNetwork = useCallback(async () => {
    if (!provider) {
      setError("Provider not available. Connect wallet first.");
      return;
    }
    setIsLoading(true);
    try {
      await provider.send('wallet_switchEthereumChain', [{ chainId: targetChainId }]);
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        setError("This network is not added to your MetaMask. Please add it manually.");
      } else {
        console.error("Failed to switch network:", switchError);
        setError("Failed to switch network. Please try manually in MetaMask.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [provider, targetChainId]);

  useEffect(() => {
    if (typeof window.ethereum === 'undefined') return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else {
        window.location.reload(); // Reload to re-initialize state with new account
      }
    };
    
    const handleChainChanged = () => {
      window.location.reload(); // Reload is the simplest way to ensure state consistency on network change
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    // Attempt auto-reconnect only once on initial mount
    if (localStorage.getItem('walletConnected') === 'true' && !account && !isConnectingRef.current) {
        connectWallet();
    }

    return () => {
      if (window.ethereum.removeListener) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount

  return (
    <WalletContext.Provider value={{ provider, signer, account, chainId, balance, connectWallet, disconnectWallet, isLoading, error, targetChainId, isCorrectNetwork, switchNetwork }}>
      {children}
    </WalletContext.Provider>
  );
};
