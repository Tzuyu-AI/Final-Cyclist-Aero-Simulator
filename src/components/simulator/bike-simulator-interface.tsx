"use client";

import { useState, useCallback } from 'react';
import { RiderPanel } from '@/components/RiderPanel';
import { FallbackScene3D } from '@/components/Scene3DSimple';
import { PerformancePanel } from '@/components/PerformancePanel';
import { RiderParameters } from '@/lib/physics';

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

function BikeSimulatorInterface() {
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

  // Convert RiderParameters to match FallbackScene3D interface
  const fallbackParams = {
    weight: riderParams.weight,
    height: riderParams.height,
    frontalArea: 0.4, // placeholder
    dragCoefficient: 0.8, // placeholder
    speed: 35, // placeholder
    position: 'drops' as const,
    terrain: 'road' as const
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="flex h-screen">
        {/* Left Sidebar - Rider Panel */}
        <div className="w-[30%] min-w-[350px]">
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
          <div className="flex-1 relative bg-gradient-to-br from-slate-100 to-blue-100">
            <FallbackScene3D
              riderParams={fallbackParams}
              isActive={simulationState === 'active'}
            />
          </div>

          {/* Performance Panel */}
          <div className="h-[300px] border-t border-slate-200 bg-white/90 backdrop-blur-sm">
            <PerformancePanel
              riderParams={riderParams}
              className="h-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default BikeSimulatorInterface;