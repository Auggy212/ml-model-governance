import { Activity, RotateCcw } from 'lucide-react';
import { useModel } from '../context/ModelContext';

export function Header() {
  const { results, reset } = useModel();

  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <div className="logo-icon">
            <Activity size={24} color="white" />
          </div>
          <h1>{results?.modelInfo.name || 'ML Governance'}</h1>
        </div>
        <div className="header-meta">
          {results && (
            <>
              <span className="version-badge">v{results.modelInfo.version}</span>
              <span className="last-updated">Updated: {results.modelInfo.lastUpdated}</span>
              <button
                onClick={reset}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem 1rem',
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  borderRadius: '8px',
                  color: '#f87171',
                  cursor: 'pointer',
                  fontSize: '0.875rem'
                }}
              >
                <RotateCcw size={16} />
                New Dataset
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
