# ML Model Governance Dashboard

A modern React application for training machine learning models and generating comprehensive governance artifacts including model cards, risk registers, and ethical considerations.

![ML Governance Dashboard](https://img.shields.io/badge/React-18-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Vite](https://img.shields.io/badge/Vite-7-purple)

## Features

### 🚀 Upload Any Dataset
- Drag & drop CSV file upload
- Automatic column type detection (numeric/categorical)
- Data preview with validation
- Target column selection with distribution analysis

### 🤖 Train ML Models
- **Logistic Regression** - Interpretable baseline model
- **Random Forest** - Ensemble method with feature importance
- **Gradient Boosting** - High-performance ensemble
- All models run entirely in the browser - no backend required!

### 📊 Performance Metrics
- Accuracy, Precision, Recall, F1 Score, AUC-ROC
- Interactive confusion matrix
- Feature importance visualization
- Subgroup fairness analysis

### ⚠️ Dynamic Risk Register
- 8 risk categories with RPN (Risk Priority Number) scoring
- Risks calculated based on actual model performance
- Dynamic descriptions and mitigation strategies
- Sorted by priority (highest RPN first)

### ✅ Mitigation Actions
- Actionable steps for each identified risk
- Progress tracking (Completed, Automated, In Progress, Pending)
- Priority recommendations for high-risk items

### 📋 Model Card Generation
- Auto-generated model documentation
- Training data description
- Limitations based on actual performance
- Monitoring plan with baseline thresholds

### 🔍 Ethical Considerations
- Fairness & bias analysis
- Demographic parity assessment
- AI principles compliance checklist

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/Auggy212/ml-model-governance.git
cd ml-model-governance

# Install dependencies
npm install

# Start development server
npm run dev
```

### Usage

1. Open http://localhost:5173 in your browser
2. Upload a CSV file with your dataset
3. Select the target column (what to predict)
4. Choose a model type (Logistic Regression, Random Forest, or Gradient Boosting)
5. Optionally select columns for fairness subgroup analysis
6. Click "Train Model & Generate Governance Artifacts"
7. Explore the generated dashboard!

## CSV Format Requirements

Your CSV should have:
- A header row with column names
- At least 10 data rows
- A target column with at least 2 unique values (for binary classification)

Example:
```csv
age,income,education,purchased
25,50000,Bachelor,0
35,75000,Master,1
45,60000,Bachelor,0
```

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Recharts** - Data visualization
- **Lucide React** - Icons

## Project Structure

```
src/
├── components/
│   ├── DataUpload.tsx       # CSV upload & configuration
│   ├── ExecutiveSummary.tsx # Overview dashboard
│   ├── ModelCard.tsx        # Model documentation
│   ├── PerformanceMetrics.tsx # Charts & metrics
│   ├── RiskRegister.tsx     # Risk assessment table
│   ├── MitigationActions.tsx # Action items
│   └── EthicalConsiderations.tsx # Fairness analysis
├── context/
│   └── ModelContext.tsx     # Global state management
├── utils/
│   └── mlEngine.ts          # ML algorithms implementation
└── types/
    └── index.ts             # TypeScript interfaces
```

## License

MIT License - feel free to use for educational and commercial purposes.

## Author

Built with ❤️ for AI governance and responsible ML practices.
