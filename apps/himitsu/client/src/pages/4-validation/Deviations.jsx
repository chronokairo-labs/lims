import { useState } from 'react';
import { AlertCircle, Plus, CheckCircle, Clock, AlertTriangle, FileText, Search } from 'lucide-react';
import { toast } from 'react-toastify';

const Deviations = () => {
  // Lista de desvios
  const [deviations, setDeviations] = useState([]);
  
  // Novo desvio
  const [newDeviation, setNewDeviation] = useState({
    number: '',
    date: new Date().toISOString().split('T')[0],
    type: 'process', // process, quality, equipment, documentation
    classification: 'minor', // critical, major, minor
    area: '',
    description: '',
    immediateAction: '',
    reportedBy: '',
  });

  // Desvio selecionado para investigação
  const [selectedDeviation, setSelectedDeviation] = useState(null);

  // Dados da investigação
  const [investigation, setInvestigation] = useState({
    ishikawa: {
      method: '',
      machine: '',
      material: '',
      manpower: '',
      measurement: '',
      environment: '',
    },
    rootCause: '',
    correctiveAction: '',
    preventiveAction: '',
    responsible: '',
    deadline: '',
    effectiveness: '',
    effectivenessDate: '',
    status: 'open', // open, in_progress, closed, verified
  });

  const deviationTypes = [
    { value: 'process', label: 'Processo' },
    { value: 'quality', label: 'Qualidade' },
    { value: 'equipment', label: 'Equipamento' },
    { value: 'documentation', label: 'Documentação' },
    { value: 'supplier', label: 'Fornecedor' },
    { value: 'storage', label: 'Armazenamento' },
  ];

  const classifications = [
    { value: 'critical', label: 'Crítico', color: 'bg-red-500', description: 'Impacto na segurança do paciente ou qualidade do produto' },
    { value: 'major', label: 'Maior', color: 'bg-amber-500', description: 'Desvio significativo de procedimentos ou especificações' },
    { value: 'minor', label: 'Menor', color: 'bg-blue-500', description: 'Desvio de menor impacto, sem risco direto à qualidade' },
  ];

  const statusColors = {
    open: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    in_progress: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    closed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    verified: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  };

  const statusLabels = {
    open: 'Aberto',
    in_progress: 'Em Andamento',
    closed: 'Fechado',
    verified: 'Verificado',
  };

  const registerDeviation = () => {
    if (!newDeviation.number || !newDeviation.description) {
      toast.error('Preencha o número e descrição do desvio');
      return;
    }

    const deviation = {
      ...newDeviation,
      id: Date.now(),
      status: 'open',
      createdAt: new Date().toISOString(),
      investigation: null,
    };

    setDeviations([deviation, ...deviations]);
    setNewDeviation({
      number: '',
      date: new Date().toISOString().split('T')[0],
      type: 'process',
      classification: 'minor',
      area: '',
      description: '',
      immediateAction: '',
      reportedBy: '',
    });

    toast.success('Desvio registrado com sucesso');
  };

  const startInvestigation = (deviation) => {
    setSelectedDeviation(deviation);
    setInvestigation({
      ishikawa: {
        method: '',
        machine: '',
        material: '',
        manpower: '',
        measurement: '',
        environment: '',
      },
      rootCause: '',
      correctiveAction: '',
      preventiveAction: '',
      responsible: '',
      deadline: '',
      effectiveness: '',
      effectivenessDate: '',
      status: 'in_progress',
    });
  };

  const saveInvestigation = () => {
    if (!investigation.rootCause || !investigation.correctiveAction) {
      toast.error('Informe a causa raiz e ação corretiva');
      return;
    }

    const updatedDeviations = deviations.map(d => {
      if (d.id === selectedDeviation.id) {
        return {
          ...d,
          status: investigation.status,
          investigation: { ...investigation },
        };
      }
      return d;
    });

    setDeviations(updatedDeviations);
    setSelectedDeviation(null);
    toast.success('Investigação salva');
  };

  const getClassificationBadge = (classification) => {
    const config = classifications.find(c => c.value === classification);
    return (
      <span className={`px-2 py-1 rounded text-xs font-medium text-white ${config?.color}`}>
        {config?.label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="lab-page-title">
            <AlertCircle className="w-6 h-6 text-amber-500" />
            Desvios e CAPA
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Registro e investigação de não-conformidades
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span>{deviations.filter(d => d.status === 'open').length} Abertos</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500" />
            <span>{deviations.filter(d => d.status === 'in_progress').length} Em Andamento</span>
          </div>
        </div>
      </div>

      {/* Registro de Novo Desvio */}
      {!selectedDeviation && (
        <div className="lab-card">
          <h2 className="lab-section-title">Registrar Novo Desvio</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="lab-label">Nº Desvio</label>
              <input
                type="text"
                value={newDeviation.number}
                onChange={(e) => setNewDeviation({ ...newDeviation, number: e.target.value })}
                placeholder="DEV-2026-001"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Data</label>
              <input
                type="date"
                value={newDeviation.date}
                onChange={(e) => setNewDeviation({ ...newDeviation, date: e.target.value })}
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Tipo</label>
              <select
                value={newDeviation.type}
                onChange={(e) => setNewDeviation({ ...newDeviation, type: e.target.value })}
                className="lab-input"
              >
                {deviationTypes.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="lab-label">Classificação</label>
              <select
                value={newDeviation.classification}
                onChange={(e) => setNewDeviation({ ...newDeviation, classification: e.target.value })}
                className="lab-input"
              >
                {classifications.map(c => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="lab-label">Área/Setor</label>
              <input
                type="text"
                value={newDeviation.area}
                onChange={(e) => setNewDeviation({ ...newDeviation, area: e.target.value })}
                placeholder="Ex: Controle de Qualidade"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Reportado por</label>
              <input
                type="text"
                value={newDeviation.reportedBy}
                onChange={(e) => setNewDeviation({ ...newDeviation, reportedBy: e.target.value })}
                placeholder="Nome do colaborador"
                className="lab-input"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="lab-label">Descrição do Desvio</label>
            <textarea
              value={newDeviation.description}
              onChange={(e) => setNewDeviation({ ...newDeviation, description: e.target.value })}
              rows={3}
              placeholder="Descreva o desvio identificado em detalhes..."
              className="lab-input"
            />
          </div>

          <div className="mb-4">
            <label className="lab-label">Ação Imediata (se aplicável)</label>
            <textarea
              value={newDeviation.immediateAction}
              onChange={(e) => setNewDeviation({ ...newDeviation, immediateAction: e.target.value })}
              rows={2}
              placeholder="Descreva ações tomadas imediatamente..."
              className="lab-input"
            />
          </div>

          {/* Classificação Info */}
          <div className="p-4 rounded-lg bg-[var(--bg-secondary)] mb-4">
            <h3 className="font-medium mb-2">Critérios de Classificação</h3>
            <div className="space-y-2 text-sm">
              {classifications.map(c => (
                <div key={c.value} className="flex items-start gap-2">
                  <span className={`w-3 h-3 rounded-full ${c.color} mt-1`} />
                  <div>
                    <strong>{c.label}:</strong> {c.description}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={registerDeviation}
            className="lab-btn-primary w-full flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Registrar Desvio
          </button>
        </div>
      )}

      {/* Investigação de Desvio */}
      {selectedDeviation && (
        <div className="lab-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="lab-section-title mb-0">
              Investigação: {selectedDeviation.number}
            </h2>
            <button
              onClick={() => setSelectedDeviation(null)}
              className="text-sm text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
            >
              ← Voltar
            </button>
          </div>

          {/* Info do desvio */}
          <div className="p-4 rounded-lg bg-[var(--bg-secondary)] mb-6">
            <div className="flex items-center gap-4 mb-2">
              {getClassificationBadge(selectedDeviation.classification)}
              <span className="text-sm text-[var(--text-tertiary)]">{selectedDeviation.date}</span>
            </div>
            <p className="text-sm">{selectedDeviation.description}</p>
          </div>

          {/* Diagrama de Ishikawa (6M) */}
          <div className="mb-6">
            <h3 className="font-medium mb-4 flex items-center gap-2">
              <Search className="w-4 h-4" />
              Diagrama de Ishikawa (6M)
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <label className="lab-label">Método</label>
                <textarea
                  value={investigation.ishikawa.method}
                  onChange={(e) => setInvestigation({
                    ...investigation,
                    ishikawa: { ...investigation.ishikawa, method: e.target.value }
                  })}
                  rows={2}
                  placeholder="Procedimentos, instruções..."
                  className="lab-input text-sm"
                />
              </div>
              <div>
                <label className="lab-label">Máquina</label>
                <textarea
                  value={investigation.ishikawa.machine}
                  onChange={(e) => setInvestigation({
                    ...investigation,
                    ishikawa: { ...investigation.ishikawa, machine: e.target.value }
                  })}
                  rows={2}
                  placeholder="Equipamentos, ferramentas..."
                  className="lab-input text-sm"
                />
              </div>
              <div>
                <label className="lab-label">Material</label>
                <textarea
                  value={investigation.ishikawa.material}
                  onChange={(e) => setInvestigation({
                    ...investigation,
                    ishikawa: { ...investigation.ishikawa, material: e.target.value }
                  })}
                  rows={2}
                  placeholder="Matérias-primas, insumos..."
                  className="lab-input text-sm"
                />
              </div>
              <div>
                <label className="lab-label">Mão de Obra</label>
                <textarea
                  value={investigation.ishikawa.manpower}
                  onChange={(e) => setInvestigation({
                    ...investigation,
                    ishikawa: { ...investigation.ishikawa, manpower: e.target.value }
                  })}
                  rows={2}
                  placeholder="Treinamento, competência..."
                  className="lab-input text-sm"
                />
              </div>
              <div>
                <label className="lab-label">Medição</label>
                <textarea
                  value={investigation.ishikawa.measurement}
                  onChange={(e) => setInvestigation({
                    ...investigation,
                    ishikawa: { ...investigation.ishikawa, measurement: e.target.value }
                  })}
                  rows={2}
                  placeholder="Calibração, padrões..."
                  className="lab-input text-sm"
                />
              </div>
              <div>
                <label className="lab-label">Meio Ambiente</label>
                <textarea
                  value={investigation.ishikawa.environment}
                  onChange={(e) => setInvestigation({
                    ...investigation,
                    ishikawa: { ...investigation.ishikawa, environment: e.target.value }
                  })}
                  rows={2}
                  placeholder="Temperatura, umidade..."
                  className="lab-input text-sm"
                />
              </div>
            </div>
          </div>

          {/* Causa Raiz */}
          <div className="mb-6">
            <label className="lab-label">Causa Raiz</label>
            <textarea
              value={investigation.rootCause}
              onChange={(e) => setInvestigation({ ...investigation, rootCause: e.target.value })}
              rows={2}
              placeholder="Identifique a causa raiz do desvio..."
              className="lab-input"
            />
          </div>

          {/* CAPA */}
          <div className="p-4 rounded-lg border-2 border-[var(--color-purple)] mb-6">
            <h3 className="font-medium mb-4">CAPA - Ações Corretivas e Preventivas</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="lab-label">Ação Corretiva</label>
                <textarea
                  value={investigation.correctiveAction}
                  onChange={(e) => setInvestigation({ ...investigation, correctiveAction: e.target.value })}
                  rows={3}
                  placeholder="Ação para corrigir o problema atual..."
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">Ação Preventiva</label>
                <textarea
                  value={investigation.preventiveAction}
                  onChange={(e) => setInvestigation({ ...investigation, preventiveAction: e.target.value })}
                  rows={3}
                  placeholder="Ação para prevenir recorrência..."
                  className="lab-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="lab-label">Responsável</label>
                <input
                  type="text"
                  value={investigation.responsible}
                  onChange={(e) => setInvestigation({ ...investigation, responsible: e.target.value })}
                  placeholder="Nome do responsável"
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">Prazo</label>
                <input
                  type="date"
                  value={investigation.deadline}
                  onChange={(e) => setInvestigation({ ...investigation, deadline: e.target.value })}
                  className="lab-input"
                />
              </div>
            </div>
          </div>

          {/* Verificação de Eficácia */}
          <div className="mb-6">
            <label className="lab-label">Verificação de Eficácia</label>
            <textarea
              value={investigation.effectiveness}
              onChange={(e) => setInvestigation({ ...investigation, effectiveness: e.target.value })}
              rows={2}
              placeholder="Como será verificada a eficácia das ações..."
              className="lab-input"
            />
            <div className="mt-2">
              <label className="lab-label">Data de Verificação</label>
              <input
                type="date"
                value={investigation.effectivenessDate}
                onChange={(e) => setInvestigation({ ...investigation, effectivenessDate: e.target.value })}
                className="lab-input w-48"
              />
            </div>
          </div>

          {/* Status */}
          <div className="mb-6">
            <label className="lab-label">Status da Investigação</label>
            <div className="flex gap-2 mt-2">
              {Object.entries(statusLabels).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setInvestigation({ ...investigation, status: key })}
                  className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                    investigation.status === key
                      ? statusColors[key]
                      : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={saveInvestigation}
            className="lab-btn-primary w-full flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-4 h-4" />
            Salvar Investigação
          </button>
        </div>
      )}

      {/* Lista de Desvios */}
      {!selectedDeviation && deviations.length > 0 && (
        <div className="lab-card">
          <h2 className="lab-section-title">Desvios Registrados</h2>
          
          <div className="space-y-3">
            {deviations.map(deviation => (
              <div
                key={deviation.id}
                className="p-4 rounded-lg border border-[var(--border-light)] hover:border-[var(--color-purple)] transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="font-medium">{deviation.number}</span>
                    {getClassificationBadge(deviation.classification)}
                    <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[deviation.status]}`}>
                      {statusLabels[deviation.status]}
                    </span>
                  </div>
                  <span className="text-sm text-[var(--text-tertiary)]">{deviation.date}</span>
                </div>
                <p className="text-sm text-[var(--text-secondary)] mb-3 line-clamp-2">{deviation.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[var(--text-tertiary)]">
                    {deviation.area} • {deviationTypes.find(t => t.value === deviation.type)?.label}
                  </span>
                  <button
                    onClick={() => startInvestigation(deviation)}
                    className="text-sm text-[var(--color-purple)] hover:underline flex items-center gap-1"
                  >
                    <Search className="w-3 h-3" />
                    {deviation.investigation ? 'Ver Investigação' : 'Investigar'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!selectedDeviation && deviations.length === 0 && (
        <div className="lab-card text-center py-12">
          <AlertCircle className="w-12 h-12 mx-auto text-[var(--text-tertiary)] mb-4" />
          <h3 className="text-lg font-medium mb-2">Nenhum desvio registrado</h3>
          <p className="text-[var(--text-tertiary)]">
            Registre desvios para iniciar o processo de investigação CAPA
          </p>
        </div>
      )}
    </div>
  );
};

export default Deviations;
