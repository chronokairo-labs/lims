import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { healthCheck } from '../services/api';
import {
  FlaskConical,
  BarChart3,
  GitBranch,
  Layers,
  FileText,
  Activity,
  CheckCircle,
  XCircle,
  Upload,
} from 'lucide-react';

const FeatureCard = ({ title, description, icon: Icon, to, color }) => (
  <Link
    to={to}
    className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md hover:border-primary-300 transition-all"
  >
    <div className="flex items-start">
      <div className={`p-3 rounded-full ${color}`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
      <div className="ml-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <p className="text-sm text-gray-600 mt-1">{description}</p>
      </div>
    </div>
  </Link>
);

const Dashboard = () => {
  const [serverStatus, setServerStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkServer = async () => {
      const status = await healthCheck();
      setServerStatus(status);
      setLoading(false);
    };
    checkServer();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow-sm rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Himitsu - Análise de Amostragem Química
        </h1>
        <p className="text-gray-600">
          Sistema para análise estatística de dados de amostragem química, oferecendo
          ferramentas para processamento, validação e interpretação de resultados analíticos.
        </p>
      </div>

      {/* Server Status */}
      <div className="bg-white shadow-sm rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <span className="text-sm font-medium text-gray-700 mr-3">
              Status do Servidor R/Plumber:
            </span>
            {loading ? (
              <span className="text-gray-500">Verificando...</span>
            ) : serverStatus?.status === 'ok' ? (
              <span className="flex items-center text-green-600">
                <CheckCircle className="w-4 h-4 mr-1" />
                Conectado
              </span>
            ) : (
              <span className="flex items-center text-red-600">
                <XCircle className="w-4 h-4 mr-1" />
                Desconectado
              </span>
            )}
          </div>
          {serverStatus?.version && (
            <span className="text-xs text-gray-500">v{serverStatus.version}</span>
          )}
        </div>
      </div>

      {/* Workflow */}
      <div className="bg-gradient-to-r from-primary-50 to-blue-50 rounded-lg p-6 border border-primary-100">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">
          Fluxo de Trabalho Recomendado
        </h2>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="bg-white px-3 py-1 rounded-full border">1. Amostragem</span>
          <span className="text-gray-400">→</span>
          <span className="bg-white px-3 py-1 rounded-full border">2. Dixon</span>
          <span className="text-gray-400">→</span>
          <span className="bg-white px-3 py-1 rounded-full border">3. Descritiva</span>
          <span className="text-gray-400">→</span>
          <span className="bg-white px-3 py-1 rounded-full border">4. SVD/PCA</span>
          <span className="text-gray-400">→</span>
          <span className="bg-white px-3 py-1 rounded-full border">5. Relatório</span>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <FeatureCard
          title="Amostragem Simples"
          description="Importação e organização de dados de amostras químicas"
          icon={Upload}
          to="/samples"
          color="bg-blue-500"
        />
        <FeatureCard
          title="Teste de Dixon"
          description="Identificação de outliers em conjuntos de dados analíticos"
          icon={FlaskConical}
          to="/dixon"
          color="bg-purple-500"
        />
        <FeatureCard
          title="Estatística Descritiva"
          description="Análise exploratória completa dos dados químicos"
          icon={BarChart3}
          to="/descriptive"
          color="bg-green-500"
        />
        <FeatureCard
          title="SVD - Concentração"
          description="Análise multivariada para dados de concentração"
          icon={Layers}
          to="/svd-concentration"
          color="bg-orange-500"
        />
        <FeatureCard
          title="SVD - Pureza"
          description="Análise de perfis de pureza e impurezas"
          icon={GitBranch}
          to="/svd-purity"
          color="bg-pink-500"
        />
        <FeatureCard
          title="PCA"
          description="Análise de Componentes Principais para visualização"
          icon={Activity}
          to="/pca"
          color="bg-teal-500"
        />
        <FeatureCard
          title="Relatórios"
          description="Geração de relatórios completos das análises"
          icon={FileText}
          to="/reports"
          color="bg-gray-500"
        />
      </div>

      {/* Quick Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <h3 className="font-semibold text-gray-900 mb-2">Formatos Aceitos</h3>
          <p className="text-sm text-gray-600">CSV, Excel (XLSX), TXT</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <h3 className="font-semibold text-gray-900 mb-2">Níveis de Confiança</h3>
          <p className="text-sm text-gray-600">90%, 95%, 99%</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <h3 className="font-semibold text-gray-900 mb-2">Backend</h3>
          <p className="text-sm text-gray-600">R 4.0+ com Plumber API</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
