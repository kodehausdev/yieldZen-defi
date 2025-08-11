
import { mockEducationalResources } from '@/lib/mockData';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, HelpCircle, LucideIcon } from 'lucide-react';
import { iconMap } from '../page'; // We can reuse the iconMap from the main learn page
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface LearnDetailPageProps {
  params: {
    slug: string;
  };
}

// This function can be used for generating static pages at build time
export async function generateStaticParams() {
  return mockEducationalResources.map(resource => ({
    slug: resource.id,
  }));
}

// Generate metadata dynamically
export async function generateMetadata({ params }: LearnDetailPageProps) {
  const resource = mockEducationalResources.find(res => res.id === params.slug);
  if (!resource) {
    return {
      title: 'Not Found | YieldZen',
    }
  }
  return {
    title: `${resource.title} | YieldZen`,
    description: `Learn more about ${resource.title} on YieldZen.`,
  };
}


export default function LearnDetailPage({ params }: LearnDetailPageProps) {
  const resource = mockEducationalResources.find(res => res.id === params.slug);

  if (!resource) {
    notFound();
  }

  const ResourceIcon = iconMap[resource.iconName] || HelpCircle;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
        <div className="mb-6">
            <Button asChild variant="outline" className="text-sm">
                <Link href="/learn">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Knowledge Hub
                </Link>
            </Button>
        </div>

      <Card className="shadow-xl animate-fade-in">
        <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
                <div className="p-4 bg-primary/10 rounded-full">
                    <ResourceIcon className="h-16 w-16 text-primary" />
                </div>
            </div>
          <CardTitle className="font-headline text-4xl">{resource.title}</CardTitle>
          <CardDescription className="text-lg">{resource.category}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 text-lg leading-relaxed text-foreground/90 px-8 pb-8">
          <p>{resource.content}</p>
          <div className="!mt-8 flex flex-wrap items-center gap-3 border-t pt-6">
            <span className="text-base font-semibold mr-1">Keywords:</span>
            {resource.keywords.map(keyword => (
              <Badge key={keyword} variant="secondary" className="text-sm px-3 py-1">
                {keyword}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
