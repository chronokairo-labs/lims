import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  Upload,
  FlaskConical,
  BarChart3,
  Layers,
  GitBranch,
  Activity,
  FileText,
  Beaker,
  Sun,
  Moon,
} from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

const Sidebar = () => {
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();

  const navigation = [
    { name: 'Dashboard', href: '/', icon: Home, description: 'Visão geral do sistema' },
    { name: 'Amostragem', href: '/samples', icon: Upload, description: 'Importação e organização de dados' },
    { name: 'Teste de Dixon', href: '/dixon', icon: FlaskConical, description: 'Detecção de outliers' },
    { name: 'Estatística Descritiva', href: '/descriptive', icon: BarChart3, description: 'Análise exploratória' },
    { name: 'SVD - Concentração', href: '/svd-concentration', icon: Layers, description: 'Análise multivariada' },
    { name: 'SVD - Pureza', href: '/svd-purity', icon: GitBranch, description: 'Perfis de impurezas' },
    { name: 'PCA', href: '/pca', icon: Activity, description: 'Componentes principais' },
    { name: 'Relatórios', href: '/reports', icon: FileText, description: 'Geração de relatórios' },
  ];

  return (
    <aside className="lab-sidebar">
      {/* Logo Section */}
      <div className="p-5 border-b border-[var(--border-light)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[var(--color-purple)] flex items-center justify-center">
            <Beaker className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[var(--text-primary)] tracking-tight">
              Himitsu
            </h1>
            <p className="text-xs text-[var(--text-tertiary)]">
              Análise Química
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4 flex-1">
        <div className="mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
            Análises
          </span>
        </div>
        <ul className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;

            return (
              <li key={item.name}>
                <Link
                  to={item.href}
                  className={`lab-nav-item ${isActive ? 'active' : ''}`}
                  title={item.description}
                >
                  <Icon className={`mr-3 h-4 w-4 flex-shrink-0 ${
                    isActive ? 'text-[var(--color-gold)]' : 'text-[var(--text-tertiary)]'
                  }`} />
                  <span>{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Theme Toggle & Version */}
      <div className="p-4 border-t border-[var(--border-light)]">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-md text-sm
                     bg-[var(--bg-hover)] hover:bg-[var(--bg-active)] transition-colors"
        >
          <span className="flex items-center gap-2 text-[var(--text-secondary)]">
            {isDark ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
            {isDark ? 'Modo Escuro' : 'Modo Claro'}
          </span>
          <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${
            isDark ? 'bg-[var(--color-gold)]' : 'bg-[var(--border-medium)]'
          }`}>
            <div className={`w-3 h-3 rounded-full bg-white transition-transform ${
              isDark ? 'translate-x-4' : 'translate-x-0'
            }`} />
          </div>
        </button>
        
        {/* Version Info */}
        <div className="mt-4 px-3 text-xs text-[var(--text-tertiary)]">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span>Sistema Ativo</span>
          </div>
          <p className="mt-2 opacity-70">MVP v1.0.0 • Electron</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;