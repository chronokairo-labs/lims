import { useState } from 'react';
import { Package, Plus, Trash2, Search, CheckCircle, XCircle, Clock, Filter, FileText, AlertTriangle } from 'lucide-react';
import { toast } from 'react-toastify';

const Materials = () => {
  // Lista de matérias-primas
  const [materials, setMaterials] = useState([]);
  
  // Filtros
  const [filter, setFilter] = useState({
    search: '',
    type: 'all',
    status: 'all',
  });

  // Formulário
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    type: 'active', // active, excipient, packaging
    supplier: '',
    manufacturer: '',
    batch: '',
    manufacturingDate: '',
    expirationDate: '',
    quantity: '',
    unit: 'kg',
    storageCondition: '',
    cas: '',
    specification: '',
    status: 'quarantine', // quarantine, approved, rejected, released
    analysisDate: '',
    analyst: '',
    certificate: '',
    notes: '',
  });

  const typeConfig = {
    active: { label: 'Princípio Ativo', color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30' },
    excipient: { label: 'Excipiente', color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' },
    packaging: { label: 'Embalagem', color: 'text-amber-500', bg: 'bg-amber-100 dark:bg-amber-900/30' },
  };

  const statusConfig = {
    quarantine: { label: 'Quarentena', color: 'bg-amber-500', textColor: 'text-amber-600', icon: Clock },
    approved: { label: 'Aprovado', color: 'bg-green-500', textColor: 'text-green-600', icon: CheckCircle },
    rejected: { label: 'Reprovado', color: 'bg-red-500', textColor: 'text-red-600', icon: XCircle },
    released: { label: 'Liberado', color: 'bg-blue-500', textColor: 'text-blue-600', icon: CheckCircle },
  };

  const units = ['kg', 'g', 'mg', 'L', 'mL', 'un', 'm', 'cm'];

  const storageConditions = [
    'Temperatura ambiente (15-30°C)',
    'Refrigerado (2-8°C)',
    'Congelado (-20°C)',
    'Proteger da luz',
    'Proteger da umidade',
    'Local seco e ventilado',
  ];

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      type: 'active',
      supplier: '',
      manufacturer: '',
      batch: '',
      manufacturingDate: '',
      expirationDate: '',
      quantity: '',
      unit: 'kg',
      storageCondition: '',
      cas: '',
      specification: '',
      status: 'quarantine',
      analysisDate: '',
      analyst: '',
      certificate: '',
      notes: '',
    });
    setShowForm(false);
  };

  const generateCode = () => {
    const prefix = formData.type === 'active' ? 'PA' : formData.type === 'excipient' ? 'EX' : 'EM';
    const year = new Date().getFullYear();
    const count = materials.filter(m => m.code.includes(prefix)).length + 1;
    return `${prefix}-${year}-${String(count).padStart(4, '0')}`;
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.batch) {
      toast.error('Preencha nome e lote');
      return;
    }

    const code = formData.code || generateCode();
    const material = {
      ...formData,
      code,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };

    setMaterials([material, ...materials]);
    toast.success('Matéria-prima cadastrada');
    resetForm();
  };

  const deleteMaterial = (id) => {
    setMaterials(materials.filter(m => m.id !== id));
    toast.success('Material removido');
  };

  const updateStatus = (id, status) => {
    setMaterials(materials.map(m => {
      if (m.id === id) {
        return { ...m, status, analysisDate: new Date().toISOString().split('T')[0] };
      }
      return m;
    }));
    toast.success(`Status atualizado para ${statusConfig[status].label}`);
  };

  const getDaysUntilExpiration = (date) => {
    if (!date) return null;
    const today = new Date();
    const exp = new Date(date);
    return Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
  };

  // Filtros
  const filteredMaterials = materials.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(filter.search.toLowerCase()) ||
                       m.code.toLowerCase().includes(filter.search.toLowerCase()) ||
                       m.batch.toLowerCase().includes(filter.search.toLowerCase());
    const matchType = filter.type === 'all' || m.type === filter.type;
    const matchStatus = filter.status === 'all' || m.status === filter.status;
    return matchSearch && matchType && matchStatus;
  });

  // Stats
  const stats = {
    total: materials.length,
    quarantine: materials.filter(m => m.status === 'quarantine').length,
    approved: materials.filter(m => m.status === 'approved' || m.status === 'released').length,
    expiringSoon: materials.filter(m => {
      const days = getDaysUntilExpiration(m.expirationDate);
      return days !== null && days > 0 && days <= 90;
    }).length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="lab-page-title">
            <Package className="w-6 h-6 text-purple-500" />
            Matérias-Primas
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Princípios ativos, excipientes e materiais de embalagem
          </p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="lab-btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Nova Matéria-Prima
          </button>
        )}
      </div>

      {/* Stats */}
      {!showForm && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="lab-card p-4 text-center">
            <Package className="w-6 h-6 mx-auto mb-2 text-purple-500" />
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-xs text-[var(--text-tertiary)]">Total</p>
          </div>
          <div className="lab-card p-4 text-center">
            <Clock className="w-6 h-6 mx-auto mb-2 text-amber-500" />
            <p className="text-2xl font-bold text-amber-600">{stats.quarantine}</p>
            <p className="text-xs text-[var(--text-tertiary)]">Em Quarentena</p>
          </div>
          <div className="lab-card p-4 text-center">
            <CheckCircle className="w-6 h-6 mx-auto mb-2 text-green-500" />
            <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
            <p className="text-xs text-[var(--text-tertiary)]">Aprovados</p>
          </div>
          <div className="lab-card p-4 text-center">
            <AlertTriangle className="w-6 h-6 mx-auto mb-2 text-orange-500" />
            <p className="text-2xl font-bold text-orange-600">{stats.expiringSoon}</p>
            <p className="text-xs text-[var(--text-tertiary)]">Vencimento Próximo</p>
          </div>
        </div>
      )}

      {/* Formulário */}
      {showForm && (
        <div className="lab-card">
          <h2 className="lab-section-title">Cadastrar Matéria-Prima</h2>
          
          {/* Identificação */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="lab-label">Código</label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                placeholder="Auto-gerado"
                className="lab-input"
              />
            </div>
            <div className="md:col-span-2">
              <label className="lab-label">Nome *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Nome da matéria-prima"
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

          {/* Fornecedor e Lote */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="lab-label">Fornecedor</label>
              <input
                type="text"
                value={formData.supplier}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                placeholder="Fornecedor"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Fabricante</label>
              <input
                type="text"
                value={formData.manufacturer}
                onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                placeholder="Fabricante"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Lote *</label>
              <input
                type="text"
                value={formData.batch}
                onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                placeholder="Número do lote"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">CAS</label>
              <input
                type="text"
                value={formData.cas}
                onChange={(e) => setFormData({ ...formData, cas: e.target.value })}
                placeholder="Ex: 50-78-2"
                className="lab-input"
              />
            </div>
          </div>

          {/* Datas e Quantidade */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="lab-label">Data de Fabricação</label>
              <input
                type="date"
                value={formData.manufacturingDate}
                onChange={(e) => setFormData({ ...formData, manufacturingDate: e.target.value })}
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Data de Validade</label>
              <input
                type="date"
                value={formData.expirationDate}
                onChange={(e) => setFormData({ ...formData, expirationDate: e.target.value })}
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Quantidade</label>
              <input
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                placeholder="0"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Unidade</label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="lab-input"
              >
                {units.map(u => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Armazenamento e Status */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="lab-label">Condição de Armazenamento</label>
              <select
                value={formData.storageCondition}
                onChange={(e) => setFormData({ ...formData, storageCondition: e.target.value })}
                className="lab-input"
              >
                <option value="">Selecione</option>
                {storageConditions.map(c => (
                  <option key={c} value={c}>{c}</option>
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

          {/* Especificação */}
          <div className="mb-4">
            <label className="lab-label">Especificação / Referência</label>
            <input
              type="text"
              value={formData.specification}
              onChange={(e) => setFormData({ ...formData, specification: e.target.value })}
              placeholder="Ex: Farmacopeia Brasileira 6ª Ed., USP 44"
              className="lab-input"
            />
          </div>

          {/* Notas */}
          <div className="mb-4">
            <label className="lab-label">Observações</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Observações adicionais..."
              className="lab-input"
              rows={2}
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSubmit}
              className="lab-btn-primary flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Cadastrar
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
      {!showForm && materials.length > 0 && (
        <div className="lab-card">
          {/* Filtros */}
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
              <input
                type="text"
                value={filter.search}
                onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                placeholder="Buscar por nome, código ou lote..."
                className="lab-input pl-10"
              />
            </div>
            <select
              value={filter.type}
              onChange={(e) => setFilter({ ...filter, type: e.target.value })}
              className="lab-input w-44"
            >
              <option value="all">Todos os Tipos</option>
              {Object.entries(typeConfig).map(([key, value]) => (
                <option key={key} value={key}>{value.label}</option>
              ))}
            </select>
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
          </div>

          {/* Lista */}
          <div className="space-y-3">
            {filteredMaterials.map(material => {
              const StatusIcon = statusConfig[material.status].icon;
              const daysToExpire = getDaysUntilExpiration(material.expirationDate);
              const isExpiringSoon = daysToExpire !== null && daysToExpire > 0 && daysToExpire <= 90;
              const isExpired = daysToExpire !== null && daysToExpire <= 0;

              return (
                <div
                  key={material.id}
                  className={`p-4 rounded-lg border transition-colors ${
                    isExpired 
                      ? 'border-red-300 bg-red-50 dark:bg-red-900/10' 
                      : isExpiringSoon 
                        ? 'border-amber-300 bg-amber-50 dark:bg-amber-900/10'
                        : 'border-[var(--border-light)] hover:border-[var(--color-purple)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className={`w-3 h-3 rounded-full ${statusConfig[material.status].color}`} />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-medium">{material.code}</span>
                          <span className={`px-2 py-0.5 rounded text-xs ${typeConfig[material.type].bg} ${typeConfig[material.type].color}`}>
                            {typeConfig[material.type].label}
                          </span>
                        </div>
                        <p className="font-medium">{material.name}</p>
                        <p className="text-xs text-[var(--text-tertiary)]">
                          Lote: {material.batch} • {material.supplier} • {material.quantity} {material.unit}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {isExpired && (
                        <span className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-red-600 bg-red-100 dark:bg-red-900/30">
                          <XCircle className="w-3 h-3" />
                          Vencido
                        </span>
                      )}
                      {isExpiringSoon && !isExpired && (
                        <span className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-amber-600 bg-amber-100 dark:bg-amber-900/30">
                          <AlertTriangle className="w-3 h-3" />
                          {daysToExpire} dias
                        </span>
                      )}
                      <span className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${statusConfig[material.status].textColor} bg-[var(--bg-secondary)]`}>
                        <StatusIcon className="w-3 h-3" />
                        {statusConfig[material.status].label}
                      </span>
                      
                      {/* Ações rápidas de status */}
                      {material.status === 'quarantine' && (
                        <div className="flex gap-1">
                          <button
                            onClick={() => updateStatus(material.id, 'approved')}
                            className="p-1 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 rounded"
                            title="Aprovar"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => updateStatus(material.id, 'rejected')}
                            className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                            title="Reprovar"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                      
                      <button
                        onClick={() => deleteMaterial(material.id)}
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
      {!showForm && materials.length === 0 && (
        <div className="lab-card text-center py-12">
          <Package className="w-12 h-12 mx-auto text-[var(--text-tertiary)] mb-4" />
          <h3 className="text-lg font-medium mb-2">Nenhuma matéria-prima cadastrada</h3>
          <p className="text-[var(--text-tertiary)] mb-4">
            Cadastre princípios ativos, excipientes e materiais de embalagem
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="lab-btn-primary mx-auto"
          >
            Cadastrar Matéria-Prima
          </button>
        </div>
      )}

      {/* Info Card */}
      {!showForm && (
        <div className="lab-card">
          <h2 className="lab-section-title">Fluxo de Recebimento</h2>
          
          <div className="flex items-center justify-between gap-4 overflow-x-auto py-4">
            {[
              { step: 'Recebimento', desc: 'Entrada física' },
              { step: 'Quarentena', desc: 'Aguardando análise' },
              { step: 'Amostragem', desc: 'Coleta para CQ' },
              { step: 'Análise', desc: 'Testes de qualidade' },
              { step: 'Liberação', desc: 'Aprovado para uso' },
            ].map((item, idx) => (
              <div key={item.step} className="flex items-center">
                <div className="text-center min-w-[100px]">
                  <div className="w-10 h-10 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center mx-auto mb-2">
                    <span className="font-bold text-[var(--text-secondary)]">{idx + 1}</span>
                  </div>
                  <p className="text-xs font-medium">{item.step}</p>
                  <p className="text-[10px] text-[var(--text-tertiary)]">{item.desc}</p>
                </div>
                {idx < 4 && (
                  <div className="w-8 h-0.5 bg-[var(--border-medium)] mx-2" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Materials;
