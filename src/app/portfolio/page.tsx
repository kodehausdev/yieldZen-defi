
import { mockProtocols, mockPerformanceData } from '@/lib/mockData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import PortfolioChart from '@/components/portfolio/PortfolioChart';
import { DollarSign, TrendingUp, BarChartHorizontalBig, Download, RefreshCw, Gift } from 'lucide-react';
import ClientPortfolioActions from '@/components/portfolio/ClientPortfolioActions';


export const metadata = {
  title: 'Portfolio | YieldZen',
  description: 'Track your staking and yield farming portfolio performance on YieldZen.',
};

export default function PortfolioPage() {
  // We will now fetch the totals dynamically in the client component
  // So we can initialize them to 0 here.
  const totalPortfolioValue = 0;
  const totalRewardsEarned = 0;

  // We now only care about our native staking protocol for the portfolio page
  const nativeStakingItem = mockProtocols.find(p => p.isNativeStaking);
  
  const initialPortfolioItems = nativeStakingItem ? [{
    id: 'pf-yzs-1',
    protocol: nativeStakingItem, 
    asset: nativeStakingItem.assets[0],
    stakedAmount: 0, 
    currentValue: 0, 
    rewardsEarned: 0, 
    apy: nativeStakingItem.apy,
  }] : [];


  return (
    <div className="space-y-8">
      <section className="text-center py-10 bg-card rounded-xl shadow-lg">
        <BarChartHorizontalBig className="h-16 w-16 text-primary mx-auto mb-4" />
        <h1 className="font-headline text-5xl font-bold mb-4">Your DeFi Portfolio</h1>
        <p className="text-xl text-foreground/80 max-w-2xl mx-auto">
          Oversee your investments, track rewards, and analyze performance all in one place.
        </p>
      </section>

      {/* The summary cards will now be dynamically updated in ClientPortfolioActions */}
      
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Performance Overview</CardTitle>
          <CardDescription>Your portfolio value over the last 6 months (mock data).</CardDescription>
        </CardHeader>
        <CardContent>
          <PortfolioChart data={mockPerformanceData} />
        </CardContent>
      </Card>
      
      <ClientPortfolioActions portfolioItems={initialPortfolioItems} />

    </div>
  );
}
