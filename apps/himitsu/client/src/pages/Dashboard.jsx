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
  ArrowRight,
  Beaker,
  TrendingUp,
  Shield,
  Zap,
} from 'lucide-react';

const FeatureCard = ({ title, description, icon: Icon, to, accentColor }) => (
  <Link
    to={to}
    className="group lab-card p-5 hover:scale-[1.02] transition-all duration-200"
  >
    <div className="flex items-start gap-4">
      <div 
        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
        style={{ backgroundColor: accentColor }}
      >
        <Icon className="h-5 w-5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--text-accent)] transition-colors">
          {title}
        </h3>
        <p className="text-sm text-[var(--text-secondary)] mt-1 line-clamp-2">
          {description}
        </p>
      </div>
      <ArrowRight className="w-4 h-4 text-[var(--text-tertiary)] group-hover:text-[var(--color-gold)] group-hover:translate-x-1 transition-all" />
    </div>
  </Link>
);

const StatCard = ({ value, label, icon: Icon }) => (
  <div className="lab-card p-4 text-center">
    <div className="flex items-center justify-center gap-2 mb-2">
      <Icon className="w-4 h-4 text-[var(--color-gold)]" />
      <span className="text-2xl font-bold text-[var(--text-accent)] lab-number">{value}</span>
    </div>
    <p className="text-xs text-[var(--text-tertiary)] uppercase tracking-wide">{label}</p>
  </div>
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

  const workflowSteps = [
    { num: 1, label: 'Amostragem', icon: Upload },
    { num: 2, label: 'Dixon', icon: FlaskConical },
    { num: 3, label: 'Descritiva', icon: BarChart3 },
    { num: 4, label: 'SVD/PCA', icon: Layers },
    { num: 5, label: 'Relatório', icon: FileText },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="lab-card overflow-hidden">
        <div className="relative p-6 lg:p-8">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0" style={{
              backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%234B2E83\' fill-opacity=\'0.4\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
            }} />
          </div>
          
          <div className="relative flex flex-col lg:flex-row lg:items-center gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-[var(--color-purple)] flex items-center justify-center">
                  <Beaker className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-[var(--text-primary)]">
                    Himitsu
                  </h1>
                  <p className="text-sm text-[var(--text-tertiary)]">
                    Chemical Sampling Analysis
                  </p>
                </div>
              </div>
              <p className="text-[var(--text-secondary)] max-w-2xl">
                Sistema profissional para análise estatística de dados de amostragem química.
                Ferramentas avançadas para processamento, validação e interpretação de resultados analíticos laboratoriais.
              </p>
            </div>
            
            {/* Status Badge */}
            <div className="flex items-center gap-4">
              <div className="lab-card px-4 py-3 flex items-center gap-3">
                {loading ? (
                  <>
                    <div className="loading-spinner" />
                    <span className="text-sm text-[var(--text-secondary)]">Verificando...</span>
                  </>
                ) : serverStatus?.status === 'ok' ? (
                  <>
                    <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">Engine Ativo</p>
                      <p className="text-xs text-[var(--text-tertiary)]">JavaScript Local</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">Modo Offline</p>
                      <p className="text-xs text-[var(--text-tertiary)]">Electron Desktop</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
        
        {/* Gold Accent Line */}
        <div className="h-1 bg-gradient-to-r from-[var(--color-purple)] via-[var(--color-gold)] to-[var(--color-purple)]" />
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard value="6" label="Métodos de Análise" icon={FlaskConical} />
        <StatCard value="3" label="Níveis de Confiança" icon={Shield} />
        <StatCard value="100%" label="Offline" icon={Zap} />
        <StatCard value="ISO" label="Compliance Ready" icon={CheckCircle} />
      </div>

      {/* Workflow */}
      <div className="lab-card p-6">
        <h2 className="lab-section-title">Fluxo de Trabalho Recomendado</h2>
        <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
          {workflowSteps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={step.num} className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-4 py-2 rounded-full 
                              bg-[var(--bg-hover)] border border-[var(--border-light)]">
                  <span className="w-6 h-6 rounded-full bg-[var(--color-purple)] text-white 
                                 text-xs font-bold flex items-center justify-center">
                    {step.num}
                  </span>
                  <Icon className="w-4 h-4 text-[var(--text-secondary)]" />
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    {step.label}
                  </span>
                </div>
                {idx < workflowSteps.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-[var(--color-gold)] hidden sm:block" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Features Grid */}
      <div>
        <h2 className="lab-section-title">Módulos de Análise</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">
          <FeatureCard
            title="Amostragem Simples"
            description="Importação e organização de dados de amostras químicas com rastreabilidade completa"
            icon={Upload}
            to="/samples"
            accentColor="#1C1F4A"
          />
          <FeatureCard
            title="Teste de Dixon"
            description="Identificação estatística de outliers em conjuntos de dados analíticos"
            icon={FlaskConical}
            to="/dixon"
            accentColor="#4B2E83"
          />
          <FeatureCard
            title="Estatística Descritiva"
            description="Análise exploratória completa: média, mediana, desvio padrão, quartis"
            icon={BarChart3}
            to="/descriptive"
            accentColor="#3A7D3A"
          />
          <FeatureCard
            title="SVD - Concentração"
            description="Decomposição em Valores Singulares para análise de padrões de concentração"
            icon={Layers}
            to="/svd-concentration"
            accentColor="#C2A85D"
          />
          <FeatureCard
            title="SVD - Pureza"
            description="Análise de perfis de pureza, impurezas e detecção de anomalias"
            icon={GitBranch}
            to="/svd-purity"
            accentColor="#8B4C8B"
          />
          <FeatureCard
            title="PCA"
            description="Análise de Componentes Principais para visualização e redução dimensional"
            icon={Activity}
            to="/pca"
            accentColor="#2B7A78"
          />
        </div>
      </div>

      {/* Quick Reference */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="lab-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-4 h-4 text-[var(--color-gold)]" />
            <h3 className="font-semibold text-[var(--text-primary)]">Formatos Aceitos</h3>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">CSV, Excel (XLSX), TXT delimitado</p>
        </div>
        <div className="lab-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-[var(--color-gold)]" />
            <h3 className="font-semibold text-[var(--text-primary)]">Níveis de Confiança</h3>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">90%, 95%, 99% (Dixon & CI)</p>
        </div>
        <div className="lab-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-[var(--color-gold)]" />
            <h3 className="font-semibold text-[var(--text-primary)]">Engine de Análise</h3>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">JavaScript/mathjs local</p>
        </div>
      </div>

      {/* Compliance Note */}
      <div className="lab-alert-info flex items-start gap-3">
        <Shield className="w-5 h-5 text-[var(--color-purple)] flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            ISO/IEC 17025 Compliance Ready
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Sistema desenvolvido seguindo boas práticas de laboratório. Rastreabilidade de cálculos e 
            documentação de todas as transformações estatísticas.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
