import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { auditService } from '../services/api';
import {
    Shield,
    Search,
    Filter,
    Calendar,
    User,
    FileText,
    AlertTriangle,
    CheckCircle,
    XCircle,
    Eye,
    Download,
    Clock,
    Activity,
    Lock,
    Unlock,
    Edit,
    Trash2,
    Plus
} from 'lucide-react';

const ActionBadge = ({ action }) => {
    const actionConfig = {
        login: { label: 'Login', color: 'bg-green-100 text-green-800', icon: Unlock },
        logout: { label: 'Logout', color: 'bg-gray-100 text-gray-800', icon: Lock },
        create: { label: 'Criar', color: 'bg-blue-100 text-blue-800', icon: Plus },
        update: { label: 'Atualizar', color: 'bg-yellow-100 text-yellow-800', icon: Edit },
        delete: { label: 'Excluir', color: 'bg-red-100 text-red-800', icon: Trash2 },
        view: { label: 'Visualizar', color: 'bg-purple-100 text-purple-800', icon: Eye },
        export: { label: 'Exportar', color: 'bg-indigo-100 text-indigo-800', icon: Download },
        approve: { label: 'Aprovar', color: 'bg-green-100 text-green-800', icon: CheckCircle },
        reject: { label: 'Rejeitar', color: 'bg-red-100 text-red-800', icon: XCircle },
    };

    const config = actionConfig[action] || { label: action, color: 'bg-gray-100 text-gray-800', icon: Activity };
    const Icon = config.icon;

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
            <Icon className="w-3 h-3 mr-1" />
            {config.label}
        </span>
    );
};

const SeverityBadge = ({ severity }) => {
    const severityConfig = {
        low: { label: 'Baixa', color: 'bg-gray-100 text-gray-800' },
        medium: { label: 'Média', color: 'bg-yellow-100 text-yellow-800' },
        high: { label: 'Alta', color: 'bg-orange-100 text-orange-800' },
        critical: { label: 'Crítica', color: 'bg-red-100 text-red-800' },
    };

    const config = severityConfig[severity] || severityConfig.low;

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
            {config.label}
        </span>
    );
};

const Audit = () => {
    const { user } = useAuth();
    const [auditLogs, setAuditLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('logs');
    const [filters, setFilters] = useState({
        search: '',
        user: '',
        action: '',
        module: '',
        severity: '',
        dateFrom: '',
        dateTo: ''
    });
    const [selectedLog, setSelectedLog] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);

    useEffect(() => {
        if (activeTab === 'logs') {
            fetchAuditLogs();
        }
    }, [filters, activeTab]);

    const fetchAuditLogs = async () => {
        try {
            setLoading(true);
            const data = await auditService.getAuditLogs(filters);
            setAuditLogs(data.logs || []);
        } catch (error) {
            console.error('Erro ao buscar logs de auditoria:', error);
            // Mock data for demonstration
            setAuditLogs([
                {
                    _id: '1',
                    timestamp: '2024-02-15T10:30:00Z',
                    user: 'João Silva',
                    userId: 'user123',
                    action: 'create',
                    module: 'analysis',
                    resource: 'ChemicalAnalysis',
                    resourceId: 'analysis456',
                    description: 'Criou nova análise química para lote BT-2024-045',
                    ipAddress: '192.168.1.100',
                    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    severity: 'low',
                    status: 'success',
                    details: {
                        batchNumber: 'BT-2024-045',
                        testType: 'pH',
                        expectedResult: '6.0-8.0'
                    }
                },
                {
                    _id: '2',
                    timestamp: '2024-02-15T09:15:00Z',
                    user: 'Maria Santos',
                    userId: 'user456',
                    action: 'update',
                    module: 'quality',
                    resource: 'QualityEvent',
                    resourceId: 'quality789',
                    description: 'Atualizou status do evento de qualidade para "Em Andamento"',
                    ipAddress: '192.168.1.101',
                    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
                    severity: 'medium',
                    status: 'success',
                    details: {
                        previousStatus: 'open',
                        newStatus: 'in_progress',
                        assignedTo: 'João Silva'
                    }
                },
                {
                    _id: '3',
                    timestamp: '2024-02-14T16:45:00Z',
                    user: 'Carlos Oliveira',
                    userId: 'user789',
                    action: 'delete',
                    module: 'instruments',
                    resource: 'Instrument',
                    resourceId: 'inst101',
                    description: 'Removeu instrumento HPLC-001 do sistema',
                    ipAddress: '192.168.1.102',
                    userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
                    severity: 'high',
                    status: 'success',
                    details: {
                        instrumentName: 'HPLC-001',
                        reason: 'Equipamento descontinuado'
                    }
                },
                {
                    _id: '4',
                    timestamp: '2024-02-14T14:20:00Z',
                    user: 'Ana Costa',
                    userId: 'user101',
                    action: 'login',
                    module: 'auth',
                    resource: 'Session',
                    resourceId: 'session001',
                    description: 'Login bem-sucedido no sistema',
                    ipAddress: '192.168.1.103',
                    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    severity: 'low',
                    status: 'success',
                    details: {
                        loginMethod: 'password',
                        mfaUsed: true
                    }
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleExportAuditLogs = async () => {
        try {
            const blob = await auditService.exportAuditLogs(filters);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Erro ao exportar logs de auditoria:', error);
        }
    };

    const getModuleLabel = (module) => {
        const modules = {
            analysis: 'Análises',
            quality: 'Controle de Qualidade',
            instruments: 'Instrumentos',
            workorders: 'Ordens de Trabalho',
            results: 'Resultados',
            users: 'Usuários',
            auth: 'Autenticação',
            reports: 'Relatórios',
            audit: 'Auditoria',
            settings: 'Configurações'
        };
        return modules[module] || module;
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'success':
                return <CheckCircle className="w-4 h-4 text-green-500" />;
            case 'warning':
                return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
            case 'error':
                return <XCircle className="w-4 h-4 text-red-500" />;
            default:
                return <Activity className="w-4 h-4 text-gray-500" />;
        }
    };

    const getAuditStats = () => {
        const stats = {
            total: auditLogs.length,
            today: auditLogs.filter(log => {
                const today = new Date().toDateString();
                return new Date(log.timestamp).toDateString() === today;
            }).length,
            critical: auditLogs.filter(log => log.severity === 'critical').length,
            errors: auditLogs.filter(log => log.status === 'error').length,
        };
        return stats;
    };

    const stats = getAuditStats();

    const tabs = [
        { id: 'logs', name: 'Logs de Auditoria', icon: FileText },
        { id: 'compliance', name: 'Conformidade', icon: Shield },
        { id: 'alerts', name: 'Alertas', icon: AlertTriangle },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Auditoria</h1>
                    <p className="text-gray-600">Logs de auditoria, conformidade e rastreamento de atividades</p>
                </div>
                {activeTab === 'logs' && (
                    <button
                        onClick={handleExportAuditLogs}
                        className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                    >
                        <Download className="w-4 h-4 mr-2" />
                        Exportar Logs
                    </button>
                )}
            </div>

            {/* Tabs */}
            <div className="bg-white shadow-sm rounded-lg border">
                <div className="border-b border-gray-200">
                    <nav className="flex space-x-8 px-6" aria-label="Tabs">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === tab.id
                                            ? 'border-primary-500 text-primary-600'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                >
                                    <Icon className="w-4 h-4 inline mr-2" />
                                    {tab.name}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                <div className="p-6">
                    {activeTab === 'logs' && (
                        <>
                            {/* Statistics Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                                <div className="bg-white p-4 rounded-lg shadow-sm border">
                                    <div className="flex items-center">
                                        <div className="p-2 bg-blue-100 rounded-lg">
                                            <FileText className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-gray-600">Total de Logs</p>
                                            <p className="text-xl font-semibold text-gray-900">{stats.total}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white p-4 rounded-lg shadow-sm border">
                                    <div className="flex items-center">
                                        <div className="p-2 bg-green-100 rounded-lg">
                                            <Calendar className="w-5 h-5 text-green-600" />
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-gray-600">Hoje</p>
                                            <p className="text-xl font-semibold text-gray-900">{stats.today}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white p-4 rounded-lg shadow-sm border">
                                    <div className="flex items-center">
                                        <div className="p-2 bg-red-100 rounded-lg">
                                            <AlertTriangle className="w-5 h-5 text-red-600" />
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-gray-600">Críticos</p>
                                            <p className="text-xl font-semibold text-gray-900">{stats.critical}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white p-4 rounded-lg shadow-sm border">
                                    <div className="flex items-center">
                                        <div className="p-2 bg-orange-100 rounded-lg">
                                            <XCircle className="w-5 h-5 text-orange-600" />
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-gray-600">Erros</p>
                                            <p className="text-xl font-semibold text-gray-900">{stats.errors}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Filters */}
                            <div className="bg-gray-50 p-4 rounded-lg mb-6">
                                <div className="flex flex-col md:flex-row gap-4">
                                    <div className="flex-1">
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                            <input
                                                type="text"
                                                placeholder="Buscar por usuário, ação ou descrição..."
                                                value={filters.search}
                                                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <select
                                            value={filters.user}
                                            onChange={(e) => setFilters({ ...filters, user: e.target.value })}
                                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="">Todos os Usuários</option>
                                            <option value="João Silva">João Silva</option>
                                            <option value="Maria Santos">Maria Santos</option>
                                            <option value="Carlos Oliveira">Carlos Oliveira</option>
                                            <option value="Ana Costa">Ana Costa</option>
                                        </select>
                                        <select
                                            value={filters.action}
                                            onChange={(e) => setFilters({ ...filters, action: e.target.value })}
                                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="">Todas as Ações</option>
                                            <option value="login">Login</option>
                                            <option value="logout">Logout</option>
                                            <option value="create">Criar</option>
                                            <option value="update">Atualizar</option>
                                            <option value="delete">Excluir</option>
                                            <option value="view">Visualizar</option>
                                            <option value="export">Exportar</option>
                                            <option value="approve">Aprovar</option>
                                            <option value="reject">Rejeitar</option>
                                        </select>
                                        <select
                                            value={filters.module}
                                            onChange={(e) => setFilters({ ...filters, module: e.target.value })}
                                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="">Todos os Módulos</option>
                                            <option value="analysis">Análises</option>
                                            <option value="quality">Controle de Qualidade</option>
                                            <option value="instruments">Instrumentos</option>
                                            <option value="workorders">Ordens de Trabalho</option>
                                            <option value="results">Resultados</option>
                                            <option value="users">Usuários</option>
                                            <option value="auth">Autenticação</option>
                                            <option value="reports">Relatórios</option>
                                            <option value="audit">Auditoria</option>
                                            <option value="settings">Configurações</option>
                                        </select>
                                        <select
                                            value={filters.severity}
                                            onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
                                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="">Todas as Severidades</option>
                                            <option value="low">Baixa</option>
                                            <option value="medium">Média</option>
                                            <option value="high">Alta</option>
                                            <option value="critical">Crítica</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Audit Logs Table */}
                            <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Timestamp
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Usuário
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Ação
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Módulo
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Severidade
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Status
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Ações
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {auditLogs.map((log) => (
                                                <tr key={log._id} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-900">
                                                            {new Date(log.timestamp).toLocaleDateString('pt-BR')}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {new Date(log.timestamp).toLocaleTimeString('pt-BR')}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center">
                                                            <div className="flex-shrink-0 h-8 w-8">
                                                                <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
                                                                    <User className="h-4 w-4 text-gray-600" />
                                                                </div>
                                                            </div>
                                                            <div className="ml-3">
                                                                <div className="text-sm font-medium text-gray-900">{log.user}</div>
                                                                <div className="text-sm text-gray-500">{log.ipAddress}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <ActionBadge action={log.action} />
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {getModuleLabel(log.module)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <SeverityBadge severity={log.severity} />
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        {getStatusIcon(log.status)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                        <button
                                                            onClick={() => {
                                                                setSelectedLog(log);
                                                                setShowDetailModal(true);
                                                            }}
                                                            className="text-primary-600 hover:text-primary-900"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}

                    {activeTab === 'compliance' && (
                        <div className="text-center py-12">
                            <Shield className="mx-auto h-12 w-12 text-gray-400" />
                            <h3 className="mt-2 text-sm font-medium text-gray-900">Conformidade Regulatória</h3>
                            <p className="mt-1 text-sm text-gray-500">
                                Relatórios de conformidade e auditorias regulatórias em desenvolvimento
                            </p>
                        </div>
                    )}

                    {activeTab === 'alerts' && (
                        <div className="text-center py-12">
                            <AlertTriangle className="mx-auto h-12 w-12 text-gray-400" />
                            <h3 className="mt-2 text-sm font-medium text-gray-900">Alertas de Segurança</h3>
                            <p className="mt-1 text-sm text-gray-500">
                                Sistema de alertas e notificações de segurança em desenvolvimento
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Audit Log Detail Modal */}
            {showDetailModal && selectedLog && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-medium text-gray-900">Detalhes do Log de Auditoria</h3>
                                <button
                                    onClick={() => setShowDetailModal(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <XCircle className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Timestamp</label>
                                        <p className="mt-1 text-sm text-gray-900">
                                            {new Date(selectedLog.timestamp).toLocaleString('pt-BR')}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Usuário</label>
                                        <p className="mt-1 text-sm text-gray-900">{selectedLog.user}</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Ação</label>
                                        <div className="mt-1">
                                            <ActionBadge action={selectedLog.action} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Módulo</label>
                                        <p className="mt-1 text-sm text-gray-900">{getModuleLabel(selectedLog.module)}</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Recurso</label>
                                        <p className="mt-1 text-sm text-gray-900">{selectedLog.resource} ({selectedLog.resourceId})</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Severidade</label>
                                        <div className="mt-1">
                                            <SeverityBadge severity={selectedLog.severity} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Endereço IP</label>
                                        <p className="mt-1 text-sm text-gray-900">{selectedLog.ipAddress}</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Status</label>
                                        <div className="mt-1 flex items-center">
                                            {getStatusIcon(selectedLog.status)}
                                            <span className="ml-2 text-sm text-gray-900 capitalize">{selectedLog.status}</span>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Descrição</label>
                                    <p className="mt-1 text-sm text-gray-900">{selectedLog.description}</p>
                                </div>

                                {selectedLog.details && Object.keys(selectedLog.details).length > 0 && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Detalhes Adicionais</label>
                                        <div className="mt-1 bg-gray-50 p-3 rounded-md">
                                            <pre className="text-xs text-gray-700 whitespace-pre-wrap">
                                                {JSON.stringify(selectedLog.details, null, 2)}
                                            </pre>
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">User Agent</label>
                                    <p className="mt-1 text-xs text-gray-600 break-all">{selectedLog.userAgent}</p>
                                </div>
                            </div>

                            <div className="flex justify-end pt-4">
                                <button
                                    onClick={() => setShowDetailModal(false)}
                                    className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                                >
                                    Fechar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Audit;