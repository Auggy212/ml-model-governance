import { createContext, useContext, useState, type ReactNode } from 'react';
import type { ModelResults, DatasetConfig } from '../types';
import { trainModel } from '../utils/mlEngine';

interface ModelContextType {
  results: ModelResults | null;
  isProcessing: boolean;
  trainAndAnalyze: (data: Record<string, unknown>[], config: DatasetConfig) => void;
  reset: () => void;
}

const ModelContext = createContext<ModelContextType | null>(null);

export function ModelProvider({ children }: { children: ReactNode }) {
  const [results, setResults] = useState<ModelResults | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const trainAndAnalyze = (data: Record<string, unknown>[], config: DatasetConfig) => {
    setIsProcessing(true);
    
    // Use setTimeout to allow UI to update
    setTimeout(() => {
      try {
        const modelResults = trainModel(data, config);
        setResults(modelResults);
      } catch (error) {
        console.error('Training failed:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        alert(`Failed to train model: ${errorMessage}`);
      } finally {
        setIsProcessing(false);
      }
    }, 100);
  };

  const reset = () => {
    setResults(null);
  };

  return (
    <ModelContext.Provider value={{ results, isProcessing, trainAndAnalyze, reset }}>
      {children}
    </ModelContext.Provider>
  );
}

export function useModel() {
  const context = useContext(ModelContext);
  if (!context) {
    throw new Error('useModel must be used within ModelProvider');
  }
  return context;
}
