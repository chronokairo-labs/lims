import { useState } from 'react';
import { analysisService } from '../services/api';
import { GitBranch, AlertTriangle, Info, AlertCircle, TrendingDown } from 'lucide-react';

const SvdPurity = () => {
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

  const getImpuritySeverity = (contribution) => {
    if (contribution >= 30) return 'bg-red-100 text-red-800 border-red-300';
    if (contribution >= 15) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    return 'bg-green-100 text-green-800 border-green-300';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">SVD - Pureza</h1>
        <p className="text-gray-600">
          Análise de perfis de pureza e detecção de padrões de impurezas
        </p>
      </div>

      {/* Input Section */}
      <div className="bg-white shadow-sm rounded-lg border p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Matriz de Impurezas (linhas = amostras, colunas = impurezas)
            </label>
            <textarea
              value={matrixInput}
              onChange={(e) => setMatrixInput(e.target.value)}
              rows={8}
              placeholder="Cada linha é uma amostra, colunas são diferentes impurezas&#10;Ex:&#10;0.05, 0.12, 0.03&#10;0.06, 0.11, 0.04&#10;0.04, 0.13, 0.02"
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
              <span className="text-sm text-gray-700">Normalizar dados</span>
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
                <GitBranch className="w-4 h-4 mr-2" />
              )}
              Executar SVD Pureza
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
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
            <h3 className="font-semibold text-purple-900 mb-4">Resumo da Análise de Pureza</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-3xl font-bold text-gray-900">
                  {result.purity_analysis?.n_samples || result.n_samples}
                </p>
                <p className="text-sm text-gray-600">Amostras</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">
                  {result.purity_analysis?.n_impurities || result.n_variables}
                </p>
                <p className="text-sm text-gray-600">Impurezas</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-purple-600">
                  {result.important_components || '-'}
                </p>
                <p className="text-sm text-gray-600">Comp. Importantes</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-orange-600">
                  {result.purity_analysis?.anomaly_samples?.length || 0}
                </p>
                <p className="text-sm text-gray-600">Anomalias</p>
              </div>
            </div>
          </div>

          {/* Anomalous Samples Alert */}
          {result.purity_analysis?.anomaly_samples &&
            result.purity_analysis.anomaly_samples.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                <div className="flex items-center mb-4">
                  <AlertCircle className="w-6 h-6 text-red-600 mr-2" />
                  <h3 className="font-semibold text-red-900">
                    Amostras Anômalas Detectadas
                  </h3>
                </div>
                <p className="text-sm text-red-800 mb-2">
                  As seguintes amostras apresentam perfil de impurezas fora do padrão:
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.purity_analysis.anomaly_samples.map((sample, idx) => {
                    const sampleIndex = sample.sample_index !== undefined ? sample.sample_index : sample;
                    return (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-red-100 text-red-800 rounded-full font-semibold"
                      >
                        Amostra {sampleIndex + 1}
                        {sample.error !== undefined && (
                          <span className="ml-1 text-xs">(erro: {sample.error.toFixed(3)})</span>
                        )}
                      </span>
                    );
                  })}
                </div>
                {result.purity_analysis.threshold !== undefined && (
                  <p className="text-xs text-red-700 mt-2">
                    Threshold de anomalia: {result.purity_analysis.threshold.toFixed(3)}
                  </p>
                )}
              </div>
            )}

          {/* Impurity Ranking */}
          {result.purity_analysis?.impurity_ranking && (
            <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
              <div className="p-4 border-b bg-gray-50">
                <h3 className="font-semibold text-gray-900 flex items-center">
                  <TrendingDown className="w-5 h-5 mr-2 text-orange-500" />
                  Ranking de Impurezas por Impacto
                </h3>
              </div>
              <div className="p-4">
                <div className="space-y-3">
                  {result.purity_analysis.impurity_ranking.map((item, position) => {
                    const contribution = item.contribution || 0;
                    const varIndex = item.variable_index !== undefined ? item.variable_index : item;
                    return (
                      <div
                        key={position}
                        className={`flex items-center justify-between p-3 rounded-lg border ${getImpuritySeverity(contribution)}`}
                      >
                        <div className="flex items-center">
                          <span className="w-8 h-8 flex items-center justify-center bg-white rounded-full text-sm font-bold mr-3">
                            {position + 1}
                          </span>
                          <span className="font-medium">Impureza {varIndex + 1}</span>
                        </div>
                        <div className="flex items-center">
                          <div className="w-32 bg-white/50 rounded-full h-2 mr-3">
                            <div
                              className="h-2 rounded-full bg-current"
                              style={{ width: `${Math.min(contribution, 100)}%` }}
                            />
                          </div>
                          <span className="font-bold">
                            {contribution.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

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
                        className="bg-purple-500 h-4 rounded-full"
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

          {/* Interpretation */}
          {result.interpretation && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
              <h3 className="font-semibold text-yellow-900 mb-2">Interpretação</h3>
              <ul className="text-sm text-yellow-800 space-y-1">
                <li>Variância do 1º componente: <strong>{result.interpretation.dominant_component_variance}%</strong></li>
                <li>Complexidade dos dados: <strong>{result.interpretation.complexity}</strong></li>
                <li>Componentes para 80%: <strong>{result.interpretation.components_for_80_variance}</strong></li>
              </ul>
            </div>
          )}

          {/* Loadings */}
          <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
            <div className="p-4 border-b bg-gray-50">
              <h3 className="font-semibold text-gray-900">
                Loadings (Contribuição das Impurezas)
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
                        Imp. {i + 1}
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
                              ? 'font-semibold text-pink-600'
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
        </div>
      )}

      {/* Info Box */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <div className="flex items-start">
          <Info className="w-5 h-5 text-purple-500 mr-2 mt-0.5" />
          <div>
            <h3 className="font-semibold text-purple-900 mb-2">
              Sobre a Análise SVD para Pureza
            </h3>
            <p className="text-sm text-purple-800 mb-2">
              Esta análise é especializada para identificar padrões em perfis de
              impurezas e detectar amostras com comportamento anômalo.
            </p>
            <ul className="text-sm text-purple-800 list-disc list-inside">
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
