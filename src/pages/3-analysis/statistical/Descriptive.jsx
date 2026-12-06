import { useState } from 'react';
import { analysisService } from '../../../services/api';
import { useFormulaPanel } from '../../../hooks/useFormulaPanel';
import {
  BarChart3,
  Play,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Minus,
  BookOpen,
  Beaker,
  Info,
} from 'lucide-react';

const StatCard = ({ title, value, subtitle, icon: Icon }) => (
  <div className="p-4 rounded-lg bg-[var(--bg-hover)] border border-[var(--border-light)]">
    <div className="flex items-center justify-between">
      <span className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider">{title}</span>
      {Icon && <Icon className="w-4 h-4 text-[var(--color-gold)]" />}
    </div>
    <p className="text-2xl font-bold lab-number text-[var(--text-accent)] mt-1">{value}</p>
    {subtitle && <p className="text-xs text-[var(--text-tertiary)] mt-1">{subtitle}</p>}
  </div>
);

const Descriptive = () => {
  const [values, setValues] = useState('');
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

  const showFormulas = () => {
    if (!result) return;

    const mean = result.central?.mean;
    const stdDev = result.dispersion?.std_dev;
    const variance = result.dispersion?.variance;
    const n = result.n;

    const formulas = [
      {
        label: 'Média Aritmética',
        latex: '\\bar{x} = \\frac{1}{n} \\sum_{i=1}^{n} x_i',
        values: `\\bar{x} = \\frac{\\sum x_i}{${n}}`,
        result: mean
      },
      {
        label: 'Desvio Padrão',
        latex: 's = \\sqrt{\\frac{1}{n-1}\\sum_{i=1}^{n}(x_i - \\bar{x})^2}',
        values: `s = \\sqrt{\\frac{\\sum(x_i - ${mean})^2}{${n - 1}}}`,
        result: stdDev
      },
      {
        label: 'Variância',
        latex: '\\sigma^2 = s^2 = \\frac{1}{n-1}\\sum_{i=1}^{n}(x_i - \\bar{x})^2',
        result: variance
      },
      {
        label: 'Coeficiente de Variação',
        latex: 'CV = \\frac{s}{\\bar{x}} \\times 100\\%',
        values: `CV = \\frac{${stdDev}}{${mean}} \\times 100\\%`,
        result: `${result.dispersion?.cv_percent?.toFixed(2)}%`
      },
      {
        label: 'Erro Padrão',
        latex: 'SE = \\frac{s}{\\sqrt{n}}',
        values: `SE = \\frac{${stdDev}}{\\sqrt{${n}}}`,
        result: result.dispersion?.standard_error
      },
      {
        label: 'Intervalo de Confiança (95%)',
        latex: 'CI_{95\\%} = \\bar{x} \\pm 1.96 \\cdot SE',
        values: `CI_{95\\%} = ${mean} \\pm 1.96 \\cdot ${result.dispersion?.standard_error}`,
        result: `[${result.confidence?.ci_95_lower}, ${result.confidence?.ci_95_upper}]`
      },
      {
        label: 'Assimetria (Skewness)',
        latex: '\\gamma_1 = \\frac{\\frac{1}{n}\\sum_{i=1}^{n}(x_i - \\bar{x})^3}{s^3}',
        result: result.distribution?.skewness
      },
      {
        label: 'Curtose (Kurtosis)',
        latex: '\\gamma_2 = \\frac{\\frac{1}{n}\\sum_{i=1}^{n}(x_i - \\bar{x})^4}{s^4} - 3',
        result: result.distribution?.kurtosis
      },
      {
        label: 'Intervalo Interquartil',
        latex: 'IQR = Q_3 - Q_1',
        values: `IQR = ${result.distribution?.q3} - ${result.distribution?.q1}`,
        result: result.dispersion?.iqr
      }
    ];

    openPanel('Estatística Descritiva', formulas);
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
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[var(--color-purple)] flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Estatística Descritiva</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Análise exploratória completa dos dados químicos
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
              placeholder="Ex: 98.5, 99.1, 98.8, 99.3, 98.6, 99.0, 98.9, 99.2"
              className="lab-textarea"
            />
          </div>

          <div className="flex gap-2">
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
        <div className="lab-alert-error flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Header with Formula Button */}
          <div className="flex items-center justify-between">
            <h2 className="lab-section-title">Resultados da Análise</h2>
            <button
              onClick={showFormulas}
              className="lab-btn-accent flex items-center gap-2 text-sm"
            >
              <BookOpen className="w-4 h-4" />
              Ver Fórmulas
            </button>
          </div>

          {/* Central Tendency */}
          <div className="lab-card">
            <div className="lab-card-header">Tendência Central</div>
            <div className="lab-card-body grid grid-cols-1 md:grid-cols-3 gap-4">
              <StatCard
                title="Média Aritmética"
                value={result.central?.mean}
                subtitle="Valor médio dos dados"
              />
              <StatCard
                title="Mediana"
                value={result.central?.median}
                subtitle="Valor central (Q2)"
              />
              <StatCard
                title="Moda"
                value={result.central?.mode || 'N/A'}
                subtitle="Valor mais frequente"
              />
            </div>
          </div>

          {/* Dispersion */}
          <div className="lab-card">
            <div className="lab-card-header">Dispersão</div>
            <div className="lab-card-body grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <StatCard
                title="Desvio Padrão"
                value={result.dispersion?.std_dev}
              />
              <StatCard
                title="Variância"
                value={result.dispersion?.variance}
              />
              <StatCard
                title="CV (%)"
                value={result.dispersion?.cv_percent ? `${result.dispersion.cv_percent.toFixed(2)}%` : 'N/A'}
                subtitle="Coef. de Variação"
              />
              <StatCard
                title="Amplitude"
                value={result.dispersion?.range}
                subtitle="Max - Min"
              />
              <StatCard
                title="IQR"
                value={result.dispersion?.iqr}
                subtitle="Intervalo Interquartil"
              />
              <StatCard
                title="Erro Padrão"
                value={result.dispersion?.standard_error}
              />
            </div>
          </div>

          {/* Distribution */}
          <div className="lab-card">
            <div className="lab-card-header">Distribuição</div>
            <div className="lab-card-body space-y-4">
              {/* Min/Max and Quartiles */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <StatCard title="Mínimo" value={result.distribution?.min} />
                <StatCard title="Q1 (25%)" value={result.distribution?.q1} />
                <StatCard title="Q2 (50%)" value={result.distribution?.q2} subtitle="Mediana" />
                <StatCard title="Q3 (75%)" value={result.distribution?.q3} />
                <StatCard title="Máximo" value={result.distribution?.max} />
              </div>

              <div className="lab-divider-gold" />

              {/* Skewness and Kurtosis */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-[var(--bg-hover)] border border-[var(--border-light)]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[var(--text-tertiary)] uppercase">
                      Assimetria (Skewness)
                    </span>
                    {(() => {
                      const { icon: Icon } = getSkewnessInterpretation(result.distribution?.skewness || 0);
                      return <Icon className="w-4 h-4 text-[var(--color-gold)]" />;
                    })()}
                  </div>
                  <p className="text-2xl font-bold lab-number text-[var(--text-accent)]">
                    {result.distribution?.skewness}
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-1">
                    {result.interpretation?.skewness || getSkewnessInterpretation(result.distribution?.skewness || 0).text}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-[var(--bg-hover)] border border-[var(--border-light)]">
                  <span className="text-xs font-medium text-[var(--text-tertiary)] uppercase">
                    Curtose (Kurtosis)
                  </span>
                  <p className="text-2xl font-bold lab-number text-[var(--text-accent)] mt-2">
                    {result.distribution?.kurtosis}
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-1">
                    {result.interpretation?.kurtosis || getKurtosisInterpretation(result.distribution?.kurtosis || 3)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Confidence Interval */}
          <div className="lab-card">
            <div className="lab-card-header">Intervalo de Confiança (95%)</div>
            <div className="lab-card-body">
              <div className="flex items-center justify-center space-x-4">
                <span className="text-lg font-semibold lab-number text-[var(--color-purple)]">
                  {result.confidence?.ci_95_lower}
                </span>
                <div className="flex-1 max-w-md h-2 bg-[var(--bg-secondary)] rounded-full relative">
                  <div className="absolute h-full bg-[var(--color-purple)]/30 rounded-full w-full" />
                  <div
                    className="absolute w-3 h-3 bg-[var(--color-gold)] rounded-full top-1/2 -translate-y-1/2"
                    style={{ left: '50%', transform: 'translate(-50%, -50%)' }}
                    title={`Média: ${result.central?.mean}`}
                  />
                </div>
                <span className="text-lg font-semibold lab-number text-[var(--color-purple)]">
                  {result.confidence?.ci_95_upper}
                </span>
              </div>
              <p className="text-center text-sm text-[var(--text-tertiary)] mt-2">
                A média populacional está entre {result.confidence?.ci_95_lower} e{' '}
                {result.confidence?.ci_95_upper} com 95% de confiança
              </p>
            </div>
          </div>

          {/* Sample Size Info */}
          <div className="lab-alert-info">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                Número de observações: <strong className="lab-number">{result.n}</strong>
              </span>
              <span className="text-xs text-[var(--text-tertiary)]">
                Dados processados com sucesso
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="lab-alert-info">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-[var(--color-purple)] flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-[var(--text-primary)] mb-2">Métricas Calculadas</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-[var(--text-secondary)]">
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
      </div>
    </div>
  );
};

export default Descriptive;
