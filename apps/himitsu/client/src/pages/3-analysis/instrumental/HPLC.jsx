import { useState } from 'react';
import { Activity, Calculator, Plus, Trash2, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { useFormulaPanel } from '../../../hooks/useFormulaPanel';
import { toast } from 'react-toastify';

const HPLC = () => {
  const { showFormulas } = useFormulaPanel();
  
  // Dados do método
  const [method, setMethod] = useState({
    name: '',
    column: '',
    flowRate: '',
    wavelength: '',
    injectionVolume: '',
    runtime: '',
  });
  
  // SST - System Suitability Test
  const [sstInjections, setSstInjections] = useState([
    { area: '', rt: '', width: '', tailing: '' },
    { area: '', rt: '', width: '', tailing: '' },
    { area: '', rt: '', width: '', tailing: '' },
    { area: '', rt: '', width: '', tailing: '' },
    { area: '', rt: '', width: '', tailing: '' },
  ]);
  
  // Critérios de aceitação
  const [criteria, setCriteria] = useState({
    cvArea: '2.0',
    cvRt: '1.0',
    minPlates: '2000',
    maxTailing: '2.0',
    minResolution: '2.0',
  });
  
  // Picos para resolução
  const [peakPair, setPeakPair] = useState({
    rt1: '', w1: '',
    rt2: '', w2: '',
  });
  
  // Resultados
  const [results, setResults] = useState(null);

  const addSstInjection = () => {
    setSstInjections([...sstInjections, { area: '', rt: '', width: '', tailing: '' }]);
  };

  const removeSstInjection = (index) => {
    if (sstInjections.length > 5) {
      setSstInjections(sstInjections.filter((_, i) => i !== index));
    }
  };

  const updateSstInjection = (index, field, value) => {
    const updated = [...sstInjections];
    updated[index][field] = value;
    setSstInjections(updated);
  };

  const calculateSST = () => {
    // Validar injeções
    const validInjections = sstInjections.filter(inj => 
      inj.area !== '' && !isNaN(parseFloat(inj.area)) &&
      inj.rt !== '' && !isNaN(parseFloat(inj.rt))
    );

    if (validInjections.length < 5) {
      toast.error('Mínimo de 5 injeções SST necessárias');
      return;
    }

    const n = validInjections.length;
    const areas = validInjections.map(inj => parseFloat(inj.area));
    const rts = validInjections.map(inj => parseFloat(inj.rt));
    const widths = validInjections.map(inj => parseFloat(inj.width) || null);
    const tailings = validInjections.map(inj => parseFloat(inj.tailing) || null);

    // Estatísticas de área
    const meanArea = areas.reduce((a, b) => a + b, 0) / n;
    const stdArea = Math.sqrt(areas.reduce((acc, a) => acc + Math.pow(a - meanArea, 2), 0) / (n - 1));
    const cvArea = (stdArea / meanArea) * 100;

    // Estatísticas de tempo de retenção
    const meanRt = rts.reduce((a, b) => a + b, 0) / n;
    const stdRt = Math.sqrt(rts.reduce((acc, r) => acc + Math.pow(r - meanRt, 2), 0) / (n - 1));
    const cvRt = (stdRt / meanRt) * 100;

    // Pratos teóricos (N) - usa largura da base
    let plates = [];
    let meanPlates = null;
    if (widths.some(w => w !== null)) {
      plates = validInjections.map((inj, i) => {
        if (widths[i]) {
          // N = 16 * (tR / W)²
          return 16 * Math.pow(rts[i] / widths[i], 2);
        }
        return null;
      }).filter(p => p !== null);
      
      if (plates.length > 0) {
        meanPlates = plates.reduce((a, b) => a + b, 0) / plates.length;
      }
    }

    // Tailing médio
    let meanTailing = null;
    const validTailings = tailings.filter(t => t !== null);
    if (validTailings.length > 0) {
      meanTailing = validTailings.reduce((a, b) => a + b, 0) / validTailings.length;
    }

    // Resolução (se dados fornecidos)
    let resolution = null;
    const rt1 = parseFloat(peakPair.rt1);
    const rt2 = parseFloat(peakPair.rt2);
    const w1 = parseFloat(peakPair.w1);
    const w2 = parseFloat(peakPair.w2);
    
    if (!isNaN(rt1) && !isNaN(rt2) && !isNaN(w1) && !isNaN(w2)) {
      resolution = (2 * Math.abs(rt2 - rt1)) / (w1 + w2);
    }

    // Verificar critérios
    const maxCvArea = parseFloat(criteria.cvArea);
    const maxCvRt = parseFloat(criteria.cvRt);
    const minPlates = parseFloat(criteria.minPlates);
    const maxTailing = parseFloat(criteria.maxTailing);
    const minResolution = parseFloat(criteria.minResolution);

    const passArea = cvArea <= maxCvArea;
    const passRt = cvRt <= maxCvRt;
    const passPlates = meanPlates === null || meanPlates >= minPlates;
    const passTailing = meanTailing === null || meanTailing <= maxTailing;
    const passResolution = resolution === null || resolution >= minResolution;

    const allPass = passArea && passRt && passPlates && passTailing && passResolution;

    setResults({
      n,
      area: {
        mean: meanArea.toFixed(2),
        std: stdArea.toFixed(2),
        cv: cvArea.toFixed(3),
        pass: passArea,
      },
      rt: {
        mean: meanRt.toFixed(3),
        std: stdRt.toFixed(4),
        cv: cvRt.toFixed(3),
        pass: passRt,
      },
      plates: {
        values: plates.map(p => p?.toFixed(0)),
        mean: meanPlates?.toFixed(0),
        pass: passPlates,
      },
      tailing: {
        mean: meanTailing?.toFixed(3),
        pass: passTailing,
      },
      resolution: {
        value: resolution?.toFixed(3),
        pass: passResolution,
      },
      allPass,
      injectionData: validInjections.map((inj, i) => ({
        ...inj,
        plates: plates[i]?.toFixed(0),
      })),
    });

    toast.success(allPass ? 'SST aprovado!' : 'SST com desvios - verificar critérios');
  };

  const showFormulasPanel = () => {
    const formulas = [
      {
        label: 'Pratos Teóricos (N)',
        latex: 'N = 16 \\cdot \\left( \\frac{t_R}{W} \\right)^2',
        description: 'tR = tempo de retenção, W = largura da base',
        values: results?.plates?.mean ? `N = ${results.plates.mean}` : null,
      },
      {
        label: 'Pratos Teóricos (meia-altura)',
        latex: 'N = 5.54 \\cdot \\left( \\frac{t_R}{W_{1/2}} \\right)^2',
        description: 'Usando largura a meia altura',
      },
      {
        label: 'Resolução',
        latex: 'R_s = \\frac{2(t_{R2} - t_{R1})}{W_1 + W_2}',
        description: 'Separação entre dois picos adjacentes',
        values: results?.resolution?.value ? `R_s = ${results.resolution.value}` : null,
      },
      {
        label: 'Fator de Cauda (Tailing)',
        latex: 'T = \\frac{W_{0.05}}{2f}',
        description: 'W0.05 = largura a 5% altura, f = distância do início ao pico',
      },
      {
        label: 'Coeficiente de Variação',
        latex: 'CV\\% = \\frac{s}{\\bar{x}} \\times 100',
        values: results ? `CV_{área} = ${results.area.cv}\\%` : null,
      },
      {
        label: 'Fator de Retenção (k)',
        latex: "k' = \\frac{t_R - t_0}{t_0}",
        description: 't0 = tempo morto',
      },
      {
        label: 'Fator de Seletividade',
        latex: "\\alpha = \\frac{k'_2}{k'_1}",
        description: 'Razão entre fatores de retenção',
      },
    ];

    showFormulas(formulas, 'HPLC - Fórmulas');
  };

  const StatusIcon = ({ pass }) => {
    if (pass === null || pass === undefined) return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
    return pass ? 
      <CheckCircle className="w-4 h-4 text-green-500" /> : 
      <XCircle className="w-4 h-4 text-red-500" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="lab-page-title">
            <Activity className="w-6 h-6 text-[var(--color-gold)]" />
            HPLC - Cromatografia Líquida
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            System Suitability Test (SST) e parâmetros cromatográficos
          </p>
        </div>
        <button onClick={showFormulasPanel} className="lab-btn-secondary flex items-center gap-2">
          <Calculator className="w-4 h-4" />
          Ver Fórmulas
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Método */}
        <div className="lab-card">
          <h2 className="lab-section-title">Parâmetros do Método</h2>
          
          <div className="space-y-3">
            <div>
              <label className="lab-label">Nome do Método</label>
              <input
                type="text"
                value={method.name}
                onChange={(e) => setMethod({ ...method, name: e.target.value })}
                placeholder="Ex: Método de teor"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Coluna</label>
              <input
                type="text"
                value={method.column}
                onChange={(e) => setMethod({ ...method, column: e.target.value })}
                placeholder="Ex: C18 150x4.6mm 5µm"
                className="lab-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="lab-label">Fluxo (mL/min)</label>
                <input
                  type="number"
                  value={method.flowRate}
                  onChange={(e) => setMethod({ ...method, flowRate: e.target.value })}
                  placeholder="1.0"
                  step="0.1"
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">λ (nm)</label>
                <input
                  type="number"
                  value={method.wavelength}
                  onChange={(e) => setMethod({ ...method, wavelength: e.target.value })}
                  placeholder="254"
                  className="lab-input"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="lab-label">Vol. Injeção (µL)</label>
                <input
                  type="number"
                  value={method.injectionVolume}
                  onChange={(e) => setMethod({ ...method, injectionVolume: e.target.value })}
                  placeholder="20"
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">Runtime (min)</label>
                <input
                  type="number"
                  value={method.runtime}
                  onChange={(e) => setMethod({ ...method, runtime: e.target.value })}
                  placeholder="15"
                  className="lab-input"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Critérios */}
        <div className="lab-card">
          <h2 className="lab-section-title">Critérios de Aceitação</h2>
          
          <div className="space-y-3">
            <div>
              <label className="lab-label">CV% Área (máx)</label>
              <input
                type="number"
                value={criteria.cvArea}
                onChange={(e) => setCriteria({ ...criteria, cvArea: e.target.value })}
                placeholder="2.0"
                step="0.1"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">CV% Tempo Retenção (máx)</label>
              <input
                type="number"
                value={criteria.cvRt}
                onChange={(e) => setCriteria({ ...criteria, cvRt: e.target.value })}
                placeholder="1.0"
                step="0.1"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Pratos Teóricos N (mín)</label>
              <input
                type="number"
                value={criteria.minPlates}
                onChange={(e) => setCriteria({ ...criteria, minPlates: e.target.value })}
                placeholder="2000"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Tailing Factor (máx)</label>
              <input
                type="number"
                value={criteria.maxTailing}
                onChange={(e) => setCriteria({ ...criteria, maxTailing: e.target.value })}
                placeholder="2.0"
                step="0.1"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Resolução Rs (mín)</label>
              <input
                type="number"
                value={criteria.minResolution}
                onChange={(e) => setCriteria({ ...criteria, minResolution: e.target.value })}
                placeholder="2.0"
                step="0.1"
                className="lab-input"
              />
            </div>
          </div>
        </div>

        {/* Resolução */}
        <div className="lab-card">
          <h2 className="lab-section-title">Cálculo de Resolução</h2>
          <p className="text-xs text-[var(--text-tertiary)] mb-4">Par de picos adjacentes</p>
          
          <div className="space-y-3">
            <div className="p-3 rounded bg-[var(--bg-secondary)]">
              <p className="text-xs font-medium text-[var(--text-secondary)] mb-2">Pico 1</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="lab-label text-xs">tR1 (min)</label>
                  <input
                    type="number"
                    value={peakPair.rt1}
                    onChange={(e) => setPeakPair({ ...peakPair, rt1: e.target.value })}
                    step="0.001"
                    className="lab-input"
                  />
                </div>
                <div>
                  <label className="lab-label text-xs">W1 (min)</label>
                  <input
                    type="number"
                    value={peakPair.w1}
                    onChange={(e) => setPeakPair({ ...peakPair, w1: e.target.value })}
                    step="0.001"
                    className="lab-input"
                  />
                </div>
              </div>
            </div>
            <div className="p-3 rounded bg-[var(--bg-secondary)]">
              <p className="text-xs font-medium text-[var(--text-secondary)] mb-2">Pico 2</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="lab-label text-xs">tR2 (min)</label>
                  <input
                    type="number"
                    value={peakPair.rt2}
                    onChange={(e) => setPeakPair({ ...peakPair, rt2: e.target.value })}
                    step="0.001"
                    className="lab-input"
                  />
                </div>
                <div>
                  <label className="lab-label text-xs">W2 (min)</label>
                  <input
                    type="number"
                    value={peakPair.w2}
                    onChange={(e) => setPeakPair({ ...peakPair, w2: e.target.value })}
                    step="0.001"
                    className="lab-input"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SST Injections */}
      <div className="lab-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="lab-section-title mb-0">Injeções SST (mínimo 5)</h2>
          <button
            onClick={addSstInjection}
            className="flex items-center gap-1 text-sm text-[var(--color-purple)] hover:underline"
          >
            <Plus className="w-4 h-4" />
            Adicionar
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="lab-table w-full">
            <thead>
              <tr>
                <th className="w-12">#</th>
                <th>Área</th>
                <th>tR (min)</th>
                <th>Largura W (min)</th>
                <th>Tailing</th>
                <th className="w-12"></th>
              </tr>
            </thead>
            <tbody>
              {sstInjections.map((inj, index) => (
                <tr key={index}>
                  <td className="text-center font-medium">{index + 1}</td>
                  <td>
                    <input
                      type="number"
                      value={inj.area}
                      onChange={(e) => updateSstInjection(index, 'area', e.target.value)}
                      placeholder="Ex: 1234567"
                      className="lab-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={inj.rt}
                      onChange={(e) => updateSstInjection(index, 'rt', e.target.value)}
                      placeholder="Ex: 5.432"
                      step="0.001"
                      className="lab-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={inj.width}
                      onChange={(e) => updateSstInjection(index, 'width', e.target.value)}
                      placeholder="Opcional"
                      step="0.001"
                      className="lab-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={inj.tailing}
                      onChange={(e) => updateSstInjection(index, 'tailing', e.target.value)}
                      placeholder="Opcional"
                      step="0.01"
                      className="lab-input"
                    />
                  </td>
                  <td>
                    {sstInjections.length > 5 && (
                      <button
                        onClick={() => removeSstInjection(index)}
                        className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          onClick={calculateSST}
          className="lab-btn-primary w-full mt-6 flex items-center justify-center gap-2"
        >
          <Activity className="w-4 h-4" />
          Calcular SST
        </button>
      </div>

      {/* Resultados */}
      {results && (
        <div className="lab-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="lab-section-title mb-0">Resultados SST</h2>
            <div className={`px-4 py-2 rounded-full text-sm font-medium ${
              results.allPass 
                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
            }`}>
              {results.allPass ? '✓ SST APROVADO' : '✗ SST REPROVADO'}
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {/* CV Área */}
            <div className={`p-4 rounded-lg border-2 ${
              results.area.pass ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-red-500 bg-red-50 dark:bg-red-900/20'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[var(--text-tertiary)]">CV% Área</span>
                <StatusIcon pass={results.area.pass} />
              </div>
              <p className="text-xl font-bold">{results.area.cv}%</p>
              <p className="text-xs text-[var(--text-tertiary)]">Limite: ≤{criteria.cvArea}%</p>
            </div>

            {/* CV tR */}
            <div className={`p-4 rounded-lg border-2 ${
              results.rt.pass ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-red-500 bg-red-50 dark:bg-red-900/20'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[var(--text-tertiary)]">CV% tR</span>
                <StatusIcon pass={results.rt.pass} />
              </div>
              <p className="text-xl font-bold">{results.rt.cv}%</p>
              <p className="text-xs text-[var(--text-tertiary)]">Limite: ≤{criteria.cvRt}%</p>
            </div>

            {/* Pratos */}
            <div className={`p-4 rounded-lg border-2 ${
              results.plates.mean === null ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' :
              results.plates.pass ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-red-500 bg-red-50 dark:bg-red-900/20'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[var(--text-tertiary)]">Pratos (N)</span>
                <StatusIcon pass={results.plates.mean === null ? null : results.plates.pass} />
              </div>
              <p className="text-xl font-bold">{results.plates.mean || 'N/A'}</p>
              <p className="text-xs text-[var(--text-tertiary)]">Limite: ≥{criteria.minPlates}</p>
            </div>

            {/* Tailing */}
            <div className={`p-4 rounded-lg border-2 ${
              results.tailing.mean === null ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' :
              results.tailing.pass ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-red-500 bg-red-50 dark:bg-red-900/20'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[var(--text-tertiary)]">Tailing</span>
                <StatusIcon pass={results.tailing.mean === null ? null : results.tailing.pass} />
              </div>
              <p className="text-xl font-bold">{results.tailing.mean || 'N/A'}</p>
              <p className="text-xs text-[var(--text-tertiary)]">Limite: ≤{criteria.maxTailing}</p>
            </div>

            {/* Resolução */}
            <div className={`p-4 rounded-lg border-2 ${
              results.resolution.value === null ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' :
              results.resolution.pass ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-red-500 bg-red-50 dark:bg-red-900/20'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[var(--text-tertiary)]">Resolução</span>
                <StatusIcon pass={results.resolution.value === null ? null : results.resolution.pass} />
              </div>
              <p className="text-xl font-bold">{results.resolution.value || 'N/A'}</p>
              <p className="text-xs text-[var(--text-tertiary)]">Limite: ≥{criteria.minResolution}</p>
            </div>
          </div>

          {/* Estatísticas */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-3 rounded bg-[var(--bg-secondary)]">
              <p className="text-xs text-[var(--text-tertiary)]">Área Média</p>
              <p className="font-mono text-[var(--text-primary)]">{results.area.mean}</p>
            </div>
            <div className="p-3 rounded bg-[var(--bg-secondary)]">
              <p className="text-xs text-[var(--text-tertiary)]">DP Área</p>
              <p className="font-mono text-[var(--text-primary)]">{results.area.std}</p>
            </div>
            <div className="p-3 rounded bg-[var(--bg-secondary)]">
              <p className="text-xs text-[var(--text-tertiary)]">tR Médio (min)</p>
              <p className="font-mono text-[var(--text-primary)]">{results.rt.mean}</p>
            </div>
            <div className="p-3 rounded bg-[var(--bg-secondary)]">
              <p className="text-xs text-[var(--text-tertiary)]">Injeções (n)</p>
              <p className="font-mono text-[var(--text-primary)]">{results.n}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HPLC;
