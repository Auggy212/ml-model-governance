import { useState } from 'react';
import { Shield, CheckCircle, Clock, AlertTriangle, ChevronDown, ChevronUp, Zap } from 'lucide-react';
import { useModel } from '../context/ModelContext';

interface MitigationStep {
  id: string;
  action: string;
  description: string;
  status: 'completed' | 'in-progress' | 'pending' | 'automated';
  priority: 'high' | 'medium' | 'low';
  category: string;
}

export function MitigationActions() {
  const { results } = useModel();
  const [expandedRisk, setExpandedRisk] = useState<string | null>(null);
  
  if (!results) return null;

  const { riskRegister, performanceMetrics, subgroupPerformance } = results;

  // Generate dynamic mitigation steps based on actual model performance
  const generateMitigationSteps = (): Record<string, MitigationStep[]> => {
    const steps: Record<string, MitigationStep[]> = {};
    
    // Data Bias mitigations
    const maxGap = subgroupPerformance.length > 1
      ? Math.max(...subgroupPerformance.map(s => s.accuracy)) - Math.min(...subgroupPerformance.map(s => s.accuracy))
      : 0;
    
    steps['Data Bias'] = [
      {
        id: 'bias-1',
        action: 'Analyze subgroup performance disparities',
        description: `Current max accuracy gap: ${(maxGap * 100).toFixed(1)}%. ${maxGap > 0.05 ? 'Action needed to reduce disparity.' : 'Within acceptable threshold.'}`,
        status: subgroupPerformance.length > 0 ? 'completed' : 'pending',
        priority: maxGap > 0.1 ? 'high' : 'medium',
        category: 'Fairness'
      },
      {
        id: 'bias-2',
        action: 'Implement stratified sampling',
        description: 'Ensure training data maintains proportional representation across all subgroups.',
        status: 'automated',
        priority: 'high',
        category: 'Fairness'
      },
      {
        id: 'bias-3',
        action: 'Document data collection methodology',
        description: 'Record how data was collected, potential selection biases, and demographic coverage.',
        status: 'pending',
        priority: 'medium',
        category: 'Fairness'
      },
      {
        id: 'bias-4',
        action: 'Set up fairness monitoring dashboard',
        description: 'Track performance metrics across demographic groups over time.',
        status: 'in-progress',
        priority: 'high',
        category: 'Fairness'
      }
    ];

    // Model Drift mitigations
    steps['Model Drift'] = [
      {
        id: 'drift-1',
        action: 'Establish performance baseline',
        description: `Current baseline - Accuracy: ${(performanceMetrics.accuracy * 100).toFixed(1)}%, F1: ${(performanceMetrics.f1Score * 100).toFixed(1)}%`,
        status: 'completed',
        priority: 'high',
        category: 'Performance'
      },
      {
        id: 'drift-2',
        action: 'Define retraining triggers',
        description: 'Set thresholds: Retrain if accuracy drops >5% or F1 drops >10% from baseline.',
        status: 'completed',
        priority: 'high',
        category: 'Performance'
      },
      {
        id: 'drift-3',
        action: 'Implement data distribution monitoring',
        description: 'Track input feature distributions to detect covariate shift.',
        status: 'pending',
        priority: 'medium',
        category: 'Performance'
      },
      {
        id: 'drift-4',
        action: 'Schedule quarterly model reviews',
        description: 'Regular evaluation of model performance on recent data.',
        status: 'pending',
        priority: 'medium',
        category: 'Performance'
      }
    ];

    // Misclassification Impact mitigations
    const fnRate = 1 - performanceMetrics.recall;
    steps['Misclassification Impact'] = [
      {
        id: 'misclass-1',
        action: 'Optimize decision threshold',
        description: `Current recall: ${(performanceMetrics.recall * 100).toFixed(1)}%. ${performanceMetrics.recall < 0.85 ? 'Consider lowering threshold to reduce false negatives.' : 'Recall is acceptable.'}`,
        status: performanceMetrics.recall >= 0.85 ? 'completed' : 'in-progress',
        priority: fnRate > 0.2 ? 'high' : 'medium',
        category: 'Safety'
      },
      {
        id: 'misclass-2',
        action: 'Implement confidence scoring',
        description: 'Flag predictions with low confidence for human review.',
        status: 'pending',
        priority: 'high',
        category: 'Safety'
      },
      {
        id: 'misclass-3',
        action: 'Define escalation procedures',
        description: 'Create clear protocols for handling uncertain predictions.',
        status: 'pending',
        priority: 'high',
        category: 'Safety'
      },
      {
        id: 'misclass-4',
        action: 'Document false negative impact assessment',
        description: 'Quantify potential consequences of missed positive cases.',
        status: 'pending',
        priority: 'medium',
        category: 'Safety'
      }
    ];

    // Over-reliance on Automation mitigations
    steps['Over-reliance on Automation'] = [
      {
        id: 'auto-1',
        action: 'Create user guidelines document',
        description: 'Clear documentation stating model is for decision support only.',
        status: 'completed',
        priority: 'high',
        category: 'Operational'
      },
      {
        id: 'auto-2',
        action: 'Implement mandatory human review',
        description: 'Require human approval for high-stakes decisions.',
        status: 'pending',
        priority: 'high',
        category: 'Operational'
      },
      {
        id: 'auto-3',
        action: 'Design user training program',
        description: 'Train users on model limitations and proper interpretation.',
        status: 'pending',
        priority: 'medium',
        category: 'Operational'
      },
      {
        id: 'auto-4',
        action: 'Add uncertainty indicators to predictions',
        description: 'Display confidence levels alongside predictions.',
        status: 'pending',
        priority: 'medium',
        category: 'Operational'
      }
    ];

    // Privacy Concerns mitigations
    steps['Privacy Concerns'] = [
      {
        id: 'privacy-1',
        action: 'Data anonymization verification',
        description: 'Ensure no PII is stored or can be inferred from model.',
        status: 'pending',
        priority: 'high',
        category: 'Privacy'
      },
      {
        id: 'privacy-2',
        action: 'Implement access controls',
        description: 'Role-based access to model predictions and training data.',
        status: 'pending',
        priority: 'high',
        category: 'Privacy'
      },
      {
        id: 'privacy-3',
        action: 'Conduct privacy impact assessment',
        description: 'Formal evaluation of privacy risks and compliance requirements.',
        status: 'pending',
        priority: 'medium',
        category: 'Privacy'
      },
      {
        id: 'privacy-4',
        action: 'Set up audit logging',
        description: 'Track all model access and predictions for accountability.',
        status: 'pending',
        priority: 'medium',
        category: 'Privacy'
      }
    ];

    // Limited Training Data mitigations
    steps['Limited Training Data'] = [
      {
        id: 'data-1',
        action: 'Apply regularization techniques',
        description: 'L2 regularization implemented to prevent overfitting.',
        status: 'automated',
        priority: 'high',
        category: 'Performance'
      },
      {
        id: 'data-2',
        action: 'Use cross-validation',
        description: 'Stratified train/test split ensures robust evaluation.',
        status: 'automated',
        priority: 'high',
        category: 'Performance'
      },
      {
        id: 'data-3',
        action: 'Plan data collection expansion',
        description: 'Identify sources for additional training data.',
        status: 'pending',
        priority: 'medium',
        category: 'Performance'
      },
      {
        id: 'data-4',
        action: 'Consider data augmentation',
        description: 'Explore synthetic data generation techniques.',
        status: 'pending',
        priority: 'low',
        category: 'Performance'
      }
    ];

    // Model Accuracy Limitations mitigations
    steps['Model Accuracy Limitations'] = [
      {
        id: 'acc-1',
        action: 'Feature engineering review',
        description: 'Analyze feature importance and consider new features.',
        status: 'completed',
        priority: performanceMetrics.accuracy < 0.8 ? 'high' : 'medium',
        category: 'Performance'
      },
      {
        id: 'acc-2',
        action: 'Try ensemble methods',
        description: 'Random Forest and Gradient Boosting available as alternatives.',
        status: 'completed',
        priority: 'medium',
        category: 'Performance'
      },
      {
        id: 'acc-3',
        action: 'Hyperparameter optimization',
        description: 'Fine-tune model parameters for better performance.',
        status: 'pending',
        priority: performanceMetrics.accuracy < 0.75 ? 'high' : 'low',
        category: 'Performance'
      },
      {
        id: 'acc-4',
        action: 'Document acceptable use cases',
        description: 'Define scenarios where current accuracy is sufficient.',
        status: 'pending',
        priority: 'medium',
        category: 'Performance'
      }
    ];

    return steps;
  };

  const mitigationSteps = generateMitigationSteps();
  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle size={16} color="#10b981" />;
      case 'automated': return <Zap size={16} color="#6366f1" />;
      case 'in-progress': return <Clock size={16} color="#f59e0b" />;
      default: return <AlertTriangle size={16} color="#64748b" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { bg: string; color: string }> = {
      completed: { bg: 'rgba(16, 185, 129, 0.15)', color: '#34d399' },
      automated: { bg: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' },
      'in-progress': { bg: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24' },
      pending: { bg: 'rgba(100, 116, 139, 0.15)', color: '#94a3b8' }
    };
    const style = styles[status] || styles.pending;
    return (
      <span style={{
        padding: '0.25rem 0.5rem',
        borderRadius: '12px',
        fontSize: '0.7rem',
        fontWeight: 600,
        textTransform: 'uppercase',
        background: style.bg,
        color: style.color
      }}>
        {status}
      </span>
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      default: return '#10b981';
    }
  };

  // Calculate overall mitigation progress
  const allSteps = Object.values(mitigationSteps).flat();
  const completedSteps = allSteps.filter(s => s.status === 'completed' || s.status === 'automated').length;
  const progressPercent = (completedSteps / allSteps.length) * 100;

  return (
    <div className="section">
      <div className="section-header">
        <div className="section-icon green">
          <Shield size={20} />
        </div>
        <h2 className="section-title">Mitigation Actions</h2>
      </div>

      {/* Progress Overview */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <span className="card-title">Mitigation Progress</span>
          <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--success)' }}>
            {completedSteps}/{allSteps.length} Complete
          </span>
        </div>
        <div className="card-body">
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Overall Progress</span>
              <span style={{ fontWeight: 600 }}>{progressPercent.toFixed(0)}%</span>
            </div>
            <div className="progress-bar" style={{ height: '12px' }}>
              <div className="progress-fill green" style={{ width: `${progressPercent}%` }}></div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle size={16} color="#10b981" />
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                {allSteps.filter(s => s.status === 'completed').length} Completed
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Zap size={16} color="#6366f1" />
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                {allSteps.filter(s => s.status === 'automated').length} Automated
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={16} color="#f59e0b" />
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                {allSteps.filter(s => s.status === 'in-progress').length} In Progress
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangle size={16} color="#64748b" />
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                {allSteps.filter(s => s.status === 'pending').length} Pending
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Risk-specific Mitigations */}
      {riskRegister.sort((a, b) => b.rpn - a.rpn).map(risk => {
        const steps = mitigationSteps[risk.risk] || [];
        const isExpanded = expandedRisk === risk.id;
        const riskCompleted = steps.filter(s => s.status === 'completed' || s.status === 'automated').length;
        
        return (
          <div key={risk.id} className="card" style={{ marginBottom: '1rem' }}>
            <div 
              className="card-header" 
              style={{ cursor: 'pointer' }}
              onClick={() => setExpandedRisk(isExpanded ? null : risk.id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div className={`rpn-badge ${risk.rpn >= 15 ? 'rpn-critical' : risk.rpn >= 10 ? 'rpn-high' : risk.rpn >= 6 ? 'rpn-medium' : 'rpn-low'}`}
                  style={{ width: '36px', height: '36px', fontSize: '0.9rem' }}>
                  {risk.rpn}
                </div>
                <div>
                  <div style={{ fontWeight: 600 }}>{risk.risk}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {riskCompleted}/{steps.length} mitigations complete
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div className="progress-bar" style={{ width: '100px', height: '6px' }}>
                  <div 
                    className="progress-fill green" 
                    style={{ width: `${steps.length > 0 ? (riskCompleted / steps.length) * 100 : 0}%` }}
                  ></div>
                </div>
                {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </div>
            </div>
            
            {isExpanded && (
              <div className="card-body" style={{ padding: 0 }}>
                <div style={{ padding: '1rem', background: 'rgba(99, 102, 241, 0.03)', borderBottom: '1px solid var(--border)' }}>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                    {risk.description}
                  </p>
                </div>
                <div style={{ padding: '0' }}>
                  {steps.map((step, idx) => (
                    <div 
                      key={step.id}
                      style={{
                        padding: '1rem 1.5rem',
                        borderBottom: idx < steps.length - 1 ? '1px solid var(--border)' : 'none',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '1rem'
                      }}
                    >
                      <div style={{ marginTop: '2px' }}>
                        {getStatusIcon(step.status)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                          <span style={{ fontWeight: 500 }}>{step.action}</span>
                          {getStatusBadge(step.status)}
                          <span style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: getPriorityColor(step.priority)
                          }} title={`${step.priority} priority`}></span>
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0, lineHeight: 1.5 }}>
                          {step.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Recommendations Summary */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-header">
          <span className="card-title">Priority Recommendations</span>
        </div>
        <div className="card-body">
          <div style={{ display: 'grid', gap: '1rem' }}>
            {allSteps
              .filter(s => s.status === 'pending' && s.priority === 'high')
              .slice(0, 5)
              .map(step => (
                <div key={step.id} style={{
                  padding: '1rem',
                  background: 'rgba(239, 68, 68, 0.05)',
                  borderRadius: '8px',
                  borderLeft: '3px solid var(--danger)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <AlertTriangle size={14} color="var(--danger)" />
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{step.action}</span>
                    <span style={{
                      padding: '0.15rem 0.5rem',
                      borderRadius: '10px',
                      fontSize: '0.65rem',
                      fontWeight: 600,
                      background: 'rgba(239, 68, 68, 0.15)',
                      color: '#f87171'
                    }}>
                      {step.category}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0 }}>
                    {step.description}
                  </p>
                </div>
              ))}
            {allSteps.filter(s => s.status === 'pending' && s.priority === 'high').length === 0 && (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                <CheckCircle size={32} color="var(--success)" style={{ marginBottom: '0.5rem' }} />
                <p>All high-priority mitigations are addressed!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
