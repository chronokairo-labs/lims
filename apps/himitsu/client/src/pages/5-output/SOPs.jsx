import { useState } from 'react';
import { BookOpen, Plus, Trash2, Edit3, CheckCircle, Clock, FileText, Search, AlertTriangle, Users, Eye } from 'lucide-react';
import { toast } from 'react-toastify';

const SOPs = () => {
  // Lista de POPs
  const [sops, setSOPs] = useState([]);
  
  // Filtros
  const [filter, setFilter] = useState({
    search: '',
    status: 'all',
    area: 'all',
  });

  // Novo/Editar POP
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    title: '',
    area: '',
    version: '01',
    author: '',
    reviewer: '',
    approver: '',
    effectiveDate: '',
    reviewDate: '',
    objective: '',
    scope: '',
    responsibilities: '',
    definitions: '',
    procedure: '',
    references: '',
    annexes: '',
    changeHistory: '',
    status: 'draft', // draft, review, approved, obsolete
  });

  const statusConfig = {
    draft: { label: 'Rascunho', color: 'bg-gray-500', textColor: 'text-gray-600', icon: Edit3 },
    review: { label: 'Em Revisão', color: 'bg-amber-500', textColor: 'text-amber-600', icon: Clock },
    approved: { label: 'Aprovado', color: 'bg-green-500', textColor: 'text-green-600', icon: CheckCircle },
    obsolete: { label: 'Obsoleto', color: 'bg-red-500', textColor: 'text-red-600', icon: AlertTriangle },
  };

  const areas = [
    'Controle de Qualidade',
    'Garantia da Qualidade',
    'Produção',
    'Almoxarifado',
    'Assuntos Regulatórios',
    'Laboratório',
    'Manutenção',
    'Geral',
  ];

  const resetForm = () => {
    setFormData({
      code: '',
      title: '',
      area: '',
      version: '01',
      author: '',
      reviewer: '',
      approver: '',
      effectiveDate: '',
      reviewDate: '',
      objective: '',
      scope: '',
      responsibilities: '',
      definitions: '',
      procedure: '',
      references: '',
      annexes: '',
      changeHistory: '',
      status: 'draft',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = () => {
    if (!formData.code || !formData.title || !formData.area) {
      toast.error('Preencha código, título e área');
      return;
    }

    if (editingId) {
      setSOPs(sops.map(sop => {
        if (sop.id === editingId) {
          return {
            ...sop,
            ...formData,
            updatedAt: new Date().toISOString(),
          };
        }
        return sop;
      }));
      toast.success('POP atualizado');
    } else {
      const newSOP = {
        ...formData,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setSOPs([newSOP, ...sops]);
      toast.success('POP cadastrado');
    }

    resetForm();
  };

  const editSOP = (sop) => {
    setFormData({
      code: sop.code,
      title: sop.title,
      area: sop.area,
      version: sop.version,
      author: sop.author,
      reviewer: sop.reviewer,
      approver: sop.approver,
      effectiveDate: sop.effectiveDate,
      reviewDate: sop.reviewDate,
      objective: sop.objective,
      scope: sop.scope,
      responsibilities: sop.responsibilities,
      definitions: sop.definitions,
      procedure: sop.procedure,
      references: sop.references,
      annexes: sop.annexes,
      changeHistory: sop.changeHistory,
      status: sop.status,
    });
    setEditingId(sop.id);
    setShowForm(true);
  };

  const deleteSOP = (id) => {
    setSOPs(sops.filter(sop => sop.id !== id));
    toast.success('POP removido');
  };

  const updateStatus = (id, status) => {
    setSOPs(sops.map(sop => {
      if (sop.id === id) {
        return { ...sop, status, updatedAt: new Date().toISOString() };
      }
      return sop;
    }));
    toast.success('Status atualizado');
  };

  // Filtragem
  const filteredSOPs = sops.filter(sop => {
    const matchSearch = sop.code.toLowerCase().includes(filter.search.toLowerCase()) ||
                       sop.title.toLowerCase().includes(filter.search.toLowerCase());
    const matchStatus = filter.status === 'all' || sop.status === filter.status;
    const matchArea = filter.area === 'all' || sop.area === filter.area;
    return matchSearch && matchStatus && matchArea;
  });

  // Stats
  const stats = {
    total: sops.length,
    approved: sops.filter(s => s.status === 'approved').length,
    review: sops.filter(s => s.status === 'review').length,
    needsReview: sops.filter(s => {
      if (!s.reviewDate) return false;
      return new Date(s.reviewDate) <= new Date();
    }).length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="lab-page-title">
            <BookOpen className="w-6 h-6 text-indigo-500" />
            POPs - Procedimentos Operacionais Padrão
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Elaboração, revisão e controle de procedimentos
          </p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="lab-btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Novo POP
          </button>
        )}
      </div>

      {/* Stats */}
      {!showForm && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="lab-card p-4 text-center">
            <FileText className="w-6 h-6 mx-auto mb-2 text-indigo-500" />
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-xs text-[var(--text-tertiary)]">Total de POPs</p>
          </div>
          <div className="lab-card p-4 text-center">
            <CheckCircle className="w-6 h-6 mx-auto mb-2 text-green-500" />
            <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
            <p className="text-xs text-[var(--text-tertiary)]">Aprovados</p>
          </div>
          <div className="lab-card p-4 text-center">
            <Clock className="w-6 h-6 mx-auto mb-2 text-amber-500" />
            <p className="text-2xl font-bold text-amber-600">{stats.review}</p>
            <p className="text-xs text-[var(--text-tertiary)]">Em Revisão</p>
          </div>
          <div className="lab-card p-4 text-center">
            <AlertTriangle className="w-6 h-6 mx-auto mb-2 text-red-500" />
            <p className="text-2xl font-bold text-red-600">{stats.needsReview}</p>
            <p className="text-xs text-[var(--text-tertiary)]">Revisão Vencida</p>
          </div>
        </div>
      )}

      {/* Formulário */}
      {showForm && (
        <div className="lab-card">
          <h2 className="lab-section-title">
            {editingId ? 'Editar POP' : 'Novo POP'}
          </h2>
          
          {/* Identificação */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div>
              <label className="lab-label">Código *</label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                placeholder="Ex: POP-CQ-001"
                className="lab-input"
              />
            </div>
            <div className="md:col-span-2">
              <label className="lab-label">Título *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Título do procedimento"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Versão</label>
              <input
                type="text"
                value={formData.version}
                onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                placeholder="01"
                className="lab-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div>
              <label className="lab-label">Área *</label>
              <select
                value={formData.area}
                onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                className="lab-input"
              >
                <option value="">Selecione</option>
                {areas.map(area => (
                  <option key={area} value={area}>{area}</option>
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
            <div>
              <label className="lab-label">Data Efetiva</label>
              <input
                type="date"
                value={formData.effectiveDate}
                onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Próxima Revisão</label>
              <input
                type="date"
                value={formData.reviewDate}
                onChange={(e) => setFormData({ ...formData, reviewDate: e.target.value })}
                className="lab-input"
              />
            </div>
          </div>

          {/* Responsáveis */}
          <div className="p-4 rounded-lg bg-[var(--bg-secondary)] mb-6">
            <h3 className="font-medium mb-4 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Responsáveis
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="lab-label">Elaborador</label>
                <input
                  type="text"
                  value={formData.author}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  placeholder="Nome"
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">Revisor</label>
                <input
                  type="text"
                  value={formData.reviewer}
                  onChange={(e) => setFormData({ ...formData, reviewer: e.target.value })}
                  placeholder="Nome"
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">Aprovador</label>
                <input
                  type="text"
                  value={formData.approver}
                  onChange={(e) => setFormData({ ...formData, approver: e.target.value })}
                  placeholder="Nome"
                  className="lab-input"
                />
              </div>
            </div>
          </div>

          {/* Conteúdo */}
          <div className="space-y-4 mb-6">
            <div>
              <label className="lab-label">Objetivo</label>
              <textarea
                value={formData.objective}
                onChange={(e) => setFormData({ ...formData, objective: e.target.value })}
                placeholder="Descreva o objetivo do procedimento..."
                className="lab-input"
                rows={2}
              />
            </div>
            <div>
              <label className="lab-label">Escopo</label>
              <textarea
                value={formData.scope}
                onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
                placeholder="Defina o escopo de aplicação..."
                className="lab-input"
                rows={2}
              />
            </div>
            <div>
              <label className="lab-label">Responsabilidades</label>
              <textarea
                value={formData.responsibilities}
                onChange={(e) => setFormData({ ...formData, responsibilities: e.target.value })}
                placeholder="Liste as responsabilidades..."
                className="lab-input"
                rows={2}
              />
            </div>
            <div>
              <label className="lab-label">Definições</label>
              <textarea
                value={formData.definitions}
                onChange={(e) => setFormData({ ...formData, definitions: e.target.value })}
                placeholder="Defina termos e abreviações..."
                className="lab-input"
                rows={2}
              />
            </div>
            <div>
              <label className="lab-label">Procedimento</label>
              <textarea
                value={formData.procedure}
                onChange={(e) => setFormData({ ...formData, procedure: e.target.value })}
                placeholder="Descreva o procedimento passo a passo..."
                className="lab-input"
                rows={6}
              />
            </div>
            <div>
              <label className="lab-label">Referências</label>
              <textarea
                value={formData.references}
                onChange={(e) => setFormData({ ...formData, references: e.target.value })}
                placeholder="Liste as referências normativas..."
                className="lab-input"
                rows={2}
              />
            </div>
            <div>
              <label className="lab-label">Histórico de Alterações</label>
              <textarea
                value={formData.changeHistory}
                onChange={(e) => setFormData({ ...formData, changeHistory: e.target.value })}
                placeholder="Versão | Data | Descrição da alteração..."
                className="lab-input"
                rows={3}
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSubmit}
              className="lab-btn-primary flex items-center gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              {editingId ? 'Atualizar POP' : 'Salvar POP'}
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
      {!showForm && sops.length > 0 && (
        <div className="lab-card">
          {/* Filtros */}
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
              <input
                type="text"
                value={filter.search}
                onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                placeholder="Buscar por código ou título..."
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
              value={filter.area}
              onChange={(e) => setFilter({ ...filter, area: e.target.value })}
              className="lab-input w-48"
            >
              <option value="all">Todas Áreas</option>
              {areas.map(area => (
                <option key={area} value={area}>{area}</option>
              ))}
            </select>
          </div>

          {/* Lista */}
          <div className="space-y-3">
            {filteredSOPs.map(sop => {
              const StatusIcon = statusConfig[sop.status].icon;
              const needsReview = sop.reviewDate && new Date(sop.reviewDate) <= new Date();

              return (
                <div
                  key={sop.id}
                  className={`p-4 rounded-lg border transition-colors ${
                    needsReview 
                      ? 'border-red-300 bg-red-50 dark:bg-red-900/10' 
                      : 'border-[var(--border-light)] hover:border-[var(--color-purple)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className={`w-3 h-3 rounded-full ${statusConfig[sop.status].color}`} />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-medium">{sop.code}</span>
                          <span className="text-[var(--text-tertiary)]">v{sop.version}</span>
                        </div>
                        <p className="font-medium">{sop.title}</p>
                        <p className="text-xs text-[var(--text-tertiary)]">
                          {sop.area} • Efetivo: {sop.effectiveDate || '-'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${statusConfig[sop.status].textColor} bg-[var(--bg-secondary)]`}>
                        <StatusIcon className="w-3 h-3" />
                        {statusConfig[sop.status].label}
                      </span>
                      {needsReview && (
                        <span className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-red-600 bg-red-100 dark:bg-red-900/30">
                          <AlertTriangle className="w-3 h-3" />
                          Revisão Vencida
                        </span>
                      )}
                      <button
                        onClick={() => editSOP(sop)}
                        className="p-1 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"
                        title="Editar"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteSOP(sop.id)}
                        className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                        title="Excluir"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!showForm && sops.length === 0 && (
        <div className="lab-card text-center py-12">
          <BookOpen className="w-12 h-12 mx-auto text-[var(--text-tertiary)] mb-4" />
          <h3 className="text-lg font-medium mb-2">Nenhum POP cadastrado</h3>
          <p className="text-[var(--text-tertiary)] mb-4">
            Cadastre procedimentos operacionais padrão
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="lab-btn-primary mx-auto"
          >
            Criar Primeiro POP
          </button>
        </div>
      )}

      {/* Template Reference */}
      {!showForm && (
        <div className="lab-card">
          <h2 className="lab-section-title">Estrutura Padrão de POP</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
              <p className="font-medium text-[var(--color-purple)]">1. Cabeçalho</p>
              <p className="text-xs text-[var(--text-tertiary)]">Código, título, versão, área, responsáveis</p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
              <p className="font-medium text-[var(--color-purple)]">2. Objetivo</p>
              <p className="text-xs text-[var(--text-tertiary)]">Finalidade do procedimento</p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
              <p className="font-medium text-[var(--color-purple)]">3. Escopo</p>
              <p className="text-xs text-[var(--text-tertiary)]">Abrangência e limitações</p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
              <p className="font-medium text-[var(--color-purple)]">4. Definições</p>
              <p className="text-xs text-[var(--text-tertiary)]">Termos e abreviações</p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
              <p className="font-medium text-[var(--color-purple)]">5. Responsabilidades</p>
              <p className="text-xs text-[var(--text-tertiary)]">Atribuições por função</p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
              <p className="font-medium text-[var(--color-purple)]">6. Procedimento</p>
              <p className="text-xs text-[var(--text-tertiary)]">Descrição passo a passo</p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
              <p className="font-medium text-[var(--color-purple)]">7. Referências</p>
              <p className="text-xs text-[var(--text-tertiary)]">Normas e documentos relacionados</p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
              <p className="font-medium text-[var(--color-purple)]">8. Histórico</p>
              <p className="text-xs text-[var(--text-tertiary)]">Registro de alterações</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SOPs;
