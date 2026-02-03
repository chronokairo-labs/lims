import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { settingsService } from '../services/api';
import {
    Settings as SettingsIcon,
    Users,
    Shield,
    Database,
    Bell,
    Palette,
    Globe,
    Key,
    Save,
    RefreshCw,
    Download,
    Upload,
    AlertTriangle,
    CheckCircle,
    XCircle,
    Edit,
    Plus,
    Trash2
} from 'lucide-react';

const Settings = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('general');
    const [settings, setSettings] = useState({
        general: {
            systemName: 'Himitsu LIMS',
            companyName: '',
            timezone: 'America/Sao_Paulo',
            language: 'pt-BR',
            dateFormat: 'DD/MM/YYYY',
            currency: 'BRL'
        },
        security: {
            passwordMinLength: 8,
            passwordRequireSpecialChars: true,
            passwordRequireNumbers: true,
            sessionTimeout: 30,
            maxLoginAttempts: 5,
            twoFactorEnabled: false,
            auditLogRetention: 365
        },
        quality: {
            autoApproveResults: false,
            requireDoubleCheck: true,
            alertOnOutOfSpec: true,
            defaultSpecTolerance: 5,
            calibrationReminderDays: 30,
            maintenanceReminderDays: 90
        },
        notifications: {
            emailNotifications: true,
            smsNotifications: false,
            resultApprovalAlerts: true,
            qualityEventAlerts: true,
            instrumentAlerts: true,
            systemAlerts: true
        },
        integrations: {
            emailProvider: 'smtp',
            emailHost: '',
            emailPort: 587,
            emailUser: '',
            emailPassword: '',
            apiEnabled: false,
            apiKey: '',
            webhookUrl: ''
        }
    });
    const [loading, setLoading] = useState(false);
    const [saveStatus, setSaveStatus] = useState(null);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            const data = await settingsService.getSettings();
            if (data) {
                setSettings(data);
            }
        } catch (error) {
            console.error('Erro ao buscar configurações:', error);
            // Settings already have default values
        } finally {
            setLoading(false);
        }
    };

    const handleSaveSettings = async (section) => {
        try {
            setLoading(true);
            setSaveStatus(null);
            await settingsService.updateSettings(section, settings[section]);
            setSaveStatus({ type: 'success', message: 'Configurações salvas com sucesso!' });
            setTimeout(() => setSaveStatus(null), 3000);
        } catch (error) {
            console.error('Erro ao salvar configurações:', error);
            setSaveStatus({ type: 'error', message: 'Erro ao salvar configurações.' });
        } finally {
            setLoading(false);
        }
    };

    const handleExportSettings = async () => {
        try {
            const blob = await settingsService.exportSettings();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `lims-settings-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Erro ao exportar configurações:', error);
        }
    };

    const handleImportSettings = async (event) => {
        const file = event.target.files[0];
        if (file) {
            try {
                const text = await file.text();
                const importedSettings = JSON.parse(text);
                setSettings(importedSettings);
                setSaveStatus({ type: 'success', message: 'Configurações importadas com sucesso!' });
                setTimeout(() => setSaveStatus(null), 3000);
            } catch (error) {
                console.error('Erro ao importar configurações:', error);
                setSaveStatus({ type: 'error', message: 'Erro ao importar configurações.' });
            }
        }
    };

    const tabs = [
        { id: 'general', name: 'Geral', icon: SettingsIcon },
        { id: 'security', name: 'Segurança', icon: Shield },
        { id: 'quality', name: 'Qualidade', icon: CheckCircle },
        { id: 'notifications', name: 'Notificações', icon: Bell },
        { id: 'integrations', name: 'Integrações', icon: Globe },
    ];

    const renderGeneralSettings = () => (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Configurações Gerais do Sistema</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Nome do Sistema</label>
                        <input
                            type="text"
                            value={settings.general.systemName}
                            onChange={(e) => setSettings({
                                ...settings,
                                general: { ...settings.general, systemName: e.target.value }
                            })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Nome da Empresa</label>
                        <input
                            type="text"
                            value={settings.general.companyName}
                            onChange={(e) => setSettings({
                                ...settings,
                                general: { ...settings.general, companyName: e.target.value }
                            })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Fuso Horário</label>
                        <select
                            value={settings.general.timezone}
                            onChange={(e) => setSettings({
                                ...settings,
                                general: { ...settings.general, timezone: e.target.value }
                            })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        >
                            <option value="America/Sao_Paulo">America/São Paulo (GMT-3)</option>
                            <option value="America/Brasilia">America/Brasília (GMT-3)</option>
                            <option value="UTC">UTC</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Idioma</label>
                        <select
                            value={settings.general.language}
                            onChange={(e) => setSettings({
                                ...settings,
                                general: { ...settings.general, language: e.target.value }
                            })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        >
                            <option value="pt-BR">Português (Brasil)</option>
                            <option value="en-US">English (US)</option>
                            <option value="es-ES">Español</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Formato de Data</label>
                        <select
                            value={settings.general.dateFormat}
                            onChange={(e) => setSettings({
                                ...settings,
                                general: { ...settings.general, dateFormat: e.target.value }
                            })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        >
                            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Moeda</label>
                        <select
                            value={settings.general.currency}
                            onChange={(e) => setSettings({
                                ...settings,
                                general: { ...settings.general, currency: e.target.value }
                            })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        >
                            <option value="BRL">Real (R$)</option>
                            <option value="USD">Dólar ($)</option>
                            <option value="EUR">Euro (€)</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderSecuritySettings = () => (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Configurações de Segurança</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Comprimento Mínimo da Senha</label>
                        <input
                            type="number"
                            min="6"
                            max="20"
                            value={settings.security.passwordMinLength}
                            onChange={(e) => setSettings({
                                ...settings,
                                security: { ...settings.security, passwordMinLength: parseInt(e.target.value) }
                            })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Tentativas Máximas de Login</label>
                        <input
                            type="number"
                            min="3"
                            max="10"
                            value={settings.security.maxLoginAttempts}
                            onChange={(e) => setSettings({
                                ...settings,
                                security: { ...settings.security, maxLoginAttempts: parseInt(e.target.value) }
                            })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Timeout da Sessão (minutos)</label>
                        <input
                            type="number"
                            min="15"
                            max="480"
                            value={settings.security.sessionTimeout}
                            onChange={(e) => setSettings({
                                ...settings,
                                security: { ...settings.security, sessionTimeout: parseInt(e.target.value) }
                            })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Retenção de Logs de Auditoria (dias)</label>
                        <input
                            type="number"
                            min="30"
                            max="3650"
                            value={settings.security.auditLogRetention}
                            onChange={(e) => setSettings({
                                ...settings,
                                security: { ...settings.security, auditLogRetention: parseInt(e.target.value) }
                            })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        />
                    </div>
                    <div className="md:col-span-2">
                        <div className="space-y-3">
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="passwordRequireSpecialChars"
                                    checked={settings.security.passwordRequireSpecialChars}
                                    onChange={(e) => setSettings({
                                        ...settings,
                                        security: { ...settings.security, passwordRequireSpecialChars: e.target.checked }
                                    })}
                                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                />
                                <label htmlFor="passwordRequireSpecialChars" className="ml-2 text-sm text-gray-700">
                                    Exigir caracteres especiais na senha
                                </label>
                            </div>
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="passwordRequireNumbers"
                                    checked={settings.security.passwordRequireNumbers}
                                    onChange={(e) => setSettings({
                                        ...settings,
                                        security: { ...settings.security, passwordRequireNumbers: e.target.checked }
                                    })}
                                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                />
                                <label htmlFor="passwordRequireNumbers" className="ml-2 text-sm text-gray-700">
                                    Exigir números na senha
                                </label>
                            </div>
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="twoFactorEnabled"
                                    checked={settings.security.twoFactorEnabled}
                                    onChange={(e) => setSettings({
                                        ...settings,
                                        security: { ...settings.security, twoFactorEnabled: e.target.checked }
                                    })}
                                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                />
                                <label htmlFor="twoFactorEnabled" className="ml-2 text-sm text-gray-700">
                                    Habilitar autenticação de dois fatores
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderQualitySettings = () => (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Configurações de Controle de Qualidade</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Tolerância Padrão das Especificações (%)</label>
                        <input
                            type="number"
                            min="0"
                            max="20"
                            step="0.1"
                            value={settings.quality.defaultSpecTolerance}
                            onChange={(e) => setSettings({
                                ...settings,
                                quality: { ...settings.quality, defaultSpecTolerance: parseFloat(e.target.value) }
                            })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Lembrete de Calibração (dias)</label>
                        <input
                            type="number"
                            min="1"
                            max="365"
                            value={settings.quality.calibrationReminderDays}
                            onChange={(e) => setSettings({
                                ...settings,
                                quality: { ...settings.quality, calibrationReminderDays: parseInt(e.target.value) }
                            })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Lembrete de Manutenção (dias)</label>
                        <input
                            type="number"
                            min="1"
                            max="365"
                            value={settings.quality.maintenanceReminderDays}
                            onChange={(e) => setSettings({
                                ...settings,
                                quality: { ...settings.quality, maintenanceReminderDays: parseInt(e.target.value) }
                            })}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        />
                    </div>
                    <div className="md:col-span-2">
                        <div className="space-y-3">
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="autoApproveResults"
                                    checked={settings.quality.autoApproveResults}
                                    onChange={(e) => setSettings({
                                        ...settings,
                                        quality: { ...settings.quality, autoApproveResults: e.target.checked }
                                    })}
                                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                />
                                <label htmlFor="autoApproveResults" className="ml-2 text-sm text-gray-700">
                                    Aprovação automática de resultados dentro das especificações
                                </label>
                            </div>
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="requireDoubleCheck"
                                    checked={settings.quality.requireDoubleCheck}
                                    onChange={(e) => setSettings({
                                        ...settings,
                                        quality: { ...settings.quality, requireDoubleCheck: e.target.checked }
                                    })}
                                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                />
                                <label htmlFor="requireDoubleCheck" className="ml-2 text-sm text-gray-700">
                                    Exigir verificação dupla para resultados críticos
                                </label>
                            </div>
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="alertOnOutOfSpec"
                                    checked={settings.quality.alertOnOutOfSpec}
                                    onChange={(e) => setSettings({
                                        ...settings,
                                        quality: { ...settings.quality, alertOnOutOfSpec: e.target.checked }
                                    })}
                                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                />
                                <label htmlFor="alertOnOutOfSpec" className="ml-2 text-sm text-gray-700">
                                    Alertar quando resultados estiverem fora das especificações
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderNotificationSettings = () => (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Configurações de Notificações</h3>
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="text-sm font-medium text-gray-900">Notificações por Email</h4>
                            <p className="text-sm text-gray-500">Receber notificações por email</p>
                        </div>
                        <input
                            type="checkbox"
                            checked={settings.notifications.emailNotifications}
                            onChange={(e) => setSettings({
                                ...settings,
                                notifications: { ...settings.notifications, emailNotifications: e.target.checked }
                            })}
                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="text-sm font-medium text-gray-900">Notificações por SMS</h4>
                            <p className="text-sm text-gray-500">Receber notificações por SMS</p>
                        </div>
                        <input
                            type="checkbox"
                            checked={settings.notifications.smsNotifications}
                            onChange={(e) => setSettings({
                                ...settings,
                                notifications: { ...settings.notifications, smsNotifications: e.target.checked }
                            })}
                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="text-sm font-medium text-gray-900">Alertas de Aprovação de Resultados</h4>
                            <p className="text-sm text-gray-500">Notificar quando resultados precisarem de aprovação</p>
                        </div>
                        <input
                            type="checkbox"
                            checked={settings.notifications.resultApprovalAlerts}
                            onChange={(e) => setSettings({
                                ...settings,
                                notifications: { ...settings.notifications, resultApprovalAlerts: e.target.checked }
                            })}
                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="text-sm font-medium text-gray-900">Alertas de Eventos de Qualidade</h4>
                            <p className="text-sm text-gray-500">Notificar sobre novos eventos de qualidade</p>
                        </div>
                        <input
                            type="checkbox"
                            checked={settings.notifications.qualityEventAlerts}
                            onChange={(e) => setSettings({
                                ...settings,
                                notifications: { ...settings.notifications, qualityEventAlerts: e.target.checked }
                            })}
                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="text-sm font-medium text-gray-900">Alertas de Instrumentos</h4>
                            <p className="text-sm text-gray-500">Notificar sobre manutenção e calibração de instrumentos</p>
                        </div>
                        <input
                            type="checkbox"
                            checked={settings.notifications.instrumentAlerts}
                            onChange={(e) => setSettings({
                                ...settings,
                                notifications: { ...settings.notifications, instrumentAlerts: e.target.checked }
                            })}
                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="text-sm font-medium text-gray-900">Alertas do Sistema</h4>
                            <p className="text-sm text-gray-500">Notificar sobre eventos do sistema</p>
                        </div>
                        <input
                            type="checkbox"
                            checked={settings.notifications.systemAlerts}
                            onChange={(e) => setSettings({
                                ...settings,
                                notifications: { ...settings.notifications, systemAlerts: e.target.checked }
                            })}
                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                    </div>
                </div>
            </div>
        </div>
    );

    const renderIntegrationSettings = () => (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Configurações de Integração</h3>
                <div className="space-y-6">
                    <div>
                        <h4 className="text-md font-medium text-gray-900 mb-3">Configuração de Email</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Provedor</label>
                                <select
                                    value={settings.integrations.emailProvider}
                                    onChange={(e) => setSettings({
                                        ...settings,
                                        integrations: { ...settings.integrations, emailProvider: e.target.value }
                                    })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                >
                                    <option value="smtp">SMTP</option>
                                    <option value="gmail">Gmail</option>
                                    <option value="outlook">Outlook</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Host</label>
                                <input
                                    type="text"
                                    value={settings.integrations.emailHost}
                                    onChange={(e) => setSettings({
                                        ...settings,
                                        integrations: { ...settings.integrations, emailHost: e.target.value }
                                    })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                    placeholder="smtp.gmail.com"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Porta</label>
                                <input
                                    type="number"
                                    value={settings.integrations.emailPort}
                                    onChange={(e) => setSettings({
                                        ...settings,
                                        integrations: { ...settings.integrations, emailPort: parseInt(e.target.value) }
                                    })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Usuário</label>
                                <input
                                    type="email"
                                    value={settings.integrations.emailUser}
                                    onChange={(e) => setSettings({
                                        ...settings,
                                        integrations: { ...settings.integrations, emailUser: e.target.value }
                                    })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700">Senha</label>
                                <input
                                    type="password"
                                    value={settings.integrations.emailPassword}
                                    onChange={(e) => setSettings({
                                        ...settings,
                                        integrations: { ...settings.integrations, emailPassword: e.target.value }
                                    })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-md font-medium text-gray-900 mb-3">API e Webhooks</h4>
                        <div className="space-y-4">
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="apiEnabled"
                                    checked={settings.integrations.apiEnabled}
                                    onChange={(e) => setSettings({
                                        ...settings,
                                        integrations: { ...settings.integrations, apiEnabled: e.target.checked }
                                    })}
                                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                />
                                <label htmlFor="apiEnabled" className="ml-2 text-sm text-gray-700">
                                    Habilitar API externa
                                </label>
                            </div>
                            {settings.integrations.apiEnabled && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Chave da API</label>
                                    <div className="mt-1 flex">
                                        <input
                                            type="text"
                                            value={settings.integrations.apiKey}
                                            onChange={(e) => setSettings({
                                                ...settings,
                                                integrations: { ...settings.integrations, apiKey: e.target.value }
                                            })}
                                            className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:ring-primary-500 focus:border-primary-500"
                                            placeholder="Gerar chave automaticamente"
                                        />
                                        <button
                                            onClick={() => setSettings({
                                                ...settings,
                                                integrations: { ...settings.integrations, apiKey: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15) }
                                            })}
                                            className="px-3 py-2 border border-l-0 border-gray-300 bg-gray-50 rounded-r-md hover:bg-gray-100"
                                        >
                                            <RefreshCw className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">URL do Webhook</label>
                                <input
                                    type="url"
                                    value={settings.integrations.webhookUrl}
                                    onChange={(e) => setSettings({
                                        ...settings,
                                        integrations: { ...settings.integrations, webhookUrl: e.target.value }
                                    })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                    placeholder="https://example.com/webhook"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
                    <p className="text-gray-600">Configurações gerais do sistema LIMS</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleExportSettings}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 bg-white rounded-md hover:bg-gray-50"
                    >
                        <Download className="w-4 h-4 mr-2" />
                        Exportar
                    </button>
                    <label className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 bg-white rounded-md hover:bg-gray-50 cursor-pointer">
                        <Upload className="w-4 h-4 mr-2" />
                        Importar
                        <input
                            type="file"
                            accept=".json"
                            onChange={handleImportSettings}
                            className="hidden"
                        />
                    </label>
                </div>
            </div>

            {/* Save Status */}
            {saveStatus && (
                <div className={`p-4 rounded-md ${saveStatus.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                    <div className="flex">
                        {saveStatus.type === 'success' ? (
                            <CheckCircle className="w-5 h-5 text-green-400" />
                        ) : (
                            <XCircle className="w-5 h-5 text-red-400" />
                        )}
                        <p className={`ml-3 text-sm ${saveStatus.type === 'success' ? 'text-green-800' : 'text-red-800'}`}>
                            {saveStatus.message}
                        </p>
                    </div>
                </div>
            )}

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
                    {activeTab === 'general' && renderGeneralSettings()}
                    {activeTab === 'security' && renderSecuritySettings()}
                    {activeTab === 'quality' && renderQualitySettings()}
                    {activeTab === 'notifications' && renderNotificationSettings()}
                    {activeTab === 'integrations' && renderIntegrationSettings()}

                    {/* Save Button */}
                    <div className="mt-6 pt-6 border-t border-gray-200">
                        <div className="flex justify-end">
                            <button
                                onClick={() => handleSaveSettings(activeTab)}
                                disabled={loading}
                                className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                                ) : (
                                    <Save className="w-4 h-4 mr-2" />
                                )}
                                Salvar Configurações
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;