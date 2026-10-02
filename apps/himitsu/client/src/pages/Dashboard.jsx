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
  Droplets,
  TestTube,
  Package,
  ClipboardCheck,
  Award,
  Settings,
  Microscope,
} from 'lucide-react';

const FeatureCard = ({ title, description, icon: Icon, to, accentColor, badge }) => (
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
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--text-accent)] transition-colors">
            {title}
          </h3>
          {badge && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 uppercase">
              {badge}
            </span>
          )}
        </div>
        <p className="text-sm text-[var(--text-secondary)] mt-1 line-clamp-2">
          {description}
        </p>
      </div>
      <ArrowRight className="w-4 h-4 text-[var(--text-tertiary)] group-hover:text-[var(--color-gold)] group-hover:translate-x-1 transition-all" />
    </div>
  </Link>
);

const StatCard = ({ value, label, icon: Icon, color }) => (
  <div className="lab-card p-4 text-center">
    <div className="flex items-center justify-center gap-2 mb-2">
      <Icon className={`w-4 h-4 ${color || 'text-[var(--color-gold)]'}`} />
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
    { num: 1, label: 'Entrada', icon: Upload, desc: 'Amostras, Reagentes, Materiais' },
    { num: 2, label: 'Preparação', icon: Settings, desc: 'Equipamentos, 5S' },
    { num: 3, label: 'Análise', icon: FlaskConical, desc: 'Instrumental, Estatística' },
    { num: 4, label: 'Validação', icon: Shield, desc: 'RDC 166, OOS, CAPA' },
    { num: 5, label: 'Saída', icon: FileText, desc: 'Relatórios, COA' },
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
                    Himitsu <span className="text-sm font-normal text-emerald-400">v2.0.0</span>
                  </h1>
                  <p className="text-sm text-[var(--text-tertiary)]">
                    Sistema de Controle de Qualidade Farmacêutico
                  </p>
                </div>
              </div>
              <p className="text-[var(--text-secondary)] max-w-2xl">
                Plataforma completa para análise de amostragem química, controle de qualidade e gestão laboratorial.
                Técnicas instrumentais, validação de métodos, conformidade regulatória (RDC 166, BPL, BPF).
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
                      <p className="text-sm font-medium text-[var(--text-primary)]">Modo Desktop</p>
                      <p className="text-xs text-[var(--text-tertiary)]">Electron App</p>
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
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard value="28" label="Módulos" icon={FlaskConical} color="text-purple-400" />
        <StatCard value="6" label="Técnicas Instrumentais" icon={Microscope} color="text-blue-400" />
        <StatCard value="5" label="Fluxos de Trabalho" icon={GitBranch} color="text-emerald-400" />
        <StatCard value="100%" label="Offline" icon={Zap} color="text-yellow-400" />
        <StatCard value="RDC" label="Compliance" icon={Shield} color="text-cyan-400" />
      </div>

      {/* Workflow */}
      <div className="lab-card p-6">
        <h2 className="lab-section-title">Fluxo de Trabalho</h2>
        <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
          {workflowSteps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={step.num} className="flex items-center gap-3">
                <div className="flex flex-col items-center gap-1 px-4 py-2 rounded-xl 
                              bg-[var(--bg-hover)] border border-[var(--border-light)] min-w-[120px]">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[var(--color-purple)] text-white 
                                   text-xs font-bold flex items-center justify-center">
                      {step.num}
                    </span>
                    <Icon className="w-4 h-4 text-[var(--text-secondary)]" />
                  </div>
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    {step.label}
                  </span>
                  <span className="text-[10px] text-[var(--text-tertiary)]">
                    {step.desc}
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
        <h2 className="lab-section-title">Técnicas Instrumentais</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">
          <FeatureCard
            title="HPLC"
            description="Cromatografia líquida de alta eficiência com System Suitability Test"
            icon={Activity}
            to="/analysis/hplc"
            accentColor="#4B2E83"
          />
          <FeatureCard
            title="UV/Vis"
            description="Espectrofotometria com Lei de Beer-Lambert e curva de calibração"
            icon={TrendingUp}
            to="/analysis/uv-vis"
            accentColor="#3A7D3A"
          />
          <FeatureCard
            title="CG"
            description="Cromatografia gasosa com limites ICH Q3C para solventes residuais"
            icon={FlaskConical}
            to="/analysis/gc"
            accentColor="#C2A85D"
          />
          <FeatureCard
            title="FTIR"
            description="Espectroscopia infravermelho para identificação de grupos funcionais"
            icon={BarChart3}
            to="/analysis/ftir"
            accentColor="#8B4C8B"
          />
          <FeatureCard
            title="AA"
            description="Absorção atômica para metais pesados com LD/LQ automático"
            icon={TestTube}
            to="/analysis/aa"
            accentColor="#2B7A78"
          />
          <FeatureCard
            title="Titulação"
            description="Volumetria: ácido-base, redox, complexométrica, precipitação"
            icon={Droplets}
            to="/analysis/titration"
            accentColor="#1C1F4A"
          />
        </div>
      </div>

      {/* Quality Control */}
      <div>
        <h2 className="lab-section-title">Controle de Qualidade</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mt-4">
          <FeatureCard
            title="Água Purificada"
            description="Condutividade, TOC, pH, endotoxinas conforme Farmacopeia"
            icon={Droplets}
            to="/analysis/water"
            accentColor="#0ea5e9"
          />
          <FeatureCard
            title="Mat. Embalagem"
            description="Testes físicos e estudos de compatibilidade"
            icon={Package}
            to="/analysis/packaging"
            accentColor="#f59e0b"
            badge="Novo"
          />
          <FeatureCard
            title="Prod. Intermediário"
            description="Controle em processo (IPC) com parâmetros críticos"
            icon={Layers}
            to="/analysis/intermediate"
            accentColor="#06b6d4"
            badge="Novo"
          />
          <FeatureCard
            title="Prod. Acabado"
            description="Liberação, estabilidade e certificado de análise"
            icon={Award}
            to="/analysis/finished"
            accentColor="#10b981"
            badge="Novo"
          />
        </div>
      </div>

      {/* Validation & Documentation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h2 className="lab-section-title">Validação & Conformidade</h2>
          <div className="space-y-3 mt-4">
            <FeatureCard
              title="Validação RDC 166"
              description="Linearidade, precisão, exatidão, LD/LQ, especificidade"
              icon={CheckCircle}
              to="/validation/rdc166"
              accentColor="#4B2E83"
            />
            <FeatureCard
              title="OOS Investigation"
              description="Investigação de resultados fora de especificação (Fase 1 e 2)"
              icon={XCircle}
              to="/validation/oos"
              accentColor="#dc2626"
            />
            <FeatureCard
              title="BPL/BPF"
              description="Checklists de conformidade e registro de auditorias"
              icon={Shield}
              to="/validation/compliance"
              accentColor="#0891b2"
            />
          </div>
        </div>
        <div>
          <h2 className="lab-section-title">Gestão Laboratorial</h2>
          <div className="space-y-3 mt-4">
            <FeatureCard
              title="Equipamentos"
              description="Calibração, manutenção, IQ/OQ/PQ, logbook"
              icon={Settings}
              to="/prep/equipment"
              accentColor="#7c3aed"
            />
            <FeatureCard
              title="Registros de Análise"
              description="Formulários eletrônicos com assinatura digital"
              icon={ClipboardCheck}
              to="/output/records"
              accentColor="#6366f1"
            />
            <FeatureCard
              title="POPs"
              description="Procedimentos operacionais padrão com versionamento"
              icon={FileText}
              to="/output/sops"
              accentColor="#8b5cf6"
            />
          </div>
        </div>
      </div>

      {/* Quick Reference */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="lab-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-4 h-4 text-[var(--color-gold)]" />
            <h3 className="font-semibold text-[var(--text-primary)]">Formatos</h3>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">CSV, Excel, entrada manual</p>
        </div>
        <div className="lab-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-[var(--color-gold)]" />
            <h3 className="font-semibold text-[var(--text-primary)]">Regulatório</h3>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">RDC 166, ICH, Farmacopeia BR</p>
        </div>
        <div className="lab-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-[var(--color-gold)]" />
            <h3 className="font-semibold text-[var(--text-primary)]">Estatística</h3>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">Dixon, PCA, SVD, Descritiva</p>
        </div>
        <div className="lab-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-[var(--color-gold)]" />
            <h3 className="font-semibold text-[var(--text-primary)]">Engine</h3>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">JavaScript/mathjs local</p>
        </div>
      </div>

      {/* Compliance Note */}
      <div className="lab-alert-info flex items-start gap-3">
        <Award className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            MVP Completo - Versão 2.0.0
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Sistema completo com 28 módulos funcionais. Técnicas instrumentais (HPLC, UV/Vis, CG, FTIR, AA, Titulação),
            validação (RDC 166, OOS, CAPA), conformidade (BPL/BPF), gestão laboratorial (Equipamentos, 5S, Reagentes)
            e controle de qualidade (Água, Embalagem, Intermediário, Acabado).
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
