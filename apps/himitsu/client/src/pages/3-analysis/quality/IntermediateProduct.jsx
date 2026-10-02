import { useState } from 'react';
import { Layers, Plus, Calculator, CheckCircle, XCircle, AlertTriangle, Clock, Thermometer, Gauge } from 'lucide-react';
import { toast } from 'react-toastify';

const IntermediateProduct = () => {
  const [activeTab, setActiveTab] = useState('ipc'); // ipc (In-Process Control), batch, history

  // Parâmetros críticos de processo
  const criticalParameters = {
    granulation: [
      { id: 'moisture', name: 'Umidade', unit: '%', spec: '1.0 - 3.0', critical: true },
      { id: 'particle_size', name: 'Tamanho de Partícula', unit: 'µm', spec: '150 - 500', critical: true },
      { id: 'flow', name: 'Fluxo', unit: 'g/s', spec: '≥ 5', critical: false },
      { id: 'density', name: 'Densidade', unit: 'g/mL', spec: '0.4 - 0.6', critical: false },
    ],
    compression: [
      { id: 'hardness', name: 'Dureza', unit: 'N', spec: '50 - 100', critical: true },
      { id: 'friability', name: 'Friabilidade', unit: '%', spec: '≤ 1.0', critical: true },
      { id: 'weight', name: 'Peso Médio', unit: 'mg', spec: '± 5%', critical: true },
      { id: 'thickness', name: 'Espessura', unit: 'mm', spec: '3.0 - 3.5', critical: false },
      { id: 'disintegration', name: 'Desintegração', unit: 'min', spec: '≤ 15', critical: true },
    ],
    coating: [
      { id: 'weight_gain', name: 'Ganho de Peso', unit: '%', spec: '3.0 - 4.0', critical: true },
      { id: 'appearance', name: 'Aspecto', unit: 'visual', spec: 'Conforme', critical: false },
      { id: 'color', name: 'Cor', unit: 'visual', spec: 'Uniforme', critical: false },
    ],
    encapsulation: [
      { id: 'fill_weight', name: 'Peso de Enchimento', unit: 'mg', spec: '± 3%', critical: true },
      { id: 'capsule_closure', name: 'Fechamento', unit: 'visual', spec: 'Sem defeitos', critical: true },
      { id: 'disintegration_cap', name: 'Desintegração', unit: 'min', spec: '≤ 30', critical: true },
    ],
    liquid: [
      { id: 'ph', name: 'pH', unit: '', spec: '6.0 - 7.0', critical: true },
      { id: 'viscosity', name: 'Viscosidade', unit: 'cP', spec: '50 - 150', critical: false },
      { id: 'density_liq', name: 'Densidade', unit: 'g/mL', spec: '1.00 - 1.05', critical: false },
      { id: 'clarity', name: 'Limpidez', unit: 'visual', spec: 'Límpido', critical: true },
    ],
  };

  // Estado do lote em processo
  const [currentBatch, setCurrentBatch] = useState({
    number: '',
    product: '',
    stage: 'granulation',
    startTime: '',
    equipment: '',
    operator: '',
    readings: [],
  });

  // Leitura atual
  const [newReading, setNewReading] = useState({
    parameter: '',
    value: '',
    time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
  });

  // Histórico de lotes
  const [batches, setBatches] = useState([
    {
      number: 'LT-2026-001',
      product: 'Paracetamol 500mg',
      stage: 'compression',
      status: 'approved',
      date: '2026-02-20',
      readings: [
        { parameter: 'hardness', value: '75', status: 'pass', time: '08:30' },
        { parameter: 'weight', value: '502', status: 'pass', time: '08:35' },
        { parameter: 'friability', value: '0.5', status: 'pass', time: '09:00' },
      ],
    },
  ]);

  const stageLabels = {
    granulation: 'Granulação',
    compression: 'Compressão',
    coating: 'Revestimento',
    encapsulation: 'Encapsulação',
    liquid: 'Líquidos',
  };

  const addReading = () => {
    if (!newReading.parameter || !newReading.value) {
      toast.error('Preencha parâmetro e valor');
      return;
    }

    const params = criticalParameters[currentBatch.stage];
    const param = params.find(p => p.id === newReading.parameter);
    
    // Evaluate against spec
    let status = 'pending';
    const value = parseFloat(newReading.value);
    const spec = param?.spec || '';

    if (spec.includes('-')) {
      const [min, max] = spec.split('-').map(s => parseFloat(s.trim()));
      if (!isNaN(min) && !isNaN(max) && !isNaN(value)) {
        status = value >= min && value <= max ? 'pass' : 'fail';
      }
    } else if (spec.includes('≤')) {
      const limit = parseFloat(spec.replace('≤', '').trim());
      if (!isNaN(limit) && !isNaN(value)) {
        status = value <= limit ? 'pass' : 'fail';
      }
    } else if (spec.includes('≥')) {
      const limit = parseFloat(spec.replace('≥', '').trim());
      if (!isNaN(limit) && !isNaN(value)) {
        status = value >= limit ? 'pass' : 'fail';
      }
    } else if (spec.includes('±')) {
      status = 'pass'; // Would need nominal value for proper evaluation
    } else if (spec.toLowerCase() === newReading.value.toLowerCase()) {
      status = 'pass';
    }

    const reading = {
      ...newReading,
      status,
      parameterName: param?.name,
      unit: param?.unit,
      spec: param?.spec,
      critical: param?.critical,
    };

    setCurrentBatch(prev => ({
      ...prev,
      readings: [...prev.readings, reading],
    }));

    if (status === 'fail' && param?.critical) {
      toast.error(`ALERTA: Parâmetro crítico fora de especificação!`);
    } else {
      toast.success('Leitura registrada');
    }

    setNewReading({
      parameter: '',
      value: '',
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    });
  };

  const finishBatch = () => {
    if (!currentBatch.number || currentBatch.readings.length === 0) {
      toast.error('Informe o lote e adicione leituras');
      return;
    }

    const hasCriticalFailure = currentBatch.readings.some(r => r.critical && r.status === 'fail');
    const batch = {
      ...currentBatch,
      status: hasCriticalFailure ? 'rejected' : 'approved',
      date: new Date().toISOString().split('T')[0],
    };

    setBatches([...batches, batch]);
    toast.success(`Lote ${hasCriticalFailure ? 'reprovado' : 'aprovado'}`);

    setCurrentBatch({
      number: '',
      product: '',
      stage: 'granulation',
      startTime: '',
      equipment: '',
      operator: '',
      readings: [],
    });
  };

  const getStatusBadge = (status) => {
    const styles = {
      pass: 'bg-emerald-500/20 text-emerald-400',
      fail: 'bg-red-500/20 text-red-400',
      pending: 'bg-gray-500/20 text-gray-400',
      approved: 'bg-emerald-500/20 text-emerald-400',
      rejected: 'bg-red-500/20 text-red-400',
    };
    const labels = {
      pass: 'OK',
      fail: 'NC',
      pending: '-',
      approved: 'Aprovado',
      rejected: 'Reprovado',
    };
    return <span className={`px-2 py-1 rounded text-xs ${styles[status]}`}>{labels[status]}</span>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Layers className="text-cyan-400" size={28} />
        <div>
          <h1 className="text-2xl font-bold">Produto Intermediário</h1>
          <p className="text-gray-400">Controle em Processo • Parâmetros Críticos • IPC</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'ipc', label: 'Controle em Processo', icon: Gauge },
          { id: 'batch', label: 'Lote Atual', icon: Clock },
          { id: 'history', label: 'Histórico', icon: Layers },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              activeTab === id
                ? 'bg-cyan-600 text-white'
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </div>

      {/* IPC Tab */}
      {activeTab === 'ipc' && (
        <div className="space-y-6">
          {/* Batch Info */}
          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4">Informações do Lote</h3>
            <div className="grid grid-cols-5 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Nº Lote *</label>
                <input
                  type="text"
                  value={currentBatch.number}
                  onChange={(e) => setCurrentBatch({ ...currentBatch, number: e.target.value })}
                  placeholder="LT-2026-XXX"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Produto</label>
                <input
                  type="text"
                  value={currentBatch.product}
                  onChange={(e) => setCurrentBatch({ ...currentBatch, product: e.target.value })}
                  placeholder="Nome do produto"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Etapa</label>
                <select
                  value={currentBatch.stage}
                  onChange={(e) => setCurrentBatch({ ...currentBatch, stage: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                >
                  {Object.entries(stageLabels).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Equipamento</label>
                <input
                  type="text"
                  value={currentBatch.equipment}
                  onChange={(e) => setCurrentBatch({ ...currentBatch, equipment: e.target.value })}
                  placeholder="TAG"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Operador</label>
                <input
                  type="text"
                  value={currentBatch.operator}
                  onChange={(e) => setCurrentBatch({ ...currentBatch, operator: e.target.value })}
                  placeholder="Nome"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
            </div>
          </div>

          {/* Parameters Reference */}
          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4">
              Parâmetros - {stageLabels[currentBatch.stage]}
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {criticalParameters[currentBatch.stage]?.map(param => (
                <div
                  key={param.id}
                  className={`p-3 rounded-lg border ${
                    param.critical 
                      ? 'border-red-500/50 bg-red-500/10' 
                      : 'border-slate-600 bg-slate-700/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{param.name}</span>
                    {param.critical && (
                      <span className="text-xs text-red-400 flex items-center gap-1">
                        <AlertTriangle size={12} /> Crítico
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-400 mt-1">
                    Especificação: {param.spec} {param.unit}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Add Reading */}
          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4">Nova Leitura</h3>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-sm text-gray-400 mb-1">Parâmetro</label>
                <select
                  value={newReading.parameter}
                  onChange={(e) => setNewReading({ ...newReading, parameter: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                >
                  <option value="">Selecione</option>
                  {criticalParameters[currentBatch.stage]?.map(param => (
                    <option key={param.id} value={param.id}>
                      {param.name} {param.critical ? '(Crítico)' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-sm text-gray-400 mb-1">Valor</label>
                <input
                  type="text"
                  value={newReading.value}
                  onChange={(e) => setNewReading({ ...newReading, value: e.target.value })}
                  placeholder="Resultado"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
              <div className="w-32">
                <label className="block text-sm text-gray-400 mb-1">Hora</label>
                <input
                  type="text"
                  value={newReading.time}
                  onChange={(e) => setNewReading({ ...newReading, time: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={addReading}
                  className="bg-cyan-600 hover:bg-cyan-700 px-4 py-2 rounded-lg flex items-center gap-2"
                >
                  <Plus size={18} />
                  Adicionar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Current Batch Tab */}
      {activeTab === 'batch' && (
        <div className="bg-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold">Leituras do Lote {currentBatch.number || '-'}</h3>
            {currentBatch.readings.length > 0 && (
              <button
                onClick={finishBatch}
                className="bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded-lg"
              >
                Finalizar Lote
              </button>
            )}
          </div>
          
          {currentBatch.readings.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Nenhuma leitura registrada</p>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-400 border-b border-slate-700">
                  <th className="pb-2">Hora</th>
                  <th className="pb-2">Parâmetro</th>
                  <th className="pb-2">Especificação</th>
                  <th className="pb-2">Resultado</th>
                  <th className="pb-2">Unidade</th>
                  <th className="pb-2">Crítico</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {currentBatch.readings.map((reading, idx) => (
                  <tr key={idx} className={`border-b border-slate-700/50 ${reading.status === 'fail' && reading.critical ? 'bg-red-500/10' : ''}`}>
                    <td className="py-2">{reading.time}</td>
                    <td className="py-2 font-medium">{reading.parameterName}</td>
                    <td className="py-2 text-gray-400">{reading.spec}</td>
                    <td className="py-2">{reading.value}</td>
                    <td className="py-2 text-gray-400">{reading.unit}</td>
                    <td className="py-2">
                      {reading.critical && <AlertTriangle size={16} className="text-red-400" />}
                    </td>
                    <td className="py-2">{getStatusBadge(reading.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="bg-slate-800 rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4">Histórico de Lotes</h3>
          {batches.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Nenhum lote registrado</p>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-400 border-b border-slate-700">
                  <th className="pb-2">Lote</th>
                  <th className="pb-2">Produto</th>
                  <th className="pb-2">Etapa</th>
                  <th className="pb-2">Data</th>
                  <th className="pb-2">Leituras</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {batches.map((batch, idx) => (
                  <tr key={idx} className="border-b border-slate-700/50">
                    <td className="py-2 font-mono text-cyan-400">{batch.number}</td>
                    <td className="py-2">{batch.product}</td>
                    <td className="py-2">{stageLabels[batch.stage]}</td>
                    <td className="py-2">{batch.date}</td>
                    <td className="py-2">{batch.readings.length}</td>
                    <td className="py-2">{getStatusBadge(batch.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-slate-800 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-cyan-400">{batches.length}</div>
          <div className="text-sm text-gray-400">Lotes Processados</div>
        </div>
        <div className="bg-slate-800 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-emerald-400">
            {batches.filter(b => b.status === 'approved').length}
          </div>
          <div className="text-sm text-gray-400">Aprovados</div>
        </div>
        <div className="bg-slate-800 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-red-400">
            {batches.filter(b => b.status === 'rejected').length}
          </div>
          <div className="text-sm text-gray-400">Reprovados</div>
        </div>
        <div className="bg-slate-800 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-yellow-400">{currentBatch.readings.length}</div>
          <div className="text-sm text-gray-400">Leituras Atuais</div>
        </div>
      </div>
    </div>
  );
};

export default IntermediateProduct;
