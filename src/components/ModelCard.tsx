import { FileText, Database, Users, AlertCircle, Eye, Clock } from 'lucide-react';
import { useModel } from '../context/ModelContext';

export function ModelCard() {
  const { results } = useModel();
  
  if (!results) return null;

  const { modelInfo, modelCard, performanceMetrics } = results;

  return (
    <div className="section">
      <div className="section-header">
        <div className="section-icon purple">
          <FileText size={20} />
        </div>
        <h2 className="section-title">Model Card</h2>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <span className="card-title">Model Identity</span>
          <span className="badge badge-success">Active</span>
        </div>
        <div className="card-body">
          <div className="info-grid">
            <div className="info-item">
              <div className="info-label">Model Name</div>
              <div className="info-value">{modelInfo.name}</div>
            </div>
            <div className="info-item">
              <div className="info-label">Version</div>
              <div className="info-value">{modelInfo.version}</div>
            </div>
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
              <div className="info-label">Last Updated</div>
              <div className="info-value">{modelInfo.lastUpdated}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <Users size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
              Purpose & Intended Users
            </span>
          </div>
          <div className="card-body">
            <div style={{ marginBottom: '1.5rem' }}>
              <div className="info-label" style={{ marginBottom: '0.5rem' }}>Purpose</div>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{modelCard.purpose}</p>
            </div>
            <div>
              <div className="info-label" style={{ marginBottom: '0.5rem' }}>Intended Users</div>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{modelCard.intendedUsers}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <Database size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
              Training Data Description
            </span>
          </div>
          <div className="card-body">
            <div className="info-grid">
              <div className="info-item">
                <div className="info-label">Data Source</div>
                <div className="info-value">{modelCard.trainingData.source}</div>
              </div>
              <div className="info-item">
                <div className="info-label">Sample Size</div>
                <div className="info-value">{modelCard.trainingData.samples.toLocaleString()} records</div>
              </div>
              <div className="info-item">
                <div className="info-label">Features</div>
                <div className="info-value">{modelCard.trainingData.features} attributes</div>
              </div>
              <div className="info-item">
                <div className="info-label">Target Variable</div>
                <div className="info-value">{modelCard.trainingData.targetVariable}</div>
              </div>
              <div className="info-item">
                <div className="info-label">Train/Test Split</div>
                <div className="info-value">{modelCard.trainingData.splitRatio}</div>
              </div>
              <div className="info-item">
                <div className="info-label">Preprocessing</div>
                <div className="info-value">{modelCard.trainingData.preprocessing}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-header">
          <span className="card-title">Performance Metrics Summary</span>
        </div>
        <div className="card-body">
          <div className="grid-4">
            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--success)' }}>
                {(performanceMetrics.accuracy * 100).toFixed(1)}%
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Accuracy</div>
            </div>
            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary-light)' }}>
                {(performanceMetrics.precision * 100).toFixed(1)}%
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Precision</div>
            </div>
            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--secondary)' }}>
                {(performanceMetrics.recall * 100).toFixed(1)}%
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Recall</div>
            </div>
            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent)' }}>
                {(performanceMetrics.f1Score * 100).toFixed(1)}%
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>F1 Score</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: '1.5rem' }}>
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <AlertCircle size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle', color: 'var(--warning)' }} />
              Limitations
            </span>
          </div>
          <div className="card-body">
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {modelCard.limitations.map((limitation, index) => (
                <li key={index} style={{ 
                  padding: '0.75rem 0', 
                  borderBottom: index < modelCard.limitations.length - 1 ? '1px solid var(--border)' : 'none',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem'
                }}>
                  <span style={{ color: 'var(--warning)', marginTop: '2px' }}>⚠</span>
                  {limitation}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <Eye size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle', color: 'var(--secondary)' }} />
              Monitoring Plan
            </span>
          </div>
          <div className="card-body">
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {modelCard.monitoringPlan.map((item, index) => (
                <li key={index} style={{ 
                  padding: '0.75rem 0', 
                  borderBottom: index < modelCard.monitoringPlan.length - 1 ? '1px solid var(--border)' : 'none',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem'
                }}>
                  <Clock size={16} style={{ color: 'var(--secondary)', marginTop: '2px', flexShrink: 0 }} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
