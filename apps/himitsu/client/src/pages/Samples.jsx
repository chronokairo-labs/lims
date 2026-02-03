import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { sampleService } from '../services/api';
import {
    Plus,
    Search,
    Filter,
    Barcode,
    Calendar,
    User,
    CheckCircle,
    XCircle,
    Clock,
    Edit,
    Eye
} from 'lucide-react';

const StatusBadge = ({ status }) => {
    const statusConfig = {
        registered: { label: 'Registrada', color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
        in_analysis: { label: 'Em Análise', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
        completed: { label: 'Concluída', color: 'bg-green-100 text-green-800', icon: CheckCircle },
        rejected: { label: 'Rejeitada', color: 'bg-red-100 text-red-800', icon: XCircle },
    };

    const config = statusConfig[status] || statusConfig.registered;
    const Icon = config.icon;

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
            <Icon className="w-3 h-3 mr-1" />
            {config.label}
        </span>
    );
};

const Samples = () => {
    const { user } = useAuth();
    const [samples, setSamples] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [filters, setFilters] = useState({
        search: '',
        status: '',
        dateFrom: '',
        dateTo: ''
    });
    const [newSample, setNewSample] = useState({
        sampleName: '',
        batchNumber: '',
        productName: '',
        manufacturer: '',
        expiryDate: '',
        storageConditions: '',
        priority: 'normal',
        tests: []
    });

    useEffect(() => {
        fetchSamples();
    }, [filters]);

    const fetchSamples = async () => {
        try {
            setLoading(true);
            const data = await sampleService.getSamples(filters);
            setSamples(data);
        } catch (error) {
            console.error('Erro ao buscar amostras:', error);
            // Mock data for demonstration
            setSamples([
                {
                    id: '1',
                    sampleCode: 'SMP-2024-001',
                    sampleName: 'Paracetamol 500mg',
                    batchNumber: 'BT-2024-045',
                    productName: 'Paracetamol comprimidos',
                    manufacturer: 'FarmaLab',
                    status: 'registered',
                    createdAt: '2024-02-03',
                    responsibleAnalyst: 'João Silva',
                    priority: 'high'
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateSample = async (e) => {
        e.preventDefault();
        try {
            await sampleService.createSample(newSample);
            setShowCreateModal(false);
            setNewSample({
                sampleName: '',
                batchNumber: '',
                productName: '',
                manufacturer: '',
                expiryDate: '',
                storageConditions: '',
                priority: 'normal',
                tests: []
            });
            fetchSamples();
        } catch (error) {
            console.error('Erro ao criar amostra:', error);
        }
    };

    const generateBarcode = () => {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `SMP-${timestamp}-${random}`;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Gestão de Amostras</h1>
                    <p className="text-gray-600">Registro, rastreamento e controle de amostras laboratoriais</p>
                </div>
                {(user?.role === 'admin' || user?.role === 'analyst') && (
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Nova Amostra
                    </button>
                )}
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Barcode className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-600">Total de Amostras</p>
                            <p className="text-xl font-semibold text-gray-900">{samples.length}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <div className="p-2 bg-yellow-100 rounded-lg">
                            <Clock className="w-5 h-5 text-yellow-600" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-600">Em Análise</p>
                            <p className="text-xl font-semibold text-gray-900">
                                {samples.filter(s => s.status === 'in_analysis').length}
                            </p>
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
                            <p className="text-xl font-semibold text-gray-900">
                                {samples.filter(s => s.status === 'completed').length}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <div className="p-2 bg-red-100 rounded-lg">
                            <XCircle className="w-5 h-5 text-red-600" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-600">Rejeitadas</p>
                            <p className="text-xl font-semibold text-gray-900">
                                {samples.filter(s => s.status === 'rejected').length}
                            </p>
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
                                placeholder="Buscar por nome, lote ou código..."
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
                            <option value="registered">Registrada</option>
                            <option value="in_analysis">Em Análise</option>
                            <option value="completed">Concluída</option>
                            <option value="rejected">Rejeitada</option>
                        </select>
                        <input
                            type="date"
                            value={filters.dateFrom}
                            onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                            placeholder="Data inicial"
                        />
                        <input
                            type="date"
                            value={filters.dateTo}
                            onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                            placeholder="Data final"
                        />
                    </div>
                </div>
            </div>

            {/* Samples Table */}
            <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Código da Amostra
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Nome da Amostra
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Lote
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Data de Registro
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Analista
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Ações
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {samples.map((sample) => (
                                <tr key={sample.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {sample.sampleCode}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {sample.sampleName}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {sample.batchNumber}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <StatusBadge status={sample.status} />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(sample.createdAt).toLocaleDateString('pt-BR')}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {sample.responsibleAnalyst}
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

            {/* Create Sample Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-medium text-gray-900">Nova Amostra</h3>
                                <button
                                    onClick={() => setShowCreateModal(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <XCircle className="w-6 h-6" />
                                </button>
                            </div>

                            <form onSubmit={handleCreateSample} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Nome da Amostra</label>
                                        <input
                                            type="text"
                                            required
                                            value={newSample.sampleName}
                                            onChange={(e) => setNewSample({ ...newSample, sampleName: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Número do Lote</label>
                                        <input
                                            type="text"
                                            required
                                            value={newSample.batchNumber}
                                            onChange={(e) => setNewSample({ ...newSample, batchNumber: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Nome do Produto</label>
                                        <input
                                            type="text"
                                            required
                                            value={newSample.productName}
                                            onChange={(e) => setNewSample({ ...newSample, productName: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Fabricante</label>
                                        <input
                                            type="text"
                                            required
                                            value={newSample.manufacturer}
                                            onChange={(e) => setNewSample({ ...newSample, manufacturer: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Data de Validade</label>
                                        <input
                                            type="date"
                                            value={newSample.expiryDate}
                                            onChange={(e) => setNewSample({ ...newSample, expiryDate: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Condições de Armazenamento</label>
                                        <input
                                            type="text"
                                            value={newSample.storageConditions}
                                            onChange={(e) => setNewSample({ ...newSample, storageConditions: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="Ex: Temperatura ambiente, refrigerado, etc."
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Prioridade</label>
                                        <select
                                            value={newSample.priority}
                                            onChange={(e) => setNewSample({ ...newSample, priority: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="low">Baixa</option>
                                            <option value="normal">Normal</option>
                                            <option value="high">Alta</option>
                                            <option value="urgent">Urgente</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Código de Barras</label>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={newSample.barcode || generateBarcode()}
                                                readOnly
                                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setNewSample({ ...newSample, barcode: generateBarcode() })}
                                                className="mt-1 px-3 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                                            >
                                                <Barcode className="w-4 h-4" />
                                            </button>
                                        </div>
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
                                        Criar Amostra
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

export default Samples;