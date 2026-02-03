import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { workOrderService } from '../services/api';
import {
    Plus,
    Search,
    Filter,
    ClipboardList,
    Calendar,
    User,
    CheckCircle,
    Clock,
    AlertTriangle,
    Play,
    Pause,
    Square,
    Edit,
    Eye
} from 'lucide-react';

const StatusBadge = ({ status }) => {
    const statusConfig = {
        draft: { label: 'Rascunho', color: 'bg-gray-100 text-gray-800', icon: ClipboardList },
        pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
        in_progress: { label: 'Em Andamento', color: 'bg-blue-100 text-blue-800', icon: Play },
        paused: { label: 'Pausada', color: 'bg-orange-100 text-orange-800', icon: Pause },
        completed: { label: 'Concluída', color: 'bg-green-100 text-green-800', icon: CheckCircle },
        cancelled: { label: 'Cancelada', color: 'bg-red-100 text-red-800', icon: Square },
    };

    const config = statusConfig[status] || statusConfig.draft;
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
        normal: { label: 'Normal', color: 'bg-blue-100 text-blue-800' },
        high: { label: 'Alta', color: 'bg-orange-100 text-orange-800' },
        urgent: { label: 'Urgente', color: 'bg-red-100 text-red-800' },
    };

    const config = priorityConfig[priority] || priorityConfig.normal;

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
            {config.label}
        </span>
    );
};

const WorkOrders = () => {
    const { user } = useAuth();
    const [workOrders, setWorkOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [filters, setFilters] = useState({
        search: '',
        status: '',
        priority: '',
        dateFrom: '',
        dateTo: ''
    });
    const [newWorkOrder, setNewWorkOrder] = useState({
        workOrderNumber: '',
        productName: '',
        batchNumber: '',
        description: '',
        priority: 'normal',
        assignedTo: '',
        dueDate: '',
        tests: []
    });

    useEffect(() => {
        fetchWorkOrders();
    }, [filters]);

    const fetchWorkOrders = async () => {
        try {
            setLoading(true);
            const data = await workOrderService.getWorkOrders(filters);
            setWorkOrders(data.workOrders || []);
        } catch (error) {
            console.error('Erro ao buscar ordens de trabalho:', error);
            // Mock data for demonstration
            setWorkOrders([
                {
                    _id: '1',
                    workOrderNumber: 'OT-2024-001',
                    productName: 'Paracetamol 500mg',
                    batchNumber: 'BT-2024-045',
                    description: 'Análise completa de qualidade do lote',
                    status: 'in_progress',
                    priority: 'high',
                    assignedTo: 'João Silva',
                    createdAt: '2024-02-01',
                    dueDate: '2024-02-15',
                    progress: 65
                },
                {
                    _id: '2',
                    workOrderNumber: 'OT-2024-002',
                    productName: 'Ibuprofeno 400mg',
                    batchNumber: 'BT-2024-046',
                    description: 'Testes de estabilidade acelerada',
                    status: 'pending',
                    priority: 'normal',
                    assignedTo: 'Maria Santos',
                    createdAt: '2024-02-03',
                    dueDate: '2024-02-20',
                    progress: 0
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateWorkOrder = async (e) => {
        e.preventDefault();
        try {
            await workOrderService.createWorkOrder(newWorkOrder);
            setShowCreateModal(false);
            setNewWorkOrder({
                workOrderNumber: '',
                productName: '',
                batchNumber: '',
                description: '',
                priority: 'normal',
                assignedTo: '',
                dueDate: '',
                tests: []
            });
            fetchWorkOrders();
        } catch (error) {
            console.error('Erro ao criar ordem de trabalho:', error);
        }
    };

    const generateWorkOrderNumber = () => {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `OT-${timestamp}-${random}`;
    };

    const getStatusStats = () => {
        const stats = {
            total: workOrders.length,
            draft: workOrders.filter(wo => wo.status === 'draft').length,
            pending: workOrders.filter(wo => wo.status === 'pending').length,
            in_progress: workOrders.filter(wo => wo.status === 'in_progress').length,
            completed: workOrders.filter(wo => wo.status === 'completed').length,
        };
        return stats;
    };

    const stats = getStatusStats();

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Ordens de Trabalho</h1>
                    <p className="text-gray-600">Gerenciamento de workflows e controle de processos laboratoriais</p>
                </div>
                {(user?.role === 'admin' || user?.role === 'analyst') && (
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Nova Ordem
                    </button>
                )}
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <ClipboardList className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-600">Total</p>
                            <p className="text-xl font-semibold text-gray-900">{stats.total}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <div className="p-2 bg-yellow-100 rounded-lg">
                            <Clock className="w-5 h-5 text-yellow-600" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-600">Pendentes</p>
                            <p className="text-xl font-semibold text-gray-900">{stats.pending}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Play className="w-5 h-5 text-blue-600" />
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
                            <p className="text-sm font-medium text-gray-600">Concluídas</p>
                            <p className="text-xl font-semibold text-gray-900">{stats.completed}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <div className="p-2 bg-gray-100 rounded-lg">
                            <ClipboardList className="w-5 h-5 text-gray-600" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-600">Rascunhos</p>
                            <p className="text-xl font-semibold text-gray-900">{stats.draft}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow-sm border">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Buscar por número, produto ou lote..."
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
                            <option value="draft">Rascunho</option>
                            <option value="pending">Pendente</option>
                            <option value="in_progress">Em Andamento</option>
                            <option value="paused">Pausada</option>
                            <option value="completed">Concluída</option>
                            <option value="cancelled">Cancelada</option>
                        </select>
                        <select
                            value={filters.priority}
                            onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        >
                            <option value="">Todas as Prioridades</option>
                            <option value="low">Baixa</option>
                            <option value="normal">Normal</option>
                            <option value="high">Alta</option>
                            <option value="urgent">Urgente</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Work Orders Table */}
            <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Ordem de Trabalho
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Produto
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Prioridade
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Responsável
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Prazo
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Progresso
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Ações
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {workOrders.map((workOrder) => (
                                <tr key={workOrder._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">{workOrder.workOrderNumber}</div>
                                        <div className="text-sm text-gray-500">Lote: {workOrder.batchNumber}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {workOrder.productName}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <StatusBadge status={workOrder.status} />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <PriorityBadge priority={workOrder.priority} />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {workOrder.assignedTo}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(workOrder.dueDate).toLocaleDateString('pt-BR')}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                                                <div
                                                    className="bg-primary-600 h-2 rounded-full"
                                                    style={{ width: `${workOrder.progress || 0}%` }}
                                                ></div>
                                            </div>
                                            <span className="text-sm text-gray-600">{workOrder.progress || 0}%</span>
                                        </div>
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

            {/* Create Work Order Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-medium text-gray-900">Nova Ordem de Trabalho</h3>
                                <button
                                    onClick={() => setShowCreateModal(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <Square className="w-6 h-6" />
                                </button>
                            </div>

                            <form onSubmit={handleCreateWorkOrder} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Número da OT</label>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                required
                                                value={newWorkOrder.workOrderNumber}
                                                onChange={(e) => setNewWorkOrder({ ...newWorkOrder, workOrderNumber: e.target.value })}
                                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                                placeholder="OT-2024-001"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setNewWorkOrder({ ...newWorkOrder, workOrderNumber: generateWorkOrderNumber() })}
                                                className="mt-1 px-3 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                                            >
                                                Gerar
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Produto</label>
                                        <input
                                            type="text"
                                            required
                                            value={newWorkOrder.productName}
                                            onChange={(e) => setNewWorkOrder({ ...newWorkOrder, productName: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Número do Lote</label>
                                        <input
                                            type="text"
                                            required
                                            value={newWorkOrder.batchNumber}
                                            onChange={(e) => setNewWorkOrder({ ...newWorkOrder, batchNumber: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Prioridade</label>
                                        <select
                                            value={newWorkOrder.priority}
                                            onChange={(e) => setNewWorkOrder({ ...newWorkOrder, priority: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="low">Baixa</option>
                                            <option value="normal">Normal</option>
                                            <option value="high">Alta</option>
                                            <option value="urgent">Urgente</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Responsável</label>
                                        <input
                                            type="text"
                                            required
                                            value={newWorkOrder.assignedTo}
                                            onChange={(e) => setNewWorkOrder({ ...newWorkOrder, assignedTo: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Data de Entrega</label>
                                        <input
                                            type="date"
                                            required
                                            value={newWorkOrder.dueDate}
                                            onChange={(e) => setNewWorkOrder({ ...newWorkOrder, dueDate: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">Descrição</label>
                                        <textarea
                                            rows={3}
                                            value={newWorkOrder.description}
                                            onChange={(e) => setNewWorkOrder({ ...newWorkOrder, description: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="Descreva os testes e procedimentos necessários..."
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
                                        Criar Ordem de Trabalho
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

export default WorkOrders;