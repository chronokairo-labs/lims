import { Link, useLocation } from 'react-router-dom';
import {
    BarChart3,
    FlaskConical,
    ClipboardList,
    Settings,
    FileText,
    Shield,
    Users,
    Activity,
    Home,
    Wrench
} from 'lucide-react';

const Sidebar = () => {
    const location = useLocation();

    const navigation = [
        { name: 'Dashboard', href: '/', icon: Home, description: 'Visão geral e KPIs' },
        { name: 'Amostras', href: '/samples', icon: FlaskConical, description: 'Cadastro e rastreamento' },
        { name: 'Ordens de Trabalho', href: '/work-orders', icon: ClipboardList, description: 'Workflows e lotes' },
        { name: 'Instrumentos', href: '/instruments', icon: Wrench, description: 'Equipamentos e logs' },
        { name: 'Resultados', href: '/results', icon: Activity, description: 'Validação e publicação' },
        { name: 'Controle de Qualidade', href: '/quality', icon: Shield, description: 'Padrões e CAPA' },
        { name: 'Relatórios', href: '/reports', icon: FileText, description: 'Geração e exportação' },
        { name: 'Auditoria', href: '/audit', icon: BarChart3, description: 'Logs e compliance' },
        { name: 'Usuários', href: '/users', icon: Users, description: 'Gestão de acessos' },
        { name: 'Configurações', href: '/settings', icon: Settings, description: 'Parâmetros do sistema' },
    ];

    return (
        <div className="fixed top-0 left-0 bg-white shadow-sm border-r border-gray-200 w-64 h-screen overflow-y-auto z-10">
            <div className="p-6">
                <h2 className="text-lg font-semibold text-gray-900">Himitsu LIMS</h2>
                <p className="text-sm text-gray-600 mt-1">Sistema de Gestão Laboratorial</p>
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
                                    className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${isActive
                                        ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-700'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                        }`}
                                    title={item.description}
                                >
                                    <Icon
                                        className={`mr-3 h-5 w-5 flex-shrink-0 ${isActive ? 'text-primary-500' : 'text-gray-400 group-hover:text-gray-500'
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
                    <p className="font-medium">Versão 1.0.0</p>
                    <p>Himitsu Pharma System</p>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;