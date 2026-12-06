import { useState, useCallback } from 'react';
import { dataService } from '../../services/api';
import {
  Upload,
  FileSpreadsheet,
  Table,
  X,
  Plus,
  Trash2,
  Download,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

const Samples = () => {
  const [samples, setSamples] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualData, setManualData] = useState({
    id: '',
    analyte: '',
    concentration: '',
    purity: '',
    date: '',
    operator: '',
  });

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileInput = async (e) => {
    if (e.target.files && e.target.files[0]) {
      await handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file) => {
    setLoading(true);
    setError(null);

    try {
      const result = await dataService.uploadFile(file);
      
      if (result.success && result.data) {
        const formattedData = result.data.map((row, index) => ({
          id: row.id || `SMP-${String(index + 1).padStart(4, '0')}`,
          ...row,
        }));
        setSamples(formattedData);
      } else {
        setError(result.message || 'Erro ao processar arquivo');
      }
    } catch (err) {
      setError('Erro ao fazer upload do arquivo. Verifique se o servidor R está ativo.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleManualAdd = () => {
    if (!manualData.id || !manualData.concentration) {
      setError('ID e Concentração são obrigatórios');
      return;
    }

    const newSample = {
      ...manualData,
      concentration: parseFloat(manualData.concentration),
      purity: manualData.purity ? parseFloat(manualData.purity) : null,
    };

    setSamples([...samples, newSample]);
    setManualData({
      id: '',
      analyte: '',
      concentration: '',
      purity: '',
      date: '',
      operator: '',
    });
    setShowManualInput(false);
    setError(null);
  };

  const removeSample = (index) => {
    setSamples(samples.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    setSamples([]);
    setError(null);
  };

  const exportData = () => {
    const csv = [
      Object.keys(samples[0] || {}).join(','),
      ...samples.map((s) => Object.values(s).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'amostras.csv';
    a.click();
  };

  // Salvar dados no localStorage para uso em outras páginas
  const saveToSession = () => {
    localStorage.setItem('himitsu_samples', JSON.stringify(samples));
    alert('Dados salvos na sessão! Podem ser usados nas outras análises.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Amostragem Simples</h1>
          <p className="text-gray-600">
            Importação e organização de dados de amostras químicas
          </p>
        </div>
        <div className="flex gap-2">
          {samples.length > 0 && (
            <>
              <button
                onClick={saveToSession}
                className="inline-flex items-center px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Salvar Sessão
              </button>
              <button
                onClick={exportData}
                className="inline-flex items-center px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
              >
                <Download className="w-4 h-4 mr-2" />
                Exportar CSV
              </button>
              <button
                onClick={clearAll}
                className="inline-flex items-center px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Limpar
              </button>
            </>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
          <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
          <span className="text-red-700">{error}</span>
          <button onClick={() => setError(null)} className="ml-auto">
            <X className="w-4 h-4 text-red-500" />
          </button>
        </div>
      )}

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600 mb-2">
          Arraste e solte um arquivo aqui, ou clique para selecionar
        </p>
        <p className="text-sm text-gray-500 mb-4">
          Formatos aceitos: CSV, Excel (XLSX), TXT
        </p>
        <input
          type="file"
          accept=".csv,.xlsx,.xls,.txt"
          onChange={handleFileInput}
          className="hidden"
          id="file-input"
        />
        <label
          htmlFor="file-input"
          className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4 mr-2" />
          Selecionar Arquivo
        </label>
      </div>

      {/* Manual Input Option */}
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Entrada Manual de Dados
          </h2>
          <button
            onClick={() => setShowManualInput(!showManualInput)}
            className="inline-flex items-center px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Adicionar Manualmente
          </button>
        </div>

        {showManualInput && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-4">
            <input
              type="text"
              placeholder="ID da Amostra *"
              value={manualData.id}
              onChange={(e) => setManualData({ ...manualData, id: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            />
            <input
              type="text"
              placeholder="Analito"
              value={manualData.analyte}
              onChange={(e) => setManualData({ ...manualData, analyte: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            />
            <input
              type="number"
              step="0.0001"
              placeholder="Concentração *"
              value={manualData.concentration}
              onChange={(e) =>
                setManualData({ ...manualData, concentration: e.target.value })
              }
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            />
            <input
              type="number"
              step="0.01"
              placeholder="Pureza (%)"
              value={manualData.purity}
              onChange={(e) => setManualData({ ...manualData, purity: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            />
            <input
              type="date"
              placeholder="Data"
              value={manualData.date}
              onChange={(e) => setManualData({ ...manualData, date: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            />
            <input
              type="text"
              placeholder="Operador"
              value={manualData.operator}
              onChange={(e) =>
                setManualData({ ...manualData, operator: e.target.value })
              }
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            />
            <button
              onClick={handleManualAdd}
              className="col-span-2 md:col-span-3 lg:col-span-6 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              Adicionar Amostra
            </button>
          </div>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="loading-spinner mr-3"></div>
          <span className="text-gray-600">Processando arquivo...</span>
        </div>
      )}

      {/* Data Table */}
      {samples.length > 0 && (
        <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
          <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
            <div className="flex items-center">
              <Table className="w-5 h-5 text-gray-500 mr-2" />
              <span className="font-semibold text-gray-900">
                Dados Carregados ({samples.length} amostras)
              </span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {Object.keys(samples[0]).map((key) => (
                    <th
                      key={key}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      {key}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {samples.map((sample, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    {Object.values(sample).map((value, i) => (
                      <td
                        key={i}
                        className="px-4 py-3 whitespace-nowrap text-sm text-gray-900"
                      >
                        {value?.toString() || '-'}
                      </td>
                    ))}
                    <td className="px-4 py-3 whitespace-nowrap text-sm">
                      <button
                        onClick={() => removeSample(index)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">Dados Capturados</h3>
        <ul className="text-sm text-blue-800 grid grid-cols-2 md:grid-cols-3 gap-2">
          <li>• ID da amostra</li>
          <li>• Concentração do analito</li>
          <li>• Grau de pureza</li>
          <li>• Data e hora da coleta</li>
          <li>• Condições de análise</li>
          <li>• Operador responsável</li>
        </ul>
      </div>
    </div>
  );
};

export default Samples;
