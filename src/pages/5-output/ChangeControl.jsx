import { useState } from 'react';
import { ClipboardList, Plus, Trash2, Edit3, CheckCircle, Clock, AlertTriangle, X, Search, ArrowRight, FileText, Users } from 'lucide-react';
import { toast } from 'react-toastify';

const ChangeControl = () => {
  // Lista de controles de mudança
  const [changes, setChanges] = useState([]);
  
  // Filtros
  const [filter, setFilter] = useState({
    search: '',
    status: 'all',
    type: 'all',
  });

  // Formulário
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    title: '',
    type: 'process', // process, document, equipment, system, other
    priority: 'medium', // low, medium, high, critical
    requestor: '',
    department: '',
    requestDate: new Date().toISOString().split('T')[0],
    description: '',
    justification: '',
    impactAssessment: {
      quality: false,
      safety: false,
      regulatory: false,
      documentation: false,
      training: false,
      validation: false,
    },
    riskLevel: 'low', // low, medium, high
    plannedDate: '',
    approvers: '',
    status: 'pending', // pending, review, approved, implemented, closed, rejected
    comments: '',
  });

  const statusConfig = {
    pending: { label: 'Pendente', color: 'bg-gray-500', textColor: 'text-gray-600' },
    review: { label: 'Em Análise', color: 'bg-amber-500', textColor: 'text-amber-600' },
    approved: { label: 'Aprovado', color: 'bg-blue-500', textColor: 'text-blue-600' },
    implemented: { label: 'Implementado', color: 'bg-green-500', textColor: 'text-green-600' },
    closed: { label: 'Encerrado', color: 'bg-emerald-500', textColor: 'text-emerald-600' },
    rejected: { label: 'Rejeitado', color: 'bg-red-500', textColor: 'text-red-600' },
  };

  const typeConfig = {
    process: { label: 'Processo', color: 'text-blue-500' },
    document: { label: 'Documento', color: 'text-purple-500' },
    equipment: { label: 'Equipamento', color: 'text-cyan-500' },
    system: { label: 'Sistema', color: 'text-amber-500' },
    other: { label: 'Outro', color: 'text-gray-500' },
  };

  const priorityConfig = {
    low: { label: 'Baixa', color: 'bg-green-100 text-green-800' },
    medium: { label: 'Média', color: 'bg-amber-100 text-amber-800' },
    high: { label: 'Alta', color: 'bg-orange-100 text-orange-800' },
    critical: { label: 'Crítica', color: 'bg-red-100 text-red-800' },
  };

  const departments = [
    'Controle de Qualidade',
    'Garantia da Qualidade',
    'Produção',
    'P&D',
    'Engenharia',
    'TI',
    'Assuntos Regulatórios',
    'Almoxarifado',
    'Manutenção',
  ];

  const resetForm = () => {
    setFormData({
      code: '',
      title: '',
      type: 'process',
      priority: 'medium',
      requestor: '',
      department: '',
      requestDate: new Date().toISOString().split('T')[0],
      description: '',
      justification: '',
      impactAssessment: {
        quality: false,
        safety: false,
        regulatory: false,
        documentation: false,
        training: false,
        validation: false,
      },
      riskLevel: 'low',
      plannedDate: '',
      approvers: '',
      status: 'pending',
      comments: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const generateCode = () => {
    const year = new Date().getFullYear();
    const count = changes.filter(c => c.code.includes(year)).length + 1;
    return `CM-${year}-${String(count).padStart(3, '0')}`;
  };

  const handleSubmit = () => {
    if (!formData.title || !formData.description) {
      toast.error('Preencha título e descrição');
      return;
    }

    const code = formData.code || generateCode();

    if (editingId) {
      setChanges(changes.map(change => {
        if (change.id === editingId) {
          return {
            ...change,
            ...formData,
            code,
            updatedAt: new Date().toISOString(),
          };
        }
        return change;
      }));
      toast.success('Controle de mudança atualizado');
    } else {
      const newChange = {
        ...formData,
        code,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        history: [{
          date: new Date().toISOString(),
          action: 'Criado',
          user: formData.requestor,
        }],
      };
      setChanges([newChange, ...changes]);
      toast.success('Controle de mudança registrado');
    }

    resetForm();
  };

  const editChange = (change) => {
    setFormData({
      code: change.code,
      title: change.title,
      type: change.type,
      priority: change.priority,
      requestor: change.requestor,
      department: change.department,
      requestDate: change.requestDate,
      description: change.description,
      justification: change.justification,
      impactAssessment: change.impactAssessment || {
        quality: false,
        safety: false,
        regulatory: false,
        documentation: false,
        training: false,
        validation: false,
      },
      riskLevel: change.riskLevel || 'low',
      plannedDate: change.plannedDate,
      approvers: change.approvers,
      status: change.status,
      comments: change.comments,
    });
    setEditingId(change.id);
    setShowForm(true);
  };

  const deleteChange = (id) => {
    setChanges(changes.filter(change => change.id !== id));
    toast.success('Controle de mudança removido');
  };

  const updateStatus = (id, newStatus) => {
    setChanges(changes.map(change => {
      if (change.id === id) {
        const history = [...(change.history || []), {
          date: new Date().toISOString(),
          action: `Status alterado para ${statusConfig[newStatus].label}`,
          user: 'Sistema',
        }];
        return { ...change, status: newStatus, history, updatedAt: new Date().toISOString() };
      }
      return change;
    }));
    toast.success('Status atualizado');
  };

  const toggleImpact = (field) => {
    setFormData({
      ...formData,
      impactAssessment: {
        ...formData.impactAssessment,
        [field]: !formData.impactAssessment[field],
      },
    });
  };

  // Filtros
  const filteredChanges = changes.filter(change => {
    const matchSearch = change.code.toLowerCase().includes(filter.search.toLowerCase()) ||
                       change.title.toLowerCase().includes(filter.search.toLowerCase());
    const matchStatus = filter.status === 'all' || change.status === filter.status;
    const matchType = filter.type === 'all' || change.type === filter.type;
    return matchSearch && matchStatus && matchType;
  });

  // Stats
  const stats = {
    total: changes.length,
    pending: changes.filter(c => c.status === 'pending' || c.status === 'review').length,
    approved: changes.filter(c => c.status === 'approved').length,
    implemented: changes.filter(c => c.status === 'implemented' || c.status === 'closed').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="lab-page-title">
            <ClipboardList className="w-6 h-6 text-teal-500" />
            Controle de Mudanças
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Gestão de alterações em processos, documentos e sistemas
          </p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="lab-btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Nova Mudança
          </button>
        )}
      </div>

      {/* Stats */}
      {!showForm && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="lab-card p-4 text-center">
            <ClipboardList className="w-6 h-6 mx-auto mb-2 text-teal-500" />
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-xs text-[var(--text-tertiary)]">Total</p>
          </div>
          <div className="lab-card p-4 text-center">
            <Clock className="w-6 h-6 mx-auto mb-2 text-amber-500" />
            <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
            <p className="text-xs text-[var(--text-tertiary)]">Em Andamento</p>
          </div>
          <div className="lab-card p-4 text-center">
            <CheckCircle className="w-6 h-6 mx-auto mb-2 text-blue-500" />
            <p className="text-2xl font-bold text-blue-600">{stats.approved}</p>
            <p className="text-xs text-[var(--text-tertiary)]">Aprovados</p>
          </div>
          <div className="lab-card p-4 text-center">
            <ArrowRight className="w-6 h-6 mx-auto mb-2 text-green-500" />
            <p className="text-2xl font-bold text-green-600">{stats.implemented}</p>
            <p className="text-xs text-[var(--text-tertiary)]">Implementados</p>
          </div>
        </div>
      )}

      {/* Formulário */}
      {showForm && (
        <div className="lab-card">
          <h2 className="lab-section-title">
            {editingId ? 'Editar Controle de Mudança' : 'Novo Controle de Mudança'}
          </h2>
          
          {/* Identificação */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div>
              <label className="lab-label">Código</label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                placeholder="Auto-gerado"
                className="lab-input"
                disabled={!editingId}
              />
            </div>
            <div className="md:col-span-2">
              <label className="lab-label">Título *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Descrição breve da mudança"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Tipo</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="lab-input"
              >
                {Object.entries(typeConfig).map(([key, value]) => (
                  <option key={key} value={key}>{value.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div>
              <label className="lab-label">Solicitante</label>
              <input
                type="text"
                value={formData.requestor}
                onChange={(e) => setFormData({ ...formData, requestor: e.target.value })}
                placeholder="Nome"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Departamento</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="lab-input"
              >
                <option value="">Selecione</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="lab-label">Prioridade</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="lab-input"
              >
                {Object.entries(priorityConfig).map(([key, value]) => (
                  <option key={key} value={key}>{value.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="lab-label">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="lab-input"
              >
                {Object.entries(statusConfig).map(([key, value]) => (
                  <option key={key} value={key}>{value.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="lab-label">Data Solicitação</label>
              <input
                type="date"
                value={formData.requestDate}
                onChange={(e) => setFormData({ ...formData, requestDate: e.target.value })}
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Data Planejada</label>
              <input
                type="date"
                value={formData.plannedDate}
                onChange={(e) => setFormData({ ...formData, plannedDate: e.target.value })}
                className="lab-input"
              />
            </div>
          </div>

          {/* Descrição */}
          <div className="space-y-4 mb-6">
            <div>
              <label className="lab-label">Descrição da Mudança *</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Descreva detalhadamente a mudança proposta..."
                className="lab-input"
                rows={3}
              />
            </div>
            <div>
              <label className="lab-label">Justificativa</label>
              <textarea
                value={formData.justification}
                onChange={(e) => setFormData({ ...formData, justification: e.target.value })}
                placeholder="Razão pela qual a mudança é necessária..."
                className="lab-input"
                rows={2}
              />
            </div>
          </div>

          {/* Avaliação de Impacto */}
          <div className="p-4 rounded-lg bg-[var(--bg-secondary)] mb-6">
            <h3 className="font-medium mb-4">Avaliação de Impacto</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { key: 'quality', label: 'Qualidade do Produto' },
                { key: 'safety', label: 'Segurança' },
                { key: 'regulatory', label: 'Regulatório' },
                { key: 'documentation', label: 'Documentação' },
                { key: 'training', label: 'Treinamento' },
                { key: 'validation', label: 'Validação' },
              ].map(item => (
                <label key={item.key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.impactAssessment[item.key]}
                    onChange={() => toggleImpact(item.key)}
                    className="w-4 h-4 rounded border-[var(--border-medium)]"
                  />
                  <span className="text-sm">{item.label}</span>
                </label>
              ))}
            </div>
            
            <div className="mt-4">
              <label className="lab-label">Nível de Risco</label>
              <div className="flex gap-4 mt-2">
                {['low', 'medium', 'high'].map(level => (
                  <label key={level} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="riskLevel"
                      checked={formData.riskLevel === level}
                      onChange={() => setFormData({ ...formData, riskLevel: level })}
                      className="w-4 h-4"
                    />
                    <span className={`text-sm ${
                      level === 'low' ? 'text-green-600' : 
                      level === 'medium' ? 'text-amber-600' : 'text-red-600'
                    }`}>
                      {level === 'low' ? 'Baixo' : level === 'medium' ? 'Médio' : 'Alto'}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Aprovadores */}
          <div className="mb-6">
            <label className="lab-label flex items-center gap-2">
              <Users className="w-4 h-4" />
              Aprovadores
            </label>
            <textarea
              value={formData.approvers}
              onChange={(e) => setFormData({ ...formData, approvers: e.target.value })}
              placeholder="Liste os aprovadores necessários..."
              className="lab-input"
              rows={2}
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSubmit}
              className="lab-btn-primary flex items-center gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              {editingId ? 'Atualizar' : 'Registrar Mudança'}
            </button>
            <button
              onClick={resetForm}
              className="lab-btn-secondary"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Filtros e Lista */}
      {!showForm && changes.length > 0 && (
        <div className="lab-card">
          {/* Filtros */}
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
              <input
                type="text"
                value={filter.search}
                onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                placeholder="Buscar..."
                className="lab-input pl-10"
              />
            </div>
            <select
              value={filter.status}
              onChange={(e) => setFilter({ ...filter, status: e.target.value })}
              className="lab-input w-40"
            >
              <option value="all">Todos Status</option>
              {Object.entries(statusConfig).map(([key, value]) => (
                <option key={key} value={key}>{value.label}</option>
              ))}
            </select>
            <select
              value={filter.type}
              onChange={(e) => setFilter({ ...filter, type: e.target.value })}
              className="lab-input w-40"
            >
              <option value="all">Todos Tipos</option>
              {Object.entries(typeConfig).map(([key, value]) => (
                <option key={key} value={key}>{value.label}</option>
              ))}
            </select>
          </div>

          {/* Lista */}
          <div className="space-y-3">
            {filteredChanges.map(change => (
              <div
                key={change.id}
                className="p-4 rounded-lg border border-[var(--border-light)] hover:border-[var(--color-purple)] transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className={`w-3 h-3 rounded-full ${statusConfig[change.status].color}`} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-medium">{change.code}</span>
                        <span className={`px-2 py-0.5 rounded text-xs ${priorityConfig[change.priority].color}`}>
                          {priorityConfig[change.priority].label}
                        </span>
                        <span className={`text-xs ${typeConfig[change.type].color}`}>
                          {typeConfig[change.type].label}
                        </span>
                      </div>
                      <p className="font-medium">{change.title}</p>
                      <p className="text-xs text-[var(--text-tertiary)]">
                        {change.department} • {change.requestDate}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${statusConfig[change.status].textColor} bg-[var(--bg-secondary)]`}>
                      {statusConfig[change.status].label}
                    </span>
                    <button
                      onClick={() => editChange(change)}
                      className="p-1 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteChange(change.id)}
                      className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!showForm && changes.length === 0 && (
        <div className="lab-card text-center py-12">
          <ClipboardList className="w-12 h-12 mx-auto text-[var(--text-tertiary)] mb-4" />
          <h3 className="text-lg font-medium mb-2">Nenhum controle de mudança</h3>
          <p className="text-[var(--text-tertiary)] mb-4">
            Registre alterações em processos, documentos e sistemas
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="lab-btn-primary mx-auto"
          >
            Registrar Primeira Mudança
          </button>
        </div>
      )}

      {/* Workflow Reference */}
      {!showForm && (
        <div className="lab-card">
          <h2 className="lab-section-title">Fluxo de Controle de Mudanças</h2>
          
          <div className="flex items-center justify-between gap-4 overflow-x-auto py-4">
            {['Solicitação', 'Análise', 'Aprovação', 'Implementação', 'Encerramento'].map((step, idx) => (
              <div key={step} className="flex items-center">
                <div className="text-center">
                  <div className="w-10 h-10 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center mx-auto mb-2">
                    <span className="font-bold text-[var(--text-secondary)]">{idx + 1}</span>
                  </div>
                  <p className="text-xs font-medium">{step}</p>
                </div>
                {idx < 4 && (
                  <ArrowRight className="w-5 h-5 mx-4 text-[var(--text-tertiary)]" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ChangeControl;
