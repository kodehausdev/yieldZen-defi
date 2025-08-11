'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Wand2 } from 'lucide-react';
import { suggestOptimalStrategies, SuggestOptimalStrategiesInput, SuggestOptimalStrategiesOutput } from '@/ai/flows/suggest-optimal-strategies';
import StrategyDisplay from './StrategyDisplay';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  riskTolerance: z.enum(['low', 'medium', 'high'], { required_error: "Risk tolerance is required." }),
  investmentGoals: z.string().min(10, { message: "Investment goals must be at least 10 characters." }).max(500, { message: "Investment goals must be under 500 characters." }),
  availableTokens: z.string().min(2, { message: "Please list at least one token." }).max(200, { message: "Token list must be under 200 characters." }),
});

export default function StrategyForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [strategyOutput, setStrategyOutput] = useState<SuggestOptimalStrategiesOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<SuggestOptimalStrategiesInput>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      riskTolerance: 'medium',
      investmentGoals: '',
      availableTokens: '',
    },
  });

  async function onSubmit(values: SuggestOptimalStrategiesInput) {
    setIsLoading(true);
    setStrategyOutput(null);
    try {
      const result = await suggestOptimalStrategies(values);
      setStrategyOutput(result);
      toast({
        title: "Strategies Generated!",
        description: "Your personalized DeFi strategies are ready.",
      });
    } catch (error) {
      console.error("Error generating strategies:", error);
      toast({
        title: "Error Generating Strategies",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="shadow-xl">
      <CardHeader>
        <CardTitle className="font-headline text-3xl flex items-center gap-2">
          <Wand2 className="h-8 w-8 text-primary" />
          Personalize Your DeFi Strategy
        </CardTitle>
        <CardDescription>
          Tell us about your investment style, and our AI will suggest staking and farming strategies tailored for you.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="riskTolerance"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">Risk Tolerance</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your risk tolerance" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="low">Low - Conservative, capital preservation focused</SelectItem>
                      <SelectItem value="medium">Medium - Balanced, moderate growth with managed risk</SelectItem>
                      <SelectItem value="high">High - Aggressive, aiming for maximum returns</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="investmentGoals"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">Investment Goals</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Long-term growth, passive income generation, diversifying crypto portfolio..."
                      className="resize-none"
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="availableTokens"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">Available Tokens for Staking/Farming</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., ETH, USDC, DAI, SOL" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isLoading} size="lg" className="w-full md:w-auto bg-primary hover:bg-primary/90">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Generating Strategies...
                </>
              ) : (
                <>
                  <Wand2 className="mr-2 h-5 w-5" />
                  Get AI Recommendations
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Form>
      {strategyOutput && (
        <div className="p-6 border-t mt-6 animate-fade-in">
          <StrategyDisplay output={strategyOutput} />
        </div>
      )}
    </Card>
  );
}
