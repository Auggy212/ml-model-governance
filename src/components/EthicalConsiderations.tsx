import { FileCheck, Scale, Eye, Users, Lock, Heart, AlertTriangle } from 'lucide-react';
import { useModel } from '../context/ModelContext';

const categoryIcons: Record<string, React.ReactNode> = {
  Fairness: <Scale size={24} />,
  Transparency: <Eye size={24} />,
  Accountability: <Users size={24} />,
  Privacy: <Lock size={24} />,
  Beneficence: <Heart size={24} />,
};

const categoryColors: Record<string, string> = {
  Fairness: '#8b5cf6',
  Transparency: '#0ea5e9',
  Accountability: '#f59e0b',
  Privacy: '#10b981',
  Beneficence: '#ec4899',
};

export function EthicalConsiderations() {
  const { results } = useModel();
  
  if (!results) return null;

  const { ethicalConsiderations, subgroupPerformance, performanceMetrics } = results;

  const maxAccuracyGap = subgroupPerformance.length > 1
    ? ((Math.max(...subgroupPerformance.map(s => s.accuracy)) - Math.min(...subgroupPerformance.map(s => s.accuracy))) * 100).toFixed(2)
    : '0';

  return (
    <div className="section">
      <div className="section-header">
        <div className="section-icon green">
          <FileCheck size={20} />
        </div>
        <h2 className="section-title">Ethical Considerations</h2>
      </div>

      {subgroupPerformance.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-header">
            <span className="card-title">
              <Scale size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
              Fairness & Bias Analysis
            </span>
          </div>
          <div className="card-body">
            <div className="grid-2">
              <div>
                <h4 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Subgroup Performance Analysis</h4>
                <div style={{ marginBottom: '1.5rem' }}>
                  {subgroupPerformance.slice(0, 5).map((sg) => (
                    <div key={sg.group} style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      padding: '1rem',
                      marginBottom: '0.5rem',
                      background: 'rgba(99, 102, 241, 0.05)',
                      borderRadius: '8px'
                    }}>
                      <span style={{ fontWeight: 500, maxWidth: '40%', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {sg.group}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Accuracy: </span>
                          <span style={{ fontWeight: 600, color: sg.accuracy >= 0.85 ? 'var(--success)' : sg.accuracy >= 0.7 ? 'var(--warning)' : 'var(--danger)' }}>
                            {(sg.accuracy * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Recall: </span>
                          <span style={{ fontWeight: 600, color: 'var(--secondary)' }}>
                            {(sg.recall * 100).toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {subgroupPerformance.length > 1 && parseFloat(maxAccuracyGap) > 5 && (
                  <div style={{ 
                    padding: '1rem', 
                    background: 'rgba(245, 158, 11, 0.1)', 
                    borderRadius: '8px',
                    borderLeft: '3px solid var(--warning)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <AlertTriangle size={16} color="var(--warning)" />
                      <span style={{ fontWeight: 600, color: 'var(--warning)' }}>Disparity Detected</span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      A <strong>{maxAccuracyGap}%</strong> accuracy gap exists between subgroups. 
                      Continuous monitoring is recommended to ensure equitable outcomes.
                    </p>
                  </div>
                )}
                {subgroupPerformance.length > 1 && parseFloat(maxAccuracyGap) <= 5 && (
                  <div style={{ 
                    padding: '1rem', 
                    background: 'rgba(16, 185, 129, 0.1)', 
                    borderRadius: '8px',
                    borderLeft: '3px solid var(--success)'
                  }}>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      ✓ Accuracy gap between subgroups is within acceptable threshold ({maxAccuracyGap}%).
                      Continue monitoring for emerging disparities.
                    </p>
                  </div>
                )}
              </div>
              <div>
                <h4 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Performance by Subgroup</h4>
                {subgroupPerformance.slice(0, 5).map((sg) => (
                  <div key={sg.group} className="subgroup-card" style={{ marginBottom: '0.75rem' }}>
                    <div className="subgroup-header">
                      <span className="subgroup-name" style={{ fontSize: '0.9rem' }}>
                        {sg.group.length > 25 ? sg.group.substring(0, 25) + '...' : sg.group}
                      </span>
                      <span className="subgroup-accuracy">{(sg.accuracy * 100).toFixed(1)}%</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill purple" 
                        style={{ width: `${sg.accuracy * 100}%` }}
                      ></div>
                    </div>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      marginTop: '0.5rem',
                      fontSize: '0.8rem',
                      color: 'var(--text-muted)'
                    }}>
                      <span>Samples: {sg.samples}</span>
                      <span>F1: {(sg.f1 * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        {ethicalConsiderations.map((consideration) => (
          <div key={consideration.category} className="card">
            <div className="card-body">
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '1rem',
                marginBottom: '1rem'
              }}>
                <div style={{ 
                  width: '48px', 
                  height: '48px', 
                  borderRadius: '12px',
                  background: `${categoryColors[consideration.category] || '#6366f1'}20`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: categoryColors[consideration.category] || '#6366f1'
                }}>
                  {categoryIcons[consideration.category] || <FileCheck size={24} />}
                </div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{consideration.category}</h3>
              </div>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                {consideration.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Ethical AI Principles Compliance</span>
        </div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            {[
              { principle: 'Human Oversight', status: 'Required', color: 'var(--warning)' },
              { principle: 'Transparency', status: 'Documented', color: 'var(--success)' },
              { principle: 'Fairness', status: subgroupPerformance.length > 0 ? 'Monitored' : 'Not Analyzed', color: subgroupPerformance.length > 0 ? 'var(--warning)' : 'var(--text-muted)' },
              { principle: 'Privacy', status: 'Review Required', color: 'var(--warning)' },
              { principle: 'Accountability', status: 'Documented', color: 'var(--success)' },
              { principle: 'Safety', status: performanceMetrics.recall >= 0.8 ? 'Good' : 'Review', color: performanceMetrics.recall >= 0.8 ? 'var(--success)' : 'var(--warning)' },
            ].map((item) => (
              <div key={item.principle} style={{
                padding: '1rem',
                background: 'rgba(99, 102, 241, 0.05)',
                borderRadius: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{ fontWeight: 500 }}>{item.principle}</span>
                <span style={{ 
                  padding: '0.25rem 0.75rem',
                  borderRadius: '20px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  background: `${item.color}20`,
                  color: item.color
                }}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="reflection-box" style={{ marginTop: '1.5rem' }}>
        <h3>
          <Heart size={20} />
          Commitment to Responsible AI
        </h3>
        <p>
          This model governance framework is designed to promote responsible AI practices. Key considerations include:
        </p>
        <ul style={{ marginTop: '1rem', marginLeft: '1.5rem', color: 'var(--text-secondary)', lineHeight: 2 }}>
          <li><strong>Safety:</strong> {performanceMetrics.recall >= 0.8 ? `High recall (${(performanceMetrics.recall * 100).toFixed(1)}%) helps minimize missed positive cases` : `Current recall (${(performanceMetrics.recall * 100).toFixed(1)}%) - consider threshold adjustment for safety-critical applications`}</li>
          <li><strong>Equity:</strong> {subgroupPerformance.length > 0 ? `Monitoring ${subgroupPerformance.length} subgroups for demographic disparities` : 'Select subgroup columns to enable fairness analysis'}</li>
          <li><strong>Transparency:</strong> Feature importance and model metrics are fully documented</li>
          <li><strong>Human-Centered:</strong> Designed as decision support, not replacement for human judgment</li>
          <li><strong>Continuous Improvement:</strong> Regular audits and retraining protocols recommended</li>
        </ul>
      </div>
    </div>
  );
}
