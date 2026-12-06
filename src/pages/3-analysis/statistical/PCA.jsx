import { useState } from 'react';
import { analysisService } from '../../../services/api';
import { useFormulaPanel } from '../../../hooks/useFormulaPanel';
import { Activity, Play, AlertTriangle, Info, Beaker, BookOpen } from 'lucide-react';

const PCA = () => {
  const [matrixInput, setMatrixInput] = useState('');
  const [nComponents, setNComponents] = useState('');
  const [scale, setScale] = useState(true);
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

    if (matrix.length < 3) {
      setError('A matriz deve ter pelo menos 3 linhas (amostras)');
      setLoading(false);
      return;
    }

    const colCount = matrix[0].length;
    if (colCount < 2) {
      setError('A matriz deve ter pelo menos 2 colunas (variáveis)');
      setLoading(false);
      return;
    }

    if (!matrix.every((row) => row.length === colCount)) {
      setError('Todas as linhas devem ter o mesmo número de colunas');
      setLoading(false);
      return;
    }

    try {
      const n = nComponents ? parseInt(nComponents) : null;
      const response = await analysisService.pcaAnalysis(matrix, n, scale);

      if (response.success) {
        setResult(response.result);
      } else {
        setError(response.message || 'Erro ao executar PCA');
      }
    } catch (err) {
      setError('Erro ao executar análise. Verifique os dados.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadSampleData = () => {
    setMatrixInput(`85.2, 12.5, 2.3, 98.5
86.1, 11.8, 2.1, 99.1
84.8, 13.2, 2.0, 98.2
85.9, 12.0, 2.2, 99.0
84.5, 13.5, 2.0, 97.8
86.3, 11.5, 2.4, 99.3
85.0, 12.8, 2.1, 98.4
86.0, 11.9, 2.3, 99.2`);
  };

  const showFormulas = () => {
    if (!result) return;

    const formulas = [
      {
        label: 'Matriz de Covariância',
        latex: 'C = \\frac{1}{n-1} X^T X',
      },
      {
        label: 'Decomposição Espectral',
        latex: 'C = V \\Lambda V^T',
      },
      {
        label: 'Autovalores (Eigenvalues)',
        latex: '\\lambda_1 \\geq \\lambda_2 \\geq \\cdots \\geq \\lambda_p',
        values: result.eigenvalues?.map((v, i) => `\\lambda_${i+1}=${v}`).join(', ')
      },
      {
        label: 'Variância Explicada',
        latex: '\\text{var}_k = \\frac{\\lambda_k}{\\sum_{i=1}^{p} \\lambda_i} \\times 100\\%',
        result: result.variance_explained?.[0] ? `${result.variance_explained[0]}%` : undefined
      },
      {
        label: 'Critério de Kaiser',
        latex: '\\text{Reter componentes com } \\lambda \\geq 1',
        result: `${result.interpretation?.kaiser_criterion || '-'} componentes`
      },
      {
        label: 'Scores (projeção)',
        latex: 'T = X \\cdot V',
      },
      {
        label: 'Contribuição das Variáveis',
        latex: 'contrib_{ij} = \\frac{v_{ij}^2 \\cdot \\lambda_j}{\\sum_k v_{ik}^2 \\cdot \\lambda_k}',
      }
    ];

    openPanel('PCA - Componentes Principais', formulas);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[var(--color-purple)] flex items-center justify-center">
          <Activity className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">PCA - Análise de Componentes Principais</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Redução de dimensionalidade e visualização de dados multivariados
          </p>
        </div>
      </div>

      {/* Input Section */}
      <div className="lab-card">
        <div className="lab-card-header flex items-center gap-2">
          <Beaker className="w-4 h-4 text-[var(--color-gold)]" />
          Matriz de Dados
        </div>
        <div className="lab-card-body space-y-4">
          <div>
            <label className="lab-label">Linhas = amostras, Colunas = variáveis</label>
            <textarea
              value={matrixInput}
              onChange={(e) => setMatrixInput(e.target.value)}
              rows={8}
              placeholder="Cada linha é uma amostra, colunas são diferentes variáveis&#10;Ex:&#10;85.2, 12.5, 2.3, 98.5&#10;86.1, 11.8, 2.1, 99.1&#10;84.8, 13.2, 2.0, 98.2"
              className="lab-textarea font-mono text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="lab-label">Número de Componentes (opcional)</label>
              <input
                type="number"
                min="1"
                value={nComponents}
                onChange={(e) => setNComponents(e.target.value)}
                placeholder="Auto (Kaiser)"
                className="lab-input"
              />
            </div>
            <div className="flex items-end">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={scale}
                  onChange={(e) => setScale(e.target.checked)}
                  className="mr-2 h-4 w-4 rounded border-[var(--border-light)] text-[var(--color-purple)] focus:ring-[var(--color-purple)]"
                />
                <span className="text-sm text-[var(--text-secondary)]">Escalar dados (padronização)</span>
              </label>
            </div>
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
              {loading ? <span className="loading-spinner mr-2"></span> : <Activity className="w-4 h-4 mr-2" />}
              Executar PCA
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
          <div className="lab-card border-teal-500">
            <div className="px-5 py-4 bg-teal-50 dark:bg-teal-900/20 flex items-center justify-between">
              <h3 className="font-semibold text-[var(--text-primary)]">Resumo da Análise</h3>
              <button onClick={showFormulas} className="lab-btn-accent flex items-center gap-2 text-sm">
                <BookOpen className="w-4 h-4" />
                Ver Fórmulas
              </button>
            </div>
            <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold lab-number text-[var(--text-accent)]">{result.n_samples}</p>
                <p className="text-xs text-[var(--text-tertiary)] uppercase">Amostras</p>
              </div>
              <div>
                <p className="text-2xl font-bold lab-number text-[var(--text-accent)]">{result.n_variables}</p>
                <p className="text-xs text-[var(--text-tertiary)] uppercase">Variáveis</p>
              </div>
              <div>
                <p className="text-2xl font-bold lab-number text-teal-600">{result.n_components}</p>
                <p className="text-xs text-[var(--text-tertiary)] uppercase">Componentes</p>
              </div>
              <div>
                <p className="text-2xl font-bold lab-number text-[var(--color-purple)]">{result.interpretation?.kaiser_criterion || '-'}</p>
                <p className="text-xs text-[var(--text-tertiary)] uppercase">Kaiser (λ≥1)</p>
              </div>
            </div>
          </div>

          {/* Scree Plot Data */}
          <div className="lab-card">
            <div className="lab-card-header">Variância Explicada (Scree Plot)</div>
            <div className="lab-card-body space-y-3">
              {result.variance_explained?.map((variance, index) => (
                <div key={index} className="flex items-center">
                  <span className="w-20 text-sm text-[var(--text-secondary)]">PC{index + 1}</span>
                  <div className="flex-1 bg-[var(--bg-secondary)] rounded-full h-6 mr-4 relative">
                    <div className="bg-teal-500 h-6 rounded-full" style={{ width: `${variance}%` }} />
                    <div
                      className="absolute top-0 h-6 border-r-2 border-teal-800"
                      style={{ left: `${result.cumulative_variance?.[index] || 0}%` }}
                      title={`Acumulado: ${result.cumulative_variance?.[index]}%`}
                    />
                  </div>
                  <span className="w-16 text-sm font-medium lab-number text-right">{variance}%</span>
                  <span className="w-20 text-sm text-[var(--text-tertiary)] text-right">Σ {result.cumulative_variance?.[index]}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Eigenvalues */}
          <div className="lab-card">
            <div className="lab-card-header">Autovalores (Eigenvalues)</div>
            <div className="lab-card-body">
              <div className="flex flex-wrap gap-2">
                {result.eigenvalues?.map((ev, index) => (
                  <span
                    key={index}
                    className={`px-3 py-1 rounded-full text-sm font-mono ${
                      ev >= 1
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                        : 'bg-[var(--bg-hover)] text-[var(--text-secondary)]'
                    }`}
                  >
                    λ{index + 1} = {ev}
                    {ev >= 1 && ' ✓'}
                  </span>
                ))}
              </div>
              <p className="text-xs text-[var(--text-tertiary)] mt-2">
                Critério de Kaiser: componentes com λ ≥ 1 são considerados significativos
              </p>
            </div>
          </div>

          {/* Scores */}
          <div className="lab-card">
            <div className="lab-card-header">Scores (Coordenadas das Amostras)</div>
            <div className="lab-card-body overflow-x-auto">
              <table className="min-w-full divide-y divide-[var(--border-light)] text-sm">
                <thead>
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-[var(--text-tertiary)] uppercase">Amostra</th>
                    {result.scores?.[0]?.map((_, i) => (
                      <th key={i} className="px-3 py-2 text-left text-xs font-medium text-[var(--text-tertiary)] uppercase">PC{i + 1}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-light)]">
                  {result.scores?.map((row, i) => (
                    <tr key={i} className="hover:bg-[var(--bg-hover)]">
                      <td className="px-3 py-2 font-medium text-[var(--text-primary)]">{i + 1}</td>
                      {row.map((val, j) => (
                        <td key={j} className="px-3 py-2 lab-number text-[var(--text-secondary)]">{val}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Loadings */}
          <div className="lab-card">
            <div className="lab-card-header">Loadings (Peso das Variáveis)</div>
            <div className="lab-card-body overflow-x-auto">
              <table className="min-w-full divide-y divide-[var(--border-light)] text-sm">
                <thead>
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-[var(--text-tertiary)] uppercase">Componente</th>
                    {result.loadings?.[0]?.map((_, i) => (
                      <th key={i} className="px-3 py-2 text-left text-xs font-medium text-[var(--text-tertiary)] uppercase">Var {i + 1}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-light)]">
                  {result.loadings?.map((row, i) => (
                    <tr key={i} className="hover:bg-[var(--bg-hover)]">
                      <td className="px-3 py-2 font-medium text-[var(--text-primary)]">PC{i + 1}</td>
                      {row.map((val, j) => (
                        <td key={j} className={`px-3 py-2 lab-number ${Math.abs(val) > 0.5 ? 'font-semibold text-teal-600' : 'text-[var(--text-secondary)]'}`}>
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Variable Contributions */}
          {result.variable_contributions && (
            <div className="lab-card">
              <div className="lab-card-header">Contribuição das Variáveis (%)</div>
              <div className="lab-card-body overflow-x-auto">
                <table className="min-w-full divide-y divide-[var(--border-light)] text-sm">
                  <thead>
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-[var(--text-tertiary)] uppercase">Variável</th>
                      {result.variable_contributions[0]?.map((_, i) => (
                        <th key={i} className="px-3 py-2 text-left text-xs font-medium text-[var(--text-tertiary)] uppercase">PC{i + 1}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-light)]">
                    {result.variable_contributions.map((row, i) => (
                      <tr key={i} className="hover:bg-[var(--bg-hover)]">
                        <td className="px-3 py-2 font-medium text-[var(--text-primary)]">Var {i + 1}</td>
                        {row.map((val, j) => (
                          <td key={j} className={`px-3 py-2 lab-number ${val > 30 ? 'bg-teal-100 dark:bg-teal-900/30 font-semibold' : 'text-[var(--text-secondary)]'}`}>
                            {val}%
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Info Box */}
      <div className="lab-alert-info">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-[var(--color-purple)] flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-[var(--text-primary)] mb-2">
              Sobre a Análise PCA
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mb-2">
              A Análise de Componentes Principais (PCA) é uma técnica de redução de
              dimensionalidade que transforma variáveis correlacionadas em componentes
              não correlacionados.
            </p>
            <ul className="text-sm text-[var(--text-secondary)] list-disc list-inside">
              <li>% de variância explicada por cada componente</li>
              <li>Identificação de grupos e clusters</li>
              <li>Detecção de amostras outliers multivariadas</li>
              <li>Comparação entre amostras e variáveis</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PCA;
