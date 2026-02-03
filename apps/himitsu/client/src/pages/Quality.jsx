import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { qualityService } from '../services/api';
import {
    Plus,
    Search,
    Filter,
    Shield,
    AlertTriangle,
    CheckCircle,
    XCircle,
    TrendingUp,
    BarChart3,
    FileText,
    Calendar,
    User,
    Edit,
    Eye,
    Target
} from 'lucide-react';

const StatusBadge = ({ status }) => {
    const statusConfig = {
        open: { label: 'Aberto', color: 'bg-red-100 text-red-800', icon: AlertTriangle },
        in_progress: { label: 'Em Andamento', color: 'bg-yellow-100 text-yellow-800', icon: Target },
        closed: { label: 'Fechado', color: 'bg-green-100 text-green-800', icon: CheckCircle },
        cancelled: { label: 'Cancelado', color: 'bg-gray-100 text-gray-800', icon: XCircle },
    };

    const config = statusConfig[status] || statusConfig.open;
    const Icon = config.icon;

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
            <Icon className="w-3 h-3 mr-1" />
            {config.label}
        </span>
    );
};

const PriorityBadge = ({ priority }) => {
    const priorityConfig = {
        low: { label: 'Baixa', color: 'bg-gray-100 text-gray-800' },
        medium: { label: 'Média', color: 'bg-blue-100 text-blue-800' },
        high: { label: 'Alta', color: 'bg-orange-100 text-orange-800' },
        critical: { label: 'Crítica', color: 'bg-red-100 text-red-800' },
    };

    const config = priorityConfig[priority] || priorityConfig.medium;

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
            {config.label}
        </span>
    );
};

const Quality = () => {
    const { user } = useAuth();
    const [qualityEvents, setQualityEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [activeTab, setActiveTab] = useState('events');
    const [filters, setFilters] = useState({
        search: '',
        status: '',
        type: '',
        priority: '',
        dateFrom: '',
        dateTo: ''
    });
    const [newQualityEvent, setNewQualityEvent] = useState({
        title: '',
        type: 'deviation',
        description: '',
        priority: 'medium',
        assignedTo: '',
        dueDate: '',
        rootCause: '',
        correctiveActions: '',
        preventiveActions: '',
        status: 'open'
    });

    useEffect(() => {
        if (activeTab === 'events') {
            fetchQualityEvents();
        }
    }, [filters, activeTab]);

    const fetchQualityEvents = async () => {
        try {
            setLoading(true);
            const data = await qualityService.getQualityEvents(filters);
            setQualityEvents(data.events || []);
        } catch (error) {
            console.error('Erro ao buscar eventos de qualidade:', error);
            // Mock data for demonstration
            setQualityEvents([
                {
                    _id: '1',
                    title: 'Desvio no pH do lote BT-2024-045',
                    type: 'deviation',
                    description: 'Valor de pH fora da especificação (6.8 vs 6.0-8.0)',
                    priority: 'high',
                    status: 'in_progress',
                    assignedTo: 'João Silva',
                    createdAt: '2024-02-01',
                    dueDate: '2024-02-15',
                    rootCause: 'Calibração inadequada do equipamento'
                },
                {
                    _id: '2',
                    title: 'Não conformidade na rotulagem',
                    type: 'non_conformance',
                    description: 'Erro na impressão da data de validade',
                    priority: 'critical',
                    status: 'open',
                    assignedTo: 'Maria Santos',
                    createdAt: '2024-02-03',
                    dueDate: '2024-02-10'
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateQualityEvent = async (e) => {
        e.preventDefault();
        try {
            await qualityService.createQualityEvent(newQualityEvent);
            setShowCreateModal(false);
            setNewQualityEvent({
                title: '',
                type: 'deviation',
                description: '',
                priority: 'medium',
                assignedTo: '',
                dueDate: '',
                rootCause: '',
                correctiveActions: '',
                preventiveActions: '',
                status: 'open'
            });
            fetchQualityEvents();
        } catch (error) {
            console.error('Erro ao criar evento de qualidade:', error);
        }
    };

    const getTypeLabel = (type) => {
        const types = {
            deviation: 'Desvio',
            non_conformance: 'Não Conformidade',
            complaint: 'Reclamação',
            change_control: 'Controle de Mudança',
            capa: 'CAPA',
            audit_finding: 'Achado de Auditoria',
            incident: 'Incidente',
            other: 'Outro'
        };
        return types[type] || 'Outro';
    };

    const getStatusStats = () => {
        const stats = {
            total: qualityEvents.length,
            open: qualityEvents.filter(e => e.status === 'open').length,
            in_progress: qualityEvents.filter(e => e.status === 'in_progress').length,
            closed: qualityEvents.filter(e => e.status === 'closed').length,
            cancelled: qualityEvents.filter(e => e.status === 'cancelled').length,
        };
        return stats;
    };

    const stats = getStatusStats();

    const tabs = [
        { id: 'events', name: 'Eventos de Qualidade', icon: Shield },
        { id: 'controls', name: 'Controles', icon: BarChart3 },
        { id: 'standards', name: 'Padrões', icon: Target },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Controle de Qualidade</h1>
                    <p className="text-gray-600">Padrões, controles, gráficos de controle e não conformidades</p>
                </div>
                {(user?.role === 'admin' || user?.role === 'analyst') && activeTab === 'events' && (
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Novo Evento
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
                    {activeTab === 'events' && (
                        <>
                            {/* Statistics Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                                <div className="bg-white p-4 rounded-lg shadow-sm border">
                                    <div className="flex items-center">
                                        <div className="p-2 bg-blue-100 rounded-lg">
                                            <Shield className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-gray-600">Total de Eventos</p>
                                            <p className="text-xl font-semibold text-gray-900">{stats.total}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white p-4 rounded-lg shadow-sm border">
                                    <div className="flex items-center">
                                        <div className="p-2 bg-red-100 rounded-lg">
                                            <AlertTriangle className="w-5 h-5 text-red-600" />
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-gray-600">Abertos</p>
                                            <p className="text-xl font-semibold text-gray-900">{stats.open}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white p-4 rounded-lg shadow-sm border">
                                    <div className="flex items-center">
                                        <div className="p-2 bg-yellow-100 rounded-lg">
                                            <Target className="w-5 h-5 text-yellow-600" />
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-gray-600">Em Andamento</p>
                                            <p className="text-xl font-semibold text-gray-900">{stats.in_progress}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white p-4 rounded-lg shadow-sm border">
                                    <div className="flex items-center">
                                        <div className="p-2 bg-green-100 rounded-lg">
                                            <CheckCircle className="w-5 h-5 text-green-600" />
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-gray-600">Fechados</p>
                                            <p className="text-xl font-semibold text-gray-900">{stats.closed}</p>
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
                                                placeholder="Buscar por título, descrição ou responsável..."
                                                value={filters.search}
                                                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <select
                                            value={filters.status}
                                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="">Todos os Status</option>
                                            <option value="open">Aberto</option>
                                            <option value="in_progress">Em Andamento</option>
                                            <option value="closed">Fechado</option>
                                            <option value="cancelled">Cancelado</option>
                                        </select>
                                        <select
                                            value={filters.type}
                                            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="">Todos os Tipos</option>
                                            <option value="deviation">Desvio</option>
                                            <option value="non_conformance">Não Conformidade</option>
                                            <option value="complaint">Reclamação</option>
                                            <option value="change_control">Controle de Mudança</option>
                                            <option value="capa">CAPA</option>
                                            <option value="audit_finding">Achado de Auditoria</option>
                                            <option value="incident">Incidente</option>
                                            <option value="other">Outro</option>
                                        </select>
                                        <select
                                            value={filters.priority}
                                            onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="">Todas as Prioridades</option>
                                            <option value="low">Baixa</option>
                                            <option value="medium">Média</option>
                                            <option value="high">Alta</option>
                                            <option value="critical">Crítica</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Quality Events Table */}
                            <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Evento
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Tipo
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Prioridade
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Status
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Responsável
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Prazo
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Ações
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {qualityEvents.map((event) => (
                                                <tr key={event._id} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4">
                                                        <div className="text-sm font-medium text-gray-900">{event.title}</div>
                                                        <div className="text-sm text-gray-500 line-clamp-2">{event.description}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {getTypeLabel(event.type)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <PriorityBadge priority={event.priority} />
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <StatusBadge status={event.status} />
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {event.assignedTo}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {event.dueDate ? new Date(event.dueDate).toLocaleDateString('pt-BR') : 'N/A'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                        <div className="flex space-x-2">
                                                            <button className="text-primary-600 hover:text-primary-900">
                                                                <Eye className="w-4 h-4" />
                                                            </button>
                                                            <button className="text-gray-600 hover:text-gray-900">
                                                                <Edit className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}

                    {activeTab === 'controls' && (
                        <div className="text-center py-12">
                            <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
                            <h3 className="mt-2 text-sm font-medium text-gray-900">Gráficos de Controle</h3>
                            <p className="mt-1 text-sm text-gray-500">
                                Funcionalidade de gráficos de controle em desenvolvimento
                            </p>
                        </div>
                    )}

                    {activeTab === 'standards' && (
                        <div className="text-center py-12">
                            <Target className="mx-auto h-12 w-12 text-gray-400" />
                            <h3 className="mt-2 text-sm font-medium text-gray-900">Padrões de Qualidade</h3>
                            <p className="mt-1 text-sm text-gray-500">
                                Gestão de padrões e especificações em desenvolvimento
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Create Quality Event Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-medium text-gray-900">Novo Evento de Qualidade</h3>
                                <button
                                    onClick={() => setShowCreateModal(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <XCircle className="w-6 h-6" />
                                </button>
                            </div>

                            <form onSubmit={handleCreateQualityEvent} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Título</label>
                                        <input
                                            type="text"
                                            required
                                            value={newQualityEvent.title}
                                            onChange={(e) => setNewQualityEvent({ ...newQualityEvent, title: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="Desvio no pH do lote BT-2024-045"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Tipo</label>
                                        <select
                                            value={newQualityEvent.type}
                                            onChange={(e) => setNewQualityEvent({ ...newQualityEvent, type: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="deviation">Desvio</option>
                                            <option value="non_conformance">Não Conformidade</option>
                                            <option value="complaint">Reclamação</option>
                                            <option value="change_control">Controle de Mudança</option>
                                            <option value="capa">CAPA</option>
                                            <option value="audit_finding">Achado de Auditoria</option>
                                            <option value="incident">Incidente</option>
                                            <option value="other">Outro</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Prioridade</label>
                                        <select
                                            value={newQualityEvent.priority}
                                            onChange={(e) => setNewQualityEvent({ ...newQualityEvent, priority: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="low">Baixa</option>
                                            <option value="medium">Média</option>
                                            <option value="high">Alta</option>
                                            <option value="critical">Crítica</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Responsável</label>
                                        <input
                                            type="text"
                                            required
                                            value={newQualityEvent.assignedTo}
                                            onChange={(e) => setNewQualityEvent({ ...newQualityEvent, assignedTo: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="João Silva"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Data Limite</label>
                                        <input
                                            type="date"
                                            value={newQualityEvent.dueDate}
                                            onChange={(e) => setNewQualityEvent({ ...newQualityEvent, dueDate: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Status</label>
                                        <select
                                            value={newQualityEvent.status}
                                            onChange={(e) => setNewQualityEvent({ ...newQualityEvent, status: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="open">Aberto</option>
                                            <option value="in_progress">Em Andamento</option>
                                            <option value="closed">Fechado</option>
                                            <option value="cancelled">Cancelado</option>
                                        </select>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">Descrição</label>
                                        <textarea
                                            rows={3}
                                            required
                                            value={newQualityEvent.description}
                                            onChange={(e) => setNewQualityEvent({ ...newQualityEvent, description: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="Descreva o evento de qualidade..."
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">Causa Raiz (opcional)</label>
                                        <textarea
                                            rows={2}
                                            value={newQualityEvent.rootCause}
                                            onChange={(e) => setNewQualityEvent({ ...newQualityEvent, rootCause: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="Análise da causa raiz..."
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">Ações Corretivas (opcional)</label>
                                        <textarea
                                            rows={2}
                                            value={newQualityEvent.correctiveActions}
                                            onChange={(e) => setNewQualityEvent({ ...newQualityEvent, correctiveActions: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="Ações corretivas implementadas..."
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">Ações Preventivas (opcional)</label>
                                        <textarea
                                            rows={2}
                                            value={newQualityEvent.preventiveActions}
                                            onChange={(e) => setNewQualityEvent({ ...newQualityEvent, preventiveActions: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="Ações preventivas para evitar recorrência..."
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowCreateModal(false)}
                                        className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                                    >
                                        Criar Evento
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Quality;