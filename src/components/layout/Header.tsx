
'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, TrendingUp, Bot, Wallet, BookOpen, BarChartBig, Zap, LogOut, AlertTriangle, Share2, Droplets, Rocket } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useWallet } from '@/hooks/useWallet';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navItems = [
  { href: '/', label: 'Dashboard', icon: <BarChartBig className="h-5 w-5" /> },
  { href: '/protocols', label: 'Protocols', icon: <Zap className="h-5 w-5" /> },
  { href: '/strategies', label: 'AI Strategies', icon: <Bot className="h-5 w-5" /> },
  { href: '/portfolio', label: 'Portfolio', icon: <TrendingUp className="h-5 w-5" /> },
  { href: '/faucet', label: 'Faucet', icon: <Droplets className="h-5 w-5" /> },
  { href: '/learn', label: 'Learn', icon: <BookOpen className="h-5 w-5" /> },
];

export default function Header() {
  const pathname = usePathname();
  const { account, connectWallet, disconnectWallet, isLoading, error, balance, chainId, targetChainId, isCorrectNetwork, switchNetwork } = useWallet();

  const NavLinks = ({ mobile = false, onLinkClick }: { mobile?: boolean, onLinkClick?: () => void }) => (
    <>
      {navItems.map((item) => (
        <Button
          key={item.href}
          variant="ghost"
          asChild
          className={cn(
            'justify-start text-base font-medium transition-colors hover:text-primary',
            pathname === item.href ? 'text-primary font-semibold bg-accent/10' : 'text-foreground/80',
            mobile ? 'w-full text-left py-3 px-4 text-lg' : 'px-3 py-2'
          )}
          onClick={onLinkClick}
        >
          <Link href={item.href} className="flex items-center gap-2">
            {item.icon}
            {item.label}
          </Link>
        </Button>
      ))}
    </>
  );

  const AccountDisplay = ({ mobile = false }: {mobile?: boolean}) => {
    if (!account) {
      return (
        <Button
          variant={mobile ? "default" : "outline"}
          onClick={connectWallet}
          disabled={isLoading}
          className={cn(
            "items-center gap-2 hover:bg-primary hover:text-primary-foreground transition-colors",
            mobile ? "w-full text-lg py-3" : ""
          )}
        >
          <Wallet className="h-5 w-5" />
          {isLoading ? 'Connecting...' : 'Connect Wallet'}
        </Button>
      );
    }

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className={cn("items-center gap-2", mobile ? "w-full text-lg py-3" : "")}>
            <Wallet className="h-5 w-5 text-green-500" />
            <span className="truncate max-w-[100px] md:max-w-[150px]">
              {account.substring(0, 6)}...{account.substring(account.length - 4)}
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel>My Wallet</DropdownMenuLabel>
          <DropdownMenuItem className="flex flex-col items-start !cursor-default">
            <span className="text-xs text-muted-foreground">Address</span>
            <span className="text-sm break-all">{account}</span>
          </DropdownMenuItem>
          <DropdownMenuItem className="flex flex-col items-start !cursor-default">
            <span className="text-xs text-muted-foreground">Balance</span>
            <span className="text-sm">{parseFloat(balance || "0").toFixed(4)} ETH</span>
          </DropdownMenuItem>
           <DropdownMenuItem className="flex flex-col items-start !cursor-default">
            <span className="text-xs text-muted-foreground">Network</span>
            <span className="text-sm">Chain ID: {chainId ? chainId.toString() : 'N/A'}</span>
          </DropdownMenuItem>
          {isCorrectNetwork === false && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="!p-0">
                <Button onClick={switchNetwork} variant="destructive" className="w-full justify-start text-left h-auto py-2 px-2">
                  <AlertTriangle className="h-4 w-4 mr-2" /> Switch to Target Network
                </Button>
              </DropdownMenuItem>
            </>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={disconnectWallet} className="text-red-500 hover:!bg-red-500/10 hover:!text-red-600">
            <LogOut className="mr-2 h-4 w-4" />
            Disconnect
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  const [isSheetOpen, setIsSheetOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-20 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8 text-primary">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-2.5-3.5l6-2.5-6-2.5v5zm1-6.13L15.94 12 10.5 13.63V10.37z"/>
          </svg>
          <h1 className="text-3xl font-headline font-bold text-primary">YieldZen</h1>
        </Link>

        <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
          <NavLinks />
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden md:block">
            <AccountDisplay />
          </div>
          <div className="md:hidden">
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[360px] p-0 flex flex-col">
                <div className="p-6 border-b">
                   <Link href="/" className="flex items-center gap-2 mb-6" onClick={() => setIsSheetOpen(false)}>
                     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8 text-primary">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-2.5-3.5l6-2.5-6-2.5v5zm1-6.13L15.94 12 10.5 13.63V10.37z"/>
                     </svg>
                     <h1 className="text-2xl font-headline font-bold text-primary">YieldZen</h1>
                   </Link>
                </div>
                <nav className="flex flex-col space-y-2 px-4 py-4 flex-grow">
                  <NavLinks mobile onLinkClick={() => setIsSheetOpen(false)} />
                </nav>
                <div className="p-4 mt-auto border-t">
                  <AccountDisplay mobile />
                </div>
                 {error && (
                  <Badge variant="destructive" className="m-4 p-2 text-center whitespace-normal">
                    {error}
                  </Badge>
                )}
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
       {account && isCorrectNetwork === false && (
        <div className="bg-destructive text-destructive-foreground py-2 px-4 text-center text-sm flex items-center justify-center gap-2">
          <AlertTriangle className="h-4 w-4" />
          <span>You are on the wrong network. Please </span>
          <Button variant="link" className="p-0 h-auto text-destructive-foreground hover:underline font-bold" onClick={switchNetwork}>
            switch to the target network
          </Button>
          <span>(Chain ID: {targetChainId}).</span>
        </div>
      )}
    </header>
  );
}
