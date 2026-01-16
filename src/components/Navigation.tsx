import { LayoutDashboard, FileText, BarChart3, AlertTriangle, FileCheck, Shield } from 'lucide-react';

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const tabs = [
  { id: 'summary', label: 'Executive Summary', icon: LayoutDashboard },
  { id: 'model-card', label: 'Model Card', icon: FileText },
  { id: 'performance', label: 'Performance Metrics', icon: BarChart3 },
  { id: 'risk-register', label: 'Risk Register', icon: AlertTriangle },
  { id: 'mitigations', label: 'Mitigation Actions', icon: Shield },
  { id: 'ethics', label: 'Ethical Considerations', icon: FileCheck },
];

export function Navigation({ activeTab, setActiveTab }: NavigationProps) {
  return (
    <nav className="nav">
      <div className="nav-content">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`nav-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={18} />
              {tab.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
