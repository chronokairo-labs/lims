import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { instrumentService } from '../services/api';
import {
    Plus,
    Search,
    Filter,
    Wrench,
    Activity,
    AlertTriangle,
    CheckCircle,
    XCircle,
    Settings,
    Calendar,
    User,
    Edit,
    Eye,
    Power
} from 'lucide-react';

const StatusBadge = ({ status }) => {
    const statusConfig = {
        operational: { label: 'Operacional', color: 'bg-green-100 text-green-800', icon: CheckCircle },
        maintenance: { label: 'Manutenção', color: 'bg-yellow-100 text-yellow-800', icon: Settings },
        calibration: { label: 'Calibração', color: 'bg-blue-100 text-blue-800', icon: Wrench },
        out_of_service: { label: 'Fora de Serviço', color: 'bg-red-100 text-red-800', icon: XCircle },
        error: { label: 'Erro', color: 'bg-red-100 text-red-800', icon: AlertTriangle },
    };

    const config = statusConfig[status] || statusConfig.out_of_service;
    const Icon = config.icon;

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
            <Icon className="w-3 h-3 mr-1" />
            {config.label}
        </span>
    );
};

const Instruments = () => {
    const { user } = useAuth();
    const [instruments, setInstruments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [filters, setFilters] = useState({
        search: '',
        status: '',
        type: '',
        location: ''
    });
    const [newInstrument, setNewInstrument] = useState({
        name: '',
        model: '',
        manufacturer: '',
        serialNumber: '',
        type: 'spectrophotometer',
        location: '',
        installationDate: '',
        lastCalibration: '',
        nextCalibration: '',
        status: 'operational',
        description: ''
    });

    useEffect(() => {
        fetchInstruments();
    }, [filters]);

    const fetchInstruments = async () => {
        try {
            setLoading(true);
            const data = await instrumentService.getAllInstruments(filters);
            setInstruments(data.instruments || []);
        } catch (error) {
            console.error('Erro ao buscar instrumentos:', error);
            // Mock data for demonstration
            setInstruments([
                {
                    _id: '1',
                    name: 'Espectrofotômetro UV-Vis',
                    model: 'UV-1800',
                    manufacturer: 'Shimadzu',
                    serialNumber: 'SH-2024-001',
                    type: 'spectrophotometer',
                    location: 'Laboratório de Controle de Qualidade',
                    status: 'operational',
                    lastCalibration: '2024-01-15',
                    nextCalibration: '2024-07-15',
                    installationDate: '2023-06-01'
                },
                {
                    _id: '2',
                    name: 'Cromatógrafo Líquido',
                    model: 'LC-20AD',
                    manufacturer: 'Shimadzu',
                    serialNumber: 'SH-2024-002',
                    type: 'chromatograph',
                    location: 'Laboratório de Análises Avançadas',
                    status: 'maintenance',
                    lastCalibration: '2024-01-20',
                    nextCalibration: '2024-07-20',
                    installationDate: '2023-08-15'
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateInstrument = async (e) => {
        e.preventDefault();
        try {
            await instrumentService.createInstrument(newInstrument);
            setShowCreateModal(false);
            setNewInstrument({
                name: '',
                model: '',
                manufacturer: '',
                serialNumber: '',
                type: 'spectrophotometer',
                location: '',
                installationDate: '',
                lastCalibration: '',
                nextCalibration: '',
                status: 'operational',
                description: ''
            });
            fetchInstruments();
        } catch (error) {
            console.error('Erro ao criar instrumento:', error);
        }
    };

    const getStatusStats = () => {
        const stats = {
            total: instruments.length,
            operational: instruments.filter(inst => inst.status === 'operational').length,
            maintenance: instruments.filter(inst => inst.status === 'maintenance').length,
            calibration: instruments.filter(inst => inst.status === 'calibration').length,
            out_of_service: instruments.filter(inst => inst.status === 'out_of_service').length,
            error: instruments.filter(inst => inst.status === 'error').length,
        };
        return stats;
    };

    const getTypeLabel = (type) => {
        const types = {
            spectrophotometer: 'Espectrofotômetro',
            chromatograph: 'Cromatógrafo',
            balance: 'Balança',
            ph_meter: 'Medidor de pH',
            dissolution: 'Aparelho de Dissolução',
            hardness: 'Dureza',
            disintegration: 'Desintegração',
            friability: 'Friabilidade',
            other: 'Outro'
        };
        return types[type] || 'Outro';
    };

    const stats = getStatusStats();

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Instrumentos</h1>
                    <p className="text-gray-600">Gestão, monitoramento e manutenção de equipamentos laboratoriais</p>
                </div>
                {(user?.role === 'admin' || user?.role === 'analyst') && (
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Novo Instrumento
                    </button>
                )}
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Wrench className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-600">Total de Instrumentos</p>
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
                            <p className="text-sm font-medium text-gray-600">Operacionais</p>
                            <p className="text-xl font-semibold text-gray-900">{stats.operational}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <div className="p-2 bg-yellow-100 rounded-lg">
                            <Settings className="w-5 h-5 text-yellow-600" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-600">Em Manutenção</p>
                            <p className="text-xl font-semibold text-gray-900">{stats.maintenance}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <div className="p-2 bg-red-100 rounded-lg">
                            <AlertTriangle className="w-5 h-5 text-red-600" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-600">Com Problemas</p>
                            <p className="text-xl font-semibold text-gray-900">{stats.error + stats.out_of_service}</p>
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
                                placeholder="Buscar por nome, modelo ou fabricante..."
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
                            <option value="operational">Operacional</option>
                            <option value="maintenance">Manutenção</option>
                            <option value="calibration">Calibração</option>
                            <option value="out_of_service">Fora de Serviço</option>
                            <option value="error">Erro</option>
                        </select>
                        <select
                            value={filters.type}
                            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        >
                            <option value="">Todos os Tipos</option>
                            <option value="spectrophotometer">Espectrofotômetro</option>
                            <option value="chromatograph">Cromatógrafo</option>
                            <option value="balance">Balança</option>
                            <option value="ph_meter">Medidor de pH</option>
                            <option value="dissolution">Dissolução</option>
                            <option value="hardness">Dureza</option>
                            <option value="disintegration">Desintegração</option>
                            <option value="friability">Friabilidade</option>
                            <option value="other">Outro</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Instruments Table */}
            <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Instrumento
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Tipo
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Localização
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Última Calibração
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Próxima Calibração
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Ações
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {instruments.map((instrument) => (
                                <tr key={instrument._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-10 w-10">
                                                <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                                                    <Wrench className="h-5 w-5 text-gray-600" />
                                                </div>
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{instrument.name}</div>
                                                <div className="text-sm text-gray-500">{instrument.model} - {instrument.manufacturer}</div>
                                                <div className="text-xs text-gray-400">SN: {instrument.serialNumber}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {getTypeLabel(instrument.type)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <StatusBadge status={instrument.status} />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {instrument.location}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {instrument.lastCalibration ? new Date(instrument.lastCalibration).toLocaleDateString('pt-BR') : 'Nunca'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {instrument.nextCalibration ? new Date(instrument.nextCalibration).toLocaleDateString('pt-BR') : 'Não agendada'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex space-x-2">
                                            <button className="text-primary-600 hover:text-primary-900">
                                                <Eye className="w-4 h-4" />
                                            </button>
                                            <button className="text-gray-600 hover:text-gray-900">
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button className="text-green-600 hover:text-green-900">
                                                <Power className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create Instrument Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-medium text-gray-900">Novo Instrumento</h3>
                                <button
                                    onClick={() => setShowCreateModal(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <XCircle className="w-6 h-6" />
                                </button>
                            </div>

                            <form onSubmit={handleCreateInstrument} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Nome do Instrumento</label>
                                        <input
                                            type="text"
                                            required
                                            value={newInstrument.name}
                                            onChange={(e) => setNewInstrument({ ...newInstrument, name: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Modelo</label>
                                        <input
                                            type="text"
                                            required
                                            value={newInstrument.model}
                                            onChange={(e) => setNewInstrument({ ...newInstrument, model: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Fabricante</label>
                                        <input
                                            type="text"
                                            required
                                            value={newInstrument.manufacturer}
                                            onChange={(e) => setNewInstrument({ ...newInstrument, manufacturer: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Número de Série</label>
                                        <input
                                            type="text"
                                            required
                                            value={newInstrument.serialNumber}
                                            onChange={(e) => setNewInstrument({ ...newInstrument, serialNumber: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Tipo</label>
                                        <select
                                            value={newInstrument.type}
                                            onChange={(e) => setNewInstrument({ ...newInstrument, type: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="spectrophotometer">Espectrofotômetro</option>
                                            <option value="chromatograph">Cromatógrafo</option>
                                            <option value="balance">Balança</option>
                                            <option value="ph_meter">Medidor de pH</option>
                                            <option value="dissolution">Aparelho de Dissolução</option>
                                            <option value="hardness">Dureza</option>
                                            <option value="disintegration">Desintegração</option>
                                            <option value="friability">Friabilidade</option>
                                            <option value="other">Outro</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Localização</label>
                                        <input
                                            type="text"
                                            required
                                            value={newInstrument.location}
                                            onChange={(e) => setNewInstrument({ ...newInstrument, location: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="Laboratório de Controle de Qualidade"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Data de Instalação</label>
                                        <input
                                            type="date"
                                            value={newInstrument.installationDate}
                                            onChange={(e) => setNewInstrument({ ...newInstrument, installationDate: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Última Calibração</label>
                                        <input
                                            type="date"
                                            value={newInstrument.lastCalibration}
                                            onChange={(e) => setNewInstrument({ ...newInstrument, lastCalibration: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Próxima Calibração</label>
                                        <input
                                            type="date"
                                            value={newInstrument.nextCalibration}
                                            onChange={(e) => setNewInstrument({ ...newInstrument, nextCalibration: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Status</label>
                                        <select
                                            value={newInstrument.status}
                                            onChange={(e) => setNewInstrument({ ...newInstrument, status: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="operational">Operacional</option>
                                            <option value="maintenance">Manutenção</option>
                                            <option value="calibration">Calibração</option>
                                            <option value="out_of_service">Fora de Serviço</option>
                                        </select>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">Descrição</label>
                                        <textarea
                                            rows={3}
                                            value={newInstrument.description}
                                            onChange={(e) => setNewInstrument({ ...newInstrument, description: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="Descrição técnica do instrumento..."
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
                                        Cadastrar Instrumento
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

export default Instruments;