import { useState } from 'react';
import { ModelProvider, useModel } from './context/ModelContext';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { DataUpload } from './components/DataUpload';
import { ExecutiveSummary } from './components/ExecutiveSummary';
import { ModelCard } from './components/ModelCard';
import { PerformanceMetrics } from './components/PerformanceMetrics';
import { RiskRegister } from './components/RiskRegister';
import { MitigationActions } from './components/MitigationActions';
import { EthicalConsiderations } from './components/EthicalConsiderations';
import type { DatasetConfig } from './types';
import './index.css';

function AppContent() {
  const [activeTab, setActiveTab] = useState('summary');
  const { results, isProcessing, trainAndAnalyze } = useModel();

  const handleDataLoaded = (data: Record<string, unknown>[], config: DatasetConfig) => {
    trainAndAnalyze(data, config);
  };

  const renderContent = () => {
    if (!results) {
      return <DataUpload onDataLoaded={handleDataLoaded} isProcessing={isProcessing} />;
    }

    switch (activeTab) {
      case 'summary':
        return <ExecutiveSummary />;
      case 'model-card':
        return <ModelCard />;
      case 'performance':
        return <PerformanceMetrics />;
      case 'risk-register':
        return <RiskRegister />;
      case 'mitigations':
        return <MitigationActions />;
      case 'ethics':
        return <EthicalConsiderations />;
      default:
        return <ExecutiveSummary />;
    }
  };

  return (
    <div className="app">
      <Header />
      {results && <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />}
      <main className="main">
        {renderContent()}
      </main>
    </div>
  );
}

function App() {
  return (
    <ModelProvider>
      <AppContent />
    </ModelProvider>
  );
}

export default App;
