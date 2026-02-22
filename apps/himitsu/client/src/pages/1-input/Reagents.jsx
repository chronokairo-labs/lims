import { useState } from 'react';
import { Droplets, Plus, Trash2, AlertTriangle, CheckCircle, Search, Calendar, Package, Shield } from 'lucide-react';
import { toast } from 'react-toastify';

const Reagents = () => {
  // Lista de reagentes
  const [reagents, setReagents] = useState([]);
  
  // Filtros
  const [filter, setFilter] = useState({
    search: '',
    status: 'all', // all, valid, expiring, expired
    controlled: 'all', // all, yes, no
  });

  // Novo reagente
  const [newReagent, setNewReagent] = useState({
    name: '',
    casNumber: '',
    manufacturer: '',
    batch: '',
    purity: '',
    quantity: '',
    unit: 'g',
    receiptDate: new Date().toISOString().split('T')[0],
    expirationDate: '',
    openDate: '',
    location: '',
    controlled: false,
    controlType: '', // army, federal_police, both
    fispqAvailable: false,
    notes: '',
  });

  // Modal de edição
  const [editingReagent, setEditingReagent] = useState(null);

  const units = ['g', 'kg', 'mL', 'L', 'un'];
  
  const controlTypes = [
    { value: 'army', label: 'Exército Brasileiro' },
    { value: 'federal_police', label: 'Polícia Federal' },
    { value: 'both', label: 'Exército + PF' },
  ];

  const getExpirationStatus = (expirationDate) => {
    if (!expirationDate) return { status: 'unknown', label: 'Sem data', color: 'text-gray-500' };
    
    const today = new Date();
    const expDate = new Date(expirationDate);
    const diffDays = Math.ceil((expDate - today) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return { status: 'expired', label: 'Vencido', color: 'text-red-500', days: Math.abs(diffDays) };
    } else if (diffDays <= 30) {
      return { status: 'expiring', label: 'Próximo ao vencimento', color: 'text-amber-500', days: diffDays };
    } else if (diffDays <= 90) {
      return { status: 'warning', label: 'Atenção', color: 'text-yellow-500', days: diffDays };
    }
    return { status: 'valid', label: 'Válido', color: 'text-green-500', days: diffDays };
  };

  const addReagent = () => {
    if (!newReagent.name || !newReagent.batch) {
      toast.error('Informe nome e lote do reagente');
      return;
    }

    const reagent = {
      ...newReagent,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };

    setReagents([reagent, ...reagents]);
    setNewReagent({
      name: '',
      casNumber: '',
      manufacturer: '',
      batch: '',
      purity: '',
      quantity: '',
      unit: 'g',
      receiptDate: new Date().toISOString().split('T')[0],
      expirationDate: '',
      openDate: '',
      location: '',
      controlled: false,
      controlType: '',
      fispqAvailable: false,
      notes: '',
    });

    toast.success('Reagente cadastrado');
  };

  const deleteReagent = (id) => {
    setReagents(reagents.filter(r => r.id !== id));
    toast.success('Reagente removido');
  };

  const updateQuantity = (id, newQuantity) => {
    setReagents(reagents.map(r => {
      if (r.id === id) {
        return { ...r, quantity: newQuantity };
      }
      return r;
    }));
  };

  const filteredReagents = reagents.filter(r => {
    // Search filter
    if (filter.search && !r.name.toLowerCase().includes(filter.search.toLowerCase()) &&
        !r.casNumber.includes(filter.search) &&
        !r.batch.toLowerCase().includes(filter.search.toLowerCase())) {
      return false;
    }
    
    // Status filter
    if (filter.status !== 'all') {
      const status = getExpirationStatus(r.expirationDate).status;
      if (filter.status === 'valid' && status !== 'valid' && status !== 'warning') return false;
      if (filter.status === 'expiring' && status !== 'expiring') return false;
      if (filter.status === 'expired' && status !== 'expired') return false;
    }
    
    // Controlled filter
    if (filter.controlled !== 'all') {
      if (filter.controlled === 'yes' && !r.controlled) return false;
      if (filter.controlled === 'no' && r.controlled) return false;
    }
    
    return true;
  });

  const stats = {
    total: reagents.length,
    valid: reagents.filter(r => ['valid', 'warning'].includes(getExpirationStatus(r.expirationDate).status)).length,
    expiring: reagents.filter(r => getExpirationStatus(r.expirationDate).status === 'expiring').length,
    expired: reagents.filter(r => getExpirationStatus(r.expirationDate).status === 'expired').length,
    controlled: reagents.filter(r => r.controlled).length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="lab-page-title">
            <Droplets className="w-6 h-6 text-blue-500" />
            Gestão de Reagentes
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Controle de estoque, validade e reagentes regulados
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="lab-card p-4 text-center">
          <Package className="w-6 h-6 mx-auto mb-2 text-blue-500" />
          <p className="text-2xl font-bold">{stats.total}</p>
          <p className="text-xs text-[var(--text-tertiary)]">Total</p>
        </div>
        <div className="lab-card p-4 text-center">
          <CheckCircle className="w-6 h-6 mx-auto mb-2 text-green-500" />
          <p className="text-2xl font-bold text-green-600">{stats.valid}</p>
          <p className="text-xs text-[var(--text-tertiary)]">Válidos</p>
        </div>
        <div className="lab-card p-4 text-center">
          <Calendar className="w-6 h-6 mx-auto mb-2 text-amber-500" />
          <p className="text-2xl font-bold text-amber-600">{stats.expiring}</p>
          <p className="text-xs text-[var(--text-tertiary)]">Vencendo</p>
        </div>
        <div className="lab-card p-4 text-center">
          <AlertTriangle className="w-6 h-6 mx-auto mb-2 text-red-500" />
          <p className="text-2xl font-bold text-red-600">{stats.expired}</p>
          <p className="text-xs text-[var(--text-tertiary)]">Vencidos</p>
        </div>
        <div className="lab-card p-4 text-center">
          <Shield className="w-6 h-6 mx-auto mb-2 text-purple-500" />
          <p className="text-2xl font-bold text-purple-600">{stats.controlled}</p>
          <p className="text-xs text-[var(--text-tertiary)]">Controlados</p>
        </div>
      </div>

      {/* Cadastro */}
      <div className="lab-card">
        <h2 className="lab-section-title">Cadastrar Reagente</h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div className="md:col-span-2">
            <label className="lab-label">Nome do Reagente *</label>
            <input
              type="text"
              value={newReagent.name}
              onChange={(e) => setNewReagent({ ...newReagent, name: e.target.value })}
              placeholder="Ex: Ácido Clorídrico P.A."
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Nº CAS</label>
            <input
              type="text"
              value={newReagent.casNumber}
              onChange={(e) => setNewReagent({ ...newReagent, casNumber: e.target.value })}
              placeholder="Ex: 7647-01-0"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Fabricante</label>
            <input
              type="text"
              value={newReagent.manufacturer}
              onChange={(e) => setNewReagent({ ...newReagent, manufacturer: e.target.value })}
              placeholder="Ex: Merck, Sigma"
              className="lab-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
          <div>
            <label className="lab-label">Lote *</label>
            <input
              type="text"
              value={newReagent.batch}
              onChange={(e) => setNewReagent({ ...newReagent, batch: e.target.value })}
              placeholder="Nº do lote"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Pureza (%)</label>
            <input
              type="text"
              value={newReagent.purity}
              onChange={(e) => setNewReagent({ ...newReagent, purity: e.target.value })}
              placeholder="Ex: 99.5"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Quantidade</label>
            <input
              type="number"
              value={newReagent.quantity}
              onChange={(e) => setNewReagent({ ...newReagent, quantity: e.target.value })}
              placeholder="0"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Unidade</label>
            <select
              value={newReagent.unit}
              onChange={(e) => setNewReagent({ ...newReagent, unit: e.target.value })}
              className="lab-input"
            >
              {units.map(u => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="lab-label">Localização</label>
            <input
              type="text"
              value={newReagent.location}
              onChange={(e) => setNewReagent({ ...newReagent, location: e.target.value })}
              placeholder="Ex: Armário A3"
              className="lab-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="lab-label">Data de Recebimento</label>
            <input
              type="date"
              value={newReagent.receiptDate}
              onChange={(e) => setNewReagent({ ...newReagent, receiptDate: e.target.value })}
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Data de Validade</label>
            <input
              type="date"
              value={newReagent.expirationDate}
              onChange={(e) => setNewReagent({ ...newReagent, expirationDate: e.target.value })}
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Data de Abertura</label>
            <input
              type="date"
              value={newReagent.openDate}
              onChange={(e) => setNewReagent({ ...newReagent, openDate: e.target.value })}
              className="lab-input"
            />
          </div>
        </div>

        {/* Controle e FISPQ */}
        <div className="p-4 rounded-lg bg-[var(--bg-secondary)] mb-4">
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={newReagent.controlled}
                onChange={(e) => setNewReagent({ ...newReagent, controlled: e.target.checked })}
                className="w-4 h-4"
              />
              <Shield className="w-4 h-4 text-purple-500" />
              <span>Reagente Controlado (Exército/PF)</span>
            </label>
            
            {newReagent.controlled && (
              <select
                value={newReagent.controlType}
                onChange={(e) => setNewReagent({ ...newReagent, controlType: e.target.value })}
                className="lab-input w-48"
              >
                <option value="">Selecione o órgão</option>
                {controlTypes.map(ct => (
                  <option key={ct.value} value={ct.value}>{ct.label}</option>
                ))}
              </select>
            )}

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={newReagent.fispqAvailable}
                onChange={(e) => setNewReagent({ ...newReagent, fispqAvailable: e.target.checked })}
                className="w-4 h-4"
              />
              <span>FISPQ Disponível</span>
            </label>
          </div>
        </div>

        <div className="mb-4">
          <label className="lab-label">Observações</label>
          <textarea
            value={newReagent.notes}
            onChange={(e) => setNewReagent({ ...newReagent, notes: e.target.value })}
            rows={2}
            placeholder="Observações adicionais..."
            className="lab-input"
          />
        </div>

        <button
          onClick={addReagent}
          className="lab-btn-primary w-full flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Cadastrar Reagente
        </button>
      </div>

      {/* Filtros */}
      {reagents.length > 0 && (
        <div className="lab-card">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
                <input
                  type="text"
                  value={filter.search}
                  onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                  placeholder="Buscar por nome, CAS ou lote..."
                  className="lab-input pl-10"
                />
              </div>
            </div>
            <div>
              <select
                value={filter.status}
                onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                className="lab-input"
              >
                <option value="all">Todos os status</option>
                <option value="valid">Válidos</option>
                <option value="expiring">Próximo ao vencimento</option>
                <option value="expired">Vencidos</option>
              </select>
            </div>
            <div>
              <select
                value={filter.controlled}
                onChange={(e) => setFilter({ ...filter, controlled: e.target.value })}
                className="lab-input"
              >
                <option value="all">Todos</option>
                <option value="yes">Controlados</option>
                <option value="no">Não controlados</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Lista de Reagentes */}
      {filteredReagents.length > 0 && (
        <div className="lab-card">
          <h2 className="lab-section-title">Estoque de Reagentes ({filteredReagents.length})</h2>
          
          <div className="overflow-x-auto">
            <table className="lab-table w-full">
              <thead>
                <tr>
                  <th>Reagente</th>
                  <th>Lote</th>
                  <th>Qtd.</th>
                  <th>Validade</th>
                  <th>Status</th>
                  <th>Local</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredReagents.map(reagent => {
                  const expStatus = getExpirationStatus(reagent.expirationDate);
                  return (
                    <tr key={reagent.id}>
                      <td>
                        <div className="flex items-center gap-2">
                          {reagent.controlled && (
                            <Shield className="w-4 h-4 text-purple-500" title="Controlado" />
                          )}
                          <div>
                            <p className="font-medium">{reagent.name}</p>
                            {reagent.casNumber && (
                              <p className="text-xs text-[var(--text-tertiary)]">CAS: {reagent.casNumber}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="font-mono text-sm">{reagent.batch}</span>
                        {reagent.manufacturer && (
                          <p className="text-xs text-[var(--text-tertiary)]">{reagent.manufacturer}</p>
                        )}
                      </td>
                      <td>
                        <input
                          type="number"
                          value={reagent.quantity}
                          onChange={(e) => updateQuantity(reagent.id, e.target.value)}
                          className="lab-input w-20 text-center"
                        />
                        <span className="ml-1 text-xs">{reagent.unit}</span>
                      </td>
                      <td>{reagent.expirationDate || '-'}</td>
                      <td>
                        <span className={`inline-flex items-center gap-1 ${expStatus.color}`}>
                          {expStatus.status === 'expired' && <AlertTriangle className="w-3 h-3" />}
                          {expStatus.status === 'expiring' && <Calendar className="w-3 h-3" />}
                          {expStatus.status === 'valid' && <CheckCircle className="w-3 h-3" />}
                          <span className="text-sm">
                            {expStatus.days !== undefined 
                              ? expStatus.status === 'expired' 
                                ? `${expStatus.days}d vencido` 
                                : `${expStatus.days}d`
                              : expStatus.label}
                          </span>
                        </span>
                      </td>
                      <td className="text-sm">{reagent.location || '-'}</td>
                      <td>
                        <button
                          onClick={() => deleteReagent(reagent.id)}
                          className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Alertas de Vencimento */}
      {stats.expiring > 0 || stats.expired > 0 ? (
        <div className="lab-card border-2 border-amber-500">
          <h2 className="lab-section-title flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Alertas de Validade
          </h2>
          
          <div className="space-y-2">
            {reagents
              .filter(r => ['expired', 'expiring'].includes(getExpirationStatus(r.expirationDate).status))
              .map(r => {
                const status = getExpirationStatus(r.expirationDate);
                return (
                  <div key={r.id} className={`p-3 rounded-lg flex items-center justify-between ${
                    status.status === 'expired' ? 'bg-red-50 dark:bg-red-900/20' : 'bg-amber-50 dark:bg-amber-900/20'
                  }`}>
                    <div>
                      <p className="font-medium">{r.name}</p>
                      <p className="text-sm text-[var(--text-tertiary)]">Lote: {r.batch}</p>
                    </div>
                    <span className={`text-sm font-medium ${status.color}`}>
                      {status.status === 'expired' 
                        ? `Vencido há ${status.days} dias` 
                        : `Vence em ${status.days} dias`}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      ) : null}

      {/* Empty State */}
      {reagents.length === 0 && (
        <div className="lab-card text-center py-12">
          <Droplets className="w-12 h-12 mx-auto text-[var(--text-tertiary)] mb-4" />
          <h3 className="text-lg font-medium mb-2">Nenhum reagente cadastrado</h3>
          <p className="text-[var(--text-tertiary)]">
            Cadastre reagentes para controlar estoque e validade
          </p>
        </div>
      )}
    </div>
  );
};

export default Reagents;
