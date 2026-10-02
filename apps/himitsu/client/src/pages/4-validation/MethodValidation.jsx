import { useState } from 'react';
import { Shield, Calculator, CheckCircle, XCircle, AlertTriangle, TrendingUp, Target, Percent } from 'lucide-react';
import { useFormulaPanel } from '../../hooks/useFormulaPanel';
import { toast } from 'react-toastify';
import { Line, Scatter } from 'react-chartjs-2';

const MethodValidation = () => {
  const { showFormulas } = useFormulaPanel();
  
  // Abas de parâmetros
  const [activeTab, setActiveTab] = useState('linearity');
  
  // Dados de Linearidade
  const [linearityData, setLinearityData] = useState([
    { concentration: '', response: '' },
    { concentration: '', response: '' },
    { concentration: '', response: '' },
    { concentration: '', response: '' },
    { concentration: '', response: '' },
  ]);
  
  // Dados de Precisão (Repetibilidade)
  const [precisionData, setPrecisionData] = useState({
    level: '100', // % do teor declarado
    values: ['', '', '', '', '', ''],
  });
  
  // Dados de Exatidão (Recuperação)
  const [accuracyData, setAccuracyData] = useState([
    { level: '80', added: '', found: '' },
    { level: '100', added: '', found: '' },
    { level: '120', added: '', found: '' },
  ]);
  
  // Limites de Detecção e Quantificação
  const [limitsData, setLimitsData] = useState({
    slope: '',
    intercept: '',
    stdBlank: '',
  });
  
  // Critérios de aceitação
  const [criteria, setCriteria] = useState({
    rMin: '0.99',
    cvMax: '5.0',
    recoveryMin: '98',
    recoveryMax: '102',
  });
  
  // Resultados
  const [results, setResults] = useState(null);

  // Adicionar ponto de linearidade
  const addLinearityPoint = () => {
    setLinearityData([...linearityData, { concentration: '', response: '' }]);
  };

  // Calcular Linearidade
  const calculateLinearity = () => {
    const validPoints = linearityData.filter(p => 
      p.concentration !== '' && p.response !== '' &&
      !isNaN(parseFloat(p.concentration)) && !isNaN(parseFloat(p.response))
    );

    if (validPoints.length < 5) {
      toast.error('Mínimo de 5 pontos para linearidade');
      return null;
    }

    const x = validPoints.map(p => parseFloat(p.concentration));
    const y = validPoints.map(p => parseFloat(p.response));
    const n = x.length;

    // Regressão linear (y = ax + b)
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((acc, xi, i) => acc + xi * y[i], 0);
    const sumX2 = x.reduce((acc, xi) => acc + xi * xi, 0);
    const sumY2 = y.reduce((acc, yi) => acc + yi * yi, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Coeficiente de correlação (r)
    const r = (n * sumXY - sumX * sumY) / 
              Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

    // Coeficiente de determinação (r²)
    const r2 = r * r;

    // Valores preditos e resíduos
    const predicted = x.map(xi => slope * xi + intercept);
    const residuals = y.map((yi, i) => yi - predicted[i]);

    // Desvio padrão dos resíduos
    const ssRes = residuals.reduce((acc, res) => acc + res * res, 0);
    const stdRes = Math.sqrt(ssRes / (n - 2));

    // Verificar critério
    const rMin = parseFloat(criteria.rMin);
    const passLinearity = Math.abs(r) >= rMin;

    return {
      n,
      slope: slope.toFixed(6),
      intercept: intercept.toFixed(6),
      r: r.toFixed(6),
      r2: r2.toFixed(6),
      stdRes: stdRes.toFixed(4),
      equation: `y = ${slope.toFixed(4)}x + ${intercept.toFixed(4)}`,
      pass: passLinearity,
      points: validPoints.map((p, i) => ({
        x: x[i],
        y: y[i],
        predicted: predicted[i],
        residual: residuals[i].toFixed(4),
      })),
    };
  };

  // Calcular Precisão
  const calculatePrecision = () => {
    const values = precisionData.values
      .filter(v => v !== '' && !isNaN(parseFloat(v)))
      .map(v => parseFloat(v));

    if (values.length < 6) {
      toast.error('Mínimo de 6 determinações para precisão');
      return null;
    }

    const n = values.length;
    const mean = values.reduce((a, b) => a + b, 0) / n;
    const std = Math.sqrt(values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / (n - 1));
    const cv = (std / mean) * 100;

    const cvMax = parseFloat(criteria.cvMax);
    const passPrecision = cv <= cvMax;

    return {
      n,
      mean: mean.toFixed(4),
      std: std.toFixed(4),
      cv: cv.toFixed(2),
      pass: passPrecision,
      values,
    };
  };

  // Calcular Exatidão (Recuperação)
  const calculateAccuracy = () => {
    const validLevels = accuracyData.filter(l => 
      l.added !== '' && l.found !== '' &&
      !isNaN(parseFloat(l.added)) && !isNaN(parseFloat(l.found))
    );

    if (validLevels.length < 3) {
      toast.error('Mínimo de 3 níveis de concentração');
      return null;
    }

    const recoveries = validLevels.map(l => {
      const added = parseFloat(l.added);
      const found = parseFloat(l.found);
      const recovery = (found / added) * 100;
      return {
        level: l.level,
        added,
        found,
        recovery: recovery.toFixed(2),
      };
    });

    const avgRecovery = recoveries.reduce((acc, r) => acc + parseFloat(r.recovery), 0) / recoveries.length;
    
    const recMin = parseFloat(criteria.recoveryMin);
    const recMax = parseFloat(criteria.recoveryMax);
    const passAccuracy = recoveries.every(r => {
      const rec = parseFloat(r.recovery);
      return rec >= recMin && rec <= recMax;
    });

    return {
      recoveries,
      avgRecovery: avgRecovery.toFixed(2),
      pass: passAccuracy,
    };
  };

  // Calcular LD e LQ
  const calculateLimits = () => {
    const slope = parseFloat(limitsData.slope);
    const stdBlank = parseFloat(limitsData.stdBlank);

    if (isNaN(slope) || isNaN(stdBlank) || slope === 0) {
      toast.error('Informe o coeficiente angular e o desvio padrão');
      return null;
    }

    const ld = (3.3 * stdBlank) / slope;
    const lq = (10 * stdBlank) / slope;

    return {
      ld: ld.toFixed(4),
      lq: lq.toFixed(4),
      slope: slope.toFixed(4),
      stdBlank: stdBlank.toFixed(4),
    };
  };

  // Executar validação completa
  const runValidation = () => {
    const linearity = calculateLinearity();
    const precision = calculatePrecision();
    const accuracy = calculateAccuracy();
    const limits = calculateLimits();

    const allResults = {
      linearity,
      precision,
      accuracy,
      limits,
      overallPass: 
        (linearity?.pass ?? true) && 
        (precision?.pass ?? true) && 
        (accuracy?.pass ?? true),
    };

    setResults(allResults);
    toast.success('Validação concluída');
  };

  const showFormulasPanel = () => {
    const formulas = [
      {
        label: 'Coeficiente de Correlação',
        latex: 'r = \\frac{n\\sum xy - \\sum x \\sum y}{\\sqrt{(n\\sum x^2 - (\\sum x)^2)(n\\sum y^2 - (\\sum y)^2)}}',
        description: 'r ≥ 0.99 para linearidade',
      },
      {
        label: 'Equação da Reta',
        latex: 'y = ax + b',
        description: 'a = coeficiente angular, b = intercepto',
      },
      {
        label: 'Coeficiente de Variação',
        latex: 'CV\\% = \\frac{s}{\\bar{x}} \\times 100',
        description: 'CV% ≤ 5% para precisão',
      },
      {
        label: 'Recuperação',
        latex: 'Recuperação\\% = \\frac{Encontrado}{Adicionado} \\times 100',
        description: '98-102% para teor',
      },
      {
        label: 'Limite de Detecção',
        latex: 'LD = \\frac{3.3 \\times \\sigma}{S}',
        description: 'σ = desvio padrão, S = coef. angular',
      },
      {
        label: 'Limite de Quantificação',
        latex: 'LQ = \\frac{10 \\times \\sigma}{S}',
        description: 'σ = desvio padrão, S = coef. angular',
      },
      {
        label: 'Desvio Padrão Relativo',
        latex: 'DPR = \\frac{s}{\\bar{x}} \\times 100',
        description: 'Mesmo que CV%',
      },
    ];

    showFormulas(formulas, 'Validação RDC 166 - Fórmulas');
  };

  const tabs = [
    { id: 'linearity', label: 'Linearidade', icon: TrendingUp },
    { id: 'precision', label: 'Precisão', icon: Target },
    { id: 'accuracy', label: 'Exatidão', icon: Percent },
    { id: 'limits', label: 'LD/LQ', icon: AlertTriangle },
  ];

  // Gráfico de linearidade
  const linearityChartData = results?.linearity ? {
    datasets: [
      {
        label: 'Pontos experimentais',
        data: results.linearity.points.map(p => ({ x: p.x, y: p.y })),
        backgroundColor: 'rgb(139, 92, 246)',
        pointRadius: 6,
      },
      {
        label: 'Linha de regressão',
        data: [
          { x: Math.min(...results.linearity.points.map(p => p.x)), 
            y: parseFloat(results.linearity.slope) * Math.min(...results.linearity.points.map(p => p.x)) + parseFloat(results.linearity.intercept) },
          { x: Math.max(...results.linearity.points.map(p => p.x)), 
            y: parseFloat(results.linearity.slope) * Math.max(...results.linearity.points.map(p => p.x)) + parseFloat(results.linearity.intercept) },
        ],
        type: 'line',
        borderColor: 'rgb(234, 179, 8)',
        borderWidth: 2,
        pointRadius: 0,
        fill: false,
      },
    ],
  } : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="lab-page-title">
            <Shield className="w-6 h-6 text-amber-500" />
            Validação de Métodos - RDC 166
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Parâmetros de validação conforme ANVISA RDC 166/2017
          </p>
        </div>
        <button onClick={showFormulasPanel} className="lab-btn-secondary flex items-center gap-2">
          <Calculator className="w-4 h-4" />
          Ver Fórmulas
        </button>
      </div>

      {/* Critérios de Aceitação */}
      <div className="lab-card">
        <h2 className="lab-section-title">Critérios de Aceitação</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="lab-label">r mínimo (linearidade)</label>
            <input
              type="number"
              value={criteria.rMin}
              onChange={(e) => setCriteria({ ...criteria, rMin: e.target.value })}
              step="0.001"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">CV% máximo (precisão)</label>
            <input
              type="number"
              value={criteria.cvMax}
              onChange={(e) => setCriteria({ ...criteria, cvMax: e.target.value })}
              step="0.1"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Recuperação mínima (%)</label>
            <input
              type="number"
              value={criteria.recoveryMin}
              onChange={(e) => setCriteria({ ...criteria, recoveryMin: e.target.value })}
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Recuperação máxima (%)</label>
            <input
              type="number"
              value={criteria.recoveryMax}
              onChange={(e) => setCriteria({ ...criteria, recoveryMax: e.target.value })}
              className="lab-input"
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[var(--border-light)]">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-[var(--color-purple)] text-[var(--color-purple)]'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="lab-card">
        {/* Linearidade */}
        {activeTab === 'linearity' && (
          <div>
            <h2 className="lab-section-title">Linearidade (5+ níveis)</h2>
            <p className="text-sm text-[var(--text-tertiary)] mb-4">
              Demonstrar proporcionalidade entre resposta e concentração
            </p>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              {linearityData.map((point, index) => (
                <div key={index} className="flex gap-2">
                  <div className="flex-1">
                    <label className="lab-label text-xs">Conc. {index + 1}</label>
                    <input
                      type="number"
                      value={point.concentration}
                      onChange={(e) => {
                        const updated = [...linearityData];
                        updated[index].concentration = e.target.value;
                        setLinearityData(updated);
                      }}
                      placeholder="µg/mL"
                      className="lab-input"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="lab-label text-xs">Resposta {index + 1}</label>
                    <input
                      type="number"
                      value={point.response}
                      onChange={(e) => {
                        const updated = [...linearityData];
                        updated[index].response = e.target.value;
                        setLinearityData(updated);
                      }}
                      placeholder="Área"
                      className="lab-input"
                    />
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={addLinearityPoint}
              className="text-sm text-[var(--color-purple)] hover:underline"
            >
              + Adicionar ponto
            </button>
          </div>
        )}

        {/* Precisão */}
        {activeTab === 'precision' && (
          <div>
            <h2 className="lab-section-title">Precisão (Repetibilidade)</h2>
            <p className="text-sm text-[var(--text-tertiary)] mb-4">
              6 determinações a {precisionData.level}% do teor declarado
            </p>
            
            <div className="mb-4">
              <label className="lab-label">Nível de concentração (%)</label>
              <input
                type="number"
                value={precisionData.level}
                onChange={(e) => setPrecisionData({ ...precisionData, level: e.target.value })}
                className="lab-input w-32"
              />
            </div>
            
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
              {precisionData.values.map((value, index) => (
                <div key={index}>
                  <label className="lab-label text-xs">Det. {index + 1}</label>
                  <input
                    type="number"
                    value={value}
                    onChange={(e) => {
                      const updated = [...precisionData.values];
                      updated[index] = e.target.value;
                      setPrecisionData({ ...precisionData, values: updated });
                    }}
                    placeholder="Teor"
                    className="lab-input"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Exatidão */}
        {activeTab === 'accuracy' && (
          <div>
            <h2 className="lab-section-title">Exatidão (Recuperação)</h2>
            <p className="text-sm text-[var(--text-tertiary)] mb-4">
              3 níveis de concentração (80%, 100%, 120%)
            </p>
            
            <div className="space-y-4">
              {accuracyData.map((level, index) => (
                <div key={index} className="flex items-center gap-4 p-3 rounded bg-[var(--bg-secondary)]">
                  <span className="font-medium w-16">{level.level}%</span>
                  <div className="flex-1">
                    <label className="lab-label text-xs">Adicionado</label>
                    <input
                      type="number"
                      value={level.added}
                      onChange={(e) => {
                        const updated = [...accuracyData];
                        updated[index].added = e.target.value;
                        setAccuracyData(updated);
                      }}
                      placeholder="Conc. adicionada"
                      className="lab-input"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="lab-label text-xs">Encontrado</label>
                    <input
                      type="number"
                      value={level.found}
                      onChange={(e) => {
                        const updated = [...accuracyData];
                        updated[index].found = e.target.value;
                        setAccuracyData(updated);
                      }}
                      placeholder="Conc. encontrada"
                      className="lab-input"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LD/LQ */}
        {activeTab === 'limits' && (
          <div>
            <h2 className="lab-section-title">Limite de Detecção e Quantificação</h2>
            <p className="text-sm text-[var(--text-tertiary)] mb-4">
              Baseado no desvio padrão do branco e coeficiente angular
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="lab-label">Coeficiente Angular (S)</label>
                <input
                  type="number"
                  value={limitsData.slope}
                  onChange={(e) => setLimitsData({ ...limitsData, slope: e.target.value })}
                  placeholder="Da curva de calibração"
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">Intercepto (b)</label>
                <input
                  type="number"
                  value={limitsData.intercept}
                  onChange={(e) => setLimitsData({ ...limitsData, intercept: e.target.value })}
                  placeholder="Opcional"
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">Desvio Padrão (σ)</label>
                <input
                  type="number"
                  value={limitsData.stdBlank}
                  onChange={(e) => setLimitsData({ ...limitsData, stdBlank: e.target.value })}
                  placeholder="Do branco ou resíduo"
                  className="lab-input"
                />
              </div>
            </div>
            
            <div className="mt-4 p-4 rounded bg-[var(--bg-secondary)]">
              <p className="text-sm">
                <strong>LD</strong> = 3.3 × σ / S (menor concentração detectável)
              </p>
              <p className="text-sm mt-1">
                <strong>LQ</strong> = 10 × σ / S (menor concentração quantificável)
              </p>
            </div>
          </div>
        )}

        <button
          onClick={runValidation}
          className="lab-btn-primary w-full mt-6 flex items-center justify-center gap-2"
        >
          <Shield className="w-4 h-4" />
          Executar Validação
        </button>
      </div>

      {/* Resultados */}
      {results && (
        <div className="lab-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="lab-section-title mb-0">Resultados da Validação</h2>
            <div className={`px-4 py-2 rounded-full text-sm font-medium ${
              results.overallPass 
                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
            }`}>
              {results.overallPass ? '✓ MÉTODO VALIDADO' : '✗ NÃO CONFORME'}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Linearidade */}
            {results.linearity && (
              <div className={`p-4 rounded-lg border-2 ${
                results.linearity.pass ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-red-500 bg-red-50 dark:bg-red-900/20'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Linearidade</span>
                  {results.linearity.pass ? 
                    <CheckCircle className="w-5 h-5 text-green-500" /> : 
                    <XCircle className="w-5 h-5 text-red-500" />}
                </div>
                <p className="text-2xl font-bold">r = {results.linearity.r}</p>
                <p className="text-sm text-[var(--text-tertiary)]">r² = {results.linearity.r2}</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-1">{results.linearity.equation}</p>
                <p className="text-xs text-[var(--text-tertiary)]">n = {results.linearity.n} pontos</p>
              </div>
            )}

            {/* Precisão */}
            {results.precision && (
              <div className={`p-4 rounded-lg border-2 ${
                results.precision.pass ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-red-500 bg-red-50 dark:bg-red-900/20'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Precisão</span>
                  {results.precision.pass ? 
                    <CheckCircle className="w-5 h-5 text-green-500" /> : 
                    <XCircle className="w-5 h-5 text-red-500" />}
                </div>
                <p className="text-2xl font-bold">CV = {results.precision.cv}%</p>
                <p className="text-sm text-[var(--text-tertiary)]">Média: {results.precision.mean}</p>
                <p className="text-xs text-[var(--text-tertiary)]">DP: {results.precision.std}</p>
                <p className="text-xs text-[var(--text-tertiary)]">n = {results.precision.n}</p>
              </div>
            )}

            {/* Exatidão */}
            {results.accuracy && (
              <div className={`p-4 rounded-lg border-2 ${
                results.accuracy.pass ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-red-500 bg-red-50 dark:bg-red-900/20'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Exatidão</span>
                  {results.accuracy.pass ? 
                    <CheckCircle className="w-5 h-5 text-green-500" /> : 
                    <XCircle className="w-5 h-5 text-red-500" />}
                </div>
                <p className="text-2xl font-bold">{results.accuracy.avgRecovery}%</p>
                <p className="text-sm text-[var(--text-tertiary)]">Recuperação média</p>
                <div className="mt-2 space-y-1">
                  {results.accuracy.recoveries.map((r, i) => (
                    <p key={i} className="text-xs text-[var(--text-tertiary)]">
                      {r.level}%: {r.recovery}%
                    </p>
                  ))}
                </div>
              </div>
            )}

            {/* LD/LQ */}
            {results.limits && (
              <div className="p-4 rounded-lg border-2 border-blue-500 bg-blue-50 dark:bg-blue-900/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">LD / LQ</span>
                  <AlertTriangle className="w-5 h-5 text-blue-500" />
                </div>
                <p className="text-lg font-bold">LD = {results.limits.ld}</p>
                <p className="text-lg font-bold">LQ = {results.limits.lq}</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-2">
                  S = {results.limits.slope}
                </p>
                <p className="text-xs text-[var(--text-tertiary)]">
                  σ = {results.limits.stdBlank}
                </p>
              </div>
            )}
          </div>

          {/* Gráfico de Linearidade */}
          {linearityChartData && (
            <div className="mt-6">
              <h3 className="text-sm font-medium mb-2">Curva de Calibração</h3>
              <div className="h-64">
                <Scatter 
                  data={linearityChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      title: { display: true, text: results.linearity.equation },
                    },
                    scales: {
                      x: { title: { display: true, text: 'Concentração' } },
                      y: { title: { display: true, text: 'Resposta' } },
                    },
                  }}
                />
              </div>
            </div>
          )}

          {/* Tabela de Resíduos */}
          {results.linearity && (
            <div className="mt-6">
              <h3 className="text-sm font-medium mb-2">Análise de Resíduos</h3>
              <table className="lab-table w-full text-sm">
                <thead>
                  <tr>
                    <th>Ponto</th>
                    <th>Concentração</th>
                    <th>Resposta Obs.</th>
                    <th>Resposta Calc.</th>
                    <th>Resíduo</th>
                  </tr>
                </thead>
                <tbody>
                  {results.linearity.points.map((p, i) => (
                    <tr key={i}>
                      <td className="text-center">{i + 1}</td>
                      <td className="text-center">{p.x}</td>
                      <td className="text-center">{p.y}</td>
                      <td className="text-center">{p.predicted.toFixed(2)}</td>
                      <td className="text-center">{p.residual}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MethodValidation;
