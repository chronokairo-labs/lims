import { useState } from 'react';
import { Atom, Plus, Trash2, Calculator, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';
import { toast } from 'react-toastify';
import { useFormulaPanel } from '../../../hooks/useFormulaPanel';

const AA = () => {
  const { setFormulas } = useFormulaPanel();

  // Tipo de análise
  const [technique, setTechnique] = useState('flame'); // flame, graphite, hydride

  // Metal selecionado
  const [metal, setMetal] = useState('');

  // Dados de calibração
  const [calibrationPoints, setCalibrationPoints] = useState([]);
  const [newPoint, setNewPoint] = useState({ concentration: '', absorbance: '' });

  // Amostras
  const [samples, setSamples] = useState([]);
  const [newSample, setNewSample] = useState({ id: '', absorbance: '', dilution: '1' });

  // Limites de metais pesados (ppm)
  const metalLimits = {
    'Pb': { name: 'Chumbo', limit: 10, wavelength: 283.3 },
    'Cd': { name: 'Cádmio', limit: 0.5, wavelength: 228.8 },
    'As': { name: 'Arsênio', limit: 3, wavelength: 193.7 },
    'Hg': { name: 'Mercúrio', limit: 1, wavelength: 253.7 },
    'Cu': { name: 'Cobre', limit: 25, wavelength: 324.8 },
    'Zn': { name: 'Zinco', limit: 25, wavelength: 213.9 },
    'Fe': { name: 'Ferro', limit: 20, wavelength: 248.3 },
    'Ni': { name: 'Níquel', limit: 5, wavelength: 232.0 },
    'Cr': { name: 'Cromo', limit: 10, wavelength: 357.9 },
    'Mn': { name: 'Manganês', limit: 10, wavelength: 279.5 },
  };

  // Resultados
  const [results, setResults] = useState(null);

  const addCalibrationPoint = () => {
    if (!newPoint.concentration || !newPoint.absorbance) {
      toast.error('Preencha concentração e absorbância');
      return;
    }

    const point = {
      id: Date.now(),
      concentration: parseFloat(newPoint.concentration),
      absorbance: parseFloat(newPoint.absorbance),
    };

    setCalibrationPoints([...calibrationPoints, point].sort((a, b) => a.concentration - b.concentration));
    setNewPoint({ concentration: '', absorbance: '' });
  };

  const removeCalibrationPoint = (id) => {
    setCalibrationPoints(calibrationPoints.filter(p => p.id !== id));
  };

  const addSample = () => {
    if (!newSample.id || !newSample.absorbance) {
      toast.error('Preencha ID e absorbância da amostra');
      return;
    }

    const sample = {
      ...newSample,
      uniqueId: Date.now(),
      absorbance: parseFloat(newSample.absorbance),
      dilution: parseFloat(newSample.dilution) || 1,
    };

    setSamples([...samples, sample]);
    setNewSample({ id: '', absorbance: '', dilution: '1' });
  };

  const removeSample = (id) => {
    setSamples(samples.filter(s => s.uniqueId !== id));
  };

  const calculateResults = () => {
    if (calibrationPoints.length < 3) {
      toast.error('Adicione pelo menos 3 pontos de calibração');
      return;
    }

    if (samples.length === 0) {
      toast.error('Adicione pelo menos uma amostra');
      return;
    }

    // Regressão linear
    const n = calibrationPoints.length;
    const sumX = calibrationPoints.reduce((sum, p) => sum + p.concentration, 0);
    const sumY = calibrationPoints.reduce((sum, p) => sum + p.absorbance, 0);
    const sumXY = calibrationPoints.reduce((sum, p) => sum + p.concentration * p.absorbance, 0);
    const sumX2 = calibrationPoints.reduce((sum, p) => sum + p.concentration ** 2, 0);
    const sumY2 = calibrationPoints.reduce((sum, p) => sum + p.absorbance ** 2, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX ** 2);
    const intercept = (sumY - slope * sumX) / n;

    // Coeficiente de correlação
    const r = (n * sumXY - sumX * sumY) / 
              Math.sqrt((n * sumX2 - sumX ** 2) * (n * sumY2 - sumY ** 2));
    const r2 = r ** 2;

    // Desvio padrão do intercepto (para LD/LQ)
    const yPredicted = calibrationPoints.map(p => slope * p.concentration + intercept);
    const residuals = calibrationPoints.map((p, i) => p.absorbance - yPredicted[i]);
    const syx = Math.sqrt(residuals.reduce((sum, r) => sum + r ** 2, 0) / (n - 2));

    // LD e LQ
    const ld = (3.3 * syx) / slope;
    const lq = (10 * syx) / slope;

    // Calcular concentração das amostras
    const selectedMetal = metalLimits[metal];
    const limit = selectedMetal?.limit || Infinity;

    const sampleResults = samples.map(sample => {
      const concentration = ((sample.absorbance - intercept) / slope) * sample.dilution;
      const status = concentration <= limit ? 'pass' : 'fail';
      
      return {
        ...sample,
        concentration: Math.max(0, concentration),
        status,
        limit,
      };
    });

    // Verificar se todas passam
    const allPass = sampleResults.every(s => s.status === 'pass');

    const calculatedResults = {
      calibration: {
        slope,
        intercept,
        r,
        r2,
        n,
        ld,
        lq,
        isLinear: r2 >= 0.99,
      },
      samples: sampleResults,
      metal: selectedMetal,
      conformity: allPass,
    };

    setResults(calculatedResults);

    // Fórmulas
    setFormulas([
      {
        title: 'Lei de Beer-Lambert',
        latex: 'A = \\varepsilon \\cdot c \\cdot l',
      },
      {
        title: 'Regressão Linear',
        latex: 'y = ax + b',
      },
      {
        title: 'Coeficiente de Correlação',
        latex: 'r = \\frac{n\\sum xy - \\sum x \\sum y}{\\sqrt{(n\\sum x^2 - (\\sum x)^2)(n\\sum y^2 - (\\sum y)^2)}}',
      },
      {
        title: 'Limite de Detecção',
        latex: 'LD = \\frac{3.3 \\times s_{y/x}}{a}',
      },
      {
        title: 'Limite de Quantificação',
        latex: 'LQ = \\frac{10 \\times s_{y/x}}{a}',
      },
    ]);

    toast.success('Análise realizada');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="lab-page-title">
            <Atom className="w-6 h-6 text-cyan-500" />
            Absorção Atômica (AA)
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Quantificação de metais por espectrometria de absorção atômica
          </p>
        </div>
      </div>

      {/* Configuração */}
      <div className="lab-card">
        <h2 className="lab-section-title">Configuração</h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="lab-label">Técnica</label>
            <select
              value={technique}
              onChange={(e) => setTechnique(e.target.value)}
              className="lab-input"
            >
              <option value="flame">Chama (FAAS)</option>
              <option value="graphite">Forno de Grafite (GFAAS)</option>
              <option value="hydride">Geração de Hidretos</option>
            </select>
          </div>
          <div>
            <label className="lab-label">Metal</label>
            <select
              value={metal}
              onChange={(e) => setMetal(e.target.value)}
              className="lab-input"
            >
              <option value="">Selecione</option>
              {Object.entries(metalLimits).map(([symbol, data]) => (
                <option key={symbol} value={symbol}>
                  {symbol} - {data.name} (λ {data.wavelength} nm)
                </option>
              ))}
            </select>
          </div>
          {metal && metalLimits[metal] && (
            <>
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
                <p className="text-xs text-[var(--text-tertiary)]">Comprimento de Onda</p>
                <p className="font-mono font-medium">{metalLimits[metal].wavelength} nm</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
                <p className="text-xs text-[var(--text-tertiary)]">Limite (ppm)</p>
                <p className="font-mono font-medium">≤ {metalLimits[metal].limit}</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Curva de Calibração */}
      <div className="lab-card">
        <h2 className="lab-section-title">Curva de Calibração</h2>
        
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <label className="lab-label">Concentração (ppm)</label>
            <input
              type="number"
              step="0.001"
              value={newPoint.concentration}
              onChange={(e) => setNewPoint({ ...newPoint, concentration: e.target.value })}
              placeholder="0.000"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Absorbância</label>
            <input
              type="number"
              step="0.0001"
              value={newPoint.absorbance}
              onChange={(e) => setNewPoint({ ...newPoint, absorbance: e.target.value })}
              placeholder="0.0000"
              className="lab-input"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={addCalibrationPoint}
              className="lab-btn-secondary w-full flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Adicionar
            </button>
          </div>
        </div>

        {calibrationPoints.length > 0 && (
          <div className="overflow-x-auto">
            <table className="lab-table">
              <thead>
                <tr>
                  <th>Nível</th>
                  <th>Concentração (ppm)</th>
                  <th>Absorbância</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {calibrationPoints.map((point, idx) => (
                  <tr key={point.id}>
                    <td>{idx + 1}</td>
                    <td className="font-mono">{point.concentration.toFixed(3)}</td>
                    <td className="font-mono">{point.absorbance.toFixed(4)}</td>
                    <td>
                      <button
                        onClick={() => removeCalibrationPoint(point.id)}
                        className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Amostras */}
      <div className="lab-card">
        <h2 className="lab-section-title">Amostras</h2>
        
        <div className="grid grid-cols-4 gap-4 mb-4">
          <div>
            <label className="lab-label">ID da Amostra</label>
            <input
              type="text"
              value={newSample.id}
              onChange={(e) => setNewSample({ ...newSample, id: e.target.value })}
              placeholder="Ex: AM-001"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Absorbância</label>
            <input
              type="number"
              step="0.0001"
              value={newSample.absorbance}
              onChange={(e) => setNewSample({ ...newSample, absorbance: e.target.value })}
              placeholder="0.0000"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Fator de Diluição</label>
            <input
              type="number"
              value={newSample.dilution}
              onChange={(e) => setNewSample({ ...newSample, dilution: e.target.value })}
              placeholder="1"
              className="lab-input"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={addSample}
              className="lab-btn-secondary w-full flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Adicionar
            </button>
          </div>
        </div>

        {samples.length > 0 && (
          <div className="overflow-x-auto">
            <table className="lab-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Absorbância</th>
                  <th>Diluição</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {samples.map(sample => (
                  <tr key={sample.uniqueId}>
                    <td className="font-medium">{sample.id}</td>
                    <td className="font-mono">{sample.absorbance.toFixed(4)}</td>
                    <td className="font-mono">{sample.dilution}×</td>
                    <td>
                      <button
                        onClick={() => removeSample(sample.uniqueId)}
                        className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <button
          onClick={calculateResults}
          disabled={calibrationPoints.length < 3 || samples.length === 0}
          className="lab-btn-primary mt-4 flex items-center gap-2"
        >
          <Calculator className="w-4 h-4" />
          Calcular Resultados
        </button>
      </div>

      {/* Resultados */}
      {results && (
        <>
          {/* Calibração */}
          <div className="lab-card">
            <h2 className="lab-section-title flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Curva de Calibração
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)] text-center">
                <p className="text-xs text-[var(--text-tertiary)]">Inclinação (a)</p>
                <p className="font-mono font-medium">{results.calibration.slope.toFixed(4)}</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)] text-center">
                <p className="text-xs text-[var(--text-tertiary)]">Intercepto (b)</p>
                <p className="font-mono font-medium">{results.calibration.intercept.toFixed(4)}</p>
              </div>
              <div className={`p-3 rounded-lg text-center ${
                results.calibration.isLinear 
                  ? 'bg-green-100 dark:bg-green-900/30' 
                  : 'bg-red-100 dark:bg-red-900/30'
              }`}>
                <p className="text-xs text-[var(--text-tertiary)]">r²</p>
                <p className={`font-mono font-medium ${results.calibration.isLinear ? 'text-green-600' : 'text-red-600'}`}>
                  {results.calibration.r2.toFixed(4)}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)] text-center">
                <p className="text-xs text-[var(--text-tertiary)]">LD (ppm)</p>
                <p className="font-mono font-medium">{results.calibration.ld.toFixed(4)}</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)] text-center">
                <p className="text-xs text-[var(--text-tertiary)]">LQ (ppm)</p>
                <p className="font-mono font-medium">{results.calibration.lq.toFixed(4)}</p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
              <p className="text-sm font-mono">
                y = {results.calibration.slope.toFixed(4)}x + {results.calibration.intercept.toFixed(4)}
              </p>
            </div>
          </div>

          {/* Resultados das Amostras */}
          <div className="lab-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="lab-section-title mb-0">Resultados das Amostras</h2>
              <span className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                results.conformity 
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30' 
                  : 'bg-red-100 text-red-700 dark:bg-red-900/30'
              }`}>
                {results.conformity ? (
                  <><CheckCircle className="w-4 h-4" /> Conforme</>
                ) : (
                  <><AlertTriangle className="w-4 h-4" /> Não Conforme</>
                )}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="lab-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Absorbância</th>
                    <th>Diluição</th>
                    <th>Concentração (ppm)</th>
                    <th>Limite (ppm)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {results.samples.map(sample => (
                    <tr key={sample.uniqueId} className={sample.status === 'fail' ? 'bg-red-50 dark:bg-red-900/10' : ''}>
                      <td className="font-medium">{sample.id}</td>
                      <td className="font-mono">{sample.absorbance.toFixed(4)}</td>
                      <td className="font-mono">{sample.dilution}×</td>
                      <td className="font-mono">{sample.concentration.toFixed(3)}</td>
                      <td className="font-mono">≤ {sample.limit}</td>
                      <td>
                        {sample.status === 'pass' ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-red-500" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Referência de Metais */}
      <div className="lab-card">
        <h2 className="lab-section-title">Referência - Limites de Metais Pesados</h2>
        
        <div className="overflow-x-auto">
          <table className="lab-table text-sm">
            <thead>
              <tr>
                <th>Símbolo</th>
                <th>Metal</th>
                <th>λ (nm)</th>
                <th>Limite (ppm)</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(metalLimits).map(([symbol, data]) => (
                <tr key={symbol}>
                  <td className="font-bold">{symbol}</td>
                  <td>{data.name}</td>
                  <td className="font-mono">{data.wavelength}</td>
                  <td className="font-mono">≤ {data.limit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AA;
