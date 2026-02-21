import { useState } from 'react';
import { analysisService } from '../services/api';
import {
  BarChart3,
  Play,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';

const StatCard = ({ title, value, subtitle, icon: Icon, color = 'blue' }) => (
  <div className={`bg-${color}-50 rounded-lg p-4 border border-${color}-200`}>
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-gray-600">{title}</span>
      {Icon && <Icon className={`w-4 h-4 text-${color}-500`} />}
    </div>
    <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
    {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
  </div>
);

const Descriptive = () => {
  const [values, setValues] = useState('');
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

    if (numericValues.length < 2) {
      setError('São necessários pelo menos 2 valores para estatística descritiva');
      setLoading(false);
      return;
    }

    try {
      const response = await analysisService.descriptiveStats(numericValues);
      
      if (response.success) {
        setResult(response.statistics);
      } else {
        setError(response.message || 'Erro ao calcular estatísticas');
      }
    } catch (err) {
      setError('Erro ao executar análise. Verifique os dados.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadSampleData = () => {
    setValues('98.5, 99.1, 98.8, 99.3, 98.6, 99.0, 98.9, 99.2, 98.7, 99.4, 98.4, 99.1');
  };

  const getSkewnessInterpretation = (skew) => {
    if (skew < -0.5) return { text: 'Assimetria negativa', icon: TrendingDown };
    if (skew > 0.5) return { text: 'Assimetria positiva', icon: TrendingUp };
    return { text: 'Aproximadamente simétrica', icon: Minus };
  };

  const getKurtosisInterpretation = (kurt) => {
    if (kurt < 2.5) return 'Platicúrtica (cauda leve)';
    if (kurt > 3.5) return 'Leptocúrtica (cauda pesada)';
    return 'Mesocúrtica (normal)';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Estatística Descritiva</h1>
        <p className="text-gray-600">
          Análise exploratória completa dos dados químicos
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
              placeholder="Ex: 98.5, 99.1, 98.8, 99.3, 98.6, 99.0, 98.9, 99.2"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            />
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
              disabled={loading || !values.trim()}
              className="flex-1 inline-flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
            >
              {loading ? (
                <span className="loading-spinner mr-2"></span>
              ) : (
                <BarChart3 className="w-4 h-4 mr-2" />
              )}
              Calcular Estatísticas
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
          {/* Central Tendency */}
          <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
            <div className="p-4 border-b bg-gray-50">
              <h3 className="font-semibold text-gray-900">Tendência Central</h3>
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              <StatCard
                title="Média Aritmética"
                value={result.central?.mean}
                subtitle="Valor médio dos dados"
                color="blue"
              />
              <StatCard
                title="Mediana"
                value={result.central?.median}
                subtitle="Valor central (Q2)"
                color="green"
              />
              <StatCard
                title="Moda"
                value={result.central?.mode || 'N/A'}
                subtitle="Valor mais frequente"
                color="purple"
              />
            </div>
          </div>

          {/* Dispersion */}
          <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
            <div className="p-4 border-b bg-gray-50">
              <h3 className="font-semibold text-gray-900">Dispersão</h3>
            </div>
            <div className="p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <StatCard
                title="Desvio Padrão"
                value={result.dispersion?.std_dev}
                color="orange"
              />
              <StatCard
                title="Variância"
                value={result.dispersion?.variance}
                color="orange"
              />
              <StatCard
                title="CV (%)"
                value={result.dispersion?.cv_percent ? `${result.dispersion.cv_percent.toFixed(2)}%` : 'N/A'}
                subtitle="Coef. de Variação"
                color="yellow"
              />
              <StatCard
                title="Amplitude"
                value={result.dispersion?.range}
                subtitle="Max - Min"
                color="red"
              />
              <StatCard
                title="IQR"
                value={result.dispersion?.iqr}
                subtitle="Intervalo Interquartil"
                color="pink"
              />
              <StatCard
                title="Erro Padrão"
                value={result.dispersion?.standard_error}
                color="gray"
              />
            </div>
          </div>

          {/* Distribution */}
          <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
            <div className="p-4 border-b bg-gray-50">
              <h3 className="font-semibold text-gray-900">Distribuição</h3>
            </div>
            <div className="p-4 space-y-4">
              {/* Min/Max and Quartiles */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <StatCard
                  title="Mínimo"
                  value={result.distribution?.min}
                  color="blue"
                />
                <StatCard
                  title="Q1 (25%)"
                  value={result.distribution?.q1}
                  color="teal"
                />
                <StatCard
                  title="Q2 (50%)"
                  value={result.distribution?.q2}
                  subtitle="Mediana"
                  color="green"
                />
                <StatCard
                  title="Q3 (75%)"
                  value={result.distribution?.q3}
                  color="teal"
                />
                <StatCard
                  title="Máximo"
                  value={result.distribution?.max}
                  color="blue"
                />
              </div>

              {/* Skewness and Kurtosis */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4 border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">
                      Assimetria (Skewness)
                    </span>
                    {(() => {
                      const { icon: Icon } = getSkewnessInterpretation(result.distribution?.skewness || 0);
                      return <Icon className="w-4 h-4 text-gray-500" />;
                    })()}
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {result.distribution?.skewness}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {result.interpretation?.skewness || getSkewnessInterpretation(result.distribution?.skewness || 0).text}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 border">
                  <span className="text-sm font-medium text-gray-600">
                    Curtose (Kurtosis)
                  </span>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {result.distribution?.kurtosis}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {result.interpretation?.kurtosis || getKurtosisInterpretation(result.distribution?.kurtosis || 3)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Confidence Interval */}
          <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
            <div className="p-4 border-b bg-gray-50">
              <h3 className="font-semibold text-gray-900">Intervalo de Confiança (95%)</h3>
            </div>
            <div className="p-4">
              <div className="flex items-center justify-center space-x-4">
                <span className="text-lg font-semibold text-blue-600">
                  {result.confidence?.ci_95_lower}
                </span>
                <div className="flex-1 max-w-md h-2 bg-blue-100 rounded-full relative">
                  <div
                    className="absolute h-full bg-blue-500 rounded-full"
                    style={{ left: '0%', right: '0%' }}
                  />
                  <div
                    className="absolute w-3 h-3 bg-green-500 rounded-full top-1/2 -translate-y-1/2"
                    style={{ left: '50%', transform: 'translate(-50%, -50%)' }}
                    title={`Média: ${result.central?.mean}`}
                  />
                </div>
                <span className="text-lg font-semibold text-blue-600">
                  {result.confidence?.ci_95_upper}
                </span>
              </div>
              <p className="text-center text-sm text-gray-500 mt-2">
                A média populacional está entre {result.confidence?.ci_95_lower} e{' '}
                {result.confidence?.ci_95_upper} com 95% de confiança
              </p>
            </div>
          </div>

          {/* Sample Size Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-blue-900">
                Número de observações: <strong>{result.n}</strong>
              </span>
              <span className="text-xs text-blue-600">
                Dados processados com sucesso
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-2">Métricas Calculadas</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
          <div>
            <strong>Tendência Central:</strong>
            <ul className="list-disc list-inside mt-1">
              <li>Média aritmética</li>
              <li>Mediana</li>
              <li>Moda</li>
            </ul>
          </div>
          <div>
            <strong>Dispersão:</strong>
            <ul className="list-disc list-inside mt-1">
              <li>Desvio padrão e variância</li>
              <li>Coeficiente de variação</li>
              <li>Amplitude e IQR</li>
            </ul>
          </div>
          <div>
            <strong>Distribuição:</strong>
            <ul className="list-disc list-inside mt-1">
              <li>Quartis (Q1, Q2, Q3)</li>
              <li>Assimetria (Skewness)</li>
              <li>Curtose (Kurtosis)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Descriptive;
