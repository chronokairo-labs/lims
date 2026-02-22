import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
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
  ChevronDown,
  ChevronRight,
  TestTube,
  Microscope,
  Droplets,
  ClipboardCheck,
  Package,
  Settings,
  FileCheck,
  AlertTriangle,
} from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

const Sidebar = () => {
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const [expandedSections, setExpandedSections] = useState({
    input: true,
    preparation: false,
    analysis: true,
    validation: false,
    output: true,
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const navigationSections = [
    {
      id: 'input',
      label: '1. Entrada',
      icon: Upload,
      items: [
        { name: 'Amostras', href: '/input/samples', icon: TestTube },
        // { name: 'Matérias-Primas', href: '/input/materials', icon: Package },
        // { name: 'Reagentes', href: '/input/reagents', icon: Droplets },
      ],
    },
    {
      id: 'preparation',
      label: '2. Preparação',
      icon: Settings,
      items: [
        // { name: 'Equipamentos', href: '/preparation/equipment', icon: Microscope },
        // { name: '5S', href: '/preparation/5s', icon: ClipboardCheck },
      ],
    },
    {
      id: 'analysis',
      label: '3. Análise',
      icon: FlaskConical,
      items: [
        { name: 'Teste de Dixon', href: '/analysis/dixon', icon: FlaskConical },
        { name: 'Estatística Descritiva', href: '/analysis/descriptive', icon: BarChart3 },
        { name: 'SVD - Concentração', href: '/analysis/svd-concentration', icon: Layers },
        { name: 'SVD - Pureza', href: '/analysis/svd-purity', icon: GitBranch },
        { name: 'PCA', href: '/analysis/pca', icon: Activity },
        { name: 'UV/Vis', href: '/analysis/uv-vis', icon: Sun },
        { name: 'Titulação', href: '/analysis/titration', icon: Droplets },
        { name: 'HPLC', href: '/analysis/hplc', icon: Activity },
        // { name: 'FTIR', href: '/analysis/ftir', icon: Radio },
        // { name: 'Água Purificada', href: '/analysis/water', icon: Droplets },
      ],
    },
    {
      id: 'validation',
      label: '4. Validação',
      icon: FileCheck,
      items: [
        // { name: 'RDC 166', href: '/validation/rdc166', icon: FileCheck },
        // { name: 'OOS', href: '/validation/oos', icon: AlertTriangle },
        // { name: 'Desvios', href: '/validation/deviations', icon: AlertTriangle },
      ],
    },
    {
      id: 'output',
      label: '5. Saída',
      icon: FileText,
      items: [
        { name: 'Relatórios', href: '/output/reports', icon: FileText },
        // { name: 'POPs', href: '/output/sops', icon: FileText },
        // { name: 'Controle de Mudanças', href: '/output/changes', icon: ClipboardCheck },
      ],
    },
  ];

  const isPathActive = (href) => location.pathname === href;
  const isSectionActive = (items) => items.some(item => location.pathname.startsWith(item.href.split('/').slice(0, 2).join('/')));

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
              Controle de Qualidade
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-3 flex-1 overflow-y-auto">
        {/* Dashboard */}
        <Link
          to="/"
          className={`lab-nav-item mb-2 ${location.pathname === '/' ? 'active' : ''}`}
        >
          <Home className={`mr-3 h-4 w-4 flex-shrink-0 ${
            location.pathname === '/' ? 'text-[var(--color-gold)]' : 'text-[var(--text-tertiary)]'
          }`} />
          <span>Dashboard</span>
        </Link>

        {/* Workflow Sections */}
        {navigationSections.map((section) => {
          const SectionIcon = section.icon;
          const isExpanded = expandedSections[section.id];
          const hasActiveItem = section.items.some(item => isPathActive(item.href));
          const hasItems = section.items.length > 0;

          return (
            <div key={section.id} className="mb-1">
              <button
                onClick={() => hasItems && toggleSection(section.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors
                  ${hasActiveItem ? 'bg-[var(--bg-active)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'}
                  ${!hasItems ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                disabled={!hasItems}
              >
                <span className="flex items-center gap-2">
                  <SectionIcon className={`h-4 w-4 ${hasActiveItem ? 'text-[var(--color-gold)]' : ''}`} />
                  <span className="font-medium">{section.label}</span>
                </span>
                {hasItems && (
                  isExpanded ? 
                    <ChevronDown className="h-4 w-4" /> : 
                    <ChevronRight className="h-4 w-4" />
                )}
              </button>

              {isExpanded && hasItems && (
                <ul className="ml-4 mt-1 space-y-0.5 border-l border-[var(--border-light)] pl-2">
                  {section.items.map((item) => {
                    const ItemIcon = item.icon;
                    const isActive = isPathActive(item.href);

                    return (
                      <li key={item.href}>
                        <Link
                          to={item.href}
                          className={`flex items-center px-3 py-1.5 rounded-md text-sm transition-colors
                            ${isActive 
                              ? 'bg-[var(--color-purple)] text-white' 
                              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'}`}
                        >
                          <ItemIcon className={`mr-2 h-3.5 w-3.5 ${isActive ? 'text-[var(--color-gold)]' : ''}`} />
                          <span>{item.name}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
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
          <p className="mt-2 opacity-70">v1.2.0 • Electron</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;