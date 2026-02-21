import { useState } from 'react';
import { analysisService } from '../services/api';
import { Activity, Play, AlertTriangle, Info } from 'lucide-react';

const PCA = () => {
  const [matrixInput, setMatrixInput] = useState('');
  const [nComponents, setNComponents] = useState('');
  const [scale, setScale] = useState(true);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          PCA - Análise de Componentes Principais
        </h1>
        <p className="text-gray-600">
          Redução de dimensionalidade e visualização de dados multivariados
        </p>
      </div>

      {/* Input Section */}
      <div className="bg-white shadow-sm rounded-lg border p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Matriz de Dados (linhas = amostras, colunas = variáveis)
            </label>
            <textarea
              value={matrixInput}
              onChange={(e) => setMatrixInput(e.target.value)}
              rows={8}
              placeholder="Cada linha é uma amostra, colunas são diferentes variáveis&#10;Ex:&#10;85.2, 12.5, 2.3, 98.5&#10;86.1, 11.8, 2.1, 99.1&#10;84.8, 13.2, 2.0, 98.2"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 font-mono text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Número de Componentes (opcional)
              </label>
              <input
                type="number"
                min="1"
                value={nComponents}
                onChange={(e) => setNComponents(e.target.value)}
                placeholder="Auto (Kaiser)"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div className="flex items-end">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={scale}
                  onChange={(e) => setScale(e.target.checked)}
                  className="mr-2 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <span className="text-sm text-gray-700">
                  Escalar dados (padronização)
                </span>
              </label>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={loadSampleData}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
            >
              Dados de Exemplo
            </button>
            <button
              onClick={handleAnalyze}
              disabled={loading || !matrixInput.trim()}
              className="flex-1 inline-flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
            >
              {loading ? (
                <span className="loading-spinner mr-2"></span>
              ) : (
                <Activity className="w-4 h-4 mr-2" />
              )}
              Executar PCA
            </button>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
          <AlertTriangle className="w-5 h-5 text-red-500 mr-2" />
          <span className="text-red-700">{error}</span>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Summary */}
          <div className="bg-teal-50 border border-teal-200 rounded-lg p-6">
            <h3 className="font-semibold text-teal-900 mb-4">Resumo da Análise</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-3xl font-bold text-gray-900">
                  {result.n_samples}
                </p>
                <p className="text-sm text-gray-600">Amostras</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">
                  {result.n_variables}
                </p>
                <p className="text-sm text-gray-600">Variáveis</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-teal-600">
                  {result.n_components}
                </p>
                <p className="text-sm text-gray-600">Componentes</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-blue-600">
                  {result.interpretation?.kaiser_criterion || '-'}
                </p>
                <p className="text-sm text-gray-600">Kaiser (λ≥1)</p>
              </div>
            </div>
          </div>

          {/* Scree Plot Data */}
          <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
            <div className="p-4 border-b bg-gray-50">
              <h3 className="font-semibold text-gray-900">
                Variância Explicada (Scree Plot)
              </h3>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                {result.variance_explained?.map((variance, index) => (
                  <div key={index} className="flex items-center">
                    <span className="w-20 text-sm text-gray-600">PC{index + 1}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-6 mr-4 relative">
                      <div
                        className="bg-teal-500 h-6 rounded-full"
                        style={{ width: `${variance}%` }}
                      />
                      <div
                        className="absolute top-0 h-6 border-r-2 border-teal-800"
                        style={{ left: `${result.cumulative_variance?.[index] || 0}%` }}
                        title={`Acumulado: ${result.cumulative_variance?.[index]}%`}
                      />
                    </div>
                    <span className="w-16 text-sm font-medium text-right">
                      {variance}%
                    </span>
                    <span className="w-20 text-sm text-gray-500 text-right">
                      Σ {result.cumulative_variance?.[index]}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Eigenvalues */}
          <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
            <div className="p-4 border-b bg-gray-50">
              <h3 className="font-semibold text-gray-900">Autovalores (Eigenvalues)</h3>
            </div>
            <div className="p-4">
              <div className="flex flex-wrap gap-2">
                {result.eigenvalues?.map((ev, index) => (
                  <span
                    key={index}
                    className={`px-3 py-1 rounded-full text-sm ${
                      ev >= 1
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    λ{index + 1} = {ev}
                    {ev >= 1 && ' ✓'}
                  </span>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Critério de Kaiser: componentes com λ ≥ 1 são considerados significativos
              </p>
            </div>
          </div>

          {/* Scores */}
          <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
            <div className="p-4 border-b bg-gray-50">
              <h3 className="font-semibold text-gray-900">
                Scores (Coordenadas das Amostras)
              </h3>
            </div>
            <div className="p-4 overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead>
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
                      Amostra
                    </th>
                    {result.scores?.[0]?.map((_, i) => (
                      <th
                        key={i}
                        className="px-3 py-2 text-left text-xs font-medium text-gray-500"
                      >
                        PC{i + 1}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {result.scores?.map((row, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-3 py-2 font-medium">{i + 1}</td>
                      {row.map((val, j) => (
                        <td key={j} className="px-3 py-2">
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Loadings */}
          <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
            <div className="p-4 border-b bg-gray-50">
              <h3 className="font-semibold text-gray-900">
                Loadings (Peso das Variáveis)
              </h3>
            </div>
            <div className="p-4 overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead>
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
                      Componente
                    </th>
                    {result.loadings?.[0]?.map((_, i) => (
                      <th
                        key={i}
                        className="px-3 py-2 text-left text-xs font-medium text-gray-500"
                      >
                        Var {i + 1}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {result.loadings?.map((row, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-3 py-2 font-medium">PC{i + 1}</td>
                      {row.map((val, j) => (
                        <td
                          key={j}
                          className={`px-3 py-2 ${
                            Math.abs(val) > 0.5
                              ? 'font-semibold text-teal-600'
                              : ''
                          }`}
                        >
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
            <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
              <div className="p-4 border-b bg-gray-50">
                <h3 className="font-semibold text-gray-900">
                  Contribuição das Variáveis (%)
                </h3>
              </div>
              <div className="p-4 overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead>
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">
                        Variável
                      </th>
                      {result.variable_contributions[0]?.map((_, i) => (
                        <th
                          key={i}
                          className="px-3 py-2 text-left text-xs font-medium text-gray-500"
                        >
                          PC{i + 1}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {result.variable_contributions.map((row, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="px-3 py-2 font-medium">Var {i + 1}</td>
                        {row.map((val, j) => (
                          <td
                            key={j}
                            className={`px-3 py-2 ${
                              val > 30 ? 'bg-teal-100 font-semibold' : ''
                            }`}
                          >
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
      <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
        <div className="flex items-start">
          <Info className="w-5 h-5 text-teal-500 mr-2 mt-0.5" />
          <div>
            <h3 className="font-semibold text-teal-900 mb-2">
              Sobre a Análise PCA
            </h3>
            <p className="text-sm text-teal-800 mb-2">
              A Análise de Componentes Principais (PCA) é uma técnica de redução de
              dimensionalidade que transforma variáveis correlacionadas em componentes
              não correlacionados.
            </p>
            <ul className="text-sm text-teal-800 list-disc list-inside">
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
