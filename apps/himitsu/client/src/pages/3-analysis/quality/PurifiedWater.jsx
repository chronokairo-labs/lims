import { useState } from 'react';
import { Droplets, Calculator, Plus, Trash2, CheckCircle, XCircle, AlertTriangle, TrendingUp } from 'lucide-react';
import { useFormulaPanel } from '../../../hooks/useFormulaPanel';
import { toast } from 'react-toastify';
import { Line } from 'react-chartjs-2';

const PurifiedWater = () => {
  const { showFormulas } = useFormulaPanel();
  
  // Especificações Farmacopeia Brasileira
  const specs = {
    conductivity: { min: null, max: 1.3, unit: 'µS/cm', temp: '25°C' },
    toc: { min: null, max: 500, unit: 'ppb' },
    ph: { min: 5.0, max: 7.0, unit: '' },
    endotoxins: { min: null, max: 0.25, unit: 'UE/mL' },
    microbial: { min: null, max: 100, unit: 'UFC/mL' },
  };

  // Pontos de coleta
  const [collectionPoints, setCollectionPoints] = useState([
    { id: 'POU-01', name: 'Ponto de Uso 1 - Produção' },
    { id: 'POU-02', name: 'Ponto de Uso 2 - Laboratório' },
    { id: 'TANK', name: 'Tanque de Armazenamento' },
  ]);

  // Registros de análise
  const [records, setRecords] = useState([
    { id: 1, date: '', point: '', conductivity: '', toc: '', ph: '', endotoxins: '', microbial: '' },
  ]);

  // Novo ponto de coleta
  const [newPoint, setNewPoint] = useState({ id: '', name: '' });

  // Resultados consolidados
  const [results, setResults] = useState(null);

  const addRecord = () => {
    setRecords([...records, { 
      id: records.length + 1, 
      date: '', 
      point: '', 
      conductivity: '', 
      toc: '', 
      ph: '', 
      endotoxins: '', 
      microbial: '' 
    }]);
  };

  const removeRecord = (index) => {
    if (records.length > 1) {
      setRecords(records.filter((_, i) => i !== index));
    }
  };

  const updateRecord = (index, field, value) => {
    const updated = [...records];
    updated[index][field] = value;
    setRecords(updated);
  };

  const addCollectionPoint = () => {
    if (newPoint.id && newPoint.name) {
      setCollectionPoints([...collectionPoints, { ...newPoint }]);
      setNewPoint({ id: '', name: '' });
      toast.success('Ponto de coleta adicionado');
    }
  };

  const evaluateResult = (param, value) => {
    if (value === '' || value === null || isNaN(parseFloat(value))) return null;
    const val = parseFloat(value);
    const spec = specs[param];
    
    if (spec.min !== null && val < spec.min) return 'fail';
    if (spec.max !== null && val > spec.max) return 'fail';
    return 'pass';
  };

  const analyzeData = () => {
    const validRecords = records.filter(r => 
      r.date && r.point && (r.conductivity || r.toc || r.ph)
    );

    if (validRecords.length === 0) {
      toast.error('Insira pelo menos um registro válido');
      return;
    }

    // Análise por parâmetro
    const params = ['conductivity', 'toc', 'ph', 'endotoxins', 'microbial'];
    const analysis = {};

    params.forEach(param => {
      const values = validRecords
        .map(r => parseFloat(r[param]))
        .filter(v => !isNaN(v));

      if (values.length > 0) {
        const n = values.length;
        const mean = values.reduce((a, b) => a + b, 0) / n;
        const std = n > 1 ? Math.sqrt(values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / (n - 1)) : 0;
        const min = Math.min(...values);
        const max = Math.max(...values);
        
        // Verificar conformidade
        const spec = specs[param];
        const allPass = values.every(v => {
          if (spec.min !== null && v < spec.min) return false;
          if (spec.max !== null && v > spec.max) return false;
          return true;
        });

        analysis[param] = {
          n,
          mean: mean.toFixed(3),
          std: std.toFixed(4),
          min: min.toFixed(3),
          max: max.toFixed(3),
          pass: allPass,
          values,
        };
      }
    });

    // Análise por ponto de coleta
    const pointAnalysis = {};
    collectionPoints.forEach(point => {
      const pointRecords = validRecords.filter(r => r.point === point.id);
      if (pointRecords.length > 0) {
        const issues = [];
        params.forEach(param => {
          pointRecords.forEach(r => {
            if (evaluateResult(param, r[param]) === 'fail') {
              issues.push(`${param} fora de especificação`);
            }
          });
        });
        pointAnalysis[point.id] = {
          name: point.name,
          recordCount: pointRecords.length,
          issues: [...new Set(issues)],
          status: issues.length === 0 ? 'pass' : 'fail',
        };
      }
    });

    // Dados para gráfico de tendência (condutividade)
    const trendData = validRecords
      .filter(r => r.conductivity && r.date)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map(r => ({
        date: r.date,
        value: parseFloat(r.conductivity),
        point: r.point,
      }));

    setResults({
      analysis,
      pointAnalysis,
      trendData,
      totalRecords: validRecords.length,
      overallPass: Object.values(analysis).every(a => a.pass),
    });

    toast.success('Análise concluída');
  };

  const showFormulasPanel = () => {
    const formulas = [
      {
        label: 'Condutividade',
        latex: '\\kappa = \\frac{1}{\\rho} = \\frac{G \\cdot l}{A}',
        description: 'κ = condutividade, ρ = resistividade, G = condutância',
      },
      {
        label: 'Especificação Condutividade',
        latex: '\\kappa \\leq 1.3 \\, \\mu S/cm \\, (25°C)',
        description: 'Farmacopeia Brasileira 6ª Ed.',
      },
      {
        label: 'TOC - Carbono Orgânico Total',
        latex: 'TOC \\leq 500 \\, ppb',
        description: 'Limite de carbono orgânico',
      },
      {
        label: 'pH',
        latex: '5.0 \\leq pH \\leq 7.0',
        description: 'Faixa aceitável',
      },
      {
        label: 'Endotoxinas',
        latex: 'Endotoxinas \\leq 0.25 \\, UE/mL',
        description: 'Limite de endotoxinas bacterianas',
      },
      {
        label: 'Contagem Microbiana',
        latex: 'UFC \\leq 100 \\, UFC/mL',
        description: 'Limite de micro-organismos',
      },
      {
        label: 'Capacidade de Processo (Cpk)',
        latex: 'C_{pk} = min\\left( \\frac{USL - \\bar{x}}{3\\sigma}, \\frac{\\bar{x} - LSL}{3\\sigma} \\right)',
        description: 'Cpk ≥ 1.33 desejável',
      },
    ];

    showFormulas(formulas, 'Água Purificada - Especificações');
  };

  const StatusBadge = ({ status }) => {
    if (status === null) return <span className="text-gray-400">-</span>;
    return status === 'pass' ? 
      <CheckCircle className="w-4 h-4 text-green-500" /> : 
      <XCircle className="w-4 h-4 text-red-500" />;
  };

  // Chart config
  const chartData = results?.trendData ? {
    labels: results.trendData.map(d => d.date),
    datasets: [
      {
        label: 'Condutividade (µS/cm)',
        data: results.trendData.map(d => d.value),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.3,
      },
      {
        label: 'Limite (1.3 µS/cm)',
        data: results.trendData.map(() => 1.3),
        borderColor: 'rgb(239, 68, 68)',
        borderDash: [5, 5],
        pointRadius: 0,
        fill: false,
      },
    ],
  } : null;

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Trending de Condutividade' },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 2,
        title: { display: true, text: 'µS/cm' },
      },
    },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="lab-page-title">
            <Droplets className="w-6 h-6 text-cyan-500" />
            Água Purificada
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Monitoramento conforme Farmacopeia Brasileira 6ª Ed.
          </p>
        </div>
        <button onClick={showFormulasPanel} className="lab-btn-secondary flex items-center gap-2">
          <Calculator className="w-4 h-4" />
          Especificações
        </button>
      </div>

      {/* Especificações */}
      <div className="lab-card">
        <h2 className="lab-section-title">Especificações - Farmacopeia Brasileira</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="p-3 rounded-lg bg-[var(--bg-secondary)] text-center">
            <p className="text-xs text-[var(--text-tertiary)]">Condutividade</p>
            <p className="font-bold text-[var(--text-primary)]">≤ 1.3 µS/cm</p>
            <p className="text-xs text-[var(--text-tertiary)]">@ 25°C</p>
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-secondary)] text-center">
            <p className="text-xs text-[var(--text-tertiary)]">TOC</p>
            <p className="font-bold text-[var(--text-primary)]">≤ 500 ppb</p>
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-secondary)] text-center">
            <p className="text-xs text-[var(--text-tertiary)]">pH</p>
            <p className="font-bold text-[var(--text-primary)]">5.0 - 7.0</p>
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-secondary)] text-center">
            <p className="text-xs text-[var(--text-tertiary)]">Endotoxinas</p>
            <p className="font-bold text-[var(--text-primary)]">≤ 0.25 UE/mL</p>
          </div>
          <div className="p-3 rounded-lg bg-[var(--bg-secondary)] text-center">
            <p className="text-xs text-[var(--text-tertiary)]">Contagem Microbiana</p>
            <p className="font-bold text-[var(--text-primary)]">≤ 100 UFC/mL</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pontos de Coleta */}
        <div className="lab-card">
          <h2 className="lab-section-title">Pontos de Coleta</h2>
          
          <ul className="space-y-2 mb-4">
            {collectionPoints.map(point => (
              <li key={point.id} className="flex items-center gap-2 p-2 rounded bg-[var(--bg-secondary)]">
                <Droplets className="w-4 h-4 text-cyan-500" />
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">{point.id}</p>
                  <p className="text-xs text-[var(--text-tertiary)]">{point.name}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="border-t border-[var(--border-light)] pt-4">
            <p className="text-xs text-[var(--text-tertiary)] mb-2">Adicionar Ponto</p>
            <div className="space-y-2">
              <input
                type="text"
                value={newPoint.id}
                onChange={(e) => setNewPoint({ ...newPoint, id: e.target.value })}
                placeholder="ID (ex: POU-03)"
                className="lab-input"
              />
              <input
                type="text"
                value={newPoint.name}
                onChange={(e) => setNewPoint({ ...newPoint, name: e.target.value })}
                placeholder="Nome do ponto"
                className="lab-input"
              />
              <button
                onClick={addCollectionPoint}
                className="lab-btn-secondary w-full flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Adicionar
              </button>
            </div>
          </div>
        </div>

        {/* Registros de Análise */}
        <div className="lg:col-span-2 lab-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="lab-section-title mb-0">Registros de Análise</h2>
            <button
              onClick={addRecord}
              className="flex items-center gap-1 text-sm text-[var(--color-purple)] hover:underline"
            >
              <Plus className="w-4 h-4" />
              Adicionar
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="lab-table w-full text-sm">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Ponto</th>
                  <th>Cond. (µS/cm)</th>
                  <th>TOC (ppb)</th>
                  <th>pH</th>
                  <th>Endotox.</th>
                  <th>UFC/mL</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {records.map((record, index) => (
                  <tr key={record.id}>
                    <td>
                      <input
                        type="date"
                        value={record.date}
                        onChange={(e) => updateRecord(index, 'date', e.target.value)}
                        className="lab-input text-xs"
                      />
                    </td>
                    <td>
                      <select
                        value={record.point}
                        onChange={(e) => updateRecord(index, 'point', e.target.value)}
                        className="lab-input text-xs"
                      >
                        <option value="">Selecione</option>
                        {collectionPoints.map(p => (
                          <option key={p.id} value={p.id}>{p.id}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={record.conductivity}
                          onChange={(e) => updateRecord(index, 'conductivity', e.target.value)}
                          placeholder="0.00"
                          step="0.01"
                          className="lab-input text-xs w-20"
                        />
                        <StatusBadge status={evaluateResult('conductivity', record.conductivity)} />
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={record.toc}
                          onChange={(e) => updateRecord(index, 'toc', e.target.value)}
                          placeholder="0"
                          className="lab-input text-xs w-20"
                        />
                        <StatusBadge status={evaluateResult('toc', record.toc)} />
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={record.ph}
                          onChange={(e) => updateRecord(index, 'ph', e.target.value)}
                          placeholder="7.0"
                          step="0.1"
                          className="lab-input text-xs w-16"
                        />
                        <StatusBadge status={evaluateResult('ph', record.ph)} />
                      </div>
                    </td>
                    <td>
                      <input
                        type="number"
                        value={record.endotoxins}
                        onChange={(e) => updateRecord(index, 'endotoxins', e.target.value)}
                        placeholder="0.00"
                        step="0.01"
                        className="lab-input text-xs w-16"
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={record.microbial}
                        onChange={(e) => updateRecord(index, 'microbial', e.target.value)}
                        placeholder="0"
                        className="lab-input text-xs w-16"
                      />
                    </td>
                    <td>
                      {records.length > 1 && (
                        <button
                          onClick={() => removeRecord(index)}
                          className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            onClick={analyzeData}
            className="lab-btn-primary w-full mt-6 flex items-center justify-center gap-2"
          >
            <TrendingUp className="w-4 h-4" />
            Analisar Dados
          </button>
        </div>
      </div>

      {/* Resultados */}
      {results && (
        <>
          {/* Status Geral */}
          <div className="lab-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="lab-section-title mb-0">Resultado da Análise</h2>
              <div className={`px-4 py-2 rounded-full text-sm font-medium ${
                results.overallPass 
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                  : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
              }`}>
                {results.overallPass ? '✓ CONFORME' : '✗ NÃO CONFORME'}
              </div>
            </div>

            {/* Estatísticas por parâmetro */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {Object.entries(results.analysis).map(([param, data]) => (
                <div key={param} className={`p-4 rounded-lg border-2 ${
                  data.pass ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-red-500 bg-red-50 dark:bg-red-900/20'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-[var(--text-tertiary)] capitalize">
                      {param === 'conductivity' ? 'Condutividade' : 
                       param === 'toc' ? 'TOC' :
                       param === 'ph' ? 'pH' :
                       param === 'endotoxins' ? 'Endotoxinas' : 'Microbiano'}
                    </span>
                    {data.pass ? 
                      <CheckCircle className="w-4 h-4 text-green-500" /> : 
                      <XCircle className="w-4 h-4 text-red-500" />}
                  </div>
                  <p className="text-lg font-bold">{data.mean}</p>
                  <p className="text-xs text-[var(--text-tertiary)]">
                    Min: {data.min} | Max: {data.max}
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)]">n = {data.n}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Status por Ponto de Coleta */}
          {Object.keys(results.pointAnalysis).length > 0 && (
            <div className="lab-card">
              <h2 className="lab-section-title">Status por Ponto de Coleta</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Object.entries(results.pointAnalysis).map(([pointId, data]) => (
                  <div key={pointId} className={`p-4 rounded-lg border ${
                    data.status === 'pass' ? 'border-green-500' : 'border-red-500'
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{pointId}</span>
                      {data.status === 'pass' ? 
                        <CheckCircle className="w-5 h-5 text-green-500" /> : 
                        <AlertTriangle className="w-5 h-5 text-red-500" />}
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">{data.name}</p>
                    <p className="text-xs text-[var(--text-tertiary)] mt-1">
                      {data.recordCount} registro(s)
                    </p>
                    {data.issues.length > 0 && (
                      <ul className="mt-2 text-xs text-red-600">
                        {data.issues.map((issue, i) => (
                          <li key={i}>• {issue}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Gráfico de Tendência */}
          {chartData && results.trendData.length > 1 && (
            <div className="lab-card">
              <h2 className="lab-section-title">Trending de Condutividade</h2>
              <div className="h-64">
                <Line data={chartData} options={chartOptions} />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PurifiedWater;
