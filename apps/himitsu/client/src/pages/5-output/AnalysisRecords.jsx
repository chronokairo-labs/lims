import { useState } from 'react';
import { FileText, Plus, Trash2, Save, Lock, Unlock, User, Calendar, Clock, CheckCircle, AlertTriangle, Download, Search, Filter } from 'lucide-react';
import { toast } from 'react-toastify';

const AnalysisRecords = () => {
  const [activeTab, setActiveTab] = useState('new'); // new, history, templates
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Templates de análise
  const analysisTemplates = [
    { id: 'raw-material', name: 'Matéria-Prima', fields: ['Identificação', 'Descrição', 'Aspecto', 'pH', 'Teor', 'Impurezas', 'Conclusão'] },
    { id: 'finished-product', name: 'Produto Acabado', fields: ['Lote', 'Validade', 'Aspecto', 'Identificação', 'Teor', 'Dissolução', 'Uniformidade', 'Conclusão'] },
    { id: 'water', name: 'Água Purificada', fields: ['Ponto', 'Condutividade', 'TOC', 'pH', 'Endotoxinas', 'Microbiologia', 'Conclusão'] },
    { id: 'stability', name: 'Estabilidade', fields: ['Tempo', 'Condição', 'Aspecto', 'Teor', 'Impurezas', 'Dissolução', 'Conclusão'] },
    { id: 'cleaning', name: 'Validação de Limpeza', fields: ['Equipamento', 'Produto', 'Swab/Rinse', 'Resultado', 'Limite', 'Status'] },
  ];

  // Registro atual
  const [currentRecord, setCurrentRecord] = useState({
    id: '',
    template: '',
    sampleId: '',
    batchNumber: '',
    product: '',
    analysisDate: new Date().toISOString().split('T')[0],
    analyst: '',
    reviewer: '',
    equipment: '',
    method: '',
    specification: '',
    fields: [],
    rawData: '',
    calculations: '',
    observations: '',
    conclusion: 'pending',
    status: 'draft',
    signatures: {
      analyst: null,
      reviewer: null,
    },
  });

  // Histórico de registros
  const [records, setRecords] = useState([
    {
      id: 'REG-2026-001',
      template: 'raw-material',
      sampleId: 'AM-001',
      batchNumber: 'L2026001',
      product: 'Paracetamol',
      analysisDate: '2026-02-20',
      analyst: 'Maria Silva',
      reviewer: 'João Santos',
      conclusion: 'approved',
      status: 'signed',
      signatures: {
        analyst: { name: 'Maria Silva', date: '2026-02-20 14:30', hash: 'a1b2c3' },
        reviewer: { name: 'João Santos', date: '2026-02-20 16:45', hash: 'd4e5f6' },
      },
    },
    {
      id: 'REG-2026-002',
      template: 'water',
      sampleId: 'H2O-015',
      batchNumber: '-',
      product: 'Água Purificada',
      analysisDate: '2026-02-21',
      analyst: 'Pedro Souza',
      reviewer: '',
      conclusion: 'approved',
      status: 'pending_review',
      signatures: {
        analyst: { name: 'Pedro Souza', date: '2026-02-21 10:00', hash: 'g7h8i9' },
        reviewer: null,
      },
    },
  ]);

  // Campos dinâmicos baseados no template
  const [dynamicFields, setDynamicFields] = useState([]);

  const selectTemplate = (templateId) => {
    const template = analysisTemplates.find(t => t.id === templateId);
    if (template) {
      setCurrentRecord(prev => ({
        ...prev,
        template: templateId,
        id: `REG-${new Date().getFullYear()}-${String(records.length + 1).padStart(3, '0')}`,
      }));
      setDynamicFields(template.fields.map((f, i) => ({
        id: `field-${i}`,
        name: f,
        specification: '',
        result: '',
        unit: '',
        status: 'pending',
      })));
    }
  };

  const updateField = (fieldId, key, value) => {
    setDynamicFields(prev => prev.map(f => 
      f.id === fieldId ? { ...f, [key]: value } : f
    ));
  };

  const evaluateField = (fieldId) => {
    setDynamicFields(prev => prev.map(f => {
      if (f.id === fieldId && f.specification && f.result) {
        // Simple evaluation logic
        const spec = f.specification.toLowerCase();
        const result = parseFloat(f.result);
        
        if (spec.includes('-')) {
          const [min, max] = spec.split('-').map(s => parseFloat(s.trim()));
          if (!isNaN(min) && !isNaN(max) && !isNaN(result)) {
            return { ...f, status: result >= min && result <= max ? 'pass' : 'fail' };
          }
        } else if (spec.includes('≤') || spec.includes('<=')) {
          const limit = parseFloat(spec.replace(/[≤<=]/g, '').trim());
          if (!isNaN(limit) && !isNaN(result)) {
            return { ...f, status: result <= limit ? 'pass' : 'fail' };
          }
        } else if (spec.includes('≥') || spec.includes('>=')) {
          const limit = parseFloat(spec.replace(/[≥>=]/g, '').trim());
          if (!isNaN(limit) && !isNaN(result)) {
            return { ...f, status: result >= limit ? 'pass' : 'fail' };
          }
        }
        // Text comparison
        if (spec === f.result.toLowerCase()) {
          return { ...f, status: 'pass' };
        }
        return { ...f, status: 'pending' };
      }
      return f;
    }));
  };

  const signRecord = (role) => {
    if (role === 'analyst' && !currentRecord.analyst) {
      toast.error('Informe o nome do analista');
      return;
    }
    if (role === 'reviewer' && !currentRecord.reviewer) {
      toast.error('Informe o nome do revisor');
      return;
    }

    const signature = {
      name: role === 'analyst' ? currentRecord.analyst : currentRecord.reviewer,
      date: new Date().toLocaleString('pt-BR'),
      hash: Math.random().toString(36).substring(2, 8),
    };

    setCurrentRecord(prev => ({
      ...prev,
      signatures: {
        ...prev.signatures,
        [role]: signature,
      },
      status: role === 'reviewer' ? 'signed' : 'pending_review',
    }));

    toast.success(`Assinatura ${role === 'analyst' ? 'do analista' : 'do revisor'} registrada`);
  };

  const saveRecord = () => {
    if (!currentRecord.template || !currentRecord.sampleId || !currentRecord.analyst) {
      toast.error('Preencha os campos obrigatórios');
      return;
    }

    const hasFailedFields = dynamicFields.some(f => f.status === 'fail');
    const allFieldsEvaluated = dynamicFields.every(f => f.status !== 'pending' || !f.result);

    const newRecord = {
      ...currentRecord,
      fields: dynamicFields,
      conclusion: hasFailedFields ? 'rejected' : (allFieldsEvaluated ? 'approved' : 'pending'),
      createdAt: new Date().toISOString(),
    };

    setRecords([...records, newRecord]);
    toast.success('Registro salvo com sucesso');

    // Reset form
    setCurrentRecord({
      id: '',
      template: '',
      sampleId: '',
      batchNumber: '',
      product: '',
      analysisDate: new Date().toISOString().split('T')[0],
      analyst: '',
      reviewer: '',
      equipment: '',
      method: '',
      specification: '',
      fields: [],
      rawData: '',
      calculations: '',
      observations: '',
      conclusion: 'pending',
      status: 'draft',
      signatures: { analyst: null, reviewer: null },
    });
    setDynamicFields([]);
    setActiveTab('history');
  };

  const getStatusBadge = (status) => {
    const styles = {
      draft: 'bg-gray-500/20 text-gray-400',
      pending_review: 'bg-yellow-500/20 text-yellow-400',
      signed: 'bg-emerald-500/20 text-emerald-400',
    };
    const labels = {
      draft: 'Rascunho',
      pending_review: 'Aguardando Revisão',
      signed: 'Assinado',
    };
    return <span className={`px-2 py-1 rounded text-xs ${styles[status]}`}>{labels[status]}</span>;
  };

  const getConclusionBadge = (conclusion) => {
    const styles = {
      pending: 'bg-gray-500/20 text-gray-400',
      approved: 'bg-emerald-500/20 text-emerald-400',
      rejected: 'bg-red-500/20 text-red-400',
    };
    const labels = {
      pending: 'Pendente',
      approved: 'Aprovado',
      rejected: 'Reprovado',
    };
    return <span className={`px-2 py-1 rounded text-xs ${styles[conclusion]}`}>{labels[conclusion]}</span>;
  };

  const filteredRecords = records.filter(r => {
    const matchesSearch = r.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         r.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         r.sampleId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || r.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <FileText className="text-indigo-400" size={28} />
        <div>
          <h1 className="text-2xl font-bold">Registros de Análise</h1>
          <p className="text-gray-400">Formulários eletrônicos • Assinatura digital • Rastreabilidade</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'new', label: 'Novo Registro', icon: Plus },
          { id: 'history', label: 'Histórico', icon: Clock },
          { id: 'templates', label: 'Templates', icon: FileText },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              activeTab === id
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </div>

      {/* New Record Tab */}
      {activeTab === 'new' && (
        <div className="space-y-6">
          {/* Template Selection */}
          {!currentRecord.template && (
            <div className="bg-slate-800 rounded-xl p-6">
              <h3 className="text-xl font-semibold mb-4">Selecione o Tipo de Análise</h3>
              <div className="grid grid-cols-5 gap-4">
                {analysisTemplates.map(template => (
                  <button
                    key={template.id}
                    onClick={() => selectTemplate(template.id)}
                    className="bg-slate-700 hover:bg-slate-600 p-4 rounded-lg text-center transition-colors"
                  >
                    <FileText className="mx-auto mb-2 text-indigo-400" size={24} />
                    <span className="text-sm">{template.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Record Form */}
          {currentRecord.template && (
            <>
              {/* Header Info */}
              <div className="bg-slate-800 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold">
                    {analysisTemplates.find(t => t.id === currentRecord.template)?.name}
                  </h3>
                  <span className="text-lg font-mono text-indigo-400">{currentRecord.id}</span>
                </div>
                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">ID Amostra *</label>
                    <input
                      type="text"
                      value={currentRecord.sampleId}
                      onChange={(e) => setCurrentRecord({ ...currentRecord, sampleId: e.target.value })}
                      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                      placeholder="AM-001"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Lote</label>
                    <input
                      type="text"
                      value={currentRecord.batchNumber}
                      onChange={(e) => setCurrentRecord({ ...currentRecord, batchNumber: e.target.value })}
                      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                      placeholder="L2026001"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Produto</label>
                    <input
                      type="text"
                      value={currentRecord.product}
                      onChange={(e) => setCurrentRecord({ ...currentRecord, product: e.target.value })}
                      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                      placeholder="Nome do produto"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Data da Análise</label>
                    <input
                      type="date"
                      value={currentRecord.analysisDate}
                      onChange={(e) => setCurrentRecord({ ...currentRecord, analysisDate: e.target.value })}
                      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-4 mt-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Analista *</label>
                    <input
                      type="text"
                      value={currentRecord.analyst}
                      onChange={(e) => setCurrentRecord({ ...currentRecord, analyst: e.target.value })}
                      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                      placeholder="Nome completo"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Revisor</label>
                    <input
                      type="text"
                      value={currentRecord.reviewer}
                      onChange={(e) => setCurrentRecord({ ...currentRecord, reviewer: e.target.value })}
                      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                      placeholder="Nome completo"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Equipamento</label>
                    <input
                      type="text"
                      value={currentRecord.equipment}
                      onChange={(e) => setCurrentRecord({ ...currentRecord, equipment: e.target.value })}
                      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                      placeholder="TAG do equipamento"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Método</label>
                    <input
                      type="text"
                      value={currentRecord.method}
                      onChange={(e) => setCurrentRecord({ ...currentRecord, method: e.target.value })}
                      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                      placeholder="POP ou referência"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic Fields */}
              <div className="bg-slate-800 rounded-xl p-6">
                <h3 className="text-xl font-semibold mb-4">Resultados</h3>
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-gray-400 border-b border-slate-700">
                      <th className="pb-2 w-1/5">Parâmetro</th>
                      <th className="pb-2 w-1/5">Especificação</th>
                      <th className="pb-2 w-1/5">Resultado</th>
                      <th className="pb-2 w-1/10">Unidade</th>
                      <th className="pb-2 w-1/10">Status</th>
                      <th className="pb-2 w-1/10">Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dynamicFields.map((field) => (
                      <tr key={field.id} className="border-b border-slate-700/50">
                        <td className="py-2">
                          <span className="font-medium">{field.name}</span>
                        </td>
                        <td className="py-2">
                          <input
                            type="text"
                            value={field.specification}
                            onChange={(e) => updateField(field.id, 'specification', e.target.value)}
                            className="w-full bg-slate-700/50 border border-slate-600 rounded px-2 py-1 text-sm"
                            placeholder="Ex: 98.0-102.0"
                          />
                        </td>
                        <td className="py-2">
                          <input
                            type="text"
                            value={field.result}
                            onChange={(e) => updateField(field.id, 'result', e.target.value)}
                            className="w-full bg-slate-700/50 border border-slate-600 rounded px-2 py-1 text-sm"
                            placeholder="Resultado"
                          />
                        </td>
                        <td className="py-2">
                          <input
                            type="text"
                            value={field.unit}
                            onChange={(e) => updateField(field.id, 'unit', e.target.value)}
                            className="w-full bg-slate-700/50 border border-slate-600 rounded px-2 py-1 text-sm"
                            placeholder="%"
                          />
                        </td>
                        <td className="py-2">
                          {field.status === 'pass' && (
                            <span className="flex items-center gap-1 text-emerald-400 text-sm">
                              <CheckCircle size={16} /> OK
                            </span>
                          )}
                          {field.status === 'fail' && (
                            <span className="flex items-center gap-1 text-red-400 text-sm">
                              <AlertTriangle size={16} /> NC
                            </span>
                          )}
                          {field.status === 'pending' && (
                            <span className="text-gray-400 text-sm">-</span>
                          )}
                        </td>
                        <td className="py-2">
                          <button
                            onClick={() => evaluateField(field.id)}
                            className="text-xs bg-slate-600 hover:bg-slate-500 px-2 py-1 rounded"
                          >
                            Avaliar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Raw Data & Calculations */}
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-slate-800 rounded-xl p-6">
                  <h3 className="text-lg font-semibold mb-3">Dados Brutos</h3>
                  <textarea
                    value={currentRecord.rawData}
                    onChange={(e) => setCurrentRecord({ ...currentRecord, rawData: e.target.value })}
                    placeholder="Cole ou digite os dados brutos aqui..."
                    rows={6}
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 font-mono text-sm"
                  />
                </div>
                <div className="bg-slate-800 rounded-xl p-6">
                  <h3 className="text-lg font-semibold mb-3">Cálculos</h3>
                  <textarea
                    value={currentRecord.calculations}
                    onChange={(e) => setCurrentRecord({ ...currentRecord, calculations: e.target.value })}
                    placeholder="Fórmulas e cálculos utilizados..."
                    rows={6}
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 font-mono text-sm"
                  />
                </div>
              </div>

              {/* Observations */}
              <div className="bg-slate-800 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-3">Observações</h3>
                <textarea
                  value={currentRecord.observations}
                  onChange={(e) => setCurrentRecord({ ...currentRecord, observations: e.target.value })}
                  placeholder="Observações relevantes sobre a análise..."
                  rows={3}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>

              {/* Signatures */}
              <div className="bg-slate-800 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4">Assinaturas Eletrônicas</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className={`p-4 rounded-lg border ${currentRecord.signatures.analyst ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-slate-600 bg-slate-700/50'}`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-medium">Analista</span>
                      {currentRecord.signatures.analyst ? (
                        <Lock size={18} className="text-emerald-400" />
                      ) : (
                        <Unlock size={18} className="text-gray-400" />
                      )}
                    </div>
                    {currentRecord.signatures.analyst ? (
                      <div className="text-sm">
                        <p className="flex items-center gap-2"><User size={14} /> {currentRecord.signatures.analyst.name}</p>
                        <p className="flex items-center gap-2 text-gray-400"><Calendar size={14} /> {currentRecord.signatures.analyst.date}</p>
                        <p className="text-xs text-gray-500 mt-2">Hash: {currentRecord.signatures.analyst.hash}</p>
                      </div>
                    ) : (
                      <button
                        onClick={() => signRecord('analyst')}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 py-2 rounded-lg transition-colors"
                      >
                        Assinar como Analista
                      </button>
                    )}
                  </div>
                  <div className={`p-4 rounded-lg border ${currentRecord.signatures.reviewer ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-slate-600 bg-slate-700/50'}`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-medium">Revisor</span>
                      {currentRecord.signatures.reviewer ? (
                        <Lock size={18} className="text-emerald-400" />
                      ) : (
                        <Unlock size={18} className="text-gray-400" />
                      )}
                    </div>
                    {currentRecord.signatures.reviewer ? (
                      <div className="text-sm">
                        <p className="flex items-center gap-2"><User size={14} /> {currentRecord.signatures.reviewer.name}</p>
                        <p className="flex items-center gap-2 text-gray-400"><Calendar size={14} /> {currentRecord.signatures.reviewer.date}</p>
                        <p className="text-xs text-gray-500 mt-2">Hash: {currentRecord.signatures.reviewer.hash}</p>
                      </div>
                    ) : (
                      <button
                        onClick={() => signRecord('reviewer')}
                        disabled={!currentRecord.signatures.analyst}
                        className={`w-full py-2 rounded-lg transition-colors ${
                          currentRecord.signatures.analyst
                            ? 'bg-indigo-600 hover:bg-indigo-700'
                            : 'bg-slate-600 cursor-not-allowed'
                        }`}
                      >
                        Assinar como Revisor
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-between">
                <button
                  onClick={() => {
                    setCurrentRecord({
                      id: '', template: '', sampleId: '', batchNumber: '', product: '',
                      analysisDate: new Date().toISOString().split('T')[0], analyst: '',
                      reviewer: '', equipment: '', method: '', specification: '', fields: [],
                      rawData: '', calculations: '', observations: '', conclusion: 'pending',
                      status: 'draft', signatures: { analyst: null, reviewer: null },
                    });
                    setDynamicFields([]);
                  }}
                  className="bg-slate-600 hover:bg-slate-500 px-6 py-2 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  onClick={saveRecord}
                  className="bg-emerald-600 hover:bg-emerald-700 px-6 py-2 rounded-lg flex items-center gap-2"
                >
                  <Save size={18} />
                  Salvar Registro
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="bg-slate-800 rounded-xl p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Buscar por ID, produto ou amostra..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg pl-10 pr-4 py-2"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-slate-700 border border-slate-600 rounded-lg px-4 py-2"
            >
              <option value="all">Todos os Status</option>
              <option value="draft">Rascunho</option>
              <option value="pending_review">Aguardando Revisão</option>
              <option value="signed">Assinado</option>
            </select>
          </div>

          {filteredRecords.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Nenhum registro encontrado</p>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-400 border-b border-slate-700">
                  <th className="pb-3">ID</th>
                  <th className="pb-3">Tipo</th>
                  <th className="pb-3">Amostra</th>
                  <th className="pb-3">Produto</th>
                  <th className="pb-3">Data</th>
                  <th className="pb-3">Analista</th>
                  <th className="pb-3">Conclusão</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                    <td className="py-3 font-mono text-indigo-400">{record.id}</td>
                    <td className="py-3">{analysisTemplates.find(t => t.id === record.template)?.name}</td>
                    <td className="py-3">{record.sampleId}</td>
                    <td className="py-3">{record.product}</td>
                    <td className="py-3">{new Date(record.analysisDate).toLocaleDateString('pt-BR')}</td>
                    <td className="py-3">{record.analyst}</td>
                    <td className="py-3">{getConclusionBadge(record.conclusion)}</td>
                    <td className="py-3">{getStatusBadge(record.status)}</td>
                    <td className="py-3">
                      <button className="text-indigo-400 hover:text-indigo-300 mr-2">
                        <FileText size={16} />
                      </button>
                      <button className="text-gray-400 hover:text-gray-300">
                        <Download size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Templates Tab */}
      {activeTab === 'templates' && (
        <div className="bg-slate-800 rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4">Templates Disponíveis</h3>
          <div className="grid grid-cols-2 gap-4">
            {analysisTemplates.map(template => (
              <div key={template.id} className="bg-slate-700/50 rounded-lg p-4">
                <h4 className="font-semibold text-lg mb-2">{template.name}</h4>
                <p className="text-sm text-gray-400 mb-3">Campos: {template.fields.length}</p>
                <div className="flex flex-wrap gap-2">
                  {template.fields.map((field, i) => (
                    <span key={i} className="text-xs bg-slate-600 px-2 py-1 rounded">
                      {field}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-slate-800 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-indigo-400">{records.length}</div>
          <div className="text-sm text-gray-400">Total de Registros</div>
        </div>
        <div className="bg-slate-800 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-emerald-400">
            {records.filter(r => r.status === 'signed').length}
          </div>
          <div className="text-sm text-gray-400">Assinados</div>
        </div>
        <div className="bg-slate-800 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-yellow-400">
            {records.filter(r => r.status === 'pending_review').length}
          </div>
          <div className="text-sm text-gray-400">Aguardando Revisão</div>
        </div>
        <div className="bg-slate-800 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-red-400">
            {records.filter(r => r.conclusion === 'rejected').length}
          </div>
          <div className="text-sm text-gray-400">Reprovados</div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisRecords;
