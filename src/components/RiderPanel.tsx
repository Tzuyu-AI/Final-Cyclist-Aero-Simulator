"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Play, RotateCcw } from "lucide-react";
import { RiderParameters } from "@/lib/physics";

interface RiderPanelProps {
  riderParams: RiderParameters;
  onParamsChange: (params: RiderParameters) => void;
  onReset: () => void;
  onGenerate: () => void;
  isLoading?: boolean;
  simulationState?: string;
}

export const RiderPanel: React.FC<RiderPanelProps> = ({
  riderParams,
  onParamsChange,
  onReset,
  onGenerate,
  isLoading = false,
  simulationState = 'idle'
}) => {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateAndUpdate = (field: keyof RiderParameters, value: number | string) => {
    const newParams = { ...riderParams, [field]: value };
    const newErrors = { ...errors };

    // Validation logic
    switch (field) {
      case 'age':
        if (typeof value === 'number' && (value < 10 || value > 100)) {
          newErrors.age = 'Age must be between 10-100 years';
        } else {
          delete newErrors.age;
        }
        break;
      case 'height':
        if (typeof value === 'number' && value <= 0) {
          newErrors.height = 'Height must be positive';
        } else {
          delete newErrors.height;
        }
        break;
      case 'weight':
        if (typeof value === 'number' && value <= 0) {
          newErrors.weight = 'Weight must be positive';
        } else {
          delete newErrors.weight;
        }
        break;
      case 'wingspan':
        if (typeof value === 'number' && value <= 0) {
          newErrors.wingspan = 'Wingspan must be positive';
        } else {
          delete newErrors.wingspan;
        }
        break;
      case 'legLength':
        if (typeof value === 'number' && value <= 0) {
          newErrors.legLength = 'Leg length must be positive';
        } else {
          delete newErrors.legLength;
        }
        break;
    }

    setErrors(newErrors);
    onParamsChange(newParams);
  };

  const handleNumberInput = (field: keyof RiderParameters, value: string) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      validateAndUpdate(field, numValue);
    }
  };

  const handleUnitChange = (field: 'heightUnit' | 'weightUnit', value: string) => {
    validateAndUpdate(field, value);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="h-full bg-white border-r border-slate-200"
    >
      <Card className="h-full rounded-none border-0 bg-white shadow-none">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-display text-slate-900">
            Rider Parameters
          </CardTitle>
          <CardDescription className="text-sm text-slate-600">
            Configure the physical characteristics of the cyclist for accurate aerodynamic simulation.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6 overflow-y-auto max-h-[calc(100vh-200px)] px-6">
          {/* Age Input */}
          <div className="space-y-2">
            <Label htmlFor="age" className="text-sm font-medium text-slate-700">
              Age
            </Label>
            <div className="flex items-center space-x-2">
              <Input
                id="age"
                type="number"
                min="10"
                max="100"
                value={riderParams.age}
                onChange={(e) => handleNumberInput('age', e.target.value)}
                className={`flex-1 bg-white border-slate-200 ${errors.age ? 'border-red-500' : ''}`}
                placeholder="25"
              />
              <span className="text-xs text-slate-500 font-mono min-w-[40px]">years</span>
            </div>
            {errors.age && (
              <p className="text-xs text-red-500">{errors.age}</p>
            )}
          </div>

          {/* Height Input */}
          <div className="space-y-2">
            <Label htmlFor="height" className="text-sm font-medium text-slate-700">
              Height
            </Label>
            <div className="flex items-center space-x-2">
              <Input
                id="height"
                type="number"
                min="0"
                step="0.1"
                value={riderParams.height}
                onChange={(e) => handleNumberInput('height', e.target.value)}
                className={`flex-1 bg-white border-slate-200 ${errors.height ? 'border-red-500' : ''}`}
                placeholder="175"
              />
              <Select
                value={riderParams.heightUnit}
                onValueChange={(value) => handleUnitChange('heightUnit', value)}
              >
                <SelectTrigger className="w-16 bg-white border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cm">cm</SelectItem>
                  <SelectItem value="ft">ft</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {errors.height && (
              <p className="text-xs text-red-500">{errors.height}</p>
            )}
          </div>

          {/* Weight Input */}
          <div className="space-y-2">
            <Label htmlFor="weight" className="text-sm font-medium text-slate-700">
              Weight
            </Label>
            <div className="flex items-center space-x-2">
              <Input
                id="weight"
                type="number"
                min="0"
                step="0.1"
                value={riderParams.weight}
                onChange={(e) => handleNumberInput('weight', e.target.value)}
                className={`flex-1 bg-white border-slate-200 ${errors.weight ? 'border-red-500' : ''}`}
                placeholder="70"
              />
              <Select
                value={riderParams.weightUnit}
                onValueChange={(value) => handleUnitChange('weightUnit', value)}
              >
                <SelectTrigger className="w-16 bg-white border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="kg">kg</SelectItem>
                  <SelectItem value="lbs">lbs</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {errors.weight && (
              <p className="text-xs text-red-500">{errors.weight}</p>
            )}
          </div>

          {/* Wingspan Input */}
          <div className="space-y-2">
            <Label htmlFor="wingspan" className="text-sm font-medium text-slate-700">
              Wingspan
            </Label>
            <div className="flex items-center space-x-2">
              <Input
                id="wingspan"
                type="number"
                min="0"
                step="0.1"
                value={riderParams.wingspan}
                onChange={(e) => handleNumberInput('wingspan', e.target.value)}
                className={`flex-1 bg-white border-slate-200 ${errors.wingspan ? 'border-red-500' : ''}`}
                placeholder="180"
              />
              <span className="text-xs text-slate-500 font-mono min-w-[40px]">cm</span>
            </div>
            {errors.wingspan && (
              <p className="text-xs text-red-500">{errors.wingspan}</p>
            )}
          </div>

          {/* Leg Length Input */}
          <div className="space-y-2">
            <Label htmlFor="legLength" className="text-sm font-medium text-slate-700">
              Leg Length
            </Label>
            <div className="flex items-center space-x-2">
              <Input
                id="legLength"
                type="number"
                min="0"
                step="0.1"
                value={riderParams.legLength}
                onChange={(e) => handleNumberInput('legLength', e.target.value)}
                className={`flex-1 bg-white border-slate-200 ${errors.legLength ? 'border-red-500' : ''}`}
                placeholder="85"
              />
              <span className="text-xs text-slate-500 font-mono min-w-[40px]">cm</span>
            </div>
            {errors.legLength && (
              <p className="text-xs text-red-500">{errors.legLength}</p>
            )}
          </div>

          <Separator className="my-6" />

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={onGenerate}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white transition-all duration-200"
              disabled={Object.keys(errors).length > 0 || isLoading}
            >
              {isLoading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                />
              ) : (
                <Play className="w-4 h-4 mr-2" />
              )}
              {isLoading ? 'Generating...' : 'Generate Simulation'}
            </Button>
            
            <Button
              onClick={onReset}
              variant="outline"
              className="w-full border-slate-200 hover:bg-slate-50 transition-all duration-200"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset Parameters
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};