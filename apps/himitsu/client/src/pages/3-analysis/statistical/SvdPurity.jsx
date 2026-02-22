import { useState } from 'react';
import { analysisService } from '../../../services/api';
import { useFormulaPanel } from '../../../hooks/useFormulaPanel';
import { GitBranch, AlertTriangle, Info, AlertCircle, TrendingDown, Beaker, BookOpen } from 'lucide-react';

const SvdPurity = () => {
  const [matrixInput, setMatrixInput] = useState('');
  const [normalize, setNormalize] = useState(true);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { openPanel } = useFormulaPanel();

  const parseMatrix = (input) => {
    const rows = input.trim().split('\n');
    return rows.map((row) =>
      row
        .split(/[,;\t]+/)
        .map((v) => parseFloat(v.trim()))
        .filter((v) => !isNaN(v))
    );
  };

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    const matrix = parseMatrix(matrixInput);

    if (matrix.length < 2) {
      setError('A matriz deve ter pelo menos 2 linhas (amostras)');
      setLoading(false);
      return;
    }

    const colCount = matrix[0].length;
    if (colCount < 2) {
      setError('A matriz deve ter pelo menos 2 colunas (impurezas)');
      setLoading(false);
      return;
    }

    if (!matrix.every((row) => row.length === colCount)) {
      setError('Todas as linhas devem ter o mesmo número de colunas');
      setLoading(false);
      return;
    }

    try {
      const response = await analysisService.svdPurity(matrix, normalize);

      if (response.success) {
        setResult(response.result);
      } else {
        setError(response.message || 'Erro ao executar SVD');
      }
    } catch (err) {
      setError('Erro ao executar análise. Verifique os dados.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadSampleData = () => {
    setMatrixInput(`0.05, 0.12, 0.03, 0.08
0.06, 0.11, 0.04, 0.07
0.04, 0.13, 0.02, 0.09
0.05, 0.10, 0.03, 0.08
0.07, 0.14, 0.05, 0.06
0.15, 0.25, 0.10, 0.18`);
  };

  const showFormulas = () => {
    if (!result) return;

    const formulas = [
      {
        label: 'Decomposição SVD',
        latex: 'X = U \\Sigma V^T',
      },
      {
        label: 'Variância Explicada',
        latex: '\\text{var}_i = \\frac{\\sigma_i^2}{\\sum_{j} \\sigma_j^2}',
        result: result.variance_explained?.[0] ? `${result.variance_explained[0]}%` : undefined
      },
      {
        label: 'Detecção de Anomalias',
        latex: 'e_i = \\|x_i - \\hat{x}_i\\|_2',
        values: `\\text{threshold} = \\mu_e + 2\\sigma_e`
      },
      {
        label: 'Contribuição de Impurezas',
        latex: 'C_j = \\sum_{k=1}^{r} |v_{jk}|^2 \\cdot \\sigma_k^2',
      },
      {
        label: 'Ranking de Impurezas',
        latex: '\\text{rank}(j) = \\frac{C_j}{\\sum_i C_i} \\times 100\\%',
      }
    ];

    openPanel('SVD - Pureza', formulas);
  };

  const getImpuritySeverity = (contribution) => {
    if (contribution >= 30) return 'bg-red-100 text-red-800 border-red-300';
    if (contribution >= 15) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    return 'bg-green-100 text-green-800 border-green-300';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[var(--color-purple)] flex items-center justify-center">
          <GitBranch className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">SVD - Pureza</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Análise de perfis de pureza e detecção de padrões de impurezas
          </p>
        </div>
      </div>

      {/* Input Section */}
      <div className="lab-card">
        <div className="lab-card-header flex items-center gap-2">
          <Beaker className="w-4 h-4 text-[var(--color-gold)]" />
          Matriz de Impurezas
        </div>
        <div className="lab-card-body space-y-4">
          <div>
            <label className="lab-label">Linhas = amostras, Colunas = impurezas</label>
            <textarea
              value={matrixInput}
              onChange={(e) => setMatrixInput(e.target.value)}
              rows={8}
              placeholder="Cada linha é uma amostra, colunas são diferentes impurezas&#10;Ex:&#10;0.05, 0.12, 0.03&#10;0.06, 0.11, 0.04&#10;0.04, 0.13, 0.02"
              className="lab-textarea font-mono text-sm"
            />
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={normalize}
                onChange={(e) => setNormalize(e.target.checked)}
                className="mr-2 h-4 w-4 rounded border-[var(--border-light)] text-[var(--color-purple)] focus:ring-[var(--color-purple)]"
              />
              <span className="text-sm text-[var(--text-secondary)]">Normalizar dados</span>
            </label>
          </div>

          <div className="flex gap-2">
            <button onClick={loadSampleData} className="lab-btn-secondary">
              Dados de Exemplo
            </button>
            <button
              onClick={handleAnalyze}
              disabled={loading || !matrixInput.trim()}
              className="lab-btn-primary flex-1"
            >
              {loading ? <span className="loading-spinner mr-2"></span> : <GitBranch className="w-4 h-4 mr-2" />}
              Executar SVD Pureza
            </button>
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
        <div className="space-y-6">
          {/* Summary */}
          <div className="lab-card border-[var(--color-purple)]">
            <div className="px-5 py-4 bg-[var(--color-purple)]/10 flex items-center justify-between">
              <h3 className="font-semibold text-[var(--text-primary)]">Resumo da Análise de Pureza</h3>
              <button onClick={showFormulas} className="lab-btn-accent flex items-center gap-2 text-sm">
                <BookOpen className="w-4 h-4" />
                Ver Fórmulas
              </button>
            </div>
            <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold lab-number text-[var(--text-accent)]">
                  {result.purity_analysis?.n_samples || result.n_samples}
                </p>
                <p className="text-xs text-[var(--text-tertiary)] uppercase">Amostras</p>
              </div>
              <div>
                <p className="text-2xl font-bold lab-number text-[var(--text-accent)]">
                  {result.purity_analysis?.n_impurities || result.n_variables}
                </p>
                <p className="text-xs text-[var(--text-tertiary)] uppercase">Impurezas</p>
              </div>
              <div>
                <p className="text-2xl font-bold lab-number text-[var(--color-purple)]">
                  {result.important_components || '-'}
                </p>
                <p className="text-xs text-[var(--text-tertiary)] uppercase">Comp. Importantes</p>
              </div>
              <div>
                <p className="text-2xl font-bold lab-number text-[var(--color-gold)]">
                  {result.purity_analysis?.anomaly_samples?.length || 0}
                </p>
                <p className="text-xs text-[var(--text-tertiary)] uppercase">Anomalias</p>
              </div>
            </div>
          </div>

          {/* Anomalous Samples Alert */}
          {result.purity_analysis?.anomaly_samples && result.purity_analysis.anomaly_samples.length > 0 && (
            <div className="lab-alert-error">
              <div className="flex items-center mb-3">
                <AlertCircle className="w-6 h-6 mr-2" />
                <h3 className="font-semibold">Amostras Anômalas Detectadas</h3>
              </div>
              <p className="text-sm mb-2">
                As seguintes amostras apresentam perfil de impurezas fora do padrão:
              </p>
              <div className="flex flex-wrap gap-2">
                {result.purity_analysis.anomaly_samples.map((sample, idx) => {
                  const sampleIndex = sample.sample_index !== undefined ? sample.sample_index : sample;
                  return (
                    <span key={idx} className="px-3 py-1 bg-red-200 dark:bg-red-800 rounded-full font-semibold text-sm">
                      Amostra {sampleIndex + 1}
                      {sample.error !== undefined && (
                        <span className="ml-1 text-xs">(erro: {sample.error.toFixed(3)})</span>
                      )}
                    </span>
                  );
                })}
              </div>
              {result.purity_analysis.threshold !== undefined && (
                <p className="text-xs mt-2 opacity-80">
                  Threshold de anomalia: {result.purity_analysis.threshold.toFixed(3)}
                </p>
              )}
            </div>
          )}

          {/* Impurity Ranking */}
          {result.purity_analysis?.impurity_ranking && (
            <div className="lab-card">
              <div className="lab-card-header flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-[var(--color-gold)]" />
                Ranking de Impurezas por Impacto
              </div>
              <div className="lab-card-body space-y-3">
                {result.purity_analysis.impurity_ranking.map((item, position) => {
                  const contribution = item.contribution || 0;
                  const varIndex = item.variable_index !== undefined ? item.variable_index : item;
                  return (
                    <div
                      key={position}
                      className={`flex items-center justify-between p-3 rounded-lg border ${getImpuritySeverity(contribution)}`}
                    >
                      <div className="flex items-center">
                        <span className="w-8 h-8 flex items-center justify-center bg-white dark:bg-[var(--bg-card)] rounded-full text-sm font-bold mr-3">
                          {position + 1}
                        </span>
                        <span className="font-medium">Impureza {varIndex + 1}</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-32 bg-white/50 dark:bg-black/20 rounded-full h-2 mr-3">
                          <div className="h-2 rounded-full bg-current" style={{ width: `${Math.min(contribution, 100)}%` }} />
                        </div>
                        <span className="font-bold lab-number">{contribution.toFixed(1)}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Variance Explained */}
          <div className="lab-card">
            <div className="lab-card-header">Variância Explicada</div>
            <div className="lab-card-body space-y-3">
              {result.variance_explained?.map((variance, index) => (
                <div key={index} className="flex items-center">
                  <span className="w-24 text-sm text-[var(--text-secondary)]">Comp. {index + 1}</span>
                  <div className="flex-1 bg-[var(--bg-secondary)] rounded-full h-4 mr-4">
                    <div className="bg-[var(--color-purple)] h-4 rounded-full" style={{ width: `${variance}%` }} />
                  </div>
                  <span className="w-20 text-sm font-medium lab-number text-right">{variance}%</span>
                  <span className="w-24 text-sm text-[var(--text-tertiary)] text-right">(Σ {result.cumulative_variance?.[index]}%)</span>
                </div>
              ))}
            </div>
          </div>

          {/* Interpretation */}
          {result.interpretation && (
            <div className="lab-alert-info">
              <h3 className="font-semibold text-[var(--text-primary)] mb-2">Interpretação</h3>
              <ul className="text-sm text-[var(--text-secondary)] space-y-1">
                <li>Variância do 1º componente: <strong className="lab-number">{result.interpretation.dominant_component_variance}%</strong></li>
                <li>Complexidade dos dados: <strong>{result.interpretation.complexity}</strong></li>
                <li>Componentes para 80%: <strong className="lab-number">{result.interpretation.components_for_80_variance}</strong></li>
              </ul>
            </div>
          )}

          {/* Loadings */}
          <div className="lab-card">
            <div className="lab-card-header">Loadings (Contribuição das Impurezas)</div>
            <div className="lab-card-body overflow-x-auto">
              <table className="min-w-full divide-y divide-[var(--border-light)] text-sm">
                <thead>
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-[var(--text-tertiary)] uppercase">Componente</th>
                    {result.loadings?.[0]?.map((_, i) => (
                      <th key={i} className="px-3 py-2 text-left text-xs font-medium text-[var(--text-tertiary)] uppercase">Imp. {i + 1}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-light)]">
                  {result.loadings?.map((row, i) => (
                    <tr key={i} className="hover:bg-[var(--bg-hover)]">
                      <td className="px-3 py-2 font-medium text-[var(--text-primary)]">PC{i + 1}</td>
                      {row.map((val, j) => (
                        <td key={j} className={`px-3 py-2 lab-number ${Math.abs(val) > 0.5 ? 'font-semibold text-[var(--color-gold)]' : 'text-[var(--text-secondary)]'}`}>
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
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
              Sobre a Análise SVD para Pureza
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mb-2">
              Esta análise é especializada para identificar padrões em perfis de
              impurezas e detectar amostras com comportamento anômalo.
            </p>
            <ul className="text-sm text-[var(--text-secondary)] list-disc list-inside">
              <li>Foco em impurezas e contaminantes</li>
              <li>Identificação de padrões de degradação</li>
              <li>Comparação de estabilidade entre formulações</li>
              <li>Detecção de impurezas emergentes</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SvdPurity;
