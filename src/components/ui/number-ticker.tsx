"use client";

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface NumberTickerProps {
  value: number;
  className?: string;
  decimals?: number;
  duration?: number;
  delay?: number;
  format?: boolean;
  prefix?: string;
  suffix?: string;
}

const formatNumber = (num: number, decimalPlaces: number): string => {
  const factor = Math.pow(10, decimalPlaces);
  const rounded = Math.round(num * factor) / factor;
  
  // Handle negative numbers
  const isNegative = rounded < 0;
  const absValue = Math.abs(rounded);
  
  // Split into integer and decimal parts
  const parts = absValue.toFixed(decimalPlaces).split('.');
  
  // Add commas to integer part
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  
  let result = parts.join('.');
  
  // Add negative sign if needed
  if (isNegative) {
    result = '-' + result;
  }
  
  return result;
};

export const NumberTicker: React.FC<NumberTickerProps> = ({
  value,
  className,
  decimals = 0,
  duration = 1,
  delay = 0,
  format = true,
  prefix = '',
  suffix = '',
}) => {
  const [displayValue, setDisplayValue] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsAnimating(true);
      const startValue = displayValue;
      const endValue = value;
      const startTime = Date.now();
      const durationMs = duration * 1000;

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        
        // Easing function for smooth animation
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentValue = startValue + (endValue - startValue) * easeOut;
        
        setDisplayValue(currentValue);
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setDisplayValue(endValue);
          setIsAnimating(false);
        }
      };

      requestAnimationFrame(animate);
    }, delay * 1000);

    return () => clearTimeout(timeout);
  }, [value, duration, delay]);

  const formattedValue = format ? formatNumber(displayValue, decimals) : displayValue.toFixed(decimals);

  return (
    <motion.span
      className={cn(
        'font-mono tabular-nums font-medium text-foreground',
        'transition-colors duration-200',
        className
      )}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: delay,
        ease: [0.4, 0, 0.2, 1],
      }}
    >
      {prefix}
      <span>
        {formattedValue}
      </span>
      {suffix}
    </motion.span>
  );
};