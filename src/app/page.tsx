import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, BarChartBig, Bot, BookOpen, TrendingUp, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const features = [
  {
    title: "Explore Protocols",
    description: "Discover a wide range of staking and yield farming opportunities.",
    icon: <Zap className="h-10 w-10 text-primary mb-4" />,
    link: "/protocols",
    cta: "View Protocols",
    bgColor: "bg-blue-50",
    textColor: "text-blue-700",
  },
  {
    title: "AI-Powered Strategies",
    description: "Get personalized strategy recommendations based on your risk profile.",
    icon: <Bot className="h-10 w-10 text-primary mb-4" />,
    link: "/strategies",
    cta: "Get Strategies",
    bgColor: "bg-purple-50",
    textColor: "text-purple-700",
  },
  {
    title: "Track Your Portfolio",
    description: "Monitor your investments and rewards in real-time.",
    icon: <TrendingUp className="h-10 w-10 text-primary mb-4" />,
    link: "/portfolio",
    cta: "View Portfolio",
    bgColor: "bg-green-50",
    textColor: "text-green-700",

  },
  {
    title: "Learn About DeFi",
    description: "Expand your knowledge with our educational resources.",
    icon: <BookOpen className="h-10 w-10 text-primary mb-4" />,
    link: "/learn",
    cta: "Start Learning",
    bgColor: "bg-yellow-50",
    textColor: "text-yellow-700",
  },
];

export default function Home() {
  return (
    <div className="space-y-12">
      <section className="text-center py-12 md:py-20 bg-gradient-to-br from-primary/10 via-background to-accent/10 rounded-xl shadow-lg">
        <div className="container mx-auto px-4">
          <h1 className="font-headline text-5xl md:text-7xl font-bold mb-6 tracking-tight">
            Stake & Yield Farm <span className="text-primary">Like a Boss</span>
          </h1>
          <p className="text-xl md:text-2xl text-foreground/80 max-w-3xl mx-auto mb-10">
            YieldZen simplifies DeFi, offering zero-gas transactions and AI-powered strategies for optimal returns. Zero stress, maximum yield.
          </p>
          <div className="space-x-4">
            <Button size="lg" asChild className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-md transition-transform hover:scale-105">
              <Link href="/protocols">
                Get Started <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="text-primary border-primary hover:bg-primary/10 shadow-md transition-transform hover:scale-105">
              <Link href="/learn">Learn More</Link>
            </Button>
          </div>
        </div>
      </section>

      <section>
        <h2 className="font-headline text-4xl font-semibold text-center mb-12">
          Your Gateway to <span className="text-primary">Smart DeFi</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature) => (
            <Card key={feature.title} className="hover:shadow-xl transition-shadow duration-300 flex flex-col animate-fade-in" style={{ animationDelay: `${features.indexOf(feature) * 0.1}s`}}>
              <CardHeader className="items-center text-center">
                {feature.icon}
                <CardTitle className="font-headline text-2xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-center flex-grow">
                <CardDescription className="text-foreground/70 text-base mb-6">
                  {feature.description}
                </CardDescription>
              </CardContent>
              <div className="p-6 pt-0 mt-auto">
                <Button asChild className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                  <Link href={feature.link}>
                    {feature.cta} <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>
      
      <section className="bg-card p-8 rounded-xl shadow-lg">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="font-headline text-4xl font-semibold mb-4">Zero Gas, Zero Stress</h2>
            <p className="text-foreground/80 text-lg mb-6">
              Experience seamless DeFi with our sponsored transactions. Focus on your strategy, not gas fees. YieldZen covers your gas costs for key actions, making DeFi more accessible and affordable.
            </p>
            <Button variant="default" size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
              Discover Gasless Farming
            </Button>
          </div>
          <div className="flex justify-center">
            <Image src="/image/cool-defi.png" alt="Zero Gas Transactions" width={500} height={350} className="rounded-lg shadow-md" data-ai-hint="abstract blockchain" />
          </div>
        </div>
      </section>

    </div>
  );
}
