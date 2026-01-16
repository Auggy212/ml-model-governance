import { AlertTriangle, ArrowUpDown, Shield, Lock, FileCheck, Settings } from 'lucide-react';
import { useModel } from '../context/ModelContext';

const categoryIcons: Record<string, React.ReactNode> = {
  Fairness: <Shield size={16} />,
  Performance: <ArrowUpDown size={16} />,
  Safety: <AlertTriangle size={16} />,
  Operational: <Settings size={16} />,
  Privacy: <Lock size={16} />,
  Compliance: <FileCheck size={16} />,
};

const categoryColors: Record<string, string> = {
  Fairness: '#8b5cf6',
  Performance: '#0ea5e9',
  Safety: '#ef4444',
  Operational: '#f59e0b',
  Privacy: '#10b981',
  Compliance: '#6366f1',
};

export function RiskRegister() {
  const { results } = useModel();
  
  if (!results) return null;

  const { riskRegister } = results;
  const sortedRisks = [...riskRegister].sort((a, b) => b.rpn - a.rpn);

  const getRpnClass = (rpn: number) => {
    if (rpn >= 15) return 'rpn-critical';
    if (rpn >= 10) return 'rpn-high';
    if (rpn >= 6) return 'rpn-medium';
    return 'rpn-low';
  };

  const totalRPN = sortedRisks.reduce((sum, r) => sum + r.rpn, 0);
  const avgRPN = totalRPN / sortedRisks.length;
  const criticalCount = sortedRisks.filter(r => r.rpn >= 15).length;
  const highCount = sortedRisks.filter(r => r.rpn >= 10 && r.rpn < 15).length;

  return (
    <div className="section">
      <div className="section-header">
        <div className="section-icon orange">
          <AlertTriangle size={20} />
        </div>
        <h2 className="section-title">Risk Register</h2>
      </div>

      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="metric-card purple">
          <div className="metric-label">Total Risks</div>
          <div className="metric-value">{sortedRisks.length}</div>
          <div className="metric-subtitle">Identified risks</div>
        </div>
        <div className="metric-card orange">
          <div className="metric-label">Critical Risks</div>
          <div className="metric-value">{criticalCount}</div>
          <div className="metric-subtitle">RPN ≥ 15</div>
        </div>
        <div className="metric-card blue">
          <div className="metric-label">High Risks</div>
          <div className="metric-value">{highCount}</div>
          <div className="metric-subtitle">RPN 10-14</div>
        </div>
        <div className="metric-card green">
          <div className="metric-label">Avg RPN</div>
          <div className="metric-value">{avgRPN.toFixed(1)}</div>
          <div className="metric-subtitle">Risk priority number</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <span className="card-title">RPN Calculation Formula</span>
        </div>
        <div className="card-body">
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            gap: '1rem',
            padding: '1.5rem',
            background: 'rgba(99, 102, 241, 0.05)',
            borderRadius: '12px',
            flexWrap: 'wrap'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-light)' }}>RPN</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Risk Priority Number</div>
            </div>
            <div style={{ fontSize: '2rem', color: 'var(--text-muted)' }}>=</div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--danger)' }}>Impact</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Severity (1-5)</div>
            </div>
            <div style={{ fontSize: '2rem', color: 'var(--text-muted)' }}>×</div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--warning)' }}>Likelihood</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Probability (1-5)</div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div className="rpn-badge rpn-critical" style={{ width: '32px', height: '32px', fontSize: '0.8rem' }}>15+</div>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Critical</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div className="rpn-badge rpn-high" style={{ width: '32px', height: '32px', fontSize: '0.8rem' }}>10+</div>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>High</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div className="rpn-badge rpn-medium" style={{ width: '32px', height: '32px', fontSize: '0.8rem' }}>6+</div>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Medium</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div className="rpn-badge rpn-low" style={{ width: '32px', height: '32px', fontSize: '0.8rem' }}>&lt;6</div>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Low</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Risk Register (Sorted by RPN - Highest First)</span>
          <span className="badge badge-warning">{sortedRisks.length} Risks</span>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th style={{ width: '60px' }}>ID</th>
                  <th style={{ width: '80px' }}>RPN</th>
                  <th>Risk</th>
                  <th style={{ width: '120px' }}>Category</th>
                  <th style={{ width: '80px' }}>Impact</th>
                  <th style={{ width: '100px' }}>Likelihood</th>
                  <th>Mitigation Strategy</th>
                </tr>
              </thead>
              <tbody>
                {sortedRisks.map((risk) => (
                  <tr key={risk.id}>
                    <td style={{ fontWeight: 600, color: 'var(--text-muted)' }}>{risk.id}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div className={`rpn-badge ${getRpnClass(risk.rpn)}`} style={{ width: '40px', height: '40px', fontSize: '1rem' }}>
                          {risk.rpn}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{risk.risk}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{risk.description}</div>
                    </td>
                    <td>
                      <span style={{ 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '0.5rem',
                        padding: '0.35rem 0.75rem',
                        borderRadius: '20px',
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        background: `${categoryColors[risk.category] || '#6366f1'}20`,
                        color: categoryColors[risk.category] || '#6366f1'
                      }}>
                        {categoryIcons[risk.category] || <AlertTriangle size={16} />}
                        {risk.category}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ 
                          width: '32px', 
                          height: '32px', 
                          borderRadius: '8px', 
                          background: `rgba(239, 68, 68, ${risk.impact * 0.2})`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 600,
                          color: risk.impact >= 4 ? '#f87171' : 'var(--text-secondary)'
                        }}>
                          {risk.impact}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>/5</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ 
                          width: '32px', 
                          height: '32px', 
                          borderRadius: '8px', 
                          background: `rgba(245, 158, 11, ${risk.likelihood * 0.2})`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 600,
                          color: risk.likelihood >= 4 ? '#fbbf24' : 'var(--text-secondary)'
                        }}>
                          {risk.likelihood}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>/5</span>
                      </div>
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      {risk.mitigation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
