export interface ModelInfo {
  name: string;
  version: string;
  type: string;
  framework: string;
  lastUpdated: string;
  trainingDate: string;
}

export interface TrainingData {
  source: string;
  samples: number;
  features: number;
  targetVariable: string;
  splitRatio: string;
  preprocessing: string;
}

export interface ModelCardData {
  purpose: string;
  intendedUsers: string;
  trainingData: TrainingData;
  limitations: string[];
  monitoringPlan: string[];
}

export interface PerformanceMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  auc: number;
  specificity: number;
}

export interface ConfusionMatrix {
  truePositive: number;
  trueNegative: number;
  falsePositive: number;
  falseNegative: number;
}

export interface SubgroupPerformance {
  group: string;
  samples: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
}

export interface FeatureImportance {
  feature: string;
  importance: number;
}

export interface EthicalConsideration {
  category: string;
  description: string;
}

export interface Risk {
  id: string;
  risk: string;
  description: string;
  category: string;
  impact: number;
  likelihood: number;
  rpn: number;
  mitigation: string;
}

export interface ModelResults {
  modelInfo: ModelInfo;
  modelCard: ModelCardData;
  performanceMetrics: PerformanceMetrics;
  confusionMatrix: ConfusionMatrix;
  subgroupPerformance: SubgroupPerformance[];
  featureImportance: FeatureImportance[];
  ethicalConsiderations: EthicalConsideration[];
  riskRegister: Risk[];
  rawData: Record<string, unknown>[];
  columns: string[];
  targetColumn: string;
}

export interface DatasetConfig {
  targetColumn: string;
  modelType: 'logistic' | 'randomForest' | 'gradientBoosting';
  testSize: number;
  categoricalColumns: string[];
  subgroupColumns: string[];
}
