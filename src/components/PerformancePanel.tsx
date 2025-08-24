"use client";

import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Zap, 
  Gauge, 
  Wind, 
  Activity, 
  Combine, 
  ArrowRight 
} from 'lucide-react';
import { RiderParameters, SimulationMetrics, computeMetrics } from '@/lib/physics';

interface PerformanceMetricsProps {
  riderParams: RiderParameters;
  className?: string;
}

interface MetricData {
  value: number;
  label: string;
  unit: string;
  icon: React.ReactNode;
  color: string;
}

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  isValid: boolean;
}

const AnimatedNumber: React.FC<AnimatedNumberProps> = ({ 
  value, 
  duration = 0.8, 
  isValid 
}) => {
  const [displayValue, setDisplayValue] = useState(value);
  const previousValue = useRef(value);

  useEffect(() => {
    if (!isValid) {
      setDisplayValue(0);
      return;
    }

    const startValue = previousValue.current;
    const endValue = value;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / (duration * 1000), 1);
      
      // Easing function for smooth animation
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentValue = startValue + (endValue - startValue) * easeOut;
      
      setDisplayValue(currentValue);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        previousValue.current = value;
      }
    };

    requestAnimationFrame(animate);
  }, [value, duration, isValid]);

  if (!isValid) {
    return <span className="text-muted-foreground">—</span>;
  }

  return (
    <span className="font-mono">
      {displayValue.toFixed(value >= 100 ? 0 : value >= 10 ? 1 : 2)}
    </span>
  );
};

export const PerformancePanel: React.FC<PerformanceMetricsProps> = ({
  riderParams,
  className = ""
}) => {
  const [metrics, setMetrics] = useState<SimulationMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isValid, setIsValid] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout>();

  const validateParams = (params: RiderParameters): boolean => {
    return (
      params.age > 0 && params.age <= 100 &&
      params.height > 0 &&
      params.weight > 0 &&
      params.wingspan > 0 &&
      params.legLength > 0
    );
  };

  useEffect(() => {
    setIsLoading(true);
    
    // Clear existing timeout
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // Debounce the calculation by 150ms
    debounceRef.current = setTimeout(() => {
      const valid = validateParams(riderParams);
      setIsValid(valid);

      if (valid) {
        try {
          const results = computeMetrics(riderParams);
          setMetrics(results);
        } catch (error) {
          console.error('Error computing metrics:', error);
          setIsValid(false);
          setMetrics(null);
        }
      } else {
        setMetrics(null);
      }
      
      setIsLoading(false);
    }, 150);

    // Cleanup timeout on unmount
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [riderParams]);

  const metricData: MetricData[] = metrics ? [
    {
      value: metrics.powerOutput,
      label: "Power Output",
      unit: "W",
      icon: <Zap className="h-4 w-4" />,
      color: "text-blue-600"
    },
    {
      value: metrics.speedKmh,
      label: "Speed",
      unit: "km/h",
      icon: <Gauge className="h-4 w-4" />,
      color: "text-green-600"
    },
    {
      value: metrics.dragCoefficient,
      label: "Drag Coefficient",
      unit: "Cd",
      icon: <Wind className="h-4 w-4" />,
      color: "text-purple-600"
    },
    {
      value: metrics.frontalArea,
      label: "Frontal Area",
      unit: "m²",
      icon: <Activity className="h-4 w-4" />,
      color: "text-orange-600"
    },
    {
      value: metrics.cda,
      label: "CdA",
      unit: "m²",
      icon: <Combine className="h-4 w-4" />,
      color: "text-indigo-600"
    },
    {
      value: metrics.airResistance,
      label: "Air Resistance",
      unit: "N",
      icon: <ArrowRight className="h-4 w-4" />,
      color: "text-red-600"
    }
  ] : [];

  return (
    <Card className={`h-full ${className}`}>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-display flex items-center gap-2">
          <Wind className="h-5 w-5 text-accent" />
          Aerodynamic Performance
        </CardTitle>
      </CardHeader>
      <CardContent className="overflow-y-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="wait">
            {metricData.map((metric, index) => (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ 
                  opacity: isLoading ? 0.5 : 1, 
                  y: 0,
                  transition: { delay: index * 0.1 }
                }}
                exit={{ opacity: 0, y: -20 }}
                className={`bg-card rounded-lg border p-4 transition-all duration-200 ${
                  !isValid ? 'opacity-50 grayscale' : 'hover:shadow-md'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className={`${metric.color} transition-colors`}>
                    {metric.icon}
                  </div>
                  {isLoading && (
                    <div className="h-2 w-2 bg-accent rounded-full animate-pulse" />
                  )}
                </div>
                
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground font-medium">
                    {metric.label}
                  </p>
                  <div className="flex items-baseline gap-1">
                    <span className={`text-2xl font-bold transition-colors ${
                      !isValid ? 'text-muted-foreground' : 'text-foreground'
                    }`}>
                      <AnimatedNumber 
                        value={metric.value} 
                        isValid={isValid && !isLoading}
                      />
                    </span>
                    <span className={`text-sm font-medium transition-colors ${
                      !isValid ? 'text-muted-foreground' : 'text-muted-foreground'
                    }`}>
                      {metric.unit}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        
        {!isValid && !isLoading && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 p-3 bg-muted rounded-lg border-l-4 border-destructive"
          >
            <p className="text-sm text-muted-foreground">
              Enter valid parameters to see performance metrics
            </p>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
};