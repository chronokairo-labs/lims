import { useState } from 'react';
import { Microscope, Plus, Trash2, AlertTriangle, CheckCircle, Calendar, Wrench, FileCheck, Clock } from 'lucide-react';
import { toast } from 'react-toastify';

const Equipment = () => {
  // Lista de equipamentos
  const [equipment, setEquipment] = useState([]);
  
  // Novo equipamento
  const [newEquipment, setNewEquipment] = useState({
    name: '',
    tag: '',
    manufacturer: '',
    model: '',
    serialNumber: '',
    location: '',
    installDate: '',
    lastCalibration: '',
    nextCalibration: '',
    lastMaintenance: '',
    nextMaintenance: '',
    status: 'operational', // operational, maintenance, calibration, out_of_service
    iqDate: '',
    oqDate: '',
    pqDate: '',
    notes: '',
  });

  // Equipamento selecionado para ver detalhes
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  // Novo registro de manutenção/calibração
  const [newRecord, setNewRecord] = useState({
    type: 'calibration', // calibration, maintenance, qualification
    date: new Date().toISOString().split('T')[0],
    description: '',
    technician: '',
    result: 'approved', // approved, rejected
    certificate: '',
    nextDate: '',
  });

  const statusConfig = {
    operational: { label: 'Operacional', color: 'bg-green-500', textColor: 'text-green-600' },
    maintenance: { label: 'Em Manutenção', color: 'bg-amber-500', textColor: 'text-amber-600' },
    calibration: { label: 'Em Calibração', color: 'bg-blue-500', textColor: 'text-blue-600' },
    out_of_service: { label: 'Fora de Serviço', color: 'bg-red-500', textColor: 'text-red-600' },
  };

  const getDaysUntil = (dateStr) => {
    if (!dateStr) return null;
    const today = new Date();
    const targetDate = new Date(dateStr);
    return Math.ceil((targetDate - today) / (1000 * 60 * 60 * 24));
  };

  const getCalibrationStatus = (nextCalibration) => {
    const days = getDaysUntil(nextCalibration);
    if (days === null) return { status: 'unknown', label: 'Não definido', color: 'text-gray-500' };
    if (days < 0) return { status: 'overdue', label: 'Vencida', color: 'text-red-500' };
    if (days <= 30) return { status: 'due_soon', label: 'Vence em breve', color: 'text-amber-500' };
    return { status: 'ok', label: 'Em dia', color: 'text-green-500' };
  };

  const addEquipment = () => {
    if (!newEquipment.name || !newEquipment.tag) {
      toast.error('Informe nome e TAG do equipamento');
      return;
    }

    const equip = {
      ...newEquipment,
      id: Date.now(),
      records: [],
      createdAt: new Date().toISOString(),
    };

    setEquipment([equip, ...equipment]);
    setNewEquipment({
      name: '',
      tag: '',
      manufacturer: '',
      model: '',
      serialNumber: '',
      location: '',
      installDate: '',
      lastCalibration: '',
      nextCalibration: '',
      lastMaintenance: '',
      nextMaintenance: '',
      status: 'operational',
      iqDate: '',
      oqDate: '',
      pqDate: '',
      notes: '',
    });

    toast.success('Equipamento cadastrado');
  };

  const deleteEquipment = (id) => {
    setEquipment(equipment.filter(e => e.id !== id));
    toast.success('Equipamento removido');
  };

  const updateStatus = (id, status) => {
    setEquipment(equipment.map(e => {
      if (e.id === id) {
        return { ...e, status };
      }
      return e;
    }));
    toast.success('Status atualizado');
  };

  const addRecord = () => {
    if (!selectedEquipment || !newRecord.date || !newRecord.description) {
      toast.error('Preencha os campos obrigatórios');
      return;
    }

    const record = {
      ...newRecord,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };

    setEquipment(equipment.map(e => {
      if (e.id === selectedEquipment.id) {
        const updated = {
          ...e,
          records: [record, ...(e.records || [])],
        };
        
        // Atualiza datas automaticamente
        if (newRecord.type === 'calibration') {
          updated.lastCalibration = newRecord.date;
          if (newRecord.nextDate) updated.nextCalibration = newRecord.nextDate;
        } else if (newRecord.type === 'maintenance') {
          updated.lastMaintenance = newRecord.date;
          if (newRecord.nextDate) updated.nextMaintenance = newRecord.nextDate;
        }
        
        setSelectedEquipment(updated);
        return updated;
      }
      return e;
    }));

    setNewRecord({
      type: 'calibration',
      date: new Date().toISOString().split('T')[0],
      description: '',
      technician: '',
      result: 'approved',
      certificate: '',
      nextDate: '',
    });

    toast.success('Registro adicionado');
  };

  const stats = {
    total: equipment.length,
    operational: equipment.filter(e => e.status === 'operational').length,
    calibrationDue: equipment.filter(e => {
      const status = getCalibrationStatus(e.nextCalibration);
      return status.status === 'due_soon' || status.status === 'overdue';
    }).length,
    maintenance: equipment.filter(e => e.status === 'maintenance').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="lab-page-title">
            <Microscope className="w-6 h-6 text-indigo-500" />
            Gestão de Equipamentos
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Cadastro, calibração e manutenção preventiva
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="lab-card p-4 text-center">
          <Microscope className="w-6 h-6 mx-auto mb-2 text-indigo-500" />
          <p className="text-2xl font-bold">{stats.total}</p>
          <p className="text-xs text-[var(--text-tertiary)]">Total</p>
        </div>
        <div className="lab-card p-4 text-center">
          <CheckCircle className="w-6 h-6 mx-auto mb-2 text-green-500" />
          <p className="text-2xl font-bold text-green-600">{stats.operational}</p>
          <p className="text-xs text-[var(--text-tertiary)]">Operacionais</p>
        </div>
        <div className="lab-card p-4 text-center">
          <Calendar className="w-6 h-6 mx-auto mb-2 text-amber-500" />
          <p className="text-2xl font-bold text-amber-600">{stats.calibrationDue}</p>
          <p className="text-xs text-[var(--text-tertiary)]">Calibração Pendente</p>
        </div>
        <div className="lab-card p-4 text-center">
          <Wrench className="w-6 h-6 mx-auto mb-2 text-blue-500" />
          <p className="text-2xl font-bold text-blue-600">{stats.maintenance}</p>
          <p className="text-xs text-[var(--text-tertiary)]">Em Manutenção</p>
        </div>
      </div>

      {/* Cadastro ou Detalhes */}
      {!selectedEquipment ? (
        <div className="lab-card">
          <h2 className="lab-section-title">Cadastrar Equipamento</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="md:col-span-2">
              <label className="lab-label">Nome do Equipamento *</label>
              <input
                type="text"
                value={newEquipment.name}
                onChange={(e) => setNewEquipment({ ...newEquipment, name: e.target.value })}
                placeholder="Ex: Balança Analítica"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">TAG *</label>
              <input
                type="text"
                value={newEquipment.tag}
                onChange={(e) => setNewEquipment({ ...newEquipment, tag: e.target.value })}
                placeholder="Ex: BAL-001"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Status</label>
              <select
                value={newEquipment.status}
                onChange={(e) => setNewEquipment({ ...newEquipment, status: e.target.value })}
                className="lab-input"
              >
                {Object.entries(statusConfig).map(([key, value]) => (
                  <option key={key} value={key}>{value.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="lab-label">Fabricante</label>
              <input
                type="text"
                value={newEquipment.manufacturer}
                onChange={(e) => setNewEquipment({ ...newEquipment, manufacturer: e.target.value })}
                placeholder="Ex: Mettler Toledo"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Modelo</label>
              <input
                type="text"
                value={newEquipment.model}
                onChange={(e) => setNewEquipment({ ...newEquipment, model: e.target.value })}
                placeholder="Modelo"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Nº de Série</label>
              <input
                type="text"
                value={newEquipment.serialNumber}
                onChange={(e) => setNewEquipment({ ...newEquipment, serialNumber: e.target.value })}
                placeholder="S/N"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Localização</label>
              <input
                type="text"
                value={newEquipment.location}
                onChange={(e) => setNewEquipment({ ...newEquipment, location: e.target.value })}
                placeholder="Ex: Lab. CQ"
                className="lab-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="lab-label">Data de Instalação</label>
              <input
                type="date"
                value={newEquipment.installDate}
                onChange={(e) => setNewEquipment({ ...newEquipment, installDate: e.target.value })}
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Última Calibração</label>
              <input
                type="date"
                value={newEquipment.lastCalibration}
                onChange={(e) => setNewEquipment({ ...newEquipment, lastCalibration: e.target.value })}
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Próxima Calibração</label>
              <input
                type="date"
                value={newEquipment.nextCalibration}
                onChange={(e) => setNewEquipment({ ...newEquipment, nextCalibration: e.target.value })}
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Próxima Manutenção</label>
              <input
                type="date"
                value={newEquipment.nextMaintenance}
                onChange={(e) => setNewEquipment({ ...newEquipment, nextMaintenance: e.target.value })}
                className="lab-input"
              />
            </div>
          </div>

          {/* Qualificação */}
          <div className="p-4 rounded-lg bg-[var(--bg-secondary)] mb-4">
            <h3 className="font-medium mb-3 flex items-center gap-2">
              <FileCheck className="w-4 h-4" />
              Qualificação (IQ/OQ/PQ)
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="lab-label">IQ - Instalação</label>
                <input
                  type="date"
                  value={newEquipment.iqDate}
                  onChange={(e) => setNewEquipment({ ...newEquipment, iqDate: e.target.value })}
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">OQ - Operação</label>
                <input
                  type="date"
                  value={newEquipment.oqDate}
                  onChange={(e) => setNewEquipment({ ...newEquipment, oqDate: e.target.value })}
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">PQ - Performance</label>
                <input
                  type="date"
                  value={newEquipment.pqDate}
                  onChange={(e) => setNewEquipment({ ...newEquipment, pqDate: e.target.value })}
                  className="lab-input"
                />
              </div>
            </div>
          </div>

          <button
            onClick={addEquipment}
            className="lab-btn-primary w-full flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Cadastrar Equipamento
          </button>
        </div>
      ) : (
        /* Detalhes do Equipamento */
        <div className="lab-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="lab-section-title mb-0">
              {selectedEquipment.name} ({selectedEquipment.tag})
            </h2>
            <button
              onClick={() => setSelectedEquipment(null)}
              className="text-sm text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
            >
              ← Voltar
            </button>
          </div>

          {/* Info do equipamento */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
              <p className="text-xs text-[var(--text-tertiary)]">Status</p>
              <p className={`font-medium ${statusConfig[selectedEquipment.status].textColor}`}>
                {statusConfig[selectedEquipment.status].label}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
              <p className="text-xs text-[var(--text-tertiary)]">Última Calibração</p>
              <p className="font-medium">{selectedEquipment.lastCalibration || '-'}</p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
              <p className="text-xs text-[var(--text-tertiary)]">Próxima Calibração</p>
              <p className={`font-medium ${getCalibrationStatus(selectedEquipment.nextCalibration).color}`}>
                {selectedEquipment.nextCalibration || '-'}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
              <p className="text-xs text-[var(--text-tertiary)]">Localização</p>
              <p className="font-medium">{selectedEquipment.location || '-'}</p>
            </div>
          </div>

          {/* Adicionar Registro */}
          <div className="p-4 rounded-lg border-2 border-[var(--border-medium)] mb-6">
            <h3 className="font-medium mb-4">Novo Registro</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="lab-label">Tipo</label>
                <select
                  value={newRecord.type}
                  onChange={(e) => setNewRecord({ ...newRecord, type: e.target.value })}
                  className="lab-input"
                >
                  <option value="calibration">Calibração</option>
                  <option value="maintenance">Manutenção</option>
                  <option value="qualification">Qualificação</option>
                </select>
              </div>
              <div>
                <label className="lab-label">Data</label>
                <input
                  type="date"
                  value={newRecord.date}
                  onChange={(e) => setNewRecord({ ...newRecord, date: e.target.value })}
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">Resultado</label>
                <select
                  value={newRecord.result}
                  onChange={(e) => setNewRecord({ ...newRecord, result: e.target.value })}
                  className="lab-input"
                >
                  <option value="approved">Aprovado</option>
                  <option value="rejected">Reprovado</option>
                </select>
              </div>
              <div>
                <label className="lab-label">Próxima Data</label>
                <input
                  type="date"
                  value={newRecord.nextDate}
                  onChange={(e) => setNewRecord({ ...newRecord, nextDate: e.target.value })}
                  className="lab-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="lab-label">Descrição</label>
                <input
                  type="text"
                  value={newRecord.description}
                  onChange={(e) => setNewRecord({ ...newRecord, description: e.target.value })}
                  placeholder="Descrição do serviço..."
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">Técnico/Empresa</label>
                <input
                  type="text"
                  value={newRecord.technician}
                  onChange={(e) => setNewRecord({ ...newRecord, technician: e.target.value })}
                  placeholder="Responsável"
                  className="lab-input"
                />
              </div>
            </div>

            <button
              onClick={addRecord}
              className="lab-btn-secondary flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Adicionar Registro
            </button>
          </div>

          {/* Histórico */}
          <div>
            <h3 className="font-medium mb-4">Histórico de Registros</h3>
            {selectedEquipment.records && selectedEquipment.records.length > 0 ? (
              <div className="space-y-2">
                {selectedEquipment.records.map(record => (
                  <div key={record.id} className="p-3 rounded-lg bg-[var(--bg-secondary)] flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        record.type === 'calibration' ? 'bg-blue-100 text-blue-800' :
                        record.type === 'maintenance' ? 'bg-amber-100 text-amber-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        {record.type === 'calibration' ? 'Calibração' :
                         record.type === 'maintenance' ? 'Manutenção' : 'Qualificação'}
                      </span>
                      <span className="text-sm">{record.date}</span>
                      <span className="text-sm text-[var(--text-secondary)]">{record.description}</span>
                    </div>
                    <span className={`text-sm font-medium ${
                      record.result === 'approved' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {record.result === 'approved' ? '✓ Aprovado' : '✗ Reprovado'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[var(--text-tertiary)]">Nenhum registro encontrado</p>
            )}
          </div>
        </div>
      )}

      {/* Lista de Equipamentos */}
      {equipment.length > 0 && !selectedEquipment && (
        <div className="lab-card">
          <h2 className="lab-section-title">Equipamentos Cadastrados</h2>
          
          <div className="space-y-3">
            {equipment.map(equip => {
              const calStatus = getCalibrationStatus(equip.nextCalibration);
              return (
                <div
                  key={equip.id}
                  className="p-4 rounded-lg border border-[var(--border-light)] hover:border-[var(--color-purple)] transition-colors cursor-pointer"
                  onClick={() => setSelectedEquipment(equip)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className={`w-3 h-3 rounded-full ${statusConfig[equip.status].color}`} />
                      <div>
                        <p className="font-medium">{equip.name}</p>
                        <p className="text-sm text-[var(--text-tertiary)]">{equip.tag} • {equip.manufacturer}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {calStatus.status !== 'ok' && calStatus.status !== 'unknown' && (
                        <span className={`flex items-center gap-1 text-sm ${calStatus.color}`}>
                          <AlertTriangle className="w-4 h-4" />
                          {calStatus.label}
                        </span>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteEquipment(equip.id);
                        }}
                        className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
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

      {/* Alertas */}
      {stats.calibrationDue > 0 && (
        <div className="lab-card border-2 border-amber-500">
          <h2 className="lab-section-title flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-500" />
            Alertas de Calibração
          </h2>
          
          <div className="space-y-2">
            {equipment
              .filter(e => ['due_soon', 'overdue'].includes(getCalibrationStatus(e.nextCalibration).status))
              .map(e => {
                const days = getDaysUntil(e.nextCalibration);
                return (
                  <div key={e.id} className={`p-3 rounded-lg flex items-center justify-between ${
                    days < 0 ? 'bg-red-50 dark:bg-red-900/20' : 'bg-amber-50 dark:bg-amber-900/20'
                  }`}>
                    <div>
                      <p className="font-medium">{e.name}</p>
                      <p className="text-sm text-[var(--text-tertiary)]">TAG: {e.tag}</p>
                    </div>
                    <span className={`text-sm font-medium ${days < 0 ? 'text-red-600' : 'text-amber-600'}`}>
                      {days < 0 
                        ? `Vencida há ${Math.abs(days)} dias` 
                        : `Vence em ${days} dias`}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {equipment.length === 0 && !selectedEquipment && (
        <div className="lab-card text-center py-12">
          <Microscope className="w-12 h-12 mx-auto text-[var(--text-tertiary)] mb-4" />
          <h3 className="text-lg font-medium mb-2">Nenhum equipamento cadastrado</h3>
          <p className="text-[var(--text-tertiary)]">
            Cadastre equipamentos para controlar calibração e manutenção
          </p>
        </div>
      )}
    </div>
  );
};

export default Equipment;
