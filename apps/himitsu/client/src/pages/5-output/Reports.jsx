import { useState } from 'react';
import { reportService } from '../../services/api';
import {
  FileText,
  Download,
  AlertTriangle,
  CheckCircle,
  Calendar,
  User,
} from 'lucide-react';

const Reports = () => {
  const [title, setTitle] = useState('Relatório de Análise Química');
  const [author, setAuthor] = useState('');
  const [selectedAnalyses, setSelectedAnalyses] = useState({
    dixon: false,
    descriptive: false,
    svd_concentration: false,
    svd_purity: false,
    pca: false,
  });
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setReport(null);

    // Verificar se pelo menos uma análise foi selecionada
    if (!Object.values(selectedAnalyses).some((v) => v)) {
      setError('Selecione pelo menos uma análise para incluir no relatório');
      setLoading(false);
      return;
    }

    try {
      const analyses = {};
      
      // Carregar dados salvos na sessão
      const savedSamples = localStorage.getItem('himitsu_samples');
      const data = savedSamples ? JSON.parse(savedSamples) : null;

      // Construir objeto de análises baseado nas seleções
      Object.entries(selectedAnalyses).forEach(([key, selected]) => {
        if (selected) {
          analyses[key] = { included: true };
        }
      });

      const response = await reportService.generateReport(
        data,
        analyses,
        title,
        author || 'Não especificado'
      );

      if (response.success) {
        setReport(response.report);
      } else {
        setError(response.message || 'Erro ao gerar relatório');
      }
    } catch (err) {
      setError('Erro ao conectar com o servidor R. Verifique se está ativo.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportJSON = () => {
    if (!report) return;
    
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
        <p className="text-gray-600">
          Geração de relatórios completos das análises realizadas
        </p>
      </div>

      {/* Configuration */}
      <div className="bg-white shadow-sm rounded-lg border p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Configuração do Relatório
        </h2>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Título do Relatório
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Autor
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Nome do responsável"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Análises a Incluir
            </label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {[
                { key: 'dixon', label: 'Teste de Dixon' },
                { key: 'descriptive', label: 'Estatística Descritiva' },
                { key: 'svd_concentration', label: 'SVD Concentração' },
                { key: 'svd_purity', label: 'SVD Pureza' },
                { key: 'pca', label: 'PCA' },
              ].map(({ key, label }) => (
                <label
                  key={key}
                  className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedAnalyses[key]
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedAnalyses[key]}
                    onChange={(e) =>
                      setSelectedAnalyses({
                        ...selectedAnalyses,
                        [key]: e.target.checked,
                      })
                    }
                    className="mr-2 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span className="text-sm">{label}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full inline-flex items-center justify-center px-4 py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
          >
            {loading ? (
              <span className="loading-spinner mr-2"></span>
            ) : (
              <FileText className="w-4 h-4 mr-2" />
            )}
            Gerar Relatório
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
          <AlertTriangle className="w-5 h-5 text-red-500 mr-2" />
          <span className="text-red-700">{error}</span>
        </div>
      )}

      {/* Report Preview */}
      {report && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Relatório Gerado
            </h2>
            <button
              onClick={handleExportJSON}
              className="inline-flex items-center px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
            >
              <Download className="w-4 h-4 mr-2" />
              Exportar JSON
            </button>
          </div>

          <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
            {/* Report Header */}
            <div className="p-6 border-b bg-gray-50">
              <h1 className="text-xl font-bold text-gray-900">{report.title}</h1>
              <div className="flex items-center gap-6 mt-2 text-sm text-gray-600">
                <span className="flex items-center">
                  <User className="w-4 h-4 mr-1" />
                  {report.author}
                </span>
                <span className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  {report.generated_at}
                </span>
              </div>
            </div>

            {/* Executive Summary */}
            {report.sections?.executive_summary && (
              <div className="p-6 border-b">
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                  {report.sections.executive_summary.title}
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Total de Amostras</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {report.sections.executive_summary.content.total_samples}
                    </p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Análises Realizadas</p>
                    <p className="text-2xl font-bold text-green-600">
                      {report.sections.executive_summary.content.analyses_performed.length}
                    </p>
                  </div>
                </div>
                {report.sections.executive_summary.content.analyses_performed.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-600 mb-2">Análises incluídas:</p>
                    <div className="flex flex-wrap gap-2">
                      {report.sections.executive_summary.content.analyses_performed.map(
                        (analysis) => (
                          <span
                            key={analysis}
                            className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                          >
                            {analysis}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Analysis Sections */}
            {Object.entries(report.sections || {})
              .filter(([key]) => key !== 'executive_summary')
              .map(([key, section]) => (
                <div key={key} className="p-6 border-b">
                  <div className="flex items-center mb-3">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                    <h2 className="text-lg font-semibold text-gray-900">
                      {section.title}
                    </h2>
                  </div>
                  {section.result && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <pre className="text-sm text-gray-700 whitespace-pre-wrap overflow-x-auto">
                        {JSON.stringify(section.result, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Report Structure Info */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-3">
          Estrutura do Relatório Padrão
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
          <div>
            <p className="font-medium text-gray-700 mb-1">1. Sumário Executivo</p>
            <ul className="list-disc list-inside ml-2">
              <li>Número de amostras analisadas</li>
              <li>Principais achados</li>
              <li>Alertas e outliers</li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-gray-700 mb-1">2. Análise Descritiva</p>
            <ul className="list-disc list-inside ml-2">
              <li>Tabelas de estatísticas</li>
              <li>Gráficos de distribuição</li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-gray-700 mb-1">3. Análise de Outliers</p>
            <ul className="list-disc list-inside ml-2">
              <li>Teste de Dixon aplicado</li>
              <li>Valores questionáveis identificados</li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-gray-700 mb-1">4. Análise Multivariada</p>
            <ul className="list-disc list-inside ml-2">
              <li>Resultados de PCA/SVD</li>
              <li>Interpretação de componentes</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
