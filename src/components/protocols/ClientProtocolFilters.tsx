
'use client';

import { useState, useMemo, useEffect } from 'react';
import type { Protocol } from '@/types';
import ProtocolCard from './ProtocolCard';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ListFilter, RefreshCw, Search } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card'; // Added Card and related imports

interface ClientProtocolFiltersProps {
  protocols: Protocol[];
}

const SKELETON_COUNT = 4;

export default function ClientProtocolFilters({ protocols: initialProtocols }: ClientProtocolFiltersProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [showGaslessOnly, setShowGaslessOnly] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading delay
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500); // Adjust delay as needed
    return () => clearTimeout(timer);
  }, []);

  const uniqueCategories = useMemo(() => {
    const categories = new Set(initialProtocols.map(p => p.category));
    return ['all', ...Array.from(categories)];
  }, [initialProtocols]);

  const uniqueRiskLevels = useMemo(() => {
    const risks = new Set(initialProtocols.map(p => p.riskLevel));
    return ['all', ...Array.from(risks)];
  }, [initialProtocols]);

  const filteredProtocols = useMemo(() => {
    return initialProtocols.filter(protocol => {
      const matchesSearch = protocol.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            protocol.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            protocol.assets.some(asset => asset.name.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = categoryFilter === 'all' || protocol.category === categoryFilter;
      const matchesRisk = riskFilter === 'all' || protocol.riskLevel === riskFilter;
      const matchesGasless = !showGaslessOnly || protocol.isGasless;
      return matchesSearch && matchesCategory && matchesRisk && matchesGasless;
    });
  }, [initialProtocols, searchTerm, categoryFilter, riskFilter, showGaslessOnly]);
  
  const resetFilters = () => {
    setSearchTerm('');
    setCategoryFilter('all');
    setRiskFilter('all');
    setShowGaslessOnly(false);
  };

  const ProtocolSkeleton = () => (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div>
              <Skeleton className="h-6 w-32 mb-1" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
          <Skeleton className="h-6 w-20" />
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4 mt-1" />
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-10 w-full" />
      </CardContent>
      <CardFooter className="flex-col space-y-3 pt-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-8 w-1/2 mx-auto" />
      </CardFooter>
    </Card>
  );


  return (
    <>
      <Card className="p-6 shadow-lg sticky top-20 z-40 bg-background/90 backdrop-blur-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div className="lg:col-span-2">
            <label htmlFor="search" className="block text-sm font-medium text-muted-foreground mb-1">Search Protocols</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                id="search"
                type="text"
                placeholder="Search by name, asset, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-muted-foreground mb-1">Category</label>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger id="category">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                {uniqueCategories.map(category => (
                  <SelectItem key={category} value={category}>{category === 'all' ? 'All Categories' : category}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label htmlFor="risk" className="block text-sm font-medium text-muted-foreground mb-1">Risk Level</label>
            <Select value={riskFilter} onValueChange={setRiskFilter}>
              <SelectTrigger id="risk">
                <SelectValue placeholder="Filter by risk" />
              </SelectTrigger>
              <SelectContent>
                {uniqueRiskLevels.map(risk => (
                  <SelectItem key={risk} value={risk}>{risk === 'all' ? 'All Risk Levels' : risk}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col md:flex-row gap-2 items-end">
            <Button 
              variant={showGaslessOnly ? "default" : "outline"} 
              onClick={() => setShowGaslessOnly(!showGaslessOnly)} 
              className="w-full"
            >
              Gasless Only
            </Button>
            <Button variant="outline" onClick={resetFilters} className="w-full" title="Reset Filters">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[...Array(SKELETON_COUNT)].map((_, index) => (
             <ProtocolSkeleton key={index} />
          ))}
        </div>
      ) : filteredProtocols.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProtocols.map((protocol, index) => (
            <div key={protocol.id} className="animate-fade-in" style={{ animationDelay: `${index * 0.05}s`}}>
              <ProtocolCard protocol={protocol} />
            </div>
          ))}
        </div>
      ) : (
        <Card className="col-span-full text-center py-12 shadow-lg">
          <ListFilter className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-headline text-2xl font-semibold">No Protocols Found</h3>
          <p className="text-muted-foreground mt-2">Try adjusting your filters or search terms.</p>
          <Button variant="link" onClick={resetFilters} className="mt-4 text-primary">
            Reset Filters
          </Button>
        </Card>
      )}
    </>
  );
}

