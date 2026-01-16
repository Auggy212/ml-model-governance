import type { 
  ModelResults, 
  DatasetConfig, 
  PerformanceMetrics, 
  ConfusionMatrix,
  SubgroupPerformance,
  FeatureImportance,
  Risk,
  EthicalConsideration
} from '../types';

// Improved Logistic Regression with better convergence
class LogisticRegression {
  weights: number[] = [];
  bias: number = 0;
  learningRate: number = 0.01;
  iterations: number = 500;
  regularization: number = 0.01; // L2 regularization

  sigmoid(z: number): number {
    if (z < -500) return 0;
    if (z > 500) return 1;
    return 1 / (1 + Math.exp(-z));
  }

  fit(X: number[][], y: number[]): void {
    const nSamples = X.length;
    const nFeatures = X[0].length;
    
    // Initialize weights with small random values
    this.weights = Array.from({ length: nFeatures }, () => (Math.random() - 0.5) * 0.1);
    this.bias = 0;

    for (let iter = 0; iter < this.iterations; iter++) {
      // Forward pass
      const predictions = X.map(row => {
        const z = row.reduce((sum, val, i) => sum + val * this.weights[i], 0) + this.bias;
        return this.sigmoid(z);
      });

      // Compute gradients with L2 regularization
      const weightGradients = new Array(nFeatures).fill(0);
      let biasGradient = 0;

      for (let i = 0; i < nSamples; i++) {
        const error = predictions[i] - y[i];
        biasGradient += error;
        for (let j = 0; j < nFeatures; j++) {
          weightGradients[j] += error * X[i][j];
        }
      }

      // Update weights with regularization
      for (let j = 0; j < nFeatures; j++) {
        this.weights[j] -= this.learningRate * (weightGradients[j] / nSamples + this.regularization * this.weights[j]);
      }
      this.bias -= this.learningRate * (biasGradient / nSamples);
    }
  }

  predict(X: number[][]): number[] {
    return X.map(row => {
      const z = row.reduce((sum, val, i) => sum + val * this.weights[i], 0) + this.bias;
      return this.sigmoid(z) >= 0.5 ? 1 : 0;
    });
  }

  predictProba(X: number[][]): number[] {
    return X.map(row => {
      const z = row.reduce((sum, val, i) => sum + val * this.weights[i], 0) + this.bias;
      return this.sigmoid(z);
    });
  }

  getFeatureImportance(): number[] {
    const total = this.weights.reduce((sum, w) => sum + Math.abs(w), 0) || 1;
    return this.weights.map(w => Math.abs(w) / total);
  }
}


// Improved Decision Tree with better splitting
class DecisionTree {
  root: TreeNode | null = null;
  featureImportances: number[] = [];
  maxDepth: number = 6;
  minSamplesSplit: number = 5;
  minSamplesLeaf: number = 2;

  fit(X: number[][], y: number[]): void {
    this.featureImportances = new Array(X[0].length).fill(0);
    this.root = this.buildTree(X, y, 0);
    
    // Normalize feature importances
    const total = this.featureImportances.reduce((a, b) => a + b, 0);
    if (total > 0) {
      this.featureImportances = this.featureImportances.map(v => v / total);
    }
  }

  buildTree(X: number[][], y: number[], depth: number): TreeNode {
    const nSamples = y.length;
    const nPositive = y.filter(v => v === 1).length;
    const nNegative = nSamples - nPositive;
    
    // Create leaf node
    const node: TreeNode = { 
      value: nPositive >= nNegative ? 1 : 0, 
      feature: -1, 
      threshold: 0, 
      left: null, 
      right: null,
      samples: nSamples,
      probability: nSamples > 0 ? nPositive / nSamples : 0.5
    };

    // Check stopping conditions
    if (depth >= this.maxDepth || 
        nSamples < this.minSamplesSplit || 
        nPositive === 0 || 
        nNegative === 0) {
      return node;
    }

    // Find best split
    const { bestFeature, bestThreshold, bestGain, leftIdx, rightIdx } = this.findBestSplit(X, y);
    
    if (bestGain <= 0.001 || 
        leftIdx.length < this.minSamplesLeaf || 
        rightIdx.length < this.minSamplesLeaf) {
      return node;
    }

    // Record feature importance
    this.featureImportances[bestFeature] += bestGain * nSamples;
    
    node.feature = bestFeature;
    node.threshold = bestThreshold;
    
    node.left = this.buildTree(
      leftIdx.map(i => X[i]),
      leftIdx.map(i => y[i]),
      depth + 1
    );
    node.right = this.buildTree(
      rightIdx.map(i => X[i]),
      rightIdx.map(i => y[i]),
      depth + 1
    );

    return node;
  }

  findBestSplit(X: number[][], y: number[]): { 
    bestFeature: number, 
    bestThreshold: number, 
    bestGain: number,
    leftIdx: number[],
    rightIdx: number[]
  } {
    let bestFeature = 0;
    let bestThreshold = 0;
    let bestGain = -Infinity;
    let bestLeftIdx: number[] = [];
    let bestRightIdx: number[] = [];
    
    const parentGini = this.gini(y);
    const nFeatures = X[0].length;

    for (let f = 0; f < nFeatures; f++) {
      // Get unique sorted values for this feature
      const featureValues = X.map((row, i) => ({ value: row[f], idx: i }))
        .sort((a, b) => a.value - b.value);
      
      // Try different thresholds
      const uniqueValues = [...new Set(featureValues.map(fv => fv.value))];
      
      for (let i = 0; i < uniqueValues.length - 1; i++) {
        const threshold = (uniqueValues[i] + uniqueValues[i + 1]) / 2;
        
        const leftIdx: number[] = [];
        const rightIdx: number[] = [];
        
        for (let j = 0; j < X.length; j++) {
          if (X[j][f] <= threshold) {
            leftIdx.push(j);
          } else {
            rightIdx.push(j);
          }
        }
        
        if (leftIdx.length < this.minSamplesLeaf || rightIdx.length < this.minSamplesLeaf) {
          continue;
        }
        
        const leftY = leftIdx.map(idx => y[idx]);
        const rightY = rightIdx.map(idx => y[idx]);
        
        // Calculate information gain
        const leftWeight = leftIdx.length / y.length;
        const rightWeight = rightIdx.length / y.length;
        const gain = parentGini - leftWeight * this.gini(leftY) - rightWeight * this.gini(rightY);
        
        if (gain > bestGain) {
          bestGain = gain;
          bestFeature = f;
          bestThreshold = threshold;
          bestLeftIdx = leftIdx;
          bestRightIdx = rightIdx;
        }
      }
    }

    return { bestFeature, bestThreshold, bestGain, leftIdx: bestLeftIdx, rightIdx: bestRightIdx };
  }

  gini(y: number[]): number {
    if (y.length === 0) return 0;
    const p = y.filter(v => v === 1).length / y.length;
    return 1 - p * p - (1 - p) * (1 - p);
  }

  predict(X: number[][]): number[] {
    return X.map(row => this.predictOne(row, this.root!));
  }

  predictOne(row: number[], node: TreeNode): number {
    if (node.left === null || node.right === null || node.feature === -1) {
      return node.value;
    }
    if (row[node.feature] <= node.threshold) {
      return this.predictOne(row, node.left);
    }
    return this.predictOne(row, node.right);
  }

  getFeatureImportance(): number[] {
    return this.featureImportances;
  }
}

interface TreeNode {
  value: number;
  feature: number;
  threshold: number;
  left: TreeNode | null;
  right: TreeNode | null;
  samples?: number;
  probability?: number;
}


// Improved Random Forest with bootstrapping and feature subsampling
class RandomForest {
  trees: DecisionTree[] = [];
  nTrees: number = 15;
  maxFeatures: number = 0; // Will be set to sqrt(n_features)
  featureImportances: number[] = [];
  featureSubsets: number[][] = [];

  fit(X: number[][], y: number[]): void {
    const nFeatures = X[0].length;
    this.maxFeatures = Math.max(1, Math.floor(Math.sqrt(nFeatures)));
    this.featureImportances = new Array(nFeatures).fill(0);
    this.trees = [];
    this.featureSubsets = [];
    
    for (let t = 0; t < this.nTrees; t++) {
      // Bootstrap sampling
      const { sampledX, sampledY, oobIndices } = this.bootstrap(X, y);
      
      // Random feature subset
      const featureSubset = this.selectRandomFeatures(nFeatures);
      this.featureSubsets.push(featureSubset);
      
      // Create subset of features
      const subsetX = sampledX.map(row => featureSubset.map(f => row[f]));
      
      // Train tree
      const tree = new DecisionTree();
      tree.maxDepth = 8;
      tree.minSamplesSplit = 3;
      tree.minSamplesLeaf = 1;
      tree.fit(subsetX, sampledY);
      this.trees.push(tree);
      
      // Accumulate feature importances
      tree.featureImportances.forEach((imp, i) => {
        this.featureImportances[featureSubset[i]] += imp / this.nTrees;
      });
    }
    
    // Normalize
    const total = this.featureImportances.reduce((a, b) => a + b, 0) || 1;
    this.featureImportances = this.featureImportances.map(v => v / total);
  }

  selectRandomFeatures(nFeatures: number): number[] {
    const indices = Array.from({ length: nFeatures }, (_, i) => i);
    // Shuffle
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    return indices.slice(0, this.maxFeatures).sort((a, b) => a - b);
  }

  bootstrap(X: number[][], y: number[]): { 
    sampledX: number[][], 
    sampledY: number[], 
    oobIndices: number[] 
  } {
    const n = X.length;
    const sampledX: number[][] = [];
    const sampledY: number[] = [];
    const usedIndices = new Set<number>();
    
    for (let i = 0; i < n; i++) {
      const idx = Math.floor(Math.random() * n);
      sampledX.push([...X[idx]]);
      sampledY.push(y[idx]);
      usedIndices.add(idx);
    }
    
    const oobIndices = Array.from({ length: n }, (_, i) => i).filter(i => !usedIndices.has(i));
    
    return { sampledX, sampledY, oobIndices };
  }

  predict(X: number[][]): number[] {
    return X.map(row => {
      let votes = 0;
      for (let t = 0; t < this.trees.length; t++) {
        const subsetRow = this.featureSubsets[t].map(f => row[f]);
        votes += this.trees[t].predict([subsetRow])[0];
      }
      return votes >= this.trees.length / 2 ? 1 : 0;
    });
  }

  getFeatureImportance(): number[] {
    return this.featureImportances;
  }
}


// Improved Gradient Boosting
class GradientBoosting {
  trees: DecisionTree[] = [];
  learningRate: number = 0.1;
  nEstimators: number = 20;
  featureImportances: number[] = [];
  initialPrediction: number = 0;

  fit(X: number[][], y: number[]): void {
    const nFeatures = X[0].length;
    this.featureImportances = new Array(nFeatures).fill(0);
    this.trees = [];
    
    // Initial prediction (log odds)
    const posCount = y.filter(v => v === 1).length;
    const negCount = y.length - posCount;
    this.initialPrediction = Math.log((posCount + 1) / (negCount + 1));
    
    // Current predictions (in log-odds space)
    let predictions = new Array(y.length).fill(this.initialPrediction);
    
    for (let i = 0; i < this.nEstimators; i++) {
      // Convert to probabilities
      const probs = predictions.map(p => 1 / (1 + Math.exp(-p)));
      
      // Compute residuals (negative gradient)
      const residuals = y.map((yi, idx) => yi - probs[idx]);
      
      // Fit tree to residuals
      const tree = new DecisionTree();
      tree.maxDepth = 4;
      tree.minSamplesSplit = 5;
      tree.minSamplesLeaf = 2;
      
      // Convert residuals to binary for tree fitting
      const residualTargets = residuals.map(r => r > 0 ? 1 : 0);
      tree.fit(X, residualTargets);
      this.trees.push(tree);
      
      // Update predictions
      const treePreds = tree.predict(X);
      predictions = predictions.map((p, idx) => 
        p + this.learningRate * (treePreds[idx] * 2 - 1)
      );
      
      // Accumulate feature importances
      tree.featureImportances.forEach((imp, j) => {
        this.featureImportances[j] += imp / this.nEstimators;
      });
    }
    
    // Normalize
    const total = this.featureImportances.reduce((a, b) => a + b, 0) || 1;
    this.featureImportances = this.featureImportances.map(v => v / total);
  }

  predict(X: number[][]): number[] {
    return X.map(row => {
      let pred = this.initialPrediction;
      for (const tree of this.trees) {
        const treePred = tree.predict([row])[0];
        pred += this.learningRate * (treePred * 2 - 1);
      }
      const prob = 1 / (1 + Math.exp(-pred));
      return prob >= 0.5 ? 1 : 0;
    });
  }

  getFeatureImportance(): number[] {
    return this.featureImportances;
  }
}


// Data preprocessing utilities
function standardize(data: number[][]): { normalized: number[][], means: number[], stds: number[] } {
  if (data.length === 0) return { normalized: [], means: [], stds: [] };
  
  const nFeatures = data[0].length;
  const means: number[] = [];
  const stds: number[] = [];
  
  for (let j = 0; j < nFeatures; j++) {
    const col = data.map(row => row[j]).filter(v => !isNaN(v));
    const mean = col.length > 0 ? col.reduce((a, b) => a + b, 0) / col.length : 0;
    const variance = col.length > 0 ? col.reduce((sum, val) => sum + (val - mean) ** 2, 0) / col.length : 1;
    const std = Math.sqrt(variance) || 1;
    means.push(mean);
    stds.push(std);
  }
  
  const normalized = data.map(row => 
    row.map((val, j) => isNaN(val) ? 0 : (val - means[j]) / stds[j])
  );
  
  return { normalized, means, stds };
}

// Stratified train/test split to maintain class balance
function stratifiedTrainTestSplit(X: number[][], y: number[], testSize: number): {
  XTrain: number[][], XTest: number[][], yTrain: number[], yTest: number[], trainIdx: number[], testIdx: number[]
} {
  // Separate indices by class
  const class0Indices: number[] = [];
  const class1Indices: number[] = [];
  
  y.forEach((label, idx) => {
    if (label === 0) {
      class0Indices.push(idx);
    } else {
      class1Indices.push(idx);
    }
  });
  
  // Shuffle each class
  const shuffle = (arr: number[]) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };
  
  shuffle(class0Indices);
  shuffle(class1Indices);
  
  // Split each class proportionally
  const test0Count = Math.max(1, Math.floor(class0Indices.length * testSize));
  const test1Count = Math.max(1, Math.floor(class1Indices.length * testSize));
  
  const testIdx = [
    ...class0Indices.slice(0, test0Count),
    ...class1Indices.slice(0, test1Count)
  ];
  
  const trainIdx = [
    ...class0Indices.slice(test0Count),
    ...class1Indices.slice(test1Count)
  ];
  
  // Shuffle final sets
  shuffle(testIdx);
  shuffle(trainIdx);
  
  return {
    XTrain: trainIdx.map(i => X[i]),
    XTest: testIdx.map(i => X[i]),
    yTrain: trainIdx.map(i => y[i]),
    yTest: testIdx.map(i => y[i]),
    trainIdx,
    testIdx
  };
}

function calculateMetrics(yTrue: number[], yPred: number[]): { metrics: PerformanceMetrics, cm: ConfusionMatrix } {
  let tp = 0, tn = 0, fp = 0, fn = 0;
  
  for (let i = 0; i < yTrue.length; i++) {
    if (yTrue[i] === 1 && yPred[i] === 1) tp++;
    else if (yTrue[i] === 0 && yPred[i] === 0) tn++;
    else if (yTrue[i] === 0 && yPred[i] === 1) fp++;
    else fn++;
  }
  
  const accuracy = yTrue.length > 0 ? (tp + tn) / yTrue.length : 0;
  const precision = (tp + fp) > 0 ? tp / (tp + fp) : 0;
  const recall = (tp + fn) > 0 ? tp / (tp + fn) : 0;
  const f1Score = (precision + recall) > 0 ? 2 * (precision * recall) / (precision + recall) : 0;
  const specificity = (tn + fp) > 0 ? tn / (tn + fp) : 0;
  
  // AUC approximation
  const auc = (recall + specificity) / 2;
  
  return {
    metrics: { accuracy, precision, recall, f1Score, auc, specificity },
    cm: { truePositive: tp, trueNegative: tn, falsePositive: fp, falseNegative: fn }
  };
}


function calculateSubgroupMetrics(
  data: Record<string, unknown>[],
  testIdx: number[],
  yTrue: number[],
  yPred: number[],
  subgroupColumns: string[]
): SubgroupPerformance[] {
  const results: SubgroupPerformance[] = [];
  
  for (const col of subgroupColumns) {
    const values = [...new Set(data.map(row => row[col]))].filter(v => v !== undefined && v !== null && v !== '');
    
    for (const val of values) {
      const indices: number[] = [];
      testIdx.forEach((dataIdx, i) => {
        if (data[dataIdx][col] === val) {
          indices.push(i);
        }
      });
      
      if (indices.length < 3) continue;
      
      const subYTrue = indices.map(i => yTrue[i]);
      const subYPred = indices.map(i => yPred[i]);
      const { metrics } = calculateMetrics(subYTrue, subYPred);
      
      results.push({
        group: `${col}: ${val}`,
        samples: indices.length,
        accuracy: metrics.accuracy,
        precision: metrics.precision,
        recall: metrics.recall,
        f1: metrics.f1Score
      });
    }
  }
  
  return results.sort((a, b) => b.samples - a.samples).slice(0, 10);
}

function generateRiskRegister(
  metrics: PerformanceMetrics,
  subgroupPerf: SubgroupPerformance[],
  dataSize: number
): Risk[] {
  const risks: Risk[] = [];
  
  // 1. Data Bias Risk - based on subgroup performance disparity
  const maxAccuracyGap = subgroupPerf.length > 1 
    ? Math.max(...subgroupPerf.map(s => s.accuracy)) - Math.min(...subgroupPerf.map(s => s.accuracy))
    : 0;
  const biasImpact = maxAccuracyGap > 0.15 ? 5 : maxAccuracyGap > 0.1 ? 4 : maxAccuracyGap > 0.05 ? 3 : 2;
  const biasLikelihood = subgroupPerf.length === 0 ? 4 : (maxAccuracyGap > 0.15 ? 5 : maxAccuracyGap > 0.1 ? 4 : maxAccuracyGap > 0.05 ? 3 : 2);
  
  risks.push({
    id: 'R001',
    risk: 'Data Bias',
    description: subgroupPerf.length > 0 
      ? `Subgroup analysis shows ${(maxAccuracyGap * 100).toFixed(1)}% max accuracy gap. ${maxAccuracyGap > 0.1 ? 'Significant disparity detected.' : 'Within acceptable range.'}`
      : 'No subgroup analysis performed. Potential hidden biases not assessed.',
    category: 'Fairness',
    impact: biasImpact,
    likelihood: biasLikelihood,
    rpn: biasImpact * biasLikelihood,
    mitigation: maxAccuracyGap > 0.1 
      ? 'URGENT: Rebalance training data. Implement bias correction. Review feature selection for proxy discrimination.'
      : 'Continue monitoring subgroup performance. Document data collection methodology.'
  });
  
  // 2. Model Drift Risk - based on model complexity and data size
  const driftImpact = metrics.accuracy > 0.9 ? 4 : metrics.accuracy > 0.8 ? 3 : 2; // Higher accuracy = more to lose
  const driftLikelihood = dataSize < 500 ? 4 : dataSize < 1000 ? 3 : 2; // Smaller data = more likely to drift
  
  risks.push({
    id: 'R002',
    risk: 'Model Drift',
    description: `Model trained on ${dataSize} samples with ${(metrics.accuracy * 100).toFixed(1)}% accuracy. ${dataSize < 500 ? 'Small dataset increases drift risk.' : 'Monitor for distribution changes.'}`,
    category: 'Performance',
    impact: driftImpact,
    likelihood: driftLikelihood,
    rpn: driftImpact * driftLikelihood,
    mitigation: `Set retraining trigger at ${((metrics.accuracy - 0.05) * 100).toFixed(1)}% accuracy. Monitor input distributions weekly.`
  });
  
  // 3. Misclassification Impact - based on recall (false negatives)
  const fnRate = 1 - metrics.recall;
  const fpRate = 1 - metrics.precision;
  const misclassImpact = fnRate > 0.3 ? 5 : fnRate > 0.2 ? 4 : fnRate > 0.1 ? 3 : 2;
  const misclassLikelihood = Math.min(5, Math.max(1, Math.ceil((fnRate + fpRate) * 5)));
  
  risks.push({
    id: 'R003',
    risk: 'Misclassification Impact',
    description: `False negative rate: ${(fnRate * 100).toFixed(1)}%, False positive rate: ${(fpRate * 100).toFixed(1)}%. ${fnRate > 0.15 ? 'High miss rate for positive cases.' : 'Acceptable error rates.'}`,
    category: 'Safety',
    impact: misclassImpact,
    likelihood: misclassLikelihood,
    rpn: misclassImpact * misclassLikelihood,
    mitigation: fnRate > 0.15 
      ? 'PRIORITY: Lower decision threshold to improve recall. Implement mandatory human review for all predictions.'
      : 'Standard human oversight for edge cases. Document acceptable error tolerance.'
  });
  
  // 4. Over-reliance on Automation - based on model confidence (accuracy + precision)
  const modelConfidence = (metrics.accuracy + metrics.precision) / 2;
  const overrelianceImpact = modelConfidence > 0.85 ? 4 : modelConfidence > 0.75 ? 3 : 2; // Higher confidence = more risk of over-reliance
  const overrelianceLikelihood = modelConfidence > 0.85 ? 4 : modelConfidence > 0.75 ? 3 : 2;
  
  risks.push({
    id: 'R004',
    risk: 'Over-reliance on Automation',
    description: `Model shows ${(modelConfidence * 100).toFixed(1)}% average confidence. ${modelConfidence > 0.85 ? 'High confidence may lead to reduced human scrutiny.' : 'Moderate confidence encourages verification.'}`,
    category: 'Operational',
    impact: overrelianceImpact,
    likelihood: overrelianceLikelihood,
    rpn: overrelianceImpact * overrelianceLikelihood,
    mitigation: modelConfidence > 0.85 
      ? 'Mandatory human review policy. Display uncertainty estimates. Regular user training on model limitations.'
      : 'Standard decision support protocols. Encourage verification of predictions.'
  });
  
  // 5. Privacy Concerns - based on dataset size (more data = more exposure risk)
  const privacyImpact = dataSize > 1000 ? 4 : dataSize > 500 ? 3 : 2;
  const privacyLikelihood = dataSize > 1000 ? 3 : 2;
  
  risks.push({
    id: 'R005',
    risk: 'Privacy Concerns',
    description: `Model trained on ${dataSize} records. ${dataSize > 1000 ? 'Large dataset increases exposure risk.' : 'Smaller dataset limits exposure but verify anonymization.'}`,
    category: 'Privacy',
    impact: privacyImpact,
    likelihood: privacyLikelihood,
    rpn: privacyImpact * privacyLikelihood,
    mitigation: 'Verify data anonymization. Implement access controls. Consider differential privacy for sensitive applications.'
  });
  
  // 6. Limited Training Data - based on dataset size
  const sizeImpact = dataSize < 100 ? 5 : dataSize < 300 ? 4 : dataSize < 500 ? 3 : dataSize < 1000 ? 2 : 1;
  const sizeLikelihood = dataSize < 100 ? 5 : dataSize < 300 ? 4 : dataSize < 500 ? 3 : dataSize < 1000 ? 2 : 1;
  
  risks.push({
    id: 'R006',
    risk: 'Limited Training Data',
    description: `Dataset contains ${dataSize} samples. ${dataSize < 300 ? 'HIGH RISK: Insufficient data for reliable generalization.' : dataSize < 1000 ? 'Moderate: Consider collecting more data.' : 'Adequate sample size.'}`,
    category: 'Performance',
    impact: sizeImpact,
    likelihood: sizeLikelihood,
    rpn: sizeImpact * sizeLikelihood,
    mitigation: dataSize < 300 
      ? 'CRITICAL: Collect more training data before production use. Apply strong regularization. Use cross-validation.'
      : 'Standard validation practices. Monitor for overfitting.'
  });
  
  // 7. Model Accuracy Limitations - based on actual accuracy
  const accImpact = metrics.accuracy < 0.6 ? 5 : metrics.accuracy < 0.7 ? 4 : metrics.accuracy < 0.8 ? 3 : metrics.accuracy < 0.9 ? 2 : 1;
  const accLikelihood = metrics.accuracy < 0.6 ? 5 : metrics.accuracy < 0.7 ? 4 : metrics.accuracy < 0.8 ? 3 : metrics.accuracy < 0.9 ? 2 : 1;
  
  risks.push({
    id: 'R007',
    risk: 'Model Accuracy Limitations',
    description: `Accuracy: ${(metrics.accuracy * 100).toFixed(1)}%, F1: ${(metrics.f1Score * 100).toFixed(1)}%. ${metrics.accuracy < 0.75 ? 'Below recommended threshold for decision support.' : metrics.accuracy > 0.9 ? 'Excellent performance.' : 'Acceptable for non-critical applications.'}`,
    category: 'Performance',
    impact: accImpact,
    likelihood: accLikelihood,
    rpn: accImpact * accLikelihood,
    mitigation: metrics.accuracy < 0.75 
      ? 'PRIORITY: Improve model before deployment. Try different algorithms, feature engineering, or collect more data.'
      : 'Document acceptable use cases. Set clear performance expectations.'
  });
  
  // 8. Class Imbalance Risk - based on precision-recall gap
  const f1Gap = Math.abs(metrics.precision - metrics.recall);
  const imbalanceImpact = f1Gap > 0.2 ? 4 : f1Gap > 0.1 ? 3 : 2;
  const imbalanceLikelihood = f1Gap > 0.2 ? 4 : f1Gap > 0.1 ? 3 : 2;
  
  if (f1Gap > 0.05) {
    risks.push({
      id: 'R008',
      risk: 'Class Imbalance Effects',
      description: `Precision-Recall gap: ${(f1Gap * 100).toFixed(1)}%. ${f1Gap > 0.15 ? 'Significant imbalance affecting predictions.' : 'Minor imbalance detected.'}`,
      category: 'Performance',
      impact: imbalanceImpact,
      likelihood: imbalanceLikelihood,
      rpn: imbalanceImpact * imbalanceLikelihood,
      mitigation: f1Gap > 0.15 
        ? 'Apply class weighting or resampling. Consider SMOTE or undersampling techniques.'
        : 'Monitor class distribution in new data. Adjust threshold if needed.'
    });
  }
  
  return risks.sort((a, b) => b.rpn - a.rpn);
}


function generateEthicalConsiderations(
  subgroupPerf: SubgroupPerformance[],
  metrics: PerformanceMetrics
): EthicalConsideration[] {
  const maxGap = subgroupPerf.length > 1
    ? Math.max(...subgroupPerf.map(s => s.accuracy)) - Math.min(...subgroupPerf.map(s => s.accuracy))
    : 0;
  
  return [
    {
      category: 'Fairness',
      description: maxGap > 0.05 
        ? `Model shows ${(maxGap * 100).toFixed(1)}% accuracy disparity across subgroups. Continuous monitoring and potential rebalancing required.`
        : 'Model shows relatively consistent performance across analyzed subgroups. Continue monitoring for emerging disparities.'
    },
    {
      category: 'Transparency',
      description: 'Model provides feature importance scores for interpretability. All training parameters and data sources are documented.'
    },
    {
      category: 'Accountability',
      description: 'Model predictions should be reviewed by qualified personnel. Clear escalation paths for uncertain cases must be established.'
    },
    {
      category: 'Privacy',
      description: 'Training data should be anonymized. Model should not store individual records. Compliance with relevant data protection regulations required.'
    },
    {
      category: 'Beneficence',
      description: metrics.recall > 0.8 
        ? `High recall (${(metrics.recall * 100).toFixed(1)}%) prioritizes minimizing missed positive cases.`
        : `Current recall (${(metrics.recall * 100).toFixed(1)}%) may miss positive cases. Consider threshold adjustment based on use case.`
    }
  ];
}

export function trainModel(
  data: Record<string, unknown>[],
  config: DatasetConfig
): ModelResults {
  const { targetColumn, modelType, testSize, categoricalColumns, subgroupColumns } = config;
  
  // Validate data
  if (!data || data.length < 10) {
    throw new Error(`Dataset must have at least 10 samples. Found: ${data?.length || 0}`);
  }
  
  if (!targetColumn) {
    throw new Error('Target column must be specified');
  }
  
  // Get all columns except target
  const allColumns = Object.keys(data[0]).filter(col => col !== targetColumn && col.trim() !== '');
  
  if (allColumns.length === 0) {
    throw new Error('No feature columns found. Make sure your CSV has columns other than the target.');
  }
  
  const numericColumns = allColumns.filter(col => !categoricalColumns.includes(col));
  
  // Auto-detect categorical columns if needed
  const effectiveCategoricalColumns = [...categoricalColumns];
  for (const col of numericColumns) {
    const values = data.slice(0, 50).map(row => row[col]);
    const numericCount = values.filter(v => {
      const num = Number(v);
      return !isNaN(num) && v !== '' && v !== null && v !== undefined;
    }).length;
    
    // If less than 50% are numeric, treat as categorical
    if (numericCount < values.length * 0.5) {
      effectiveCategoricalColumns.push(col);
    }
  }
  
  const finalNumericColumns = allColumns.filter(col => !effectiveCategoricalColumns.includes(col));
  
  console.log('Numeric columns:', finalNumericColumns);
  console.log('Categorical columns:', effectiveCategoricalColumns);
  
  // Encode categorical variables
  const encodings: Record<string, Record<string, number>> = {};
  for (const col of effectiveCategoricalColumns) {
    const values = [...new Set(data.map(row => String(row[col] ?? '')))].filter(v => v !== 'undefined' && v !== 'null' && v !== '');
    if (values.length > 0) {
      encodings[col] = Object.fromEntries(values.map((v, i) => [v, values.length > 1 ? i / (values.length - 1) : 0]));
    }
  }
  
  // Build feature matrix
  const X: number[][] = data.map(row => {
    const features: number[] = [];
    
    // Numeric features
    for (const col of finalNumericColumns) {
      const rawVal = row[col];
      let val = 0;
      if (typeof rawVal === 'number') {
        val = isNaN(rawVal) ? 0 : rawVal;
      } else if (typeof rawVal === 'string') {
        const parsed = parseFloat(rawVal.replace(/[^0-9.-]/g, ''));
        val = isNaN(parsed) ? 0 : parsed;
      }
      features.push(val);
    }
    
    // Categorical features (encoded)
    for (const col of effectiveCategoricalColumns) {
      if (encodings[col]) {
        const val = String(row[col] ?? '');
        features.push(encodings[col][val] ?? 0);
      }
    }
    
    return features;
  });
  
  // Check if we have any features
  if (X[0].length === 0) {
    throw new Error('No valid features could be extracted from the data');
  }
  
  // Target variable - handle various formats
  const targetValues = data.map(row => row[targetColumn]);
  const uniqueTargets = [...new Set(targetValues)].filter(v => v !== undefined && v !== null && v !== '');
  
  console.log('Unique target values:', uniqueTargets);
  
  if (uniqueTargets.length < 2) {
    throw new Error(`Target column "${targetColumn}" must have at least 2 unique values. Found: ${uniqueTargets.length}`);
  }
  
  if (uniqueTargets.length > 2) {
    console.warn(`Target has ${uniqueTargets.length} unique values. Using first two for binary classification.`);
  }
  
  // Create binary encoding - handle numeric and string targets
  const sortedTargets = uniqueTargets.slice(0, 2).sort((a, b) => {
    const numA = Number(a);
    const numB = Number(b);
    if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
    return String(a).localeCompare(String(b));
  });
  
  const targetEncoding: Record<string, number> = {};
  sortedTargets.forEach((v, i) => {
    targetEncoding[String(v)] = i;
    // Also handle numeric keys
    if (typeof v === 'number') {
      targetEncoding[v.toString()] = i;
    }
  });
  
  console.log('Target encoding:', targetEncoding);
  
  const y = data.map(row => {
    const val = row[targetColumn];
    const encoded = targetEncoding[String(val)];
    return encoded !== undefined ? encoded : 0;
  });
  
  // Check class balance
  const positiveCount = y.filter(v => v === 1).length;
  const negativeCount = y.length - positiveCount;
  
  console.log(`Class distribution: ${negativeCount} class-0, ${positiveCount} class-1`);
  
  if (positiveCount < 2 || negativeCount < 2) {
    throw new Error(`Each class must have at least 2 samples. Found: ${negativeCount} in class 0, ${positiveCount} in class 1`);
  }
  
  // Standardize features
  const { normalized } = standardize(X);
  
  // Stratified train/test split
  const { XTrain, XTest, yTrain, yTest, testIdx } = stratifiedTrainTestSplit(normalized, y, testSize);
  
  console.log(`Split: ${XTrain.length} train, ${XTest.length} test`);
  console.log(`Train classes: ${yTrain.filter(v => v === 0).length} / ${yTrain.filter(v => v === 1).length}`);
  console.log(`Test classes: ${yTest.filter(v => v === 0).length} / ${yTest.filter(v => v === 1).length}`);
  
  // Train model
  let model: LogisticRegression | RandomForest | GradientBoosting;
  let modelTypeName: string;
  
  switch (modelType) {
    case 'randomForest':
      model = new RandomForest();
      modelTypeName = 'Random Forest';
      break;
    case 'gradientBoosting':
      model = new GradientBoosting();
      modelTypeName = 'Gradient Boosting';
      break;
    default:
      model = new LogisticRegression();
      modelTypeName = 'Logistic Regression';
  }
  
  // Train on training data only
  model.fit(XTrain, yTrain);
  
  // Predict on test data (unseen during training)
  const predictions = model.predict(XTest);
  
  console.log(`Predictions distribution: ${predictions.filter(p => p === 0).length} / ${predictions.filter(p => p === 1).length}`);
  
  // Calculate metrics on test set
  const { metrics, cm } = calculateMetrics(yTest, predictions);
  
  console.log(`Metrics - Acc: ${(metrics.accuracy * 100).toFixed(1)}%, Prec: ${(metrics.precision * 100).toFixed(1)}%, Rec: ${(metrics.recall * 100).toFixed(1)}%, F1: ${(metrics.f1Score * 100).toFixed(1)}%`);
  
  // Feature importance
  const importances = model.getFeatureImportance();
  const featureNames = [...finalNumericColumns, ...effectiveCategoricalColumns.filter(c => encodings[c])];
  const featureImportance: FeatureImportance[] = featureNames
    .map((col, i) => ({ feature: col, importance: importances[i] || 0 }))
    .sort((a, b) => b.importance - a.importance)
    .slice(0, 10);
  
  // Subgroup performance
  const subgroupPerformance = calculateSubgroupMetrics(data, testIdx, yTest, predictions, subgroupColumns);
  
  // Generate risk register
  const riskRegister = generateRiskRegister(metrics, subgroupPerformance, data.length);
  
  // Generate ethical considerations
  const ethicalConsiderations = generateEthicalConsiderations(subgroupPerformance, metrics);
  
  const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  
  // Generate dynamic model name based on target column
  const modelName = `${targetColumn.charAt(0).toUpperCase() + targetColumn.slice(1).replace(/_/g, ' ')} Predictor`;
  
  return {
    modelInfo: {
      name: modelName,
      version: '1.0.0',
      type: modelTypeName,
      framework: 'Browser-based ML Engine',
      lastUpdated: today,
      trainingDate: today
    },
    modelCard: {
      purpose: `Binary classification model trained to predict "${targetColumn}" based on ${featureNames.length} features from the uploaded dataset.`,
      intendedUsers: 'Data scientists, analysts, and domain experts for decision support. Not intended for autonomous decision-making without human oversight.',
      trainingData: {
        source: 'User-uploaded dataset',
        samples: data.length,
        features: featureNames.length,
        targetVariable: targetColumn,
        splitRatio: `${((1 - testSize) * 100).toFixed(0)}% training, ${(testSize * 100).toFixed(0)}% testing`,
        preprocessing: 'StandardScaler normalization, categorical encoding'
      },
      limitations: [
        `Trained on ${data.length} samples - ${data.length < 500 ? 'limited data may affect generalization' : 'reasonable sample size'}`,
        `Current accuracy: ${(metrics.accuracy * 100).toFixed(1)}% - ${metrics.accuracy < 0.8 ? 'may need improvement for critical applications' : 'acceptable for decision support'}`,
        `Recall: ${(metrics.recall * 100).toFixed(1)}% - ${metrics.recall < 0.8 ? 'may miss positive cases' : 'good at detecting positive cases'}`,
        'Binary classification only - predicts one of two classes',
        'Should not replace domain expert judgment'
      ],
      monitoringPlan: [
        `Monitor accuracy (baseline: ${(metrics.accuracy * 100).toFixed(1)}%) - alert if drops >5%`,
        `Monitor F1 score (baseline: ${(metrics.f1Score * 100).toFixed(1)}%) - alert if drops >10%`,
        'Periodic fairness audits across demographic subgroups',
        'Scheduled model retraining evaluation',
        'Comprehensive model review and validation'
      ]
    },
    performanceMetrics: metrics,
    confusionMatrix: cm,
    subgroupPerformance,
    featureImportance,
    ethicalConsiderations,
    riskRegister,
    rawData: data,
    columns: featureNames,
    targetColumn
  };
}
