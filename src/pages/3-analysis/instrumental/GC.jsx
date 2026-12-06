import { useState } from 'react';
import { Flame, Plus, Trash2, Calculator, AlertTriangle, CheckCircle, BarChart3 } from 'lucide-react';
import { toast } from 'react-toastify';
import { useFormulaPanel } from '../../../hooks/useFormulaPanel';

const GC = () => {
  const { setFormulas } = useFormulaPanel();

  // Tipo de análise
  const [analysisType, setAnalysisType] = useState('residual_solvents'); // residual_solvents, purity, identification

  // Dados de picos
  const [peaks, setPeaks] = useState([]);
  const [newPeak, setNewPeak] = useState({
    name: '',
    retentionTime: '',
    area: '',
    height: '',
    concentration: '',
  });

  // Parâmetros do método
  const [method, setMethod] = useState({
    column: '',
    carrierGas: 'N2',
    flowRate: '',
    injectorTemp: '',
    detectorTemp: '',
    ovenProgram: '',
    injectionVolume: '',
    splitRatio: '',
  });

  // Limites ICH para solventes residuais
  const ichLimits = {
    'Classe 1': {
      'Benzeno': 2,
      '1,1-Dicloroeteno': 8,
      '1,2-Dicloroetano': 5,
      '1,1,1-Tricloroetano': 1500,
    },
    'Classe 2': {
      'Acetonitrila': 410,
      'Clorofórmio': 60,
      'Diclorometano': 600,
      'Metanol': 3000,
      'Hexano': 290,
      'Tolueno': 890,
      'Piridina': 200,
    },
    'Classe 3': {
      'Acetona': 5000,
      'Etanol': 5000,
      'Acetato de etila': 5000,
      'Éter etílico': 5000,
      'Isopropanol': 5000,
      'DMSO': 5000,
    },
  };

  // Resultados
  const [results, setResults] = useState(null);

  const addPeak = () => {
    if (!newPeak.name || !newPeak.retentionTime || !newPeak.area) {
      toast.error('Preencha nome, tempo de retenção e área');
      return;
    }

    const peak = {
      ...newPeak,
      id: Date.now(),
      retentionTime: parseFloat(newPeak.retentionTime),
      area: parseFloat(newPeak.area),
      height: parseFloat(newPeak.height) || 0,
      concentration: parseFloat(newPeak.concentration) || 0,
    };

    setPeaks([...peaks, peak]);
    setNewPeak({
      name: '',
      retentionTime: '',
      area: '',
      height: '',
      concentration: '',
    });
  };

  const removePeak = (id) => {
    setPeaks(peaks.filter(p => p.id !== id));
  };

  const calculateResults = () => {
    if (peaks.length === 0) {
      toast.error('Adicione pelo menos um pico');
      return;
    }

    const totalArea = peaks.reduce((sum, p) => sum + p.area, 0);

    // Cálculos
    const peakResults = peaks.map(peak => {
      const areaPercent = (peak.area / totalArea) * 100;
      
      // Verificar limite ICH para solventes
      let ichClass = null;
      let ichLimit = null;
      let status = 'ok';

      for (const [className, solvents] of Object.entries(ichLimits)) {
        if (solvents[peak.name]) {
          ichClass = className;
          ichLimit = solvents[peak.name];
          if (peak.concentration > ichLimit) {
            status = 'fail';
          }
          break;
        }
      }

      return {
        ...peak,
        areaPercent,
        ichClass,
        ichLimit,
        status,
      };
    });

    // Ordenar por área decrescente
    peakResults.sort((a, b) => b.area - a.area);

    // Verificar conformidade geral
    const hasFailures = peakResults.some(p => p.status === 'fail');

    const calculatedResults = {
      peaks: peakResults,
      totalArea,
      totalPeaks: peaks.length,
      conformity: !hasFailures,
      analysisDate: new Date().toISOString(),
    };

    setResults(calculatedResults);

    // Fórmulas
    setFormulas([
      {
        title: 'Área Normalizada (%)',
        latex: '\\text{Área}\\% = \\frac{A_i}{\\sum A} \\times 100',
      },
      {
        title: 'Fator de Resposta',
        latex: 'RF = \\frac{A_{padrão}}{C_{padrão}}',
      },
      {
        title: 'Concentração',
        latex: 'C = \\frac{A_{amostra}}{RF}',
      },
      {
        title: 'Limite ICH (ppm)',
        latex: 'PDE = \\frac{\\text{dose diária}}{\\text{fator de segurança}}',
      },
    ]);

    toast.success('Análise calculada');
  };

  const getClassColor = (ichClass) => {
    if (ichClass === 'Classe 1') return 'text-red-500 bg-red-100 dark:bg-red-900/30';
    if (ichClass === 'Classe 2') return 'text-amber-500 bg-amber-100 dark:bg-amber-900/30';
    if (ichClass === 'Classe 3') return 'text-green-500 bg-green-100 dark:bg-green-900/30';
    return 'text-gray-500 bg-gray-100 dark:bg-gray-900/30';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="lab-page-title">
            <Flame className="w-6 h-6 text-orange-500" />
            Cromatografia Gasosa (CG)
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Análise de solventes residuais e compostos voláteis
          </p>
        </div>
      </div>

      {/* Tipo de Análise */}
      <div className="lab-card">
        <h2 className="lab-section-title">Tipo de Análise</h2>
        <div className="flex gap-4">
          {[
            { id: 'residual_solvents', label: 'Solventes Residuais (ICH Q3C)' },
            { id: 'purity', label: 'Pureza por Área Normalizada' },
            { id: 'identification', label: 'Identificação por tR' },
          ].map(type => (
            <label key={type.id} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="analysisType"
                checked={analysisType === type.id}
                onChange={() => setAnalysisType(type.id)}
                className="w-4 h-4"
              />
              <span className="text-sm">{type.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Parâmetros do Método */}
      <div className="lab-card">
        <h2 className="lab-section-title">Parâmetros do Método</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="lab-label">Coluna</label>
            <input
              type="text"
              value={method.column}
              onChange={(e) => setMethod({ ...method, column: e.target.value })}
              placeholder="Ex: DB-624, 30m x 0.53mm"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Gás de Arraste</label>
            <select
              value={method.carrierGas}
              onChange={(e) => setMethod({ ...method, carrierGas: e.target.value })}
              className="lab-input"
            >
              <option value="N2">Nitrogênio (N₂)</option>
              <option value="He">Hélio (He)</option>
              <option value="H2">Hidrogênio (H₂)</option>
            </select>
          </div>
          <div>
            <label className="lab-label">Vazão (mL/min)</label>
            <input
              type="number"
              value={method.flowRate}
              onChange={(e) => setMethod({ ...method, flowRate: e.target.value })}
              placeholder="Ex: 1.0"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Split Ratio</label>
            <input
              type="text"
              value={method.splitRatio}
              onChange={(e) => setMethod({ ...method, splitRatio: e.target.value })}
              placeholder="Ex: 1:20"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">T. Injetor (°C)</label>
            <input
              type="number"
              value={method.injectorTemp}
              onChange={(e) => setMethod({ ...method, injectorTemp: e.target.value })}
              placeholder="Ex: 200"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">T. Detector (°C)</label>
            <input
              type="number"
              value={method.detectorTemp}
              onChange={(e) => setMethod({ ...method, detectorTemp: e.target.value })}
              placeholder="Ex: 250"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Vol. Injeção (µL)</label>
            <input
              type="number"
              value={method.injectionVolume}
              onChange={(e) => setMethod({ ...method, injectionVolume: e.target.value })}
              placeholder="Ex: 1.0"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Programa Forno</label>
            <input
              type="text"
              value={method.ovenProgram}
              onChange={(e) => setMethod({ ...method, ovenProgram: e.target.value })}
              placeholder="Ex: 40°C 5min, 10°C/min até 200°C"
              className="lab-input"
            />
          </div>
        </div>
      </div>

      {/* Entrada de Picos */}
      <div className="lab-card">
        <h2 className="lab-section-title">Dados dos Picos</h2>
        
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-4">
          <div>
            <label className="lab-label">Nome/Composto</label>
            <input
              type="text"
              value={newPeak.name}
              onChange={(e) => setNewPeak({ ...newPeak, name: e.target.value })}
              placeholder="Ex: Metanol"
              className="lab-input"
              list="solvents-list"
            />
            <datalist id="solvents-list">
              {Object.values(ichLimits).flatMap(cls => Object.keys(cls)).map(solvent => (
                <option key={solvent} value={solvent} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="lab-label">tR (min)</label>
            <input
              type="number"
              step="0.001"
              value={newPeak.retentionTime}
              onChange={(e) => setNewPeak({ ...newPeak, retentionTime: e.target.value })}
              placeholder="0.000"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Área</label>
            <input
              type="number"
              value={newPeak.area}
              onChange={(e) => setNewPeak({ ...newPeak, area: e.target.value })}
              placeholder="0"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Altura</label>
            <input
              type="number"
              value={newPeak.height}
              onChange={(e) => setNewPeak({ ...newPeak, height: e.target.value })}
              placeholder="0"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Conc. (ppm)</label>
            <input
              type="number"
              value={newPeak.concentration}
              onChange={(e) => setNewPeak({ ...newPeak, concentration: e.target.value })}
              placeholder="0"
              className="lab-input"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={addPeak}
              className="lab-btn-secondary w-full flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Adicionar
            </button>
          </div>
        </div>

        {/* Lista de Picos */}
        {peaks.length > 0 && (
          <div className="overflow-x-auto">
            <table className="lab-table">
              <thead>
                <tr>
                  <th>Composto</th>
                  <th>tR (min)</th>
                  <th>Área</th>
                  <th>Altura</th>
                  <th>Conc. (ppm)</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {peaks.map(peak => (
                  <tr key={peak.id}>
                    <td className="font-medium">{peak.name}</td>
                    <td>{peak.retentionTime.toFixed(3)}</td>
                    <td>{peak.area.toLocaleString()}</td>
                    <td>{peak.height.toLocaleString()}</td>
                    <td>{peak.concentration || '-'}</td>
                    <td>
                      <button
                        onClick={() => removePeak(peak.id)}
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
          disabled={peaks.length === 0}
          className="lab-btn-primary mt-4 flex items-center gap-2"
        >
          <Calculator className="w-4 h-4" />
          Calcular Resultados
        </button>
      </div>

      {/* Resultados */}
      {results && (
        <div className="lab-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="lab-section-title mb-0">Resultados</h2>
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

          {/* Resumo */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="p-4 rounded-lg bg-[var(--bg-secondary)] text-center">
              <p className="text-2xl font-bold">{results.totalPeaks}</p>
              <p className="text-xs text-[var(--text-tertiary)]">Picos Detectados</p>
            </div>
            <div className="p-4 rounded-lg bg-[var(--bg-secondary)] text-center">
              <p className="text-2xl font-bold">{results.totalArea.toLocaleString()}</p>
              <p className="text-xs text-[var(--text-tertiary)]">Área Total</p>
            </div>
            <div className="p-4 rounded-lg bg-[var(--bg-secondary)] text-center">
              <p className={`text-2xl font-bold ${results.conformity ? 'text-green-600' : 'text-red-600'}`}>
                {results.conformity ? 'APROVADO' : 'REPROVADO'}
              </p>
              <p className="text-xs text-[var(--text-tertiary)]">Status ICH Q3C</p>
            </div>
          </div>

          {/* Tabela de Resultados */}
          <div className="overflow-x-auto">
            <table className="lab-table">
              <thead>
                <tr>
                  <th>Composto</th>
                  <th>tR (min)</th>
                  <th>Área %</th>
                  <th>Conc. (ppm)</th>
                  <th>Classe ICH</th>
                  <th>Limite (ppm)</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {results.peaks.map(peak => (
                  <tr key={peak.id} className={peak.status === 'fail' ? 'bg-red-50 dark:bg-red-900/10' : ''}>
                    <td className="font-medium">{peak.name}</td>
                    <td>{peak.retentionTime.toFixed(3)}</td>
                    <td>{peak.areaPercent.toFixed(2)}%</td>
                    <td>{peak.concentration || '-'}</td>
                    <td>
                      {peak.ichClass && (
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${getClassColor(peak.ichClass)}`}>
                          {peak.ichClass}
                        </span>
                      )}
                    </td>
                    <td>{peak.ichLimit ? `≤ ${peak.ichLimit}` : '-'}</td>
                    <td>
                      {peak.status === 'ok' ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : peak.status === 'fail' ? (
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                      ) : (
                        '-'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Referência ICH Q3C */}
      {analysisType === 'residual_solvents' && (
        <div className="lab-card">
          <h2 className="lab-section-title flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Referência ICH Q3C - Solventes Residuais
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(ichLimits).map(([className, solvents]) => (
              <div key={className} className={`p-4 rounded-lg ${getClassColor(className)}`}>
                <h3 className="font-bold mb-2">{className}</h3>
                <p className="text-xs mb-3">
                  {className === 'Classe 1' && 'Evitar - carcinogênicos/tóxicos'}
                  {className === 'Classe 2' && 'Limitar - não genotóxicos'}
                  {className === 'Classe 3' && 'Baixa toxicidade'}
                </p>
                <div className="space-y-1 text-xs">
                  {Object.entries(solvents).slice(0, 4).map(([solvent, limit]) => (
                    <div key={solvent} className="flex justify-between">
                      <span>{solvent}</span>
                      <span className="font-mono">≤{limit} ppm</span>
                    </div>
                  ))}
                  {Object.keys(solvents).length > 4 && (
                    <p className="text-[var(--text-tertiary)]">+{Object.keys(solvents).length - 4} mais...</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {peaks.length === 0 && !results && (
        <div className="lab-card text-center py-8">
          <Flame className="w-12 h-12 mx-auto text-[var(--text-tertiary)] mb-4" />
          <h3 className="text-lg font-medium mb-2">Adicione dados dos picos</h3>
          <p className="text-[var(--text-tertiary)]">
            Insira os dados do cromatograma para calcular resultados
          </p>
        </div>
      )}
    </div>
  );
};

export default GC;
