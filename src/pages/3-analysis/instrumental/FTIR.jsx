import { useState } from 'react';
import { Radio, Plus, Trash2, CheckCircle, XCircle, Search, Sparkles } from 'lucide-react';
import { toast } from 'react-toastify';
import { useFormulaPanel } from '../../../hooks/useFormulaPanel';

const FTIR = () => {
  const { setFormulas } = useFormulaPanel();

  // Tipo de análise
  const [analysisType, setAnalysisType] = useState('identification'); // identification, comparison

  // Picos do espectro
  const [peaks, setPeaks] = useState([]);
  const [newPeak, setNewPeak] = useState({
    wavenumber: '',
    intensity: 'strong', // strong, medium, weak
    assignment: '',
  });

  // Bandas de referência para grupos funcionais
  const functionalGroups = {
    'O-H (álcool)': { range: [3200, 3600], type: 'Largo' },
    'O-H (ácido)': { range: [2500, 3300], type: 'Muito largo' },
    'N-H (amina)': { range: [3300, 3500], type: 'Médio' },
    'C-H (sp³)': { range: [2850, 2960], type: 'Forte' },
    'C-H (sp²)': { range: [3000, 3100], type: 'Médio' },
    'C-H (sp)': { range: [3300, 3320], type: 'Forte' },
    'C≡N (nitrila)': { range: [2210, 2260], type: 'Forte' },
    'C≡C (alcino)': { range: [2100, 2260], type: 'Fraco' },
    'C=O (aldeído)': { range: [1720, 1740], type: 'Forte' },
    'C=O (cetona)': { range: [1705, 1725], type: 'Forte' },
    'C=O (éster)': { range: [1735, 1750], type: 'Forte' },
    'C=O (ácido)': { range: [1700, 1725], type: 'Forte' },
    'C=O (amida)': { range: [1630, 1690], type: 'Forte' },
    'C=C (alceno)': { range: [1620, 1680], type: 'Variável' },
    'C=C (aromático)': { range: [1450, 1600], type: 'Médio' },
    'N-O (nitro)': { range: [1515, 1560], type: 'Forte' },
    'C-O (éter)': { range: [1000, 1300], type: 'Forte' },
    'C-O (álcool)': { range: [1050, 1150], type: 'Forte' },
    'C-Cl': { range: [600, 800], type: 'Forte' },
    'C-Br': { range: [500, 600], type: 'Forte' },
  };

  // Espectro de referência para comparação
  const [referencePeaks, setReferencePeaks] = useState([]);
  const [newRefPeak, setNewRefPeak] = useState({ wavenumber: '' });

  // Resultados
  const [results, setResults] = useState(null);

  const addPeak = () => {
    if (!newPeak.wavenumber) {
      toast.error('Informe o número de onda');
      return;
    }

    const wavenumber = parseFloat(newPeak.wavenumber);
    
    // Identificar grupo funcional automaticamente
    let assignment = newPeak.assignment;
    if (!assignment) {
      for (const [group, data] of Object.entries(functionalGroups)) {
        if (wavenumber >= data.range[0] && wavenumber <= data.range[1]) {
          assignment = group;
          break;
        }
      }
    }

    const peak = {
      id: Date.now(),
      wavenumber,
      intensity: newPeak.intensity,
      assignment: assignment || 'Não identificado',
    };

    setPeaks([...peaks, peak].sort((a, b) => b.wavenumber - a.wavenumber));
    setNewPeak({ wavenumber: '', intensity: 'strong', assignment: '' });
  };

  const removePeak = (id) => {
    setPeaks(peaks.filter(p => p.id !== id));
  };

  const addReferencePeak = () => {
    if (!newRefPeak.wavenumber) return;
    setReferencePeaks([...referencePeaks, parseFloat(newRefPeak.wavenumber)].sort((a, b) => b - a));
    setNewRefPeak({ wavenumber: '' });
  };

  const analyzeSpectrum = () => {
    if (peaks.length === 0) {
      toast.error('Adicione pelo menos um pico');
      return;
    }

    let analysisResults;

    if (analysisType === 'identification') {
      // Identificação de grupos funcionais
      const identifiedGroups = {};
      
      peaks.forEach(peak => {
        for (const [group, data] of Object.entries(functionalGroups)) {
          if (peak.wavenumber >= data.range[0] && peak.wavenumber <= data.range[1]) {
            if (!identifiedGroups[group]) {
              identifiedGroups[group] = {
                ...data,
                peaks: [],
              };
            }
            identifiedGroups[group].peaks.push(peak.wavenumber);
          }
        }
      });

      analysisResults = {
        type: 'identification',
        groups: identifiedGroups,
        totalPeaks: peaks.length,
        identifiedCount: Object.keys(identifiedGroups).length,
      };

    } else {
      // Comparação com referência
      if (referencePeaks.length === 0) {
        toast.error('Adicione picos de referência para comparação');
        return;
      }

      const tolerance = 10; // cm⁻¹
      let matches = 0;
      const matchDetails = [];

      peaks.forEach(samplePeak => {
        const match = referencePeaks.find(refPeak => 
          Math.abs(samplePeak.wavenumber - refPeak) <= tolerance
        );
        if (match) {
          matches++;
          matchDetails.push({
            sample: samplePeak.wavenumber,
            reference: match,
            diff: Math.abs(samplePeak.wavenumber - match),
          });
        }
      });

      const similarity = (matches / Math.max(peaks.length, referencePeaks.length)) * 100;

      analysisResults = {
        type: 'comparison',
        similarity,
        matches,
        totalSample: peaks.length,
        totalReference: referencePeaks.length,
        matchDetails,
        isMatch: similarity >= 90,
      };
    }

    setResults(analysisResults);

    // Fórmulas
    setFormulas([
      {
        title: 'Número de Onda',
        latex: '\\tilde{\\nu} = \\frac{1}{\\lambda} \\text{ (cm}^{-1}\\text{)}',
      },
      {
        title: 'Lei de Beer-Lambert (IR)',
        latex: 'A = \\log\\frac{I_0}{I} = \\varepsilon \\cdot c \\cdot l',
      },
      {
        title: 'Frequência de Estiramento',
        latex: '\\tilde{\\nu} = \\frac{1}{2\\pi c}\\sqrt{\\frac{k}{\\mu}}',
      },
      {
        title: 'Similaridade',
        latex: 'S\\% = \\frac{\\text{Matches}}{\\max(n_1, n_2)} \\times 100',
      },
    ]);

    toast.success('Análise realizada');
  };

  const getIntensityLabel = (intensity) => {
    const labels = {
      strong: { label: 'Forte', abbr: 'F', color: 'text-green-600' },
      medium: { label: 'Médio', abbr: 'M', color: 'text-amber-600' },
      weak: { label: 'Fraco', abbr: 'f', color: 'text-gray-500' },
    };
    return labels[intensity] || labels.medium;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="lab-page-title">
            <Radio className="w-6 h-6 text-red-500" />
            Espectroscopia FTIR
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Identificação de grupos funcionais por infravermelho
          </p>
        </div>
      </div>

      {/* Tipo de Análise */}
      <div className="lab-card">
        <h2 className="lab-section-title">Tipo de Análise</h2>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="analysisType"
              checked={analysisType === 'identification'}
              onChange={() => setAnalysisType('identification')}
              className="w-4 h-4"
            />
            <span className="text-sm">Identificação de Grupos Funcionais</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="analysisType"
              checked={analysisType === 'comparison'}
              onChange={() => setAnalysisType('comparison')}
              className="w-4 h-4"
            />
            <span className="text-sm">Comparação com Referência</span>
          </label>
        </div>
      </div>

      {/* Entrada de Picos - Amostra */}
      <div className="lab-card">
        <h2 className="lab-section-title">Picos do Espectro (Amostra)</h2>
        
        <div className="grid grid-cols-4 gap-4 mb-4">
          <div>
            <label className="lab-label">Número de Onda (cm⁻¹)</label>
            <input
              type="number"
              value={newPeak.wavenumber}
              onChange={(e) => setNewPeak({ ...newPeak, wavenumber: e.target.value })}
              placeholder="Ex: 1715"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Intensidade</label>
            <select
              value={newPeak.intensity}
              onChange={(e) => setNewPeak({ ...newPeak, intensity: e.target.value })}
              className="lab-input"
            >
              <option value="strong">Forte (F)</option>
              <option value="medium">Médio (M)</option>
              <option value="weak">Fraco (f)</option>
            </select>
          </div>
          <div>
            <label className="lab-label">Atribuição (opcional)</label>
            <input
              type="text"
              value={newPeak.assignment}
              onChange={(e) => setNewPeak({ ...newPeak, assignment: e.target.value })}
              placeholder="Auto-detectado"
              className="lab-input"
              list="groups-list"
            />
            <datalist id="groups-list">
              {Object.keys(functionalGroups).map(group => (
                <option key={group} value={group} />
              ))}
            </datalist>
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
                  <th>ν̃ (cm⁻¹)</th>
                  <th>Intensidade</th>
                  <th>Atribuição</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {peaks.map(peak => {
                  const int = getIntensityLabel(peak.intensity);
                  return (
                    <tr key={peak.id}>
                      <td className="font-mono font-medium">{peak.wavenumber}</td>
                      <td>
                        <span className={int.color}>{int.label}</span>
                      </td>
                      <td>{peak.assignment}</td>
                      <td>
                        <button
                          onClick={() => removePeak(peak.id)}
                          className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Picos de Referência (para comparação) */}
      {analysisType === 'comparison' && (
        <div className="lab-card">
          <h2 className="lab-section-title">Picos de Referência</h2>
          
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <label className="lab-label">Número de Onda (cm⁻¹)</label>
              <input
                type="number"
                value={newRefPeak.wavenumber}
                onChange={(e) => setNewRefPeak({ wavenumber: e.target.value })}
                placeholder="Ex: 1715"
                className="lab-input"
                onKeyPress={(e) => e.key === 'Enter' && addReferencePeak()}
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={addReferencePeak}
                className="lab-btn-secondary flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Adicionar
              </button>
            </div>
          </div>

          {referencePeaks.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {referencePeaks.map((peak, idx) => (
                <span 
                  key={idx} 
                  className="px-3 py-1 rounded-full bg-[var(--bg-secondary)] text-sm font-mono flex items-center gap-2"
                >
                  {peak} cm⁻¹
                  <button
                    onClick={() => setReferencePeaks(referencePeaks.filter((_, i) => i !== idx))}
                    className="text-red-500 hover:text-red-700"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Botão de Análise */}
      <button
        onClick={analyzeSpectrum}
        disabled={peaks.length === 0}
        className="lab-btn-primary flex items-center gap-2"
      >
        <Search className="w-4 h-4" />
        Analisar Espectro
      </button>

      {/* Resultados - Identificação */}
      {results && results.type === 'identification' && (
        <div className="lab-card">
          <h2 className="lab-section-title flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            Grupos Funcionais Identificados
          </h2>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="p-4 rounded-lg bg-[var(--bg-secondary)] text-center">
              <p className="text-2xl font-bold">{results.totalPeaks}</p>
              <p className="text-xs text-[var(--text-tertiary)]">Picos Analisados</p>
            </div>
            <div className="p-4 rounded-lg bg-[var(--bg-secondary)] text-center">
              <p className="text-2xl font-bold text-purple-600">{results.identifiedCount}</p>
              <p className="text-xs text-[var(--text-tertiary)]">Grupos Identificados</p>
            </div>
          </div>

          <div className="space-y-3">
            {Object.entries(results.groups).map(([group, data]) => (
              <div key={group} className="p-4 rounded-lg border border-[var(--border-light)]">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-[var(--color-purple)]">{group}</h3>
                    <p className="text-sm text-[var(--text-tertiary)]">
                      Faixa: {data.range[0]} - {data.range[1]} cm⁻¹ • {data.type}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm">
                      {data.peaks.join(', ')} cm⁻¹
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Resultados - Comparação */}
      {results && results.type === 'comparison' && (
        <div className="lab-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="lab-section-title mb-0">Resultado da Comparação</h2>
            <span className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
              results.isMatch 
                ? 'bg-green-100 text-green-700 dark:bg-green-900/30' 
                : 'bg-red-100 text-red-700 dark:bg-red-900/30'
            }`}>
              {results.isMatch ? (
                <><CheckCircle className="w-4 h-4" /> Conforme</>
              ) : (
                <><XCircle className="w-4 h-4" /> Não Conforme</>
              )}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="p-4 rounded-lg bg-[var(--bg-secondary)] text-center">
              <p className={`text-2xl font-bold ${results.isMatch ? 'text-green-600' : 'text-red-600'}`}>
                {results.similarity.toFixed(1)}%
              </p>
              <p className="text-xs text-[var(--text-tertiary)]">Similaridade</p>
            </div>
            <div className="p-4 rounded-lg bg-[var(--bg-secondary)] text-center">
              <p className="text-2xl font-bold">{results.matches}</p>
              <p className="text-xs text-[var(--text-tertiary)]">Coincidências</p>
            </div>
            <div className="p-4 rounded-lg bg-[var(--bg-secondary)] text-center">
              <p className="text-2xl font-bold">{results.totalSample}</p>
              <p className="text-xs text-[var(--text-tertiary)]">Picos Amostra</p>
            </div>
            <div className="p-4 rounded-lg bg-[var(--bg-secondary)] text-center">
              <p className="text-2xl font-bold">{results.totalReference}</p>
              <p className="text-xs text-[var(--text-tertiary)]">Picos Referência</p>
            </div>
          </div>

          {results.matchDetails.length > 0 && (
            <div>
              <h3 className="font-medium mb-2">Picos Coincidentes (±10 cm⁻¹)</h3>
              <div className="overflow-x-auto">
                <table className="lab-table">
                  <thead>
                    <tr>
                      <th>Amostra (cm⁻¹)</th>
                      <th>Referência (cm⁻¹)</th>
                      <th>Diferença</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.matchDetails.map((match, idx) => (
                      <tr key={idx}>
                        <td className="font-mono">{match.sample}</td>
                        <td className="font-mono">{match.reference}</td>
                        <td className="font-mono">{match.diff.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tabela de Referência */}
      <div className="lab-card">
        <h2 className="lab-section-title">Referência - Grupos Funcionais</h2>
        
        <div className="overflow-x-auto">
          <table className="lab-table text-sm">
            <thead>
              <tr>
                <th>Grupo Funcional</th>
                <th>Faixa (cm⁻¹)</th>
                <th>Intensidade</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(functionalGroups).slice(0, 12).map(([group, data]) => (
                <tr key={group}>
                  <td className="font-medium">{group}</td>
                  <td className="font-mono">{data.range[0]} - {data.range[1]}</td>
                  <td>{data.type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FTIR;
