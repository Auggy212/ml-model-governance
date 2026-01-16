import { useState, useCallback } from 'react';
import { Upload, FileSpreadsheet, Settings, Play, AlertCircle, CheckCircle } from 'lucide-react';
import type { DatasetConfig } from '../types';

interface DataUploadProps {
  onDataLoaded: (data: Record<string, unknown>[], config: DatasetConfig) => void;
  isProcessing: boolean;
}

export function DataUpload({ onDataLoaded, isProcessing }: DataUploadProps) {
  const [data, setData] = useState<Record<string, unknown>[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const [config, setConfig] = useState<DatasetConfig>({
    targetColumn: '',
    modelType: 'logistic',
    testSize: 0.2,
    categoricalColumns: [],
    subgroupColumns: []
  });
  const [error, setError] = useState<string>('');
  const [step, setStep] = useState<'upload' | 'configure'>('upload');

  const parseCSV = (text: string): Record<string, unknown>[] => {
    const lines = text.trim().split(/\r?\n/);
    if (lines.length < 2) throw new Error('CSV must have at least a header and one data row');
    
    // Parse header - handle quoted headers
    const parseRow = (line: string): string[] => {
      const result: string[] = [];
      let current = '';
      let inQuotes = false;
      
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current.trim());
      return result;
    };
    
    const headers = parseRow(lines[0]).map(h => h.replace(/^["']|["']$/g, '').trim());
    
    // Check for empty headers
    if (headers.some(h => !h)) {
      throw new Error('CSV has empty column headers. Please ensure all columns have names.');
    }
    
    const data: Record<string, unknown>[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue; // Skip empty lines
      
      const values = parseRow(line);
      const row: Record<string, unknown> = {};
      
      headers.forEach((header, j) => {
        let value: string | number = values[j]?.replace(/^["']|["']$/g, '').trim() ?? '';
        
        // Try to convert to number
        if (value !== '') {
          const num = Number(value);
          if (!isNaN(num)) {
            row[header] = num;
          } else {
            row[header] = value;
          }
        } else {
          row[header] = value;
        }
      });
      
      // Only add row if it has at least one non-empty value
      if (Object.values(row).some(v => v !== '')) {
        data.push(row);
      }
    }
    
    return data;
  };

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsedData = parseCSV(text);
        
        if (parsedData.length === 0) {
          throw new Error('No valid data rows found');
        }

        const cols = Object.keys(parsedData[0]);
        setData(parsedData);
        setColumns(cols);
        setConfig(prev => ({ ...prev, targetColumn: cols[cols.length - 1] }));
        setStep('configure');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to parse CSV file');
      }
    };
    reader.onerror = () => setError('Failed to read file');
    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.csv')) {
      const input = document.createElement('input');
      input.type = 'file';
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);
      input.files = dataTransfer.files;
      handleFileUpload({ target: input } as React.ChangeEvent<HTMLInputElement>);
    } else {
      setError('Please upload a CSV file');
    }
  }, [handleFileUpload]);

  const detectColumnType = (col: string): 'numeric' | 'categorical' => {
    const values = data.slice(0, 100).map(row => row[col]);
    const numericCount = values.filter(v => typeof v === 'number').length;
    const uniqueCount = new Set(values.map(String)).size;
    
    if (numericCount > values.length * 0.8 && uniqueCount > 10) {
      return 'numeric';
    }
    return 'categorical';
  };

  const handleTrain = () => {
    if (!config.targetColumn) {
      setError('Please select a target column');
      return;
    }
    
    // Validate target column has values
    const targetValues = data.map(row => row[config.targetColumn]).filter(v => v !== undefined && v !== null && v !== '');
    const uniqueTargets = [...new Set(targetValues)];
    
    if (uniqueTargets.length < 2) {
      setError(`Target column "${config.targetColumn}" must have at least 2 unique values. Found ${uniqueTargets.length} unique value(s): ${uniqueTargets.slice(0, 5).join(', ')}`);
      return;
    }
    
    // Auto-detect categorical columns if not set
    const finalConfig = { ...config };
    if (finalConfig.categoricalColumns.length === 0) {
      finalConfig.categoricalColumns = columns
        .filter(col => col !== config.targetColumn && detectColumnType(col) === 'categorical');
    }
    
    setError('');
    onDataLoaded(data, finalConfig);
  };

  const getTargetStats = () => {
    if (!config.targetColumn || data.length === 0) return null;
    const values = data.map(row => row[config.targetColumn]).filter(v => v !== undefined && v !== null && v !== '');
    const uniqueValues = [...new Set(values)];
    const valueCounts: Record<string, number> = {};
    values.forEach(v => {
      const key = String(v);
      valueCounts[key] = (valueCounts[key] || 0) + 1;
    });
    return { uniqueValues, valueCounts, total: values.length };
  };

  const toggleCategorical = (col: string) => {
    setConfig(prev => ({
      ...prev,
      categoricalColumns: prev.categoricalColumns.includes(col)
        ? prev.categoricalColumns.filter(c => c !== col)
        : [...prev.categoricalColumns, col]
    }));
  };

  const toggleSubgroup = (col: string) => {
    setConfig(prev => ({
      ...prev,
      subgroupColumns: prev.subgroupColumns.includes(col)
        ? prev.subgroupColumns.filter(c => c !== col)
        : [...prev.subgroupColumns, col]
    }));
  };

  if (step === 'upload') {
    return (
      <div className="section">
        <div style={{ 
          maxWidth: '800px', 
          margin: '4rem auto',
          textAlign: 'center'
        }}>
          <div style={{ marginBottom: '2rem' }}>
            <div style={{
              width: '80px',
              height: '80px',
              margin: '0 auto 1.5rem',
              background: 'var(--gradient-1)',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 32px rgba(99, 102, 241, 0.3)'
            }}>
              <FileSpreadsheet size={40} color="white" />
            </div>
            <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Upload Your Dataset</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
              Upload a CSV file to train a model and generate governance artifacts
            </p>
          </div>

          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            style={{
              border: '2px dashed var(--border)',
              borderRadius: '16px',
              padding: '3rem',
              background: 'var(--bg-card)',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onClick={() => document.getElementById('file-input')?.click()}
          >
            <input
              id="file-input"
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
            <Upload size={48} style={{ color: 'var(--primary-light)', marginBottom: '1rem' }} />
            <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>
              Drag and drop your CSV file here
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              or click to browse
            </p>
          </div>

          {error && (
            <div style={{
              marginTop: '1rem',
              padding: '1rem',
              background: 'rgba(239, 68, 68, 0.1)',
              borderRadius: '8px',
              color: 'var(--danger)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              justifyContent: 'center'
            }}>
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <div style={{ marginTop: '2rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            <p>Supported format: CSV with headers</p>
            <p>The last column will be used as the default target variable</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="section-header">
        <div className="section-icon purple">
          <Settings size={20} />
        </div>
        <h2 className="section-title">Configure Model Training</h2>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Dataset Info</span>
            <span className="badge badge-success">
              <CheckCircle size={14} style={{ marginRight: '0.25rem' }} />
              Loaded
            </span>
          </div>
          <div className="card-body">
            <div className="info-grid">
              <div className="info-item">
                <div className="info-label">File Name</div>
                <div className="info-value">{fileName}</div>
              </div>
              <div className="info-item">
                <div className="info-label">Rows</div>
                <div className="info-value">{data.length.toLocaleString()}</div>
              </div>
              <div className="info-item">
                <div className="info-label">Columns</div>
                <div className="info-value">{columns.length}</div>
              </div>
              <div className="info-item">
                <div className="info-label">Features</div>
                <div className="info-value">{columns.length - 1}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Model Settings</span>
          </div>
          <div className="card-body">
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                Target Column (what to predict)
              </label>
              <select
                value={config.targetColumn}
                onChange={(e) => setConfig(prev => ({ ...prev, targetColumn: e.target.value }))}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  background: 'var(--bg-dark)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)',
                  fontSize: '0.95rem'
                }}
              >
                {columns.map(col => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </select>
              {(() => {
                const stats = getTargetStats();
                if (!stats) return null;
                const isValid = stats.uniqueValues.length >= 2;
                return (
                  <div style={{
                    marginTop: '0.75rem',
                    padding: '0.75rem',
                    background: isValid ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    borderRadius: '8px',
                    fontSize: '0.8rem'
                  }}>
                    <div style={{ color: isValid ? 'var(--success)' : 'var(--danger)', fontWeight: 500, marginBottom: '0.25rem' }}>
                      {isValid ? '✓ Valid target column' : '✗ Invalid target column'}
                    </div>
                    <div style={{ color: 'var(--text-secondary)' }}>
                      {stats.uniqueValues.length} unique values: {stats.uniqueValues.slice(0, 5).map(v => `"${v}"`).join(', ')}
                      {stats.uniqueValues.length > 5 && '...'}
                    </div>
                    <div style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      Distribution: {Object.entries(stats.valueCounts).slice(0, 3).map(([k, v]) => `${k}: ${v}`).join(', ')}
                    </div>
                  </div>
                );
              })()}
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                Model Type
              </label>
              <select
                value={config.modelType}
                onChange={(e) => setConfig(prev => ({ ...prev, modelType: e.target.value as DatasetConfig['modelType'] }))}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  background: 'var(--bg-dark)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)',
                  fontSize: '0.95rem'
                }}
              >
                <option value="logistic">Logistic Regression</option>
                <option value="randomForest">Random Forest</option>
                <option value="gradientBoosting">Gradient Boosting</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                Test Size: {(config.testSize * 100).toFixed(0)}%
              </label>
              <input
                type="range"
                min="0.1"
                max="0.4"
                step="0.05"
                value={config.testSize}
                onChange={(e) => setConfig(prev => ({ ...prev, testSize: parseFloat(e.target.value) }))}
                style={{ width: '100%' }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-header">
          <span className="card-title">Data Preview (First 5 Rows)</span>
        </div>
        <div className="card-body">
          <div className="table-container" style={{ maxHeight: '300px', overflow: 'auto' }}>
            <table>
              <thead>
                <tr>
                  {columns.map(col => (
                    <th key={col} style={{ 
                      background: col === config.targetColumn ? 'rgba(99, 102, 241, 0.2)' : undefined,
                      color: col === config.targetColumn ? 'var(--primary-light)' : undefined
                    }}>
                      {col}
                      {col === config.targetColumn && ' (Target)'}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.slice(0, 5).map((row, i) => (
                  <tr key={i}>
                    {columns.map(col => (
                      <td key={col} style={{
                        background: col === config.targetColumn ? 'rgba(99, 102, 241, 0.05)' : undefined,
                        fontWeight: col === config.targetColumn ? 600 : undefined
                      }}>
                        {String(row[col] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="card-header">
          <span className="card-title">Column Configuration</span>
        </div>
        <div className="card-body">
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>
            Select categorical columns and columns for subgroup fairness analysis
          </p>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Column</th>
                  <th>Sample Values</th>
                  <th>Detected Type</th>
                  <th>Categorical</th>
                  <th>Fairness Subgroup</th>
                </tr>
              </thead>
              <tbody>
                {columns.filter(col => col !== config.targetColumn).map(col => {
                  const samples = data.slice(0, 3).map(row => String(row[col])).join(', ');
                  const detectedType = detectColumnType(col);
                  return (
                    <tr key={col}>
                      <td style={{ fontWeight: 500 }}>{col}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{samples}</td>
                      <td>
                        <span className={`badge ${detectedType === 'categorical' ? 'badge-info' : 'badge-success'}`}>
                          {detectedType}
                        </span>
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          checked={config.categoricalColumns.includes(col)}
                          onChange={() => toggleCategorical(col)}
                          style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                        />
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          checked={config.subgroupColumns.includes(col)}
                          onChange={() => toggleSubgroup(col)}
                          style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {error && (
        <div style={{
          marginTop: '1rem',
          padding: '1rem',
          background: 'rgba(239, 68, 68, 0.1)',
          borderRadius: '8px',
          color: 'var(--danger)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
        <button
          onClick={() => {
            setStep('upload');
            setData([]);
            setColumns([]);
            setFileName('');
            setError('');
          }}
          style={{
            padding: '0.75rem 1.5rem',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            fontSize: '0.95rem'
          }}
        >
          Upload Different File
        </button>
        <button
          onClick={handleTrain}
          disabled={isProcessing}
          style={{
            flex: 1,
            padding: '0.75rem 1.5rem',
            background: isProcessing ? 'var(--bg-card)' : 'var(--gradient-1)',
            border: 'none',
            borderRadius: '8px',
            color: 'white',
            cursor: isProcessing ? 'not-allowed' : 'pointer',
            fontSize: '0.95rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}
        >
          {isProcessing ? (
            <>Processing...</>
          ) : (
            <>
              <Play size={18} />
              Train Model & Generate Governance Artifacts
            </>
          )}
        </button>
      </div>
    </div>
  );
}
