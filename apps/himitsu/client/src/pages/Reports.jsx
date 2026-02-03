import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { reportsService } from '../services/api';
import {
    FileText,
    Download,
    Calendar,
    Filter,
    BarChart3,
    PieChart,
    TrendingUp,
    Users,
    Beaker,
    ClipboardList,
    Settings,
    Plus,
    Eye,
    Edit,
    Trash2,
    Search
} from 'lucide-react';

const ReportTypeBadge = ({ type }) => {
    const typeConfig = {
        analytical: { label: 'Analítico', color: 'bg-blue-100 text-blue-800', icon: Beaker },
        quality: { label: 'Qualidade', color: 'bg-green-100 text-green-800', icon: ClipboardList },
        operational: { label: 'Operacional', color: 'bg-purple-100 text-purple-800', icon: BarChart3 },
        compliance: { label: 'Conformidade', color: 'bg-orange-100 text-orange-800', icon: Users },
        custom: { label: 'Personalizado', color: 'bg-gray-100 text-gray-800', icon: Settings },
    };

    const config = typeConfig[type] || typeConfig.custom;
    const Icon = config.icon;

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
            <Icon className="w-3 h-3 mr-1" />
            {config.label}
        </span>
    );
};

const StatusBadge = ({ status }) => {
    const statusConfig = {
        draft: { label: 'Rascunho', color: 'bg-gray-100 text-gray-800' },
        scheduled: { label: 'Agendado', color: 'bg-blue-100 text-blue-800' },
        generating: { label: 'Gerando', color: 'bg-yellow-100 text-yellow-800' },
        completed: { label: 'Concluído', color: 'bg-green-100 text-green-800' },
        failed: { label: 'Falhou', color: 'bg-red-100 text-red-800' },
    };

    const config = statusConfig[status] || statusConfig.draft;

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
            {config.label}
        </span>
    );
};

const Reports = () => {
    const { user } = useAuth();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [activeTab, setActiveTab] = useState('reports');
    const [filters, setFilters] = useState({
        search: '',
        type: '',
        status: '',
        dateFrom: '',
        dateTo: ''
    });
    const [newReport, setNewReport] = useState({
        name: '',
        type: 'analytical',
        description: '',
        template: '',
        parameters: {
            dateRange: { start: '', end: '' },
            filters: {},
            groupBy: '',
            sortBy: ''
        },
        schedule: {
            frequency: 'manual',
            time: '',
            recipients: []
        },
        format: 'pdf'
    });

    useEffect(() => {
        if (activeTab === 'reports') {
            fetchReports();
        }
    }, [filters, activeTab]);

    const fetchReports = async () => {
        try {
            setLoading(true);
            const data = await reportsService.getReports(filters);
            setReports(data.reports || []);
        } catch (error) {
            console.error('Erro ao buscar relatórios:', error);
            // Mock data for demonstration
            setReports([
                {
                    _id: '1',
                    name: 'Relatório de Análises Mensal',
                    type: 'analytical',
                    description: 'Relatório consolidado de todas as análises realizadas no mês',
                    status: 'completed',
                    createdAt: '2024-02-01',
                    lastGenerated: '2024-02-15',
                    format: 'pdf',
                    size: '2.3 MB',
                    downloads: 15
                },
                {
                    _id: '2',
                    name: 'Relatório de Qualidade Trimestral',
                    type: 'quality',
                    description: 'Análise de indicadores de qualidade e não conformidades',
                    status: 'scheduled',
                    createdAt: '2024-01-15',
                    nextRun: '2024-03-01',
                    format: 'excel',
                    schedule: 'monthly'
                },
                {
                    _id: '3',
                    name: 'Dashboard Operacional',
                    type: 'operational',
                    description: 'Métricas operacionais e KPIs do laboratório',
                    status: 'generating',
                    createdAt: '2024-02-10',
                    format: 'pdf'
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateReport = async (e) => {
        e.preventDefault();
        try {
            await reportsService.createReport(newReport);
            setShowCreateModal(false);
            setNewReport({
                name: '',
                type: 'analytical',
                description: '',
                template: '',
                parameters: {
                    dateRange: { start: '', end: '' },
                    filters: {},
                    groupBy: '',
                    sortBy: ''
                },
                schedule: {
                    frequency: 'manual',
                    time: '',
                    recipients: []
                },
                format: 'pdf'
            });
            fetchReports();
        } catch (error) {
            console.error('Erro ao criar relatório:', error);
        }
    };

    const handleGenerateReport = async (reportId) => {
        try {
            await reportsService.generateReport(reportId);
            fetchReports(); // Refresh the list
        } catch (error) {
            console.error('Erro ao gerar relatório:', error);
        }
    };

    const handleDownloadReport = async (reportId, filename) => {
        try {
            const blob = await reportsService.downloadReport(reportId);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Erro ao baixar relatório:', error);
        }
    };

    const getTypeLabel = (type) => {
        const types = {
            analytical: 'Analítico',
            quality: 'Qualidade',
            operational: 'Operacional',
            compliance: 'Conformidade',
            custom: 'Personalizado'
        };
        return types[type] || 'Personalizado';
    };

    const getFormatLabel = (format) => {
        const formats = {
            pdf: 'PDF',
            excel: 'Excel',
            csv: 'CSV',
            html: 'HTML'
        };
        return formats[format] || format.toUpperCase();
    };

    const getReportStats = () => {
        const stats = {
            total: reports.length,
            completed: reports.filter(r => r.status === 'completed').length,
            scheduled: reports.filter(r => r.status === 'scheduled').length,
            generating: reports.filter(r => r.status === 'generating').length,
            failed: reports.filter(r => r.status === 'failed').length,
        };
        return stats;
    };

    const stats = getReportStats();

    const tabs = [
        { id: 'reports', name: 'Relatórios', icon: FileText },
        { id: 'templates', name: 'Templates', icon: Settings },
        { id: 'scheduled', name: 'Agendados', icon: Calendar },
    ];

    const reportTemplates = [
        {
            id: 'analytical_summary',
            name: 'Resumo Analítico',
            description: 'Relatório consolidado de análises por período',
            type: 'analytical',
            icon: Flask
        },
        {
            id: 'quality_metrics',
            name: 'Métricas de Qualidade',
            description: 'Indicadores de qualidade e não conformidades',
            type: 'quality',
            icon: ClipboardList
        },
        {
            id: 'operational_dashboard',
            name: 'Dashboard Operacional',
            description: 'KPIs e métricas operacionais do laboratório',
            type: 'operational',
            icon: BarChart3
        },
        {
            id: 'compliance_report',
            name: 'Relatório de Conformidade',
            description: 'Auditorias e conformidade regulatória',
            type: 'compliance',
            icon: Users
        }
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
                    <p className="text-gray-600">Geração e gerenciamento de relatórios personalizados</p>
                </div>
                {(user?.role === 'admin' || user?.role === 'analyst') && activeTab === 'reports' && (
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Novo Relatório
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
                    {activeTab === 'reports' && (
                        <>
                            {/* Statistics Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                                <div className="bg-white p-4 rounded-lg shadow-sm border">
                                    <div className="flex items-center">
                                        <div className="p-2 bg-blue-100 rounded-lg">
                                            <FileText className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-gray-600">Total de Relatórios</p>
                                            <p className="text-xl font-semibold text-gray-900">{stats.total}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white p-4 rounded-lg shadow-sm border">
                                    <div className="flex items-center">
                                        <div className="p-2 bg-green-100 rounded-lg">
                                            <Download className="w-5 h-5 text-green-600" />
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-gray-600">Concluídos</p>
                                            <p className="text-xl font-semibold text-gray-900">{stats.completed}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white p-4 rounded-lg shadow-sm border">
                                    <div className="flex items-center">
                                        <div className="p-2 bg-blue-100 rounded-lg">
                                            <Calendar className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-gray-600">Agendados</p>
                                            <p className="text-xl font-semibold text-gray-900">{stats.scheduled}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white p-4 rounded-lg shadow-sm border">
                                    <div className="flex items-center">
                                        <div className="p-2 bg-yellow-100 rounded-lg">
                                            <TrendingUp className="w-5 h-5 text-yellow-600" />
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-gray-600">Em Processamento</p>
                                            <p className="text-xl font-semibold text-gray-900">{stats.generating}</p>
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
                                                placeholder="Buscar por nome ou descrição..."
                                                value={filters.search}
                                                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <select
                                            value={filters.type}
                                            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="">Todos os Tipos</option>
                                            <option value="analytical">Analítico</option>
                                            <option value="quality">Qualidade</option>
                                            <option value="operational">Operacional</option>
                                            <option value="compliance">Conformidade</option>
                                            <option value="custom">Personalizado</option>
                                        </select>
                                        <select
                                            value={filters.status}
                                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="">Todos os Status</option>
                                            <option value="draft">Rascunho</option>
                                            <option value="scheduled">Agendado</option>
                                            <option value="generating">Gerando</option>
                                            <option value="completed">Concluído</option>
                                            <option value="failed">Falhou</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Reports Table */}
                            <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Relatório
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Tipo
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Status
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Formato
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Última Geração
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Ações
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {reports.map((report) => (
                                                <tr key={report._id} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4">
                                                        <div className="text-sm font-medium text-gray-900">{report.name}</div>
                                                        <div className="text-sm text-gray-500 line-clamp-2">{report.description}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <ReportTypeBadge type={report.type} />
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <StatusBadge status={report.status} />
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {getFormatLabel(report.format)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {report.lastGenerated ? new Date(report.lastGenerated).toLocaleDateString('pt-BR') : 'Nunca'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                        <div className="flex space-x-2">
                                                            {report.status === 'completed' && (
                                                                <button
                                                                    onClick={() => handleDownloadReport(report._id, report.name)}
                                                                    className="text-primary-600 hover:text-primary-900"
                                                                    title="Download"
                                                                >
                                                                    <Download className="w-4 h-4" />
                                                                </button>
                                                            )}
                                                            {report.status !== 'generating' && (
                                                                <button
                                                                    onClick={() => handleGenerateReport(report._id)}
                                                                    className="text-green-600 hover:text-green-900"
                                                                    title="Gerar Relatório"
                                                                >
                                                                    <BarChart3 className="w-4 h-4" />
                                                                </button>
                                                            )}
                                                            <button className="text-gray-600 hover:text-gray-900" title="Editar">
                                                                <Edit className="w-4 h-4" />
                                                            </button>
                                                            <button className="text-red-600 hover:text-red-900" title="Excluir">
                                                                <Trash2 className="w-4 h-4" />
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

                    {activeTab === 'templates' && (
                        <div>
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Templates de Relatório</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {reportTemplates.map((template) => {
                                    const Icon = template.icon;
                                    return (
                                        <div key={template.id} className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
                                            <div className="flex items-center mb-3">
                                                <div className="p-2 bg-primary-100 rounded-lg">
                                                    <Icon className="w-6 h-6 text-primary-600" />
                                                </div>
                                                <div className="ml-3">
                                                    <h4 className="text-sm font-medium text-gray-900">{template.name}</h4>
                                                    <ReportTypeBadge type={template.type} />
                                                </div>
                                            </div>
                                            <p className="text-sm text-gray-600 mb-4">{template.description}</p>
                                            <button
                                                onClick={() => {
                                                    setNewReport({ ...newReport, template: template.id, name: template.name, type: template.type });
                                                    setShowCreateModal(true);
                                                }}
                                                className="w-full inline-flex justify-center items-center px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-md hover:bg-primary-700"
                                            >
                                                Usar Template
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {activeTab === 'scheduled' && (
                        <div>
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Relatórios Agendados</h3>
                            <div className="bg-white shadow-sm rounded-lg border overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Relatório
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Frequência
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Próxima Execução
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Destinatários
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Status
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {reports.filter(r => r.status === 'scheduled').map((report) => (
                                                <tr key={report._id} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4">
                                                        <div className="text-sm font-medium text-gray-900">{report.name}</div>
                                                        <div className="text-sm text-gray-500">{getTypeLabel(report.type)}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {report.schedule?.frequency || 'Mensal'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {report.nextRun ? new Date(report.nextRun).toLocaleDateString('pt-BR') : 'N/A'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {report.schedule?.recipients?.length || 0} destinatários
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <StatusBadge status={report.status} />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Create Report Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-medium text-gray-900">Novo Relatório</h3>
                                <button
                                    onClick={() => setShowCreateModal(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <Trash2 className="w-6 h-6" />
                                </button>
                            </div>

                            <form onSubmit={handleCreateReport} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Nome do Relatório</label>
                                        <input
                                            type="text"
                                            required
                                            value={newReport.name}
                                            onChange={(e) => setNewReport({ ...newReport, name: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="Relatório de Análises Mensal"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Tipo</label>
                                        <select
                                            value={newReport.type}
                                            onChange={(e) => setNewReport({ ...newReport, type: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="analytical">Analítico</option>
                                            <option value="quality">Qualidade</option>
                                            <option value="operational">Operacional</option>
                                            <option value="compliance">Conformidade</option>
                                            <option value="custom">Personalizado</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Formato</label>
                                        <select
                                            value={newReport.format}
                                            onChange={(e) => setNewReport({ ...newReport, format: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="pdf">PDF</option>
                                            <option value="excel">Excel</option>
                                            <option value="csv">CSV</option>
                                            <option value="html">HTML</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Frequência</label>
                                        <select
                                            value={newReport.schedule.frequency}
                                            onChange={(e) => setNewReport({
                                                ...newReport,
                                                schedule: { ...newReport.schedule, frequency: e.target.value }
                                            })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="manual">Manual</option>
                                            <option value="daily">Diário</option>
                                            <option value="weekly">Semanal</option>
                                            <option value="monthly">Mensal</option>
                                            <option value="quarterly">Trimestral</option>
                                        </select>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">Descrição</label>
                                        <textarea
                                            rows={3}
                                            value={newReport.description}
                                            onChange={(e) => setNewReport({ ...newReport, description: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="Descreva o propósito e conteúdo do relatório..."
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Data Inicial</label>
                                        <input
                                            type="date"
                                            value={newReport.parameters.dateRange.start}
                                            onChange={(e) => setNewReport({
                                                ...newReport,
                                                parameters: {
                                                    ...newReport.parameters,
                                                    dateRange: { ...newReport.parameters.dateRange, start: e.target.value }
                                                }
                                            })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Data Final</label>
                                        <input
                                            type="date"
                                            value={newReport.parameters.dateRange.end}
                                            onChange={(e) => setNewReport({
                                                ...newReport,
                                                parameters: {
                                                    ...newReport.parameters,
                                                    dateRange: { ...newReport.parameters.dateRange, end: e.target.value }
                                                }
                                            })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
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
                                        Criar Relatório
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

export default Reports;