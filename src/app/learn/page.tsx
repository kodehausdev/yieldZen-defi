import { mockEducationalResources } from '@/lib/mockData';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, Lightbulb, LucideIcon, Coins, ShieldCheck, TrendingUp, Zap, HelpCircle, BarChart, Target, Activity } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export const metadata = {
  title: 'Learn | YieldZen',
  description: 'Educational resources about DeFi, staking, yield farming, and protocols on YieldZen.',
};

export const iconMap: Record<string, LucideIcon> = {
  Coins,
  ShieldCheck,
  TrendingUp,
  Zap,
  HelpCircle,
  BookOpen,
  BarChart,
  Target,
  Lightbulb, 
  Activity,
  // Add any other icons you use by name here
};


export default function LearnPage() {
  const categories = Array.from(new Set(mockEducationalResources.map(res => res.category)));

  return (
    <div className="space-y-8">
      <section className="text-center py-10 bg-card rounded-xl shadow-lg">
        <BookOpen className="h-16 w-16 text-primary mx-auto mb-4" />
        <h1 className="font-headline text-5xl font-bold mb-4">Knowledge Hub</h1>
        <p className="text-xl text-foreground/80 max-w-2xl mx-auto">
          Empower yourself with essential DeFi knowledge. Understand concepts, protocols, and risks to make informed decisions.
        </p>
      </section>

      {categories.map((category, index) => (
        <Card key={category} className="shadow-xl animate-fade-in" style={{ animationDelay: `${index * 0.1}s`}}>
          <CardHeader>
            <CardTitle className="font-headline text-3xl flex items-center gap-2">
              <Lightbulb className="h-7 w-7 text-accent" /> {category}
            </CardTitle>
            <CardDescription>Learn about {category.toLowerCase()} in DeFi.</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {mockEducationalResources
                .filter(resource => resource.category === category)
                .map((resource) => {
                  const ResourceIcon = iconMap[resource.iconName] || HelpCircle; // Default icon
                  return (
                    <AccordionItem value={resource.id} key={resource.id}>
                      <AccordionTrigger className="text-lg hover:text-primary font-medium py-4">
                        <div className="flex items-center gap-2">
                          <ResourceIcon className="h-5 w-5 text-primary" />
                          {resource.title}
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="text-base text-foreground/80 leading-relaxed pl-8 pr-4 pb-4">
                        <p className="mb-3">{resource.content}</p>
                        <div className="flex flex-wrap gap-2">
                          <span className="text-sm font-semibold mr-1">Keywords:</span>
                          {resource.keywords.map(keyword => (
                            <Badge key={keyword} variant="secondary" className="text-xs">{keyword}</Badge>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  );
              })}
            </Accordion>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
