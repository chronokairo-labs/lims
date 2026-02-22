import { useState } from 'react';
import { Droplets, Calculator, FlaskConical, Plus, Trash2, RotateCcw } from 'lucide-react';
import { useFormulaPanel } from '../../../hooks/useFormulaPanel';
import { toast } from 'react-toastify';

const Titration = () => {
  const { showFormulas } = useFormulaPanel();
  
  // Tipo de titulação
  const [titrationType, setTitrationType] = useState('acid-base');
  
  // Dados do titulante
  const [titrant, setTitrant] = useState({
    name: '',
    concentration: '',
    correctionFactor: '1.0000',
    molarMass: '',
  });
  
  // Dados do analito
  const [analyte, setAnalyte] = useState({
    name: '',
    molarMass: '',
    sampleWeight: '',
    aliquotVolume: '',
    dilutionVolume: '',
    stoichiometry: '1', // relação mol titulante : mol analito
  });
  
  // Replicatas
  const [replicates, setReplicates] = useState([
    { volume: '', blank: '0' },
    { volume: '', blank: '0' },
    { volume: '', blank: '0' },
  ]);
  
  // Resultados
  const [results, setResults] = useState(null);

  const titrationTypes = [
    { id: 'acid-base', name: 'Ácido-Base', description: 'Neutralização com indicador ou potenciométrica' },
    { id: 'redox', name: 'Óxido-Redução', description: 'Permanganometria, iodometria, etc.' },
    { id: 'complexometric', name: 'Complexométrica', description: 'EDTA para metais' },
    { id: 'precipitation', name: 'Precipitação', description: 'Argentometria (Mohr, Volhard)' },
  ];

  const addReplicate = () => {
    setReplicates([...replicates, { volume: '', blank: '0' }]);
  };

  const removeReplicate = (index) => {
    if (replicates.length > 2) {
      setReplicates(replicates.filter((_, i) => i !== index));
    }
  };

  const updateReplicate = (index, field, value) => {
    const updated = [...replicates];
    updated[index][field] = value;
    setReplicates(updated);
  };

  const resetForm = () => {
    setTitrant({ name: '', concentration: '', correctionFactor: '1.0000', molarMass: '' });
    setAnalyte({ name: '', molarMass: '', sampleWeight: '', aliquotVolume: '', dilutionVolume: '', stoichiometry: '1' });
    setReplicates([{ volume: '', blank: '0' }, { volume: '', blank: '0' }, { volume: '', blank: '0' }]);
    setResults(null);
  };

  const calculate = () => {
    // Validações
    const C = parseFloat(titrant.concentration);
    const f = parseFloat(titrant.correctionFactor) || 1;
    const MM = parseFloat(analyte.molarMass);
    const W = parseFloat(analyte.sampleWeight);
    const stoich = parseFloat(analyte.stoichiometry) || 1;

    if (isNaN(C) || C <= 0) {
      toast.error('Concentração do titulante inválida');
      return;
    }

    // Validar replicatas
    const validReplicates = replicates.filter(r => r.volume !== '' && !isNaN(parseFloat(r.volume)));
    if (validReplicates.length < 2) {
      toast.error('Mínimo de 2 replicatas válidas');
      return;
    }

    // Calcular volumes corrigidos (V - branco)
    const volumes = validReplicates.map(r => {
      const v = parseFloat(r.volume);
      const b = parseFloat(r.blank) || 0;
      return v - b;
    });

    // Estatísticas dos volumes
    const n = volumes.length;
    const meanVolume = volumes.reduce((a, b) => a + b, 0) / n;
    const stdVolume = Math.sqrt(volumes.reduce((acc, v) => acc + Math.pow(v - meanVolume, 2), 0) / (n - 1));
    const cvVolume = (stdVolume / meanVolume) * 100;

    // Calcular concentração/teor
    let concentration = null;
    let content = null;
    let contentUnit = '%';

    // C1 * V1 = C2 * V2 (considerando estequiometria)
    // mols titulante = C * f * V / 1000
    // mols analito = mols titulante / stoich
    
    const molsTitrant = (C * f * meanVolume) / 1000; // mols
    const molsAnalyte = molsTitrant / stoich;

    if (W && !isNaN(W) && W > 0) {
      // Cálculo de teor (%)
      if (MM && !isNaN(MM) && MM > 0) {
        const massAnalyte = molsAnalyte * MM * 1000; // mg
        content = (massAnalyte / W) * 100; // %
      }
      
      // Se tem alíquota e diluição, corrigir
      const aliquot = parseFloat(analyte.aliquotVolume);
      const dilution = parseFloat(analyte.dilutionVolume);
      if (aliquot && dilution && !isNaN(aliquot) && !isNaN(dilution)) {
        content = content * (dilution / aliquot);
      }
    } else if (analyte.aliquotVolume) {
      // Cálculo de concentração
      const aliquot = parseFloat(analyte.aliquotVolume);
      if (aliquot && !isNaN(aliquot)) {
        concentration = (molsAnalyte / (aliquot / 1000)) * 1000; // mmol/L ou equivalente
      }
    }

    // Meq (miliequivalentes)
    const meq = C * f * meanVolume;

    setResults({
      n,
      volumes,
      meanVolume: meanVolume.toFixed(4),
      stdVolume: stdVolume.toFixed(4),
      cvVolume: cvVolume.toFixed(2),
      molsTitrant: molsTitrant.toFixed(6),
      molsAnalyte: molsAnalyte.toFixed(6),
      meq: meq.toFixed(4),
      concentration: concentration?.toFixed(4),
      content: content?.toFixed(2),
      contentUnit,
      isPrecise: cvVolume <= 2.0,
      correctedConcentration: (C * f).toFixed(4),
    });

    toast.success('Cálculo realizado com sucesso!');
  };

  const showFormulasPanel = () => {
    const formulas = [
      {
        label: 'Princípio da Titulação',
        latex: 'C_1 \\cdot V_1 = C_2 \\cdot V_2',
        description: 'No ponto de equivalência',
      },
      {
        label: 'Mols do Titulante',
        latex: 'n_{titulante} = \\frac{C \\cdot f \\cdot V}{1000}',
        values: results ? `n = \\frac{${titrant.concentration} \\times ${titrant.correctionFactor} \\times ${results.meanVolume}}{1000}` : null,
        result: results?.molsTitrant,
      },
      {
        label: 'Mols do Analito',
        latex: 'n_{analito} = \\frac{n_{titulante}}{estequiometria}',
        values: results ? `n = \\frac{${results.molsTitrant}}{${analyte.stoichiometry}}` : null,
        result: results?.molsAnalyte,
      },
      {
        label: 'Teor (%)',
        latex: 'Teor = \\frac{n_{analito} \\cdot MM \\cdot 1000}{m_{amostra}} \\times 100',
        values: results?.content ? `Teor = \\frac{${results.molsAnalyte} \\times ${analyte.molarMass} \\times 1000}{${analyte.sampleWeight}} \\times 100` : null,
        result: results?.content ? `${results.content}%` : null,
      },
      {
        label: 'Miliequivalentes (meq)',
        latex: 'meq = C \\cdot f \\cdot V',
        values: results ? `meq = ${titrant.concentration} \\times ${titrant.correctionFactor} \\times ${results.meanVolume}` : null,
        result: results?.meq,
      },
      {
        label: 'Coeficiente de Variação',
        latex: 'CV\\% = \\frac{s}{\\bar{x}} \\times 100',
        values: results ? `CV\\% = \\frac{${results.stdVolume}}{${results.meanVolume}} \\times 100` : null,
        result: results ? `${results.cvVolume}%` : null,
      },
      {
        label: 'Fator de Correção',
        latex: 'f = \\frac{C_{real}}{C_{nominal}}',
        description: 'Determinado por padronização',
      },
    ];

    showFormulas(formulas, 'Titulação - Fórmulas');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="lab-page-title">
            <Droplets className="w-6 h-6 text-[var(--color-gold)]" />
            Titulação Volumétrica
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Análise volumétrica para determinação de concentração e teor
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={resetForm} className="lab-btn-ghost flex items-center gap-2">
            <RotateCcw className="w-4 h-4" />
            Limpar
          </button>
          <button onClick={showFormulasPanel} className="lab-btn-secondary flex items-center gap-2">
            <Calculator className="w-4 h-4" />
            Ver Fórmulas
          </button>
        </div>
      </div>

      {/* Tipo de Titulação */}
      <div className="lab-card">
        <h2 className="lab-section-title">Tipo de Titulação</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {titrationTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => setTitrationType(type.id)}
              className={`p-3 rounded-lg border-2 text-left transition-all ${
                titrationType === type.id
                  ? 'border-[var(--color-purple)] bg-[var(--color-purple)]/10'
                  : 'border-[var(--border-light)] hover:border-[var(--color-purple)]/50'
              }`}
            >
              <p className="font-medium text-[var(--text-primary)]">{type.name}</p>
              <p className="text-xs text-[var(--text-tertiary)] mt-1">{type.description}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Titulante */}
        <div className="lab-card">
          <h2 className="lab-section-title">Titulante (Solução Padrão)</h2>
          
          <div className="space-y-4">
            <div>
              <label className="lab-label">Nome do Titulante</label>
              <input
                type="text"
                value={titrant.name}
                onChange={(e) => setTitrant({ ...titrant, name: e.target.value })}
                placeholder="Ex: NaOH, HCl, EDTA, KMnO4..."
                className="lab-input"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="lab-label">Concentração (mol/L)</label>
                <input
                  type="number"
                  value={titrant.concentration}
                  onChange={(e) => setTitrant({ ...titrant, concentration: e.target.value })}
                  placeholder="Ex: 0.1"
                  step="any"
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">Fator de Correção (f)</label>
                <input
                  type="number"
                  value={titrant.correctionFactor}
                  onChange={(e) => setTitrant({ ...titrant, correctionFactor: e.target.value })}
                  placeholder="1.0000"
                  step="0.0001"
                  className="lab-input"
                />
              </div>
            </div>

            <div>
              <label className="lab-label">Massa Molar do Titulante (g/mol) - Opcional</label>
              <input
                type="number"
                value={titrant.molarMass}
                onChange={(e) => setTitrant({ ...titrant, molarMass: e.target.value })}
                placeholder="Ex: 40.00"
                step="any"
                className="lab-input"
              />
            </div>

            {titrant.concentration && titrant.correctionFactor && (
              <div className="p-3 rounded bg-[var(--bg-secondary)] text-sm">
                <span className="text-[var(--text-tertiary)]">Concentração corrigida: </span>
                <span className="font-mono text-[var(--text-primary)]">
                  {(parseFloat(titrant.concentration) * parseFloat(titrant.correctionFactor)).toFixed(4)} mol/L
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Analito */}
        <div className="lab-card">
          <h2 className="lab-section-title">Analito (Amostra)</h2>
          
          <div className="space-y-4">
            <div>
              <label className="lab-label">Nome do Analito</label>
              <input
                type="text"
                value={analyte.name}
                onChange={(e) => setAnalyte({ ...analyte, name: e.target.value })}
                placeholder="Ex: Ácido acético, Cálcio, Ferro..."
                className="lab-input"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="lab-label">Massa Molar (g/mol)</label>
                <input
                  type="number"
                  value={analyte.molarMass}
                  onChange={(e) => setAnalyte({ ...analyte, molarMass: e.target.value })}
                  placeholder="Ex: 60.05"
                  step="any"
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">Estequiometria (T:A)</label>
                <input
                  type="number"
                  value={analyte.stoichiometry}
                  onChange={(e) => setAnalyte({ ...analyte, stoichiometry: e.target.value })}
                  placeholder="1"
                  step="1"
                  min="1"
                  className="lab-input"
                />
                <p className="text-xs text-[var(--text-tertiary)] mt-1">mol titulante : mol analito</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="lab-label">Massa Amostra (mg)</label>
                <input
                  type="number"
                  value={analyte.sampleWeight}
                  onChange={(e) => setAnalyte({ ...analyte, sampleWeight: e.target.value })}
                  placeholder="Ex: 500"
                  step="any"
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">Alíquota (mL)</label>
                <input
                  type="number"
                  value={analyte.aliquotVolume}
                  onChange={(e) => setAnalyte({ ...analyte, aliquotVolume: e.target.value })}
                  placeholder="Ex: 10"
                  step="any"
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">Vol. Diluição (mL)</label>
                <input
                  type="number"
                  value={analyte.dilutionVolume}
                  onChange={(e) => setAnalyte({ ...analyte, dilutionVolume: e.target.value })}
                  placeholder="Ex: 100"
                  step="any"
                  className="lab-input"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Replicatas */}
      <div className="lab-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="lab-section-title mb-0">Volumes Gastos (Replicatas)</h2>
          <button
            onClick={addReplicate}
            className="flex items-center gap-1 text-sm text-[var(--color-purple)] hover:underline"
          >
            <Plus className="w-4 h-4" />
            Adicionar
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {replicates.map((rep, index) => (
            <div key={index} className="relative">
              <label className="lab-label">Rep. {index + 1} (mL)</label>
              <input
                type="number"
                value={rep.volume}
                onChange={(e) => updateReplicate(index, 'volume', e.target.value)}
                placeholder="0.00"
                step="0.01"
                className="lab-input"
              />
              <input
                type="number"
                value={rep.blank}
                onChange={(e) => updateReplicate(index, 'blank', e.target.value)}
                placeholder="Branco"
                step="0.01"
                className="lab-input mt-1 text-xs"
                title="Volume do branco (mL)"
              />
              {replicates.length > 2 && (
                <button
                  onClick={() => removeReplicate(index)}
                  className="absolute -top-1 -right-1 p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={calculate}
          className="lab-btn-primary w-full mt-6 flex items-center justify-center gap-2"
        >
          <FlaskConical className="w-4 h-4" />
          Calcular
        </button>
      </div>

      {/* Resultados */}
      {results && (
        <div className="lab-card">
          <h2 className="lab-section-title">Resultados</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="p-4 rounded-lg bg-[var(--bg-secondary)]">
              <p className="text-xs text-[var(--text-tertiary)]">Volume Médio</p>
              <p className="text-xl font-bold text-[var(--text-primary)]">{results.meanVolume} mL</p>
            </div>
            <div className="p-4 rounded-lg bg-[var(--bg-secondary)]">
              <p className="text-xs text-[var(--text-tertiary)]">Desvio Padrão</p>
              <p className="text-xl font-bold text-[var(--text-primary)]">{results.stdVolume} mL</p>
            </div>
            <div className={`p-4 rounded-lg ${results.isPrecise ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
              <p className="text-xs text-[var(--text-tertiary)]">CV%</p>
              <p className={`text-xl font-bold ${results.isPrecise ? 'text-green-600' : 'text-red-600'}`}>
                {results.cvVolume}% {results.isPrecise ? '✓' : '✗'}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-[var(--bg-secondary)]">
              <p className="text-xs text-[var(--text-tertiary)]">Replicatas (n)</p>
              <p className="text-xl font-bold text-[var(--text-primary)]">{results.n}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            <div className="p-3 rounded border border-[var(--border-light)]">
              <p className="text-xs text-[var(--text-tertiary)]">Mols Titulante</p>
              <p className="font-mono text-[var(--text-primary)]">{results.molsTitrant} mol</p>
            </div>
            <div className="p-3 rounded border border-[var(--border-light)]">
              <p className="text-xs text-[var(--text-tertiary)]">Mols Analito</p>
              <p className="font-mono text-[var(--text-primary)]">{results.molsAnalyte} mol</p>
            </div>
            <div className="p-3 rounded border border-[var(--border-light)]">
              <p className="text-xs text-[var(--text-tertiary)]">Miliequivalentes</p>
              <p className="font-mono text-[var(--text-primary)]">{results.meq} meq</p>
            </div>
          </div>

          {/* Resultado Principal */}
          {(results.content || results.concentration) && (
            <div className="p-6 rounded-lg bg-[var(--color-purple)] text-white text-center">
              <p className="text-sm opacity-80 mb-2">
                {results.content ? 'Teor do Analito' : 'Concentração do Analito'}
              </p>
              <p className="text-4xl font-bold">
                {results.content ? `${results.content}%` : `${results.concentration} mol/L`}
              </p>
              {analyte.name && (
                <p className="text-sm opacity-80 mt-2">{analyte.name}</p>
              )}
            </div>
          )}

          {/* Tabela de volumes */}
          <div className="mt-6">
            <h3 className="font-medium text-[var(--text-primary)] mb-3">Volumes Individuais</h3>
            <div className="overflow-x-auto">
              <table className="lab-table w-full">
                <thead>
                  <tr>
                    <th>Replicata</th>
                    <th>Volume (mL)</th>
                    <th>Desvio da Média</th>
                  </tr>
                </thead>
                <tbody>
                  {results.volumes.map((v, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td>{v.toFixed(4)}</td>
                      <td className={Math.abs(v - parseFloat(results.meanVolume)) > parseFloat(results.stdVolume) * 2 ? 'text-red-600' : ''}>
                        {(v - parseFloat(results.meanVolume)).toFixed(4)}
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

export default Titration;
