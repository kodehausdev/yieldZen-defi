import StrategyForm from '@/components/strategies/StrategyForm';
import { Bot } from 'lucide-react';

export const metadata = {
  title: 'AI Strategies | YieldZen',
  description: 'Get AI-powered staking and yield farming strategy recommendations on YieldZen.',
};

export default function StrategiesPage() {
  return (
    <div className="space-y-8">
      <section className="text-center py-10 bg-card rounded-xl shadow-lg">
        <Bot className="h-16 w-16 text-primary mx-auto mb-4" />
        <h1 className="font-headline text-5xl font-bold mb-4">AI-Powered Strategy Recommendations</h1>
        <p className="text-xl text-foreground/80 max-w-2xl mx-auto">
          Leverage artificial intelligence to find optimal staking and farming strategies tailored to your risk tolerance and investment goals.
        </p>
      </section>

      <StrategyForm />
    </div>
  );
}
