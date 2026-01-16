import { Target, Users, CheckCircle, AlertTriangle, Shield } from 'lucide-react';
import { useModel } from '../context/ModelContext';

export function ExecutiveSummary() {
  const { results } = useModel();
  
  if (!results) return null;

  const { modelInfo, performanceMetrics, riskRegister, modelCard } = results;
  const topRisks = [...riskRegister].sort((a, b) => b.rpn - a.rpn).slice(0, 3);

  return (
    <div className="section">
      <div className="summary-hero">
        <h2>ML Model Governance Dashboard</h2>
        <p>
          This dashboard presents a comprehensive governance framework for <strong>{modelInfo.name}</strong>, 
          a {modelInfo.type} model trained on your uploaded dataset. The model achieves 
          <strong> {(performanceMetrics.accuracy * 100).toFixed(1)}% accuracy</strong> in predicting the target variable
          {performanceMetrics.recall > 0.8 && (
            <>, with strong recall ({(performanceMetrics.recall * 100).toFixed(1)}%) to minimize missed positive cases</>
          )}.
        </p>
      </div>

      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <div className="metric-card purple">
          <div className="metric-label">Model Accuracy</div>
          <div className="metric-value">{(performanceMetrics.accuracy * 100).toFixed(1)}%</div>
          <div className="metric-subtitle">On test dataset</div>
        </div>
        <div className="metric-card green">
          <div className="metric-label">F1 Score</div>
          <div className="metric-value">{(performanceMetrics.f1Score * 100).toFixed(1)}%</div>
          <div className="metric-subtitle">Balanced precision & recall</div>
        </div>
        <div className="metric-card orange">
          <div className="metric-label">Top Risk RPN</div>
          <div className="metric-value">{topRisks[0]?.rpn || 0}</div>
          <div className="metric-subtitle">{topRisks[0]?.risk || 'N/A'}</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <Target size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
              Model Overview
            </span>
          </div>
          <div className="card-body">
            <div className="info-grid">
              <div className="info-item">
                <div className="info-label">Model Type</div>
                <div className="info-value">{modelInfo.type}</div>
              </div>
              <div className="info-item">
                <div className="info-label">Framework</div>
                <div className="info-value">{modelInfo.framework}</div>
              </div>
              <div className="info-item">
                <div className="info-label">Training Date</div>
                <div className="info-value">{modelInfo.trainingDate}</div>
              </div>
              <div className="info-item">
                <div className="info-label">Dataset Size</div>
                <div className="info-value">{modelCard.trainingData.samples} samples</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <Users size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
              Intended Use
            </span>
          </div>
          <div className="card-body">
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
              {modelCard.intendedUsers}
            </p>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: '1.5rem' }}>
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <CheckCircle size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle', color: 'var(--success)' }} />
              Performance Highlights
            </span>
          </div>
          <div className="card-body">
            <ul style={{ listStyle: 'none', padding: 0 }}>
              <li style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Accuracy</span>
                <span style={{ fontWeight: 600, color: 'var(--success)' }}>{(performanceMetrics.accuracy * 100).toFixed(1)}%</span>
              </li>
              <li style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Precision</span>
                <span style={{ fontWeight: 600, color: 'var(--primary-light)' }}>{(performanceMetrics.precision * 100).toFixed(1)}%</span>
              </li>
              <li style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Recall</span>
                <span style={{ fontWeight: 600, color: 'var(--secondary)' }}>{(performanceMetrics.recall * 100).toFixed(1)}%</span>
              </li>
              <li style={{ padding: '0.75rem 0', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>AUC-ROC</span>
                <span style={{ fontWeight: 600, color: 'var(--accent)' }}>{(performanceMetrics.auc * 100).toFixed(1)}%</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <AlertTriangle size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle', color: 'var(--warning)' }} />
              Top Risks by Priority
            </span>
          </div>
          <div className="card-body">
            {topRisks.map((risk, index) => (
              <div key={risk.id} style={{ 
                padding: '0.75rem', 
                marginBottom: index < topRisks.length - 1 ? '0.75rem' : 0,
                background: 'rgba(245, 158, 11, 0.05)',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <div className={`rpn-badge ${risk.rpn >= 15 ? 'rpn-critical' : risk.rpn >= 10 ? 'rpn-high' : 'rpn-medium'}`}>
                  {risk.rpn}
                </div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{risk.risk}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Impact: {risk.impact} × Likelihood: {risk.likelihood}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="reflection-box">
        <h3>
          <Shield size={20} />
          Ethical Reflection
        </h3>
        <p>
          Deploying ML models carries significant ethical responsibilities. This model achieves 
          <strong> {(performanceMetrics.recall * 100).toFixed(1)}% recall</strong>, which 
          {performanceMetrics.recall >= 0.8 
            ? ' helps minimize false negatives that could have serious consequences.'
            : ' may result in missed positive cases. Consider adjusting the decision threshold based on your use case.'
          }
          {results.subgroupPerformance.length > 1 && (
            <> The fairness analysis across {results.subgroupPerformance.length} subgroups helps identify potential disparities.</>
          )}
          {' '}We emphasize that this model serves as a <strong>decision support tool</strong>, not a replacement 
          for human judgment. Users must maintain oversight, and stakeholders should be informed when 
          AI assists in decisions.
        </p>
      </div>
    </div>
  );
}
