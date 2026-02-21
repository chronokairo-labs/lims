import { useState } from 'react';
import { analysisService } from '../services/api';
import { Layers, Play, AlertTriangle, Info } from 'lucide-react';

const SvdConcentration = () => {
  const [matrixInput, setMatrixInput] = useState('');
  const [normalize, setNormalize] = useState(true);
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">SVD - Concentração</h1>
        <p className="text-gray-600">
          Análise multivariada por Decomposição em Valores Singulares para dados de concentração
        </p>
      </div>

      {/* Input Section */}
      <div className="bg-white shadow-sm rounded-lg border p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Matriz de Dados (linhas = amostras, colunas = analitos)
            </label>
            <textarea
              value={matrixInput}
              onChange={(e) => setMatrixInput(e.target.value)}
              rows={8}
              placeholder="Cada linha é uma amostra, colunas separadas por vírgula ou tab&#10;Ex:&#10;10.5, 20.3, 15.2&#10;10.8, 19.9, 14.8&#10;11.2, 20.5, 15.5"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 font-mono text-sm"
            />
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={normalize}
                onChange={(e) => setNormalize(e.target.checked)}
                className="mr-2 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="text-sm text-gray-700">Normalizar dados (padronização)</span>
            </label>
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
                <Layers className="w-4 h-4 mr-2" />
              )}
              Executar SVD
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
          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <h3 className="font-semibold text-green-900 mb-4">Resumo da Análise</h3>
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
                <p className="text-3xl font-bold text-green-600">
                  {result.important_components}
                </p>
                <p className="text-sm text-gray-600">Componentes Importantes</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-blue-600">
                  {result.interpretation?.components_for_80_variance || '-'}
                </p>
                <p className="text-sm text-gray-600">PCs para 80%</p>
              </div>
            </div>
          </div>

          {/* Variance Explained */}
          <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
            <div className="p-4 border-b bg-gray-50">
              <h3 className="font-semibold text-gray-900">Variância Explicada</h3>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                {result.variance_explained?.map((variance, index) => (
                  <div key={index} className="flex items-center">
                    <span className="w-24 text-sm text-gray-600">
                      Comp. {index + 1}
                    </span>
                    <div className="flex-1 bg-gray-100 rounded-full h-4 mr-4">
                      <div
                        className="bg-blue-500 h-4 rounded-full"
                        style={{ width: `${variance}%` }}
                      />
                    </div>
                    <span className="w-20 text-sm font-medium text-right">
                      {variance}%
                    </span>
                    <span className="w-24 text-sm text-gray-500 text-right">
                      (Σ {result.cumulative_variance?.[index]}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Singular Values */}
          <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
            <div className="p-4 border-b bg-gray-50">
              <h3 className="font-semibold text-gray-900">Valores Singulares</h3>
            </div>
            <div className="p-4">
              <div className="flex flex-wrap gap-2">
                {result.singular_values?.map((sv, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm"
                  >
                    σ{index + 1} = {sv}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Scores (U matrix) */}
          <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
            <div className="p-4 border-b bg-gray-50">
              <h3 className="font-semibold text-gray-900">
                Scores (Projeção das Amostras)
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

          {/* Loadings (V matrix) */}
          <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
            <div className="p-4 border-b bg-gray-50">
              <h3 className="font-semibold text-gray-900">
                Loadings (Contribuição das Variáveis)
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
                              ? 'font-semibold text-blue-600'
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

          {/* Interpretation */}
          {result.interpretation && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-2">Interpretação</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>Variância do 1º componente: <strong>{result.interpretation.dominant_component_variance}%</strong></li>
                <li>Complexidade dos dados: <strong>{result.interpretation.complexity}</strong></li>
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <Info className="w-5 h-5 text-blue-500 mr-2 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-900 mb-2">
              Sobre a Análise SVD para Concentração
            </h3>
            <p className="text-sm text-blue-800 mb-2">
              A Decomposição em Valores Singulares (SVD) identifica padrões e
              correlações em matrizes de concentração de múltiplas amostras e
              analitos.
            </p>
            <ul className="text-sm text-blue-800 list-disc list-inside">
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
