import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { resultService } from '../services/api';
import {
    Plus,
    Search,
    Filter,
    Activity,
    CheckCircle,
    XCircle,
    AlertTriangle,
    FileText,
    Download,
    Eye,
    Edit,
    TrendingUp,
    TrendingDown,
    Minus
} from 'lucide-react';

const StatusBadge = ({ status }) => {
    const statusConfig = {
        approved: { label: 'Aprovado', color: 'bg-green-100 text-green-800', icon: CheckCircle },
        rejected: { label: 'Rejeitado', color: 'bg-red-100 text-red-800', icon: XCircle },
        pending_review: { label: 'Revisão Pendente', color: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle },
        draft: { label: 'Rascunho', color: 'bg-gray-100 text-gray-800', icon: FileText },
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

const ResultIndicator = ({ value, specification }) => {
    const { min, max } = specification || {};
    const numValue = parseFloat(value);

    if (!min && !max) return <Minus className="w-4 h-4 text-gray-400" />;

    if (min !== undefined && max !== undefined) {
        if (numValue >= min && numValue <= max) {
            return <CheckCircle className="w-4 h-4 text-green-500" />;
        } else if (numValue < min) {
            return <TrendingDown className="w-4 h-4 text-red-500" />;
        } else {
            return <TrendingUp className="w-4 h-4 text-red-500" />;
        }
    } else if (min !== undefined) {
        return numValue >= min ? <CheckCircle className="w-4 h-4 text-green-500" /> : <TrendingDown className="w-4 h-4 text-red-500" />;
    } else if (max !== undefined) {
        return numValue <= max ? <CheckCircle className="w-4 h-4 text-green-500" /> : <TrendingUp className="w-4 h-4 text-red-500" />;
    }

    return <Minus className="w-4 h-4 text-gray-400" />;
};

const Results = () => {
    const { user } = useAuth();
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [filters, setFilters] = useState({
        search: '',
        status: '',
        testType: '',
        dateFrom: '',
        dateTo: ''
    });
    const [newResult, setNewResult] = useState({
        sampleId: '',
        testType: 'pH',
        testName: '',
        result: '',
        unit: '',
        specification: { min: '', max: '' },
        instrument: '',
        analyst: '',
        notes: '',
        status: 'draft'
    });

    useEffect(() => {
        fetchResults();
    }, [filters]);

    const fetchResults = async () => {
        try {
            setLoading(true);
            const data = await resultService.getAllResults(filters);
            setResults(data.results || []);
        } catch (error) {
            console.error('Erro ao buscar resultados:', error);
            // Mock data for demonstration
            setResults([
                {
                    _id: '1',
                    sampleId: 'SMP-2024-001',
                    testType: 'pH',
                    testName: 'pH da Solução',
                    result: '6.8',
                    unit: 'pH',
                    specification: { min: '6.0', max: '8.0' },
                    instrument: 'Medidor de pH Orion',
                    analyst: 'João Silva',
                    status: 'approved',
                    createdAt: '2024-02-01',
                    approvedAt: '2024-02-02'
                },
                {
                    _id: '2',
                    sampleId: 'SMP-2024-002',
                    testType: 'purity',
                    testName: 'Pureza por HPLC',
                    result: '98.5',
                    unit: '%',
                    specification: { min: '98.0', max: '102.0' },
                    instrument: 'Cromatógrafo LC-20AD',
                    analyst: 'Maria Santos',
                    status: 'pending_review',
                    createdAt: '2024-02-03'
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateResult = async (e) => {
        e.preventDefault();
        try {
            const resultData = {
                ...newResult,
                specification: {
                    min: newResult.specification.min || undefined,
                    max: newResult.specification.max || undefined
                }
            };
            await resultService.createResult(resultData);
            setShowCreateModal(false);
            setNewResult({
                sampleId: '',
                testType: 'pH',
                testName: '',
                result: '',
                unit: '',
                specification: { min: '', max: '' },
                instrument: '',
                analyst: '',
                notes: '',
                status: 'draft'
            });
            fetchResults();
        } catch (error) {
            console.error('Erro ao criar resultado:', error);
        }
    };

    const getTestTypeLabel = (type) => {
        const types = {
            pH: 'pH',
            purity: 'Pureza',
            potency: 'Potência',
            dissolution: 'Dissolução',
            content_uniformity: 'Uniformidade de Conteúdo',
            hardness: 'Dureza',
            friability: 'Friabilidade',
            disintegration: 'Desintegração',
            viscosity: 'Viscosidade',
            density: 'Densidade',
            moisture: 'Umidade',
            ash: 'Cinzas',
            other: 'Outro'
        };
        return types[type] || 'Outro';
    };

    const getStatusStats = () => {
        const stats = {
            total: results.length,
            approved: results.filter(r => r.status === 'approved').length,
            rejected: results.filter(r => r.status === 'rejected').length,
            pending_review: results.filter(r => r.status === 'pending_review').length,
            draft: results.filter(r => r.status === 'draft').length,
        };
        return stats;
    };

    const stats = getStatusStats();

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Resultados</h1>
                    <p className="text-gray-600">Entrada, validação e publicação de resultados analíticos</p>
                </div>
                {(user?.role === 'admin' || user?.role === 'analyst') && (
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Novo Resultado
                    </button>
                )}
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Activity className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-600">Total de Resultados</p>
                            <p className="text-xl font-semibold text-gray-900">{stats.total}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <div className="p-2 bg-green-100 rounded-lg">
                            <CheckCircle className="w-5 h-5 text-green-600" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-600">Aprovados</p>
                            <p className="text-xl font-semibold text-gray-900">{stats.approved}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <div className="p-2 bg-yellow-100 rounded-lg">
                            <AlertTriangle className="w-5 h-5 text-yellow-600" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-600">Em Revisão</p>
                            <p className="text-xl font-semibold text-gray-900">{stats.pending_review}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <div className="p-2 bg-red-100 rounded-lg">
                            <XCircle className="w-5 h-5 text-red-600" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-600">Rejeitados</p>
                            <p className="text-xl font-semibold text-gray-900">{stats.rejected}</p>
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
                                placeholder="Buscar por amostra, teste ou analista..."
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
                            <option value="approved">Aprovado</option>
                            <option value="rejected">Rejeitado</option>
                            <option value="pending_review">Revisão Pendente</option>
                            <option value="draft">Rascunho</option>
                        </select>
                        <select
                            value={filters.testType}
                            onChange={(e) => setFilters({ ...filters, testType: e.target.value })}
                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        >
                            <option value="">Todos os Testes</option>
                            <option value="pH">pH</option>
                            <option value="purity">Pureza</option>
                            <option value="potency">Potência</option>
                            <option value="dissolution">Dissolução</option>
                            <option value="content_uniformity">Uniformidade de Conteúdo</option>
                            <option value="hardness">Dureza</option>
                            <option value="friability">Friabilidade</option>
                            <option value="disintegration">Desintegração</option>
                            <option value="other">Outro</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Results Table */}
            <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Amostra
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Teste
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Resultado
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Especificação
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Analista
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Data
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Ações
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {results.map((result) => (
                                <tr key={result._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {result.sampleId}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">{result.testName}</div>
                                        <div className="text-sm text-gray-500">{getTestTypeLabel(result.testType)}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <span className="text-sm font-medium text-gray-900 mr-2">
                                                {result.result} {result.unit}
                                            </span>
                                            <ResultIndicator value={result.result} specification={result.specification} />
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {result.specification?.min && result.specification?.max
                                            ? `${result.specification.min} - ${result.specification.max} ${result.unit}`
                                            : result.specification?.min
                                                ? `≥ ${result.specification.min} ${result.unit}`
                                                : result.specification?.max
                                                    ? `≤ ${result.specification.max} ${result.unit}`
                                                    : 'N/A'
                                        }
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <StatusBadge status={result.status} />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {result.analyst}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(result.createdAt).toLocaleDateString('pt-BR')}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex space-x-2">
                                            <button className="text-primary-600 hover:text-primary-900">
                                                <Eye className="w-4 h-4" />
                                            </button>
                                            <button className="text-gray-600 hover:text-gray-900">
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button className="text-blue-600 hover:text-blue-900">
                                                <Download className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create Result Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-medium text-gray-900">Novo Resultado</h3>
                                <button
                                    onClick={() => setShowCreateModal(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <XCircle className="w-6 h-6" />
                                </button>
                            </div>

                            <form onSubmit={handleCreateResult} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Código da Amostra</label>
                                        <input
                                            type="text"
                                            required
                                            value={newResult.sampleId}
                                            onChange={(e) => setNewResult({ ...newResult, sampleId: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="SMP-2024-001"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Tipo de Teste</label>
                                        <select
                                            value={newResult.testType}
                                            onChange={(e) => setNewResult({ ...newResult, testType: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="pH">pH</option>
                                            <option value="purity">Pureza</option>
                                            <option value="potency">Potência</option>
                                            <option value="dissolution">Dissolução</option>
                                            <option value="content_uniformity">Uniformidade de Conteúdo</option>
                                            <option value="hardness">Dureza</option>
                                            <option value="friability">Friabilidade</option>
                                            <option value="disintegration">Desintegração</option>
                                            <option value="viscosity">Viscosidade</option>
                                            <option value="density">Densidade</option>
                                            <option value="moisture">Umidade</option>
                                            <option value="ash">Cinzas</option>
                                            <option value="other">Outro</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Nome do Teste</label>
                                        <input
                                            type="text"
                                            required
                                            value={newResult.testName}
                                            onChange={(e) => setNewResult({ ...newResult, testName: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="pH da Solução"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Resultado</label>
                                        <input
                                            type="text"
                                            required
                                            value={newResult.result}
                                            onChange={(e) => setNewResult({ ...newResult, result: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="6.8"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Unidade</label>
                                        <input
                                            type="text"
                                            required
                                            value={newResult.unit}
                                            onChange={(e) => setNewResult({ ...newResult, unit: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="pH, %, mg/mL"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Especificação Mínima</label>
                                        <input
                                            type="text"
                                            value={newResult.specification.min}
                                            onChange={(e) => setNewResult({
                                                ...newResult,
                                                specification: { ...newResult.specification, min: e.target.value }
                                            })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="6.0"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Especificação Máxima</label>
                                        <input
                                            type="text"
                                            value={newResult.specification.max}
                                            onChange={(e) => setNewResult({
                                                ...newResult,
                                                specification: { ...newResult.specification, max: e.target.value }
                                            })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="8.0"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Instrumento</label>
                                        <input
                                            type="text"
                                            required
                                            value={newResult.instrument}
                                            onChange={(e) => setNewResult({ ...newResult, instrument: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="Medidor de pH Orion"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Analista</label>
                                        <input
                                            type="text"
                                            required
                                            value={newResult.analyst}
                                            onChange={(e) => setNewResult({ ...newResult, analyst: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="João Silva"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Status</label>
                                        <select
                                            value={newResult.status}
                                            onChange={(e) => setNewResult({ ...newResult, status: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="draft">Rascunho</option>
                                            <option value="pending_review">Revisão Pendente</option>
                                            <option value="approved">Aprovado</option>
                                            <option value="rejected">Rejeitado</option>
                                        </select>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">Observações</label>
                                        <textarea
                                            rows={3}
                                            value={newResult.notes}
                                            onChange={(e) => setNewResult({ ...newResult, notes: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="Observações sobre o resultado..."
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
                                        Salvar Resultado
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

export default Results;