
'use client';

import { useContext } from 'react';
import { WalletContext, type WalletContextType } from '@/contexts/WalletContext';

export const useWallet = (): WalletContextType => {
  const context = useContext(WalletContext);
  if (context === null) {
    throw new Error('useWallet must be used within a WalletProvider. Make sure your component is a child of WalletProvider.');
  }
  return context;
};
