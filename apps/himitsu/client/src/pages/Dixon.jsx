import { useState } from 'react';
import { analysisService } from '../services/api';
import {
  FlaskConical,
  Play,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
} from 'lucide-react';

const Dixon = () => {
  const [values, setValues] = useState('');
  const [confidence, setConfidence] = useState(0.95);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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
      setError('Erro ao conectar com o servidor R. Verifique se está ativo.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadSampleData = () => {
    // Dados de exemplo do MVP
    setValues('10.2, 10.5, 10.3, 10.4, 10.1, 10.6, 15.2, 10.3');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Teste de Dixon</h1>
        <p className="text-gray-600">
          Identificação de outliers em conjuntos de dados analíticos
        </p>
      </div>

      {/* Input Section */}
      <div className="bg-white shadow-sm rounded-lg border p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Valores (separados por vírgula, ponto-e-vírgula ou nova linha)
            </label>
            <textarea
              value={values}
              onChange={(e) => setValues(e.target.value)}
              rows={4}
              placeholder="Ex: 10.2, 10.5, 10.3, 10.4, 10.1, 10.6, 15.2, 10.3"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Mínimo: 3 valores | Máximo recomendado: 30 valores
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nível de Confiança
              </label>
              <select
                value={confidence}
                onChange={(e) => setConfidence(parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              >
                <option value={0.90}>90%</option>
                <option value={0.95}>95%</option>
                <option value={0.99}>99%</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button
                onClick={loadSampleData}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
              >
                Dados de Exemplo
              </button>
              <button
                onClick={handleAnalyze}
                disabled={loading || !values.trim()}
                className="flex-1 inline-flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
              >
                {loading ? (
                  <span className="loading-spinner mr-2"></span>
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
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
          <AlertTriangle className="w-5 h-5 text-red-500 mr-2" />
          <span className="text-red-700">{error}</span>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Summary */}
          <div className={`rounded-lg p-6 ${
            result.outliers_detected 
              ? 'bg-yellow-50 border border-yellow-200' 
              : 'bg-green-50 border border-green-200'
          }`}>
            <div className="flex items-center mb-4">
              {result.outliers_detected ? (
                <>
                  <AlertTriangle className="w-6 h-6 text-yellow-600 mr-2" />
                  <h2 className="text-lg font-semibold text-yellow-900">
                    Outliers Detectados
                  </h2>
                </>
              ) : (
                <>
                  <CheckCircle className="w-6 h-6 text-green-600 mr-2" />
                  <h2 className="text-lg font-semibold text-green-900">
                    Nenhum Outlier Detectado
                  </h2>
                </>
              )}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Tamanho da amostra:</span>
                <p className="font-semibold">{result.n}</p>
              </div>
              <div>
                <span className="text-gray-600">Nível de confiança:</span>
                <p className="font-semibold">{result.confidence_percent}</p>
              </div>
              <div>
                <span className="text-gray-600">Q crítico:</span>
                <p className="font-semibold">{result.Q_critical}</p>
              </div>
              <div>
                <span className="text-gray-600">Outliers encontrados:</span>
                <p className="font-semibold">{result.outlier_count}</p>
              </div>
            </div>
          </div>

          {/* Detailed Results */}
          <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
            <div className="p-4 border-b bg-gray-50">
              <h3 className="font-semibold text-gray-900">Resultados Detalhados</h3>
            </div>
            <div className="p-4 space-y-4">
              {/* Q Values */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={`p-4 rounded-lg ${
                  result.min_is_outlier ? 'bg-red-50 border border-red-200' : 'bg-gray-50'
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Q mínimo (valor menor)</span>
                    {result.min_is_outlier ? (
                      <XCircle className="w-5 h-5 text-red-500" />
                    ) : (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    )}
                  </div>
                  <p className="text-2xl font-bold mt-2">{result.Q_min}</p>
                  <p className="text-sm text-gray-500">
                    {result.min_is_outlier ? 'Outlier detectado' : 'Dentro do limite'}
                  </p>
                </div>
                <div className={`p-4 rounded-lg ${
                  result.max_is_outlier ? 'bg-red-50 border border-red-200' : 'bg-gray-50'
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Q máximo (valor maior)</span>
                    {result.max_is_outlier ? (
                      <XCircle className="w-5 h-5 text-red-500" />
                    ) : (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    )}
                  </div>
                  <p className="text-2xl font-bold mt-2">{result.Q_max}</p>
                  <p className="text-sm text-gray-500">
                    {result.max_is_outlier ? 'Outlier detectado' : 'Dentro do limite'}
                  </p>
                </div>
              </div>

              {/* Sorted Values */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  Valores Ordenados
                </h4>
                <div className="flex flex-wrap gap-2">
                  {result.sorted_values.map((value, index) => {
                    const isMinOutlier = result.min_is_outlier && index === 0;
                    const isMaxOutlier = result.max_is_outlier && index === result.sorted_values.length - 1;
                    
                    return (
                      <span
                        key={index}
                        className={`px-3 py-1 rounded-full text-sm ${
                          isMinOutlier || isMaxOutlier
                            ? 'bg-red-100 text-red-800 border border-red-300'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {value}
                        {(isMinOutlier || isMaxOutlier) && ' ⚠️'}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Clean Values */}
              {result.clean_values && result.clean_values.length !== result.sorted_values.length && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                    Valores Limpos (sem outliers)
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {result.clean_values.map((value, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 rounded-full text-sm bg-green-100 text-green-800"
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
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <Info className="w-5 h-5 text-blue-500 mr-2 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-900 mb-2">Sobre o Teste de Dixon</h3>
            <p className="text-sm text-blue-800 mb-2">
              O teste Q de Dixon é utilizado para identificar valores discrepantes (outliers) 
              em pequenos conjuntos de dados (3-30 valores). O teste compara a diferença entre 
              o valor suspeito e seu vizinho mais próximo com a amplitude total dos dados.
            </p>
            <ul className="text-sm text-blue-800 list-disc list-inside">
              <li>Q calculado {'>'} Q crítico → Valor é considerado outlier</li>
              <li>Q calculado {'≤'} Q crítico → Valor é considerado válido</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dixon;
