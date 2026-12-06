import { useState } from 'react';
import { Sun, Calculator, TrendingUp, Plus, Trash2, Copy, FileText } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import { useFormulaPanel } from '../../../hooks/useFormulaPanel';
import { toast } from 'react-toastify';

const UVVis = () => {
  const { showFormulas } = useFormulaPanel();
  
  // Estados para curva de calibração
  const [calibrationPoints, setCalibrationPoints] = useState([
    { concentration: '', absorbance: '' },
    { concentration: '', absorbance: '' },
    { concentration: '', absorbance: '' },
  ]);
  const [wavelength, setWavelength] = useState('');
  const [pathLength, setPathLength] = useState('1.0');
  
  // Estados para amostra desconhecida
  const [unknownAbsorbance, setUnknownAbsorbance] = useState('');
  const [dilutionFactor, setDilutionFactor] = useState('1');
  
  // Resultados
  const [results, setResults] = useState(null);

  const addCalibrationPoint = () => {
    setCalibrationPoints([...calibrationPoints, { concentration: '', absorbance: '' }]);
  };

  const removeCalibrationPoint = (index) => {
    if (calibrationPoints.length > 3) {
      setCalibrationPoints(calibrationPoints.filter((_, i) => i !== index));
    }
  };

  const updateCalibrationPoint = (index, field, value) => {
    const updated = [...calibrationPoints];
    updated[index][field] = value;
    setCalibrationPoints(updated);
  };

  const calculateCalibration = () => {
    // Validar dados
    const validPoints = calibrationPoints.filter(
      p => p.concentration !== '' && p.absorbance !== '' &&
           !isNaN(parseFloat(p.concentration)) && !isNaN(parseFloat(p.absorbance))
    );

    if (validPoints.length < 3) {
      toast.error('Mínimo de 3 pontos válidos necessários');
      return;
    }

    const x = validPoints.map(p => parseFloat(p.concentration));
    const y = validPoints.map(p => parseFloat(p.absorbance));
    const n = x.length;

    // Regressão linear: y = ax + b
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((acc, xi, i) => acc + xi * y[i], 0);
    const sumX2 = x.reduce((acc, xi) => acc + xi * xi, 0);
    const sumY2 = y.reduce((acc, yi) => acc + yi * yi, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Coeficiente de correlação (R)
    const r = (n * sumXY - sumX * sumY) / 
              Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
    const r2 = r * r;

    // Calcular coeficiente de extinção molar (ε) se path length fornecido
    const l = parseFloat(pathLength) || 1;
    const epsilon = slope / l;

    // Calcular concentração desconhecida se absorbância fornecida
    let unknownConcentration = null;
    let finalConcentration = null;
    if (unknownAbsorbance && !isNaN(parseFloat(unknownAbsorbance))) {
      const absUnknown = parseFloat(unknownAbsorbance);
      unknownConcentration = (absUnknown - intercept) / slope;
      const df = parseFloat(dilutionFactor) || 1;
      finalConcentration = unknownConcentration * df;
    }

    // Valores preditos e resíduos
    const predicted = x.map(xi => slope * xi + intercept);
    const residuals = y.map((yi, i) => yi - predicted[i]);
    const ssRes = residuals.reduce((acc, r) => acc + r * r, 0);
    const ssTot = y.reduce((acc, yi) => acc + Math.pow(yi - sumY/n, 2), 0);
    
    // Erro padrão da estimativa
    const se = Math.sqrt(ssRes / (n - 2));

    setResults({
      slope: slope.toFixed(6),
      intercept: intercept.toFixed(6),
      r: r.toFixed(6),
      r2: r2.toFixed(6),
      epsilon: epsilon.toFixed(4),
      n,
      se: se.toFixed(6),
      equation: `A = ${slope.toFixed(4)} × C + ${intercept.toFixed(4)}`,
      unknownConcentration: unknownConcentration?.toFixed(6),
      finalConcentration: finalConcentration?.toFixed(6),
      x,
      y,
      predicted,
      residuals,
      isLinear: r2 >= 0.99,
    });

    toast.success('Curva de calibração calculada!');
  };

  const showFormulasPanel = () => {
    const formulas = [
      {
        label: 'Lei de Beer-Lambert',
        latex: 'A = \\varepsilon \\cdot c \\cdot l',
        description: 'A = Absorbância, ε = Coef. extinção molar, c = Concentração, l = Caminho óptico',
      },
      {
        label: 'Transmitância',
        latex: 'T = \\frac{I}{I_0} = 10^{-A}',
        description: 'Relação entre intensidade transmitida e incidente',
      },
      {
        label: 'Regressão Linear',
        latex: 'y = ax + b',
        description: 'Equação da reta de calibração',
      },
      {
        label: 'Coeficiente Angular (a)',
        latex: 'a = \\frac{n\\sum xy - \\sum x \\sum y}{n\\sum x^2 - (\\sum x)^2}',
        values: results ? `a = ${results.slope}` : null,
      },
      {
        label: 'Coeficiente Linear (b)',
        latex: 'b = \\frac{\\sum y - a \\sum x}{n}',
        values: results ? `b = ${results.intercept}` : null,
      },
      {
        label: 'Coeficiente de Correlação (R)',
        latex: 'R = \\frac{n\\sum xy - \\sum x \\sum y}{\\sqrt{(n\\sum x^2 - (\\sum x)^2)(n\\sum y^2 - (\\sum y)^2)}}',
        values: results ? `R = ${results.r}` : null,
      },
      {
        label: 'Coeficiente de Determinação',
        latex: 'R^2 = R \\times R',
        values: results ? `R^2 = ${results.r2}` : null,
        result: results ? (parseFloat(results.r2) >= 0.99 ? '✓ Linear (≥0.99)' : '✗ Não linear (<0.99)') : null,
      },
      {
        label: 'Concentração Desconhecida',
        latex: 'C = \\frac{A - b}{a}',
        values: results?.unknownConcentration ? `C = \\frac{${unknownAbsorbance} - ${results.intercept}}{${results.slope}}` : null,
        result: results?.unknownConcentration,
      },
    ];

    showFormulas(formulas, 'UV/Vis - Fórmulas');
  };

  const chartData = results ? {
    labels: results.x,
    datasets: [
      {
        label: 'Pontos experimentais',
        data: results.y,
        borderColor: 'rgba(75, 46, 131, 1)',
        backgroundColor: 'rgba(75, 46, 131, 0.8)',
        pointRadius: 6,
        pointHoverRadius: 8,
        showLine: false,
      },
      {
        label: 'Curva de calibração',
        data: results.predicted,
        borderColor: 'rgba(194, 168, 93, 1)',
        backgroundColor: 'rgba(194, 168, 93, 0.2)',
        borderWidth: 2,
        pointRadius: 0,
        fill: false,
      },
    ],
  } : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: `Curva de Calibração${wavelength ? ` (λ = ${wavelength} nm)` : ''}`,
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Concentração',
        },
      },
      y: {
        title: {
          display: true,
          text: 'Absorbância',
        },
      },
    },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="lab-page-title">
            <Sun className="w-6 h-6 text-[var(--color-gold)]" />
            Espectrofotometria UV/Vis
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Lei de Beer-Lambert e Curva de Calibração
          </p>
        </div>
        <button
          onClick={showFormulasPanel}
          className="lab-btn-secondary flex items-center gap-2"
        >
          <Calculator className="w-4 h-4" />
          Ver Fórmulas
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Parâmetros */}
        <div className="lab-card">
          <h2 className="lab-section-title">Parâmetros do Método</h2>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="lab-label">Comprimento de Onda (nm)</label>
              <input
                type="number"
                value={wavelength}
                onChange={(e) => setWavelength(e.target.value)}
                placeholder="Ex: 254"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Caminho Óptico (cm)</label>
              <input
                type="number"
                value={pathLength}
                onChange={(e) => setPathLength(e.target.value)}
                placeholder="1.0"
                step="0.1"
                className="lab-input"
              />
            </div>
          </div>

          <h3 className="font-medium text-[var(--text-primary)] mb-3">
            Curva de Calibração
          </h3>
          
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {calibrationPoints.map((point, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="text-xs text-[var(--text-tertiary)] w-6">{index + 1}.</span>
                <input
                  type="number"
                  value={point.concentration}
                  onChange={(e) => updateCalibrationPoint(index, 'concentration', e.target.value)}
                  placeholder="Concentração"
                  step="any"
                  className="lab-input flex-1"
                />
                <input
                  type="number"
                  value={point.absorbance}
                  onChange={(e) => updateCalibrationPoint(index, 'absorbance', e.target.value)}
                  placeholder="Absorbância"
                  step="any"
                  className="lab-input flex-1"
                />
                <button
                  onClick={() => removeCalibrationPoint(index)}
                  className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                  disabled={calibrationPoints.length <= 3}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={addCalibrationPoint}
            className="mt-3 flex items-center gap-2 text-sm text-[var(--color-purple)] hover:underline"
          >
            <Plus className="w-4 h-4" />
            Adicionar ponto
          </button>
        </div>

        {/* Amostra Desconhecida */}
        <div className="lab-card">
          <h2 className="lab-section-title">Amostra Desconhecida</h2>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="lab-label">Absorbância Medida</label>
              <input
                type="number"
                value={unknownAbsorbance}
                onChange={(e) => setUnknownAbsorbance(e.target.value)}
                placeholder="Ex: 0.456"
                step="any"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Fator de Diluição</label>
              <input
                type="number"
                value={dilutionFactor}
                onChange={(e) => setDilutionFactor(e.target.value)}
                placeholder="1"
                step="any"
                className="lab-input"
              />
            </div>
          </div>

          <button
            onClick={calculateCalibration}
            className="lab-btn-primary w-full flex items-center justify-center gap-2"
          >
            <TrendingUp className="w-4 h-4" />
            Calcular Curva de Calibração
          </button>

          {/* Resultados */}
          {results && (
            <div className="mt-6 p-4 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-light)]">
              <h3 className="font-semibold text-[var(--text-primary)] mb-3">Resultados</h3>
              
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-[var(--text-tertiary)]">Equação:</span>
                  <p className="font-mono text-[var(--text-primary)]">{results.equation}</p>
                </div>
                <div>
                  <span className="text-[var(--text-tertiary)]">R²:</span>
                  <p className={`font-mono ${results.isLinear ? 'text-green-600' : 'text-red-600'}`}>
                    {results.r2} {results.isLinear ? '✓' : '✗'}
                  </p>
                </div>
                <div>
                  <span className="text-[var(--text-tertiary)]">Coef. Angular (a):</span>
                  <p className="font-mono text-[var(--text-primary)]">{results.slope}</p>
                </div>
                <div>
                  <span className="text-[var(--text-tertiary)]">Coef. Linear (b):</span>
                  <p className="font-mono text-[var(--text-primary)]">{results.intercept}</p>
                </div>
                <div>
                  <span className="text-[var(--text-tertiary)]">ε (L/mol·cm):</span>
                  <p className="font-mono text-[var(--text-primary)]">{results.epsilon}</p>
                </div>
                <div>
                  <span className="text-[var(--text-tertiary)]">Pontos (n):</span>
                  <p className="font-mono text-[var(--text-primary)]">{results.n}</p>
                </div>
              </div>

              {results.finalConcentration && (
                <div className="mt-4 p-3 rounded bg-[var(--color-purple)] text-white">
                  <p className="text-sm opacity-80">Concentração da Amostra:</p>
                  <p className="text-2xl font-bold">
                    {results.finalConcentration}
                    {parseFloat(dilutionFactor) > 1 && (
                      <span className="text-sm font-normal ml-2">
                        (FD = {dilutionFactor})
                      </span>
                    )}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Gráfico */}
      {results && (
        <div className="lab-card">
          <h2 className="lab-section-title">Gráfico da Curva de Calibração</h2>
          <div className="h-80">
            <Line data={chartData} options={chartOptions} />
          </div>
          
          {/* Tabela de resíduos */}
          <div className="mt-6">
            <h3 className="font-medium text-[var(--text-primary)] mb-3">Análise de Resíduos</h3>
            <div className="overflow-x-auto">
              <table className="lab-table w-full">
                <thead>
                  <tr>
                    <th>Ponto</th>
                    <th>Concentração</th>
                    <th>Abs. Experimental</th>
                    <th>Abs. Predita</th>
                    <th>Resíduo</th>
                  </tr>
                </thead>
                <tbody>
                  {results.x.map((x, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td>{x}</td>
                      <td>{results.y[i].toFixed(4)}</td>
                      <td>{results.predicted[i].toFixed(4)}</td>
                      <td className={Math.abs(results.residuals[i]) > 0.01 ? 'text-red-600' : ''}>
                        {results.residuals[i].toFixed(6)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UVVis;
