import { BarChart3, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend } from 'recharts';
import { useModel } from '../context/ModelContext';

export function PerformanceMetrics() {
  const { results } = useModel();
  
  if (!results) return null;

  const { performanceMetrics, confusionMatrix, subgroupPerformance, featureImportance } = results;

  const metricsData = [
    { name: 'Accuracy', value: performanceMetrics.accuracy * 100, fill: '#10b981' },
    { name: 'Precision', value: performanceMetrics.precision * 100, fill: '#6366f1' },
    { name: 'Recall', value: performanceMetrics.recall * 100, fill: '#0ea5e9' },
    { name: 'F1 Score', value: performanceMetrics.f1Score * 100, fill: '#f59e0b' },
    { name: 'AUC-ROC', value: performanceMetrics.auc * 100, fill: '#8b5cf6' },
    { name: 'Specificity', value: performanceMetrics.specificity * 100, fill: '#ec4899' },
  ];

  const radarData = subgroupPerformance.length > 0 ? subgroupPerformance.map(sg => ({
    group: sg.group.length > 15 ? sg.group.substring(0, 15) + '...' : sg.group,
    Accuracy: sg.accuracy * 100,
    Precision: sg.precision * 100,
    Recall: sg.recall * 100,
    F1: sg.f1 * 100,
  })) : [];

  const totalTestSamples = confusionMatrix.truePositive + confusionMatrix.trueNegative + 
                          confusionMatrix.falsePositive + confusionMatrix.falseNegative;

  return (
    <div className="section">
      <div className="section-header">
        <div className="section-icon blue">
          <BarChart3 size={20} />
        </div>
        <h2 className="section-title">Performance Metrics</h2>
      </div>

      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="metric-card purple">
          <div className="metric-label">Accuracy</div>
          <div className="metric-value">{(performanceMetrics.accuracy * 100).toFixed(1)}%</div>
          <div className="progress-bar" style={{ marginTop: '0.75rem' }}>
            <div className="progress-fill purple" style={{ width: `${performanceMetrics.accuracy * 100}%` }}></div>
          </div>
        </div>
        <div className="metric-card blue">
          <div className="metric-label">Precision</div>
          <div className="metric-value">{(performanceMetrics.precision * 100).toFixed(1)}%</div>
          <div className="progress-bar" style={{ marginTop: '0.75rem' }}>
            <div className="progress-fill blue" style={{ width: `${performanceMetrics.precision * 100}%` }}></div>
          </div>
        </div>
        <div className="metric-card green">
          <div className="metric-label">Recall</div>
          <div className="metric-value">{(performanceMetrics.recall * 100).toFixed(1)}%</div>
          <div className="progress-bar" style={{ marginTop: '0.75rem' }}>
            <div className="progress-fill green" style={{ width: `${performanceMetrics.recall * 100}%` }}></div>
          </div>
        </div>
        <div className="metric-card orange">
          <div className="metric-label">F1 Score</div>
          <div className="metric-value">{(performanceMetrics.f1Score * 100).toFixed(1)}%</div>
          <div className="progress-bar" style={{ marginTop: '0.75rem' }}>
            <div className="progress-fill orange" style={{ width: `${performanceMetrics.f1Score * 100}%` }}></div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Confusion Matrix</span>
            <span className="badge badge-info">{totalTestSamples} Test Samples</span>
          </div>
          <div className="card-body">
            <div className="confusion-matrix">
              <div className="cm-cell cm-header"></div>
              <div className="cm-cell cm-header">Predicted Positive</div>
              <div className="cm-cell cm-header">Predicted Negative</div>
              
              <div className="cm-cell cm-label">Actual Positive</div>
              <div className="cm-cell cm-tp">
                <div>{confusionMatrix.truePositive}</div>
                <div style={{ fontSize: '0.7rem', marginTop: '0.25rem' }}>True Positive</div>
              </div>
              <div className="cm-cell cm-fn">
                <div>{confusionMatrix.falseNegative}</div>
                <div style={{ fontSize: '0.7rem', marginTop: '0.25rem' }}>False Negative</div>
              </div>
              
              <div className="cm-cell cm-label">Actual Negative</div>
              <div className="cm-cell cm-fp">
                <div>{confusionMatrix.falsePositive}</div>
                <div style={{ fontSize: '0.7rem', marginTop: '0.25rem' }}>False Positive</div>
              </div>
              <div className="cm-cell cm-tn">
                <div>{confusionMatrix.trueNegative}</div>
                <div style={{ fontSize: '0.7rem', marginTop: '0.25rem' }}>True Negative</div>
              </div>
            </div>
            <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(99, 102, 241, 0.05)', borderRadius: '8px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', fontSize: '0.875rem' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Sensitivity (TPR): </span>
                  <span style={{ fontWeight: 600, color: 'var(--success)' }}>
                    {((confusionMatrix.truePositive / (confusionMatrix.truePositive + confusionMatrix.falseNegative)) * 100 || 0).toFixed(1)}%
                  </span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Specificity (TNR): </span>
                  <span style={{ fontWeight: 600, color: 'var(--secondary)' }}>
                    {((confusionMatrix.trueNegative / (confusionMatrix.trueNegative + confusionMatrix.falsePositive)) * 100 || 0).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">All Metrics Overview</span>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metricsData} layout="vertical" margin={{ left: 20, right: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis type="number" domain={[0, 100]} stroke="#64748b" />
                  <YAxis dataKey="name" type="category" stroke="#64748b" width={80} />
                  <Tooltip 
                    contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    formatter={(value) => [`${Number(value).toFixed(1)}%`, 'Score']}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {subgroupPerformance.length > 0 && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <div className="card-header">
            <span className="card-title">
              <TrendingUp size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
              Subgroup Performance Analysis (Fairness)
            </span>
          </div>
          <div className="card-body">
            <div className="grid-2">
              <div>
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Subgroup</th>
                        <th>Samples</th>
                        <th>Accuracy</th>
                        <th>Precision</th>
                        <th>Recall</th>
                        <th>F1</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subgroupPerformance.map((sg) => (
                        <tr key={sg.group}>
                          <td style={{ fontWeight: 500 }}>{sg.group}</td>
                          <td>{sg.samples}</td>
                          <td>
                            <span style={{ color: sg.accuracy >= 0.85 ? 'var(--success)' : sg.accuracy >= 0.7 ? 'var(--warning)' : 'var(--danger)' }}>
                              {(sg.accuracy * 100).toFixed(1)}%
                            </span>
                          </td>
                          <td>{(sg.precision * 100).toFixed(1)}%</td>
                          <td>{(sg.recall * 100).toFixed(1)}%</td>
                          <td>{(sg.f1 * 100).toFixed(1)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {subgroupPerformance.length > 1 && (
                  <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '8px', borderLeft: '3px solid var(--warning)' }}>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      <strong style={{ color: 'var(--warning)' }}>Fairness Note:</strong> Max accuracy gap between subgroups: {' '}
                      {((Math.max(...subgroupPerformance.map(s => s.accuracy)) - Math.min(...subgroupPerformance.map(s => s.accuracy))) * 100).toFixed(1)}%
                    </div>
                  </div>
                )}
              </div>
              {radarData.length > 1 && (
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#334155" />
                      <PolarAngleAxis dataKey="group" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#64748b" />
                      <Radar name="Accuracy" dataKey="Accuracy" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
                      <Radar name="F1 Score" dataKey="F1" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                      <Legend />
                      <Tooltip 
                        contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                        formatter={(value) => `${Number(value).toFixed(1)}%`}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {featureImportance.length > 0 && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <div className="card-header">
            <span className="card-title">Feature Importance</span>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={featureImportance} layout="vertical" margin={{ left: 120, right: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis type="number" domain={[0, 'auto']} stroke="#64748b" tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
                  <YAxis dataKey="feature" type="category" stroke="#64748b" width={110} tick={{ fontSize: 12 }} />
                  <Tooltip 
                    contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    formatter={(value) => [`${(Number(value) * 100).toFixed(1)}%`, 'Importance']}
                  />
                  <Bar dataKey="importance" fill="#6366f1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
