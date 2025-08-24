"use client";

import { useState, useCallback } from 'react';
import { RiderPanel } from '@/components/RiderPanel';
import { Scene3D } from '@/components/Scene3D';
import { PerformancePanel } from '@/components/PerformancePanel';

export interface RiderParameters {
  age: number;
  height: number;
  weight: number;
  wingspan: number;
  legLength: number;
  heightUnit: 'cm' | 'ft';
  weightUnit: 'kg' | 'lbs';
}

export type SimulationState = 'idle' | 'loading' | 'active' | 'error';

const defaultRiderParams: RiderParameters = {
  age: 25,
  height: 175,
  weight: 70,
  wingspan: 180,
  legLength: 85,
  heightUnit: 'cm',
  weightUnit: 'kg'
};

export default function IndexPage() {
  const [riderParams, setRiderParams] = useState<RiderParameters>(defaultRiderParams);
  const [simulationState, setSimulationState] = useState<SimulationState>('idle');
  const [isLoading, setIsLoading] = useState(false);

  const handleParamsChange = useCallback((newParams: RiderParameters) => {
    setRiderParams(newParams);
  }, []);

  const handleReset = useCallback(() => {
    setRiderParams(defaultRiderParams);
    setSimulationState('idle');
  }, []);

  const handleGenerate = useCallback(async () => {
    try {
      setIsLoading(true);
      setSimulationState('loading');
      
      // Simulate physics calculation delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setSimulationState('active');
    } catch (error) {
      console.error('Simulation error:', error);
      setSimulationState('error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="flex h-screen">
        {/* Left Sidebar - Rider Panel */}
        <div className="w-[30%] min-w-[350px] border-r border-slate-200 bg-white/80 backdrop-blur-sm">
          <RiderPanel
            riderParams={riderParams}
            onParamsChange={handleParamsChange}
            onReset={handleReset}
            onGenerate={handleGenerate}
            isLoading={isLoading}
            simulationState={simulationState}
          />
        </div>

        {/* Right Content Area */}
        <div className="flex-1 flex flex-col">
          {/* 3D Scene */}
          <div className="flex-1 relative">
            <Scene3D
              riderParams={riderParams}
              simulationState={simulationState}
              isLoading={isLoading}
            />
          </div>

          {/* Performance Panel */}
          <div className="h-[300px] border-t border-slate-200 bg-white/90 backdrop-blur-sm">
            <PerformancePanel
              riderParams={riderParams}
              simulationState={simulationState}
              isLoading={isLoading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}