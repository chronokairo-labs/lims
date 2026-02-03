import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { analysisService } from '../services/api';
import {
  TrendingUp,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock
} from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-lg shadow-sm border">
    <div className="flex items-center">
      <div className={`p-3 rounded-full ${color}`}>
        <Icon className="h-6 w-6 text-white" /}>
      </div>
      <div className="ml-4">
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="text-2xl font-semibold text-gray-900">{value}</p>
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
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Bem-vindo, {user?.name}!
        </h1>
        <p className="text-gray-600 mt-2">
          Dashboard do Sistema de Monitoramento Farmacêutico
        </p>
      </div>

      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total de Análises"
            value={statistics.overall?.totalAnalyses || 0}
            icon={TrendingUp}
            color="bg-blue-500"
          />
          <StatCard
            title="Aprovadas"
            value={statistics.overall?.approved || 0}
            icon={CheckCircle}
            color="bg-green-500"
          />
          <StatCard
            title="Rejeitadas"
            value={statistics.overall?.rejected || 0}
            icon={XCircle}
            color="bg-red-500"
          />
          <StatCard
            title="Revisão Necessária"
            value={statistics.overall?.needReview || 0}
            icon={AlertTriangle}
            color="bg-yellow-500"
          />
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Últimas Análises
        </h2>
        <p className="text-gray-600">
          Acompanhe as análises mais recentes do sistema.
        </p>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Anomalias Detectadas
        </h2>
        <p className="text-gray-600">
          Monitoramento de desvios nos parâmetros de qualidade.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;