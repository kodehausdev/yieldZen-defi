import { mockProtocols } from '@/lib/mockData';
import ProtocolCard from '@/components/protocols/ProtocolCard';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Zap } from 'lucide-react';
import ClientProtocolFilters from '@/components/protocols/ClientProtocolFilters';

export const metadata = {
  title: 'Protocols | YieldZen',
  description: 'Explore staking and yield farming protocols on YieldZen.',
};

export default function ProtocolsPage() {
  return (
    <div className="space-y-8">
      <section className="text-center py-10 bg-card rounded-xl shadow-lg">
        <Zap className="h-16 w-16 text-primary mx-auto mb-4" />
        <h1 className="font-headline text-5xl font-bold mb-4">Discover DeFi Opportunities</h1>
        <p className="text-xl text-foreground/80 max-w-2xl mx-auto">
          Browse through a curated list of top staking and yield farming protocols. Filter by category, risk, or asset to find your perfect match.
        </p>
      </section>
      
      <ClientProtocolFilters protocols={mockProtocols} />
      
    </div>
  );
}
