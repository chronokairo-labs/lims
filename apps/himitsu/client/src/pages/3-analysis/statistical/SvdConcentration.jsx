import { useState } from 'react';
import { analysisService } from '../../../services/api';
import { useFormulaPanel } from '../../../hooks/useFormulaPanel';
import { Layers, Play, AlertTriangle, Info, Beaker, BookOpen } from 'lucide-react';

const SvdConcentration = () => {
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
      setError('A matriz deve ter pelo menos 2 colunas (analitos)');
      setLoading(false);
      return;
    }

    if (!matrix.every((row) => row.length === colCount)) {
      setError('Todas as linhas devem ter o mesmo número de colunas');
      setLoading(false);
      return;
    }

    try {
      const response = await analysisService.svdConcentration(matrix, normalize);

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
    setMatrixInput(`10.5, 20.3, 15.2, 8.7
10.8, 19.9, 14.8, 9.1
11.2, 20.5, 15.5, 8.5
10.3, 20.1, 15.0, 8.9
10.9, 19.7, 14.6, 9.3
11.0, 20.8, 15.8, 8.3`);
  };

  const showFormulas = () => {
    if (!result) return;

    const formulas = [
      {
        label: 'Decomposição SVD',
        latex: 'X = U \\Sigma V^T',
      },
      {
        label: 'Variância Explicada (componente i)',
        latex: '\\text{var}_i = \\frac{\\sigma_i^2}{\\sum_{j} \\sigma_j^2}',
        result: result.variance_explained?.[0] ? `${result.variance_explained[0]}%` : undefined
      },
      {
        label: 'Variância Acumulada (até k)',
        latex: '\\text{var}_{\\text{acum},k} = \\sum_{i=1}^{k} \\frac{\\sigma_i^2}{\\sum_{j} \\sigma_j^2}',
      },
      {
        label: 'Valores Singulares',
        latex: '\\sigma_1 \\geq \\sigma_2 \\geq \\cdots \\geq \\sigma_r \\geq 0',
        values: result.singular_values?.map((v, i) => `\\sigma_${i+1}=${v}`).join(', ')
      },
      {
        label: 'Scores (projeção das amostras)',
        latex: 'T = U \\Sigma',
      },
      {
        label: 'Loadings (contribuição das variáveis)',
        latex: 'P = V',
      }
    ];

    openPanel('SVD - Concentração', formulas);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[var(--color-purple)] flex items-center justify-center">
          <Layers className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">SVD - Concentração</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Análise multivariada por Decomposição em Valores Singulares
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
            <label className="lab-label">
              Linhas = amostras, Colunas = analitos
            </label>
            <textarea
              value={matrixInput}
              onChange={(e) => setMatrixInput(e.target.value)}
              rows={8}
              placeholder="Cada linha é uma amostra, colunas separadas por vírgula ou tab&#10;Ex:&#10;10.5, 20.3, 15.2&#10;10.8, 19.9, 14.8&#10;11.2, 20.5, 15.5"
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
              <span className="text-sm text-[var(--text-secondary)]">Normalizar dados (padronização)</span>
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
              {loading ? <span className="loading-spinner mr-2"></span> : <Layers className="w-4 h-4 mr-2" />}
              Executar SVD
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
          <div className="lab-card border-green-500">
            <div className="px-5 py-4 bg-green-50 dark:bg-green-900/20 flex items-center justify-between">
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
                <p className="text-2xl font-bold lab-number text-green-600">{result.important_components}</p>
                <p className="text-xs text-[var(--text-tertiary)] uppercase">Comp. Importantes</p>
              </div>
              <div>
                <p className="text-2xl font-bold lab-number text-[var(--color-purple)]">{result.interpretation?.components_for_80_variance || '-'}</p>
                <p className="text-xs text-[var(--text-tertiary)] uppercase">PCs para 80%</p>
              </div>
            </div>
          </div>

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

          {/* Singular Values */}
          <div className="lab-card">
            <div className="lab-card-header">Valores Singulares</div>
            <div className="lab-card-body">
              <div className="flex flex-wrap gap-2">
                {result.singular_values?.map((sv, index) => (
                  <span key={index} className="px-3 py-1 bg-[var(--color-purple)]/10 text-[var(--color-purple)] rounded-full text-sm font-mono">
                    σ{index + 1} = {sv}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Scores */}
          <div className="lab-card">
            <div className="lab-card-header">Scores (Projeção das Amostras)</div>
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
            <div className="lab-card-header">Loadings (Contribuição das Variáveis)</div>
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
                        <td key={j} className={`px-3 py-2 lab-number ${Math.abs(val) > 0.5 ? 'font-semibold text-[var(--color-purple)]' : 'text-[var(--text-secondary)]'}`}>
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Interpretation */}
          {result.interpretation && (
            <div className="lab-alert-info">
              <h4 className="font-semibold text-[var(--text-primary)] mb-2">Interpretação</h4>
              <ul className="text-sm text-[var(--text-secondary)] space-y-1">
                <li>Variância do 1º componente: <strong className="lab-number">{result.interpretation.dominant_component_variance}%</strong></li>
                <li>Complexidade dos dados: <strong>{result.interpretation.complexity}</strong></li>
              </ul>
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
              Sobre a Análise SVD para Concentração
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mb-2">
              A Decomposição em Valores Singulares (SVD) identifica padrões e
              correlações em matrizes de concentração de múltiplas amostras e analitos.
            </p>
            <ul className="text-sm text-[var(--text-secondary)] list-disc list-inside">
              <li>Ranking de componentes por importância</li>
              <li>Redução de dimensionalidade</li>
              <li>Identificação de agrupamentos naturais</li>
              <li>Detecção de amostras anômalas</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SvdConcentration;
