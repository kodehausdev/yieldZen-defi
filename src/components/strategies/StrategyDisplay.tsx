import type { SuggestOptimalStrategiesOutput } from '@/ai/flows/suggest-optimal-strategies';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, AlertTriangle, ListChecks } from 'lucide-react';

interface StrategyDisplayProps {
  output: SuggestOptimalStrategiesOutput;
}

export default function StrategyDisplay({ output }: StrategyDisplayProps) {
  // Simple list parsing. Assumes strategies are listed with hyphens or asterisks.
  const parseStrategyList = (text: string) => {
    return text.split(/\n(?=\s*[-*]\s|\s*\d+\.\s)/).map(s => s.trim()).filter(s => s);
  };
  
  const strategies = parseStrategyList(output.strategySuggestions);

  return (
    <div className="space-y-6">
      <Card className="bg-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="font-headline text-2xl flex items-center gap-2 text-primary">
            <ListChecks className="h-7 w-7" />
            Your AI-Powered Strategy Suggestions
          </CardTitle>
          <CardDescription>
            Based on your inputs, here are some staking and farming strategies to consider:
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {strategies.length > 0 ? (
            <ul className="list-none space-y-3 pl-0">
              {strategies.map((strategy, index) => (
                <li key={index} className="flex items-start p-3 bg-background rounded-md shadow-sm hover:shadow-md transition-shadow">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-1 shrink-0" />
                  <span className="text-foreground/90">{strategy.replace(/^[-*]\s*/, '')}</span>
                </li>
              ))}
            </ul>
          ) : (
             <p className="text-foreground/90">{output.strategySuggestions}</p>
          )}
        </CardContent>
      </Card>

      <Card className="bg-accent/5 border-accent/20">
        <CardHeader>
          <CardTitle className="font-headline text-2xl flex items-center gap-2 text-accent">
            <AlertTriangle className="h-7 w-7" />
            Strategy Rationale & Considerations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-foreground/90 whitespace-pre-line leading-relaxed">
            {output.rationale}
          </p>
          <p className="mt-4 text-sm text-muted-foreground italic">
            Disclaimer: AI recommendations are for informational purposes only and not financial advice. Always do your own research (DYOR) before investing.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
