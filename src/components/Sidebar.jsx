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
  ClipboardList,
  Package,
  Settings,
  FileCheck,
  AlertTriangle,
  TrendingUp,
  Gauge,
  Database,
  Shield,
  BookOpen,
  Flame,
  Radio,
  Atom,
} from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

const Sidebar = () => {
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const [expandedSections, setExpandedSections] = useState({
    input: true,
    preparation: false,
    statistical: true,
    instrumental: true,
    volumetric: true,
    quality: true,
    validation: true,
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
      color: 'text-blue-500',
      items: [
        { name: 'Amostras', href: '/input/samples', icon: TestTube },
        { name: 'Reagentes', href: '/input/reagents', icon: Database },
        { name: 'Matérias-Primas', href: '/input/materials', icon: Package },
      ],
    },
    {
      id: 'preparation',
      label: '2. Preparação',
      icon: Settings,
      color: 'text-orange-500',
      items: [
        { name: 'Equipamentos', href: '/prep/equipment', icon: Microscope },
        { name: '5S', href: '/prep/5s', icon: ClipboardCheck },
      ],
    },
    {
      id: 'statistical',
      label: '3.1 Estatística',
      icon: TrendingUp,
      color: 'text-purple-500',
      items: [
        { name: 'Teste de Dixon', href: '/analysis/dixon', icon: FlaskConical },
        { name: 'Estatística Descritiva', href: '/analysis/descriptive', icon: BarChart3 },
        { name: 'SVD - Concentração', href: '/analysis/svd-concentration', icon: Layers },
        { name: 'SVD - Pureza', href: '/analysis/svd-purity', icon: GitBranch },
        { name: 'PCA', href: '/analysis/pca', icon: Activity },
      ],
    },
    {
      id: 'instrumental',
      label: '3.2 Instrumental',
      icon: Gauge,
      color: 'text-cyan-500',
      items: [
        { name: 'UV/Vis', href: '/analysis/uv-vis', icon: Sun },
        { name: 'HPLC', href: '/analysis/hplc', icon: Activity },
        { name: 'CG', href: '/analysis/gc', icon: Flame },
        { name: 'FTIR', href: '/analysis/ftir', icon: Radio },
        { name: 'AA', href: '/analysis/aa', icon: Atom },
      ],
    },
    {
      id: 'volumetric',
      label: '3.3 Volumétrica',
      icon: Droplets,
      color: 'text-emerald-500',
      items: [
        { name: 'Titulação', href: '/analysis/titration', icon: Droplets },
      ],
    },
    {
      id: 'quality',
      label: '3.4 Qualidade',
      icon: Shield,
      color: 'text-sky-500',
      items: [
        { name: 'Água Purificada', href: '/analysis/water', icon: Droplets },
        { name: 'Mat. Embalagem', href: '/analysis/packaging', icon: Package },
        { name: 'Prod. Intermediário', href: '/analysis/intermediate', icon: Layers },
        { name: 'Prod. Acabado', href: '/analysis/finished', icon: Package },
      ],
    },
    {
      id: 'validation',
      label: '4. Validação',
      icon: Shield,
      color: 'text-amber-500',
      items: [
        { name: 'RDC 166', href: '/validation/rdc166', icon: FileCheck },
        { name: 'OOS', href: '/validation/oos', icon: AlertTriangle },
        { name: 'Desvios/CAPA', href: '/validation/deviations', icon: AlertTriangle },
        { name: 'BPL/BPF', href: '/validation/compliance', icon: Shield },
      ],
    },
    {
      id: 'output',
      label: '5. Saída',
      icon: FileText,
      color: 'text-rose-500',
      items: [
        { name: 'Relatórios', href: '/output/reports', icon: FileText },
        { name: 'Registros de Análise', href: '/output/records', icon: ClipboardCheck },
        { name: 'POPs', href: '/output/sops', icon: BookOpen },
        { name: 'Controle de Mudanças', href: '/output/changes', icon: ClipboardList },
      ],
    },
  ];

  const isPathActive = (href) => location.pathname === href;

  return (
    <aside className="lab-sidebar">
      {/* Logo Section */}
      <div className="p-5 border-b border-[var(--border-light)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[var(--color-purple)] to-[var(--color-gold)] flex items-center justify-center shadow-lg">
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
          className={`lab-nav-item mb-3 ${location.pathname === '/' ? 'active' : ''}`}
        >
          <Home className={`mr-3 h-4 w-4 flex-shrink-0 ${
            location.pathname === '/' ? 'text-[var(--color-gold)]' : 'text-[var(--text-tertiary)]'
          }`} />
          <span>Dashboard</span>
        </Link>

        {/* Divider */}
        <div className="h-px bg-[var(--border-light)] my-2" />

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
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all duration-200
                  ${hasActiveItem ? 'bg-[var(--bg-active)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'}
                  ${!hasItems ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
                disabled={!hasItems}
              >
                <span className="flex items-center gap-2">
                  <SectionIcon className={`h-4 w-4 ${hasActiveItem ? section.color : ''}`} />
                  <span className="font-medium">{section.label}</span>
                  {hasItems && (
                    <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-[var(--bg-secondary)] text-[var(--text-tertiary)]">
                      {section.items.length}
                    </span>
                  )}
                </span>
                {hasItems && (
                  isExpanded ? 
                    <ChevronDown className="h-4 w-4 transition-transform" /> : 
                    <ChevronRight className="h-4 w-4 transition-transform" />
                )}
              </button>

              {/* Animated dropdown */}
              <div className={`overflow-hidden transition-all duration-200 ${isExpanded && hasItems ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                <ul className="ml-4 mt-1 space-y-0.5 border-l-2 border-[var(--border-light)] pl-2">
                  {section.items.map((item) => {
                    const ItemIcon = item.icon;
                    const isActive = isPathActive(item.href);

                    return (
                      <li key={item.href}>
                        <Link
                          to={item.href}
                          className={`flex items-center px-3 py-1.5 rounded-md text-sm transition-all duration-150
                            ${isActive 
                              ? 'bg-[var(--color-purple)] text-white shadow-md' 
                              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:translate-x-1'}`}
                        >
                          <ItemIcon className={`mr-2 h-3.5 w-3.5 ${isActive ? 'text-[var(--color-gold)]' : ''}`} />
                          <span>{item.name}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          );
        })}
      </nav>

      {/* Theme Toggle & Version */}
      <div className="p-4 border-t border-[var(--border-light)]">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm
                     bg-[var(--bg-hover)] hover:bg-[var(--bg-active)] transition-all duration-200"
        >
          <span className="flex items-center gap-2 text-[var(--text-secondary)]">
            {isDark ? (
              <Moon className="w-4 h-4 text-blue-400" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
            {isDark ? 'Modo Escuro' : 'Modo Claro'}
          </span>
          <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${
            isDark ? 'bg-[var(--color-purple)]' : 'bg-[var(--border-medium)]'
          }`}>
            <div className={`w-3 h-3 rounded-full bg-white shadow transition-transform ${
              isDark ? 'translate-x-4' : 'translate-x-0'
            }`} />
          </div>
        </button>
        
        {/* Version Info */}
        <div className="mt-4 px-3 text-xs text-[var(--text-tertiary)]">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Sistema Ativo</span>
          </div>
          <p className="mt-2 opacity-70">v2.0.0 • Electron</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;