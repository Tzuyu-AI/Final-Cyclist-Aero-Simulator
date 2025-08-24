import { ArrowRight, ArrowUpRight, Zap } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface TwoColumnHeroWithImageProps {
  onLaunchSimulator?: () => void;
}

const TwoColumnHeroWithImage = ({ onLaunchSimulator }: TwoColumnHeroWithImageProps) => {
  return (
    <section className="py-32 relative overflow-hidden bg-background">
      <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-success/5 pointer-events-none" />

      <div className="container relative">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left space-y-6">
            <Badge
              variant="outline"
              className="bg-primary text-primary-foreground border-0 hover:bg-primary/90 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Zap className="mr-2 size-3.5 text-primary-foreground" />
              Professional Grade Simulation
              <ArrowUpRight className="ml-2 size-4" />
            </Badge>

            <h1 className="text-pretty text-4xl font-bold lg:text-6xl xl:text-7xl leading-tight font-display">
              Optimize Your{" "}
              <span className="text-accent font-bold">
                Aerodynamic Performance
              </span>
            </h1>

            <p className="text-muted-foreground max-w-xl lg:text-xl leading-relaxed">
              Advanced road bike simulator with real-time aerodynamic analysis, customizable rider parameters, and precision 3D modeling for cyclists and engineers.
            </p>

            <div className="flex w-full flex-col justify-center gap-3 sm:flex-row lg:justify-start pt-2">
              <Button
                size="lg"
                onClick={onLaunchSimulator}
                className="w-full sm:w-auto group bg-accent hover:bg-accent/90 text-accent-foreground border-0 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 rounded-full px-8"
              >
                Launch Simulator
                <ArrowRight className="ml-2 size-4 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button
                size="lg"
                className="w-full sm:w-auto group bg-card hover:bg-secondary text-card-foreground border border-border rounded-full px-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                Watch Demo
                <ArrowUpRight className="ml-2 size-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-r from-accent/20 to-success/20 rounded-3xl blur-xl opacity-30" />
            <img
              src="https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?q=80&w=2069&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
              alt="Professional road cyclist in aerodynamic position"
              className="relative min-h-[500px] max-h-[800px] w-full rounded-3xl object-cover shadow-2xl ring-1 ring-border"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export { TwoColumnHeroWithImage };