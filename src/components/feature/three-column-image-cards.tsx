"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Zap, Box, BarChart3 } from "lucide-react";

const utilities = [
  {
    title: "Real-Time Aerodynamics",
    description:
      "Live calculations of drag coefficient, power requirements, and wind resistance based on rider position and bike geometry",
    image:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=764&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    icon: Zap,
  },
  {
    title: "3D Body Modeling",
    description:
      "Accurate cyclist proportions generated from anthropometric data with realistic positioning and movement animation",
    image:
      "https://images.unsplash.com/photo-1587620962725-abab7fe55159?q=80&w=735&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    icon: Box,
  },
  {
    title: "Performance Analytics",
    description:
      "Comprehensive data output including watts, speed, efficiency metrics, and optimization recommendations",
    image:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    icon: BarChart3,
  },
];

const ThreeColumnImageCards = () => {
  return (
    <section className="py-32 bg-background">
      <div className="container">
        <div className="m-auto mb-24 max-w-xl text-center">
          <h2 className="mb-6 text-3xl font-semibold lg:text-5xl font-display">
            Advanced Simulation Features
          </h2>
          <p className="m-auto max-w-3xl text-lg lg:text-xl text-muted-foreground">
            Professional-grade aerodynamic analysis with real-time 3D visualization
          </p>
        </div>
        <div className="mt-11 grid w-full grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {utilities.map((utility, index) => {
            const Icon = utility.icon;
            return (
              <Card key={index} className="border-0 pt-0 bg-card">
                <img
                  src={utility.image}
                  alt={utility.title}
                  className="aspect-video w-full rounded-t-xl object-cover"
                />
                <div className="p-6">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                      <Icon className="h-5 w-5 text-accent" />
                    </div>
                    <p className="font-semibold text-lg font-display">{utility.title}</p>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{utility.description}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export { ThreeColumnImageCards };