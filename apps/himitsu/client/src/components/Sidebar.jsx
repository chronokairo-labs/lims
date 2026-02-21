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
} from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();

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
    <div className="fixed top-0 left-0 bg-white shadow-sm border-r border-gray-200 w-64 h-screen overflow-y-auto z-10">
      <div className="p-6">
        <h2 className="text-lg font-semibold text-gray-900">Himitsu</h2>
        <p className="text-sm text-gray-600 mt-1">Análise de Amostragem Química</p>
      </div>

      <nav className="px-4 pb-4">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;

            return (
              <li key={item.name}>
                <Link
                  to={item.href}
                  className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive
                      ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                  title={item.description}
                >
                  <Icon
                    className={`mr-3 h-5 w-5 flex-shrink-0 ${
                      isActive
                        ? 'text-primary-500'
                        : 'text-gray-400 group-hover:text-gray-500'
                    }`}
                  />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-4 py-4 border-t border-gray-200">
        <div className="text-xs text-gray-500">
          <p className="font-medium">MVP v1.0.0</p>
          <p>Backend: R/Plumber</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;