import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { analysisService } from '../services/api';
import {
  TrendingUp,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  FlaskConical,
  Activity,
  Users,
  Wrench
} from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
  <div className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
    <div className="flex items-center">
      <div className={`p-3 rounded-full ${color}`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
      <div className="ml-4">
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="text-2xl font-semibold text-gray-900">{value}</p>
        {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const data = await analysisService.getStatistics();
        setStatistics(data);
      } catch (error) {
        console.error('Erro ao buscar estatísticas:', error);
        // Mock data for demonstration
        setStatistics({
          totalAnalyses: 0,
          approvedAnalyses: 0,
          rejectedAnalyses: 0,
          pendingAnalyses: 0
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white shadow-sm rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Bem-vindo ao Himitsu LIMS, {user?.name}!
        </h1>
        <p className="text-gray-600">
          Sistema de Gestão Laboratorial para Monitoramento da Qualidade Farmacêutica
        </p>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total de Amostras"
          value={statistics?.totalAnalyses || 0}
          icon={FlaskConical}
          color="bg-blue-500"
          subtitle="Registradas no sistema"
        />
        <StatCard
          title="Análises Aprovadas"
          value={statistics?.approvedAnalyses || 0}
          icon={CheckCircle}
          color="bg-green-500"
          subtitle="Resultados válidos"
        />
        <StatCard
          title="Análises Rejeitadas"
          value={statistics?.rejectedAnalyses || 0}
          icon={XCircle}
          color="bg-red-500"
          subtitle="Não conformidades"
        />
        <StatCard
          title="Em Análise"
          value={statistics?.pendingAnalyses || 0}
          icon={Clock}
          color="bg-yellow-500"
          subtitle="Aguardando resultados"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white shadow-sm rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Ações Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors cursor-pointer">
            <div className="flex items-center">
              <FlaskConical className="h-8 w-8 text-primary-600 mr-3" />
              <div>
                <h3 className="font-medium text-gray-900">Nova Amostra</h3>
                <p className="text-sm text-gray-600">Registrar nova amostra</p>
              </div>
            </div>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors cursor-pointer">
            <div className="flex items-center">
              <Activity className="h-8 w-8 text-primary-600 mr-3" />
              <div>
                <h3 className="font-medium text-gray-900">Nova Análise</h3>
                <p className="text-sm text-gray-600">Iniciar análise química</p>
              </div>
            </div>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors cursor-pointer">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-primary-600 mr-3" />
              <div>
                <h3 className="font-medium text-gray-900">Relatórios</h3>
                <p className="text-sm text-gray-600">Gerar relatórios</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white shadow-sm rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Atividade Recente</h2>
        <div className="space-y-3">
          <div className="flex items-center p-3 bg-gray-50 rounded-lg">
            <AlertTriangle className="h-5 w-5 text-yellow-500 mr-3" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Sistema inicializado</p>
              <p className="text-xs text-gray-600">Bem-vindo ao Himitsu LIMS</p>
            </div>
            <span className="text-xs text-gray-500">Agora</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;