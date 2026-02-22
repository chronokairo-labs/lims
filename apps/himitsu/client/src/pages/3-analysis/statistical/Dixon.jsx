import { useState } from 'react';
import { analysisService } from '../../../services/api';
import { useFormulaPanel } from '../../../hooks/useFormulaPanel';
import {
  FlaskConical,
  Play,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  Beaker,
  BookOpen,
} from 'lucide-react';

const Dixon = () => {
  const [values, setValues] = useState('');
  const [confidence, setConfidence] = useState(95);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { openPanel } = useFormulaPanel();

  const parseValues = (input) => {
    return input
      .split(/[,;\s\n]+/)
      .map((v) => parseFloat(v.trim()))
      .filter((v) => !isNaN(v));
  };

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    const numericValues = parseValues(values);

    if (numericValues.length < 3) {
      setError('O teste de Dixon requer pelo menos 3 valores');
      setLoading(false);
      return;
    }

    if (numericValues.length > 30) {
      setError('O teste de Dixon é recomendado para conjuntos de até 30 valores');
      setLoading(false);
      return;
    }

    try {
      const response = await analysisService.dixonTest(numericValues, confidence);
      
      if (response.success) {
        setResult(response.result);
      } else {
        setError(response.message || 'Erro ao executar o teste');
      }
    } catch (err) {
      setError('Erro ao executar análise. Verifique os dados.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadSampleData = () => {
    setValues('10.2, 10.5, 10.3, 10.4, 10.1, 10.6, 15.2, 10.3');
  };

  const showFormulas = () => {
    if (!result) return;

    const sortedStr = result.sorted_data?.join(', ') || '';
    const n = result.n;
    const x1 = result.sorted_data?.[0];
    const x2 = result.sorted_data?.[1];
    const xn = result.sorted_data?.[n - 1];
    const xn1 = result.sorted_data?.[n - 2];
    const range = xn - x1;

    const formulas = [
      {
        label: 'Fórmula Q mínimo',
        latex: 'Q_{\\min} = \\frac{x_{(2)} - x_{(1)}}{x_{(n)} - x_{(1)}}',
        values: `Q_{\\min} = \\frac{${x2} - ${x1}}{${xn} - ${x1}} = \\frac{${(x2 - x1).toFixed(4)}}{${range.toFixed(4)}}`,
        result: result.q_low
      },
      {
        label: 'Fórmula Q máximo',
        latex: 'Q_{\\max} = \\frac{x_{(n)} - x_{(n-1)}}{x_{(n)} - x_{(1)}}',
        values: `Q_{\\max} = \\frac{${xn} - ${xn1}}{${xn} - ${x1}} = \\frac{${(xn - xn1).toFixed(4)}}{${range.toFixed(4)}}`,
        result: result.q_high
      },
      {
        label: 'Critério de decisão',
        latex: `Q_{calc} > Q_{crit} \\Rightarrow \\text{Outlier}`,
        values: `Q_{crit(${result.confidence_level}\\%, n=${n})} = ${result.critical_value}`,
      },
      {
        label: 'Dados ordenados',
        latex: `x_{(1)} \\leq x_{(2)} \\leq \\cdots \\leq x_{(n)}`,
        values: sortedStr,
      }
    ];

    openPanel('Teste de Dixon', formulas);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[var(--color-purple)] flex items-center justify-center">
          <FlaskConical className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Teste de Dixon</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Identificação estatística de outliers
          </p>
        </div>
      </div>

      {/* Input Section */}
      <div className="lab-card">
        <div className="lab-card-header flex items-center gap-2">
          <Beaker className="w-4 h-4 text-[var(--color-gold)]" />
          Entrada de Dados
        </div>
        <div className="lab-card-body space-y-4">
          <div>
            <label className="lab-label">
              Valores (separados por vírgula, ponto-e-vírgula ou nova linha)
            </label>
            <textarea
              value={values}
              onChange={(e) => setValues(e.target.value)}
              rows={4}
              placeholder="Ex: 10.2, 10.5, 10.3, 10.4, 10.1, 10.6, 15.2, 10.3"
              className="lab-textarea"
            />
            <p className="text-xs text-[var(--text-tertiary)] mt-1">
              Mínimo: 3 valores | Máximo recomendado: 30 valores
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="lab-label">Nível de Confiança</label>
              <select
                value={confidence}
                onChange={(e) => setConfidence(parseInt(e.target.value))}
                className="lab-select"
              >
                <option value={90}>90%</option>
                <option value={95}>95% (Recomendado)</option>
                <option value={99}>99%</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button
                onClick={loadSampleData}
                className="lab-btn-secondary"
              >
                Dados de Exemplo
              </button>
              <button
                onClick={handleAnalyze}
                disabled={loading || !values.trim()}
                className="lab-btn-primary flex-1"
              >
                {loading ? (
                  <span className="loading-spinner mr-2" />
                ) : (
                  <Play className="w-4 h-4 mr-2" />
                )}
                Executar Teste
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="lab-alert-error flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Summary */}
          <div className={`lab-card overflow-hidden ${
            result.outliers?.length > 0 
              ? 'border-[var(--color-gold)]' 
              : 'border-green-500'
          }`}>
            <div className={`px-5 py-4 flex items-center justify-between ${
              result.outliers?.length > 0 
                ? 'bg-[rgba(194,168,93,0.1)]' 
                : 'bg-green-50 dark:bg-green-900/20'
            }`}>
              <div className="flex items-center gap-3">
                {result.outliers?.length > 0 ? (
                  <>
                    <AlertTriangle className="w-6 h-6 text-[var(--color-gold)]" />
                    <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                      Outliers Detectados
                    </h2>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                    <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                      Nenhum Outlier Detectado
                    </h2>
                  </>
                )}
              </div>
              <button
                onClick={showFormulas}
                className="lab-btn-accent flex items-center gap-2 text-sm"
              >
                <BookOpen className="w-4 h-4" />
                Ver Fórmulas
              </button>
            </div>
            <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold lab-number text-[var(--text-accent)]">{result.n}</p>
                <p className="text-xs text-[var(--text-tertiary)] uppercase tracking-wide">Amostras</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold lab-number text-[var(--text-accent)]">{result.confidence_level}%</p>
                <p className="text-xs text-[var(--text-tertiary)] uppercase tracking-wide">Confiança</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold lab-number text-[var(--text-accent)]">{result.critical_value}</p>
                <p className="text-xs text-[var(--text-tertiary)] uppercase tracking-wide">Q Crítico</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold lab-number text-[var(--color-gold)]">{result.outliers?.length || 0}</p>
                <p className="text-xs text-[var(--text-tertiary)] uppercase tracking-wide">Outliers</p>
              </div>
            </div>
          </div>

          {/* Detailed Results */}
          <div className="lab-card">
            <div className="lab-card-header">Análise Q de Dixon</div>
            <div className="lab-card-body space-y-5">
              {/* Q Values */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={`p-4 rounded-lg border-2 transition-colors ${
                  result.low_outlier 
                    ? 'border-red-400 bg-red-50 dark:bg-red-900/20' 
                    : 'border-[var(--border-light)] bg-[var(--bg-hover)]'
                }`}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-[var(--text-primary)]">
                      Q<sub>mín</sub> (valor menor)
                    </span>
                    {result.low_outlier ? (
                      <span className="lab-badge-error">Outlier</span>
                    ) : (
                      <span className="lab-badge-success">OK</span>
                    )}
                  </div>
                  <p className="text-3xl font-bold lab-number text-[var(--text-primary)]">
                    {result.q_low}
                  </p>
                  <p className="text-sm text-[var(--text-tertiary)] mt-1">
                    {result.low_outlier 
                      ? `> ${result.critical_value} (limite)` 
                      : `≤ ${result.critical_value} (limite)`}
                  </p>
                </div>
                <div className={`p-4 rounded-lg border-2 transition-colors ${
                  result.high_outlier 
                    ? 'border-red-400 bg-red-50 dark:bg-red-900/20' 
                    : 'border-[var(--border-light)] bg-[var(--bg-hover)]'
                }`}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-[var(--text-primary)]">
                      Q<sub>máx</sub> (valor maior)
                    </span>
                    {result.high_outlier ? (
                      <span className="lab-badge-error">Outlier</span>
                    ) : (
                      <span className="lab-badge-success">OK</span>
                    )}
                  </div>
                  <p className="text-3xl font-bold lab-number text-[var(--text-primary)]">
                    {result.q_high}
                  </p>
                  <p className="text-sm text-[var(--text-tertiary)] mt-1">
                    {result.high_outlier 
                      ? `> ${result.critical_value} (limite)` 
                      : `≤ ${result.critical_value} (limite)`}
                  </p>
                </div>
              </div>

              <div className="lab-divider-gold" />

              {/* Sorted Values */}
              <div>
                <h4 className="lab-label">Valores Ordenados</h4>
                <div className="flex flex-wrap gap-2">
                  {result.sorted_data?.map((value, index) => {
                    const isMinOutlier = result.low_outlier && index === 0;
                    const isMaxOutlier = result.high_outlier && index === result.sorted_data.length - 1;
                    
                    return (
                      <span
                        key={index}
                        className={`px-3 py-1.5 rounded-md text-sm font-mono ${
                          isMinOutlier || isMaxOutlier
                            ? 'bg-red-100 text-red-800 border-2 border-red-400 dark:bg-red-900/30 dark:text-red-300'
                            : 'bg-[var(--bg-hover)] text-[var(--text-primary)] border border-[var(--border-light)]'
                        }`}
                      >
                        {value}
                        {(isMinOutlier || isMaxOutlier) && (
                          <AlertTriangle className="w-3 h-3 inline ml-1" />
                        )}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Clean Values */}
              {result.clean_data && result.clean_data.length !== result.sorted_data?.length && (
                <div>
                  <h4 className="lab-label">Valores Limpos (sem outliers)</h4>
                  <div className="flex flex-wrap gap-2">
                    {result.clean_data.map((value, index) => (
                      <span
                        key={index}
                        className="px-3 py-1.5 rounded-md text-sm font-mono bg-green-100 text-green-800 border border-green-300 dark:bg-green-900/30 dark:text-green-300"
                      >
                        {value}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="lab-alert-info">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-[var(--color-purple)] flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-[var(--text-primary)] mb-2">
              Sobre o Teste de Dixon (Q Test)
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mb-3">
              O teste Q de Dixon é utilizado para identificar valores discrepantes (outliers) 
              em pequenos conjuntos de dados (3-30 valores). O teste compara a diferença entre 
              o valor suspeito e seu vizinho mais próximo com a amplitude total dos dados.
            </p>
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-[var(--text-secondary)]">
                  Q<sub>calc</sub> &gt; Q<sub>crit</sub> → Outlier
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-[var(--text-secondary)]">
                  Q<sub>calc</sub> ≤ Q<sub>crit</sub> → Válido
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dixon;
