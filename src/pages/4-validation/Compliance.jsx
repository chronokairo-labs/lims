import { useState } from 'react';
import { Shield, CheckCircle, XCircle, AlertTriangle, FileText, Calendar, User, Building, ClipboardCheck } from 'lucide-react';
import { toast } from 'react-toastify';

const Compliance = () => {
  const [activeTab, setActiveTab] = useState('bpl'); // bpl, bpf, audits
  const [auditType, setAuditType] = useState('internal'); // internal, external

  // Checklist BPL - Boas Práticas de Laboratório
  const [bplChecklist, setBplChecklist] = useState({
    organization: [
      { id: 'bpl-1', item: 'Organograma atualizado do laboratório', status: null, obs: '' },
      { id: 'bpl-2', item: 'Descrições de cargo documentadas', status: null, obs: '' },
      { id: 'bpl-3', item: 'Programa de treinamento implementado', status: null, obs: '' },
      { id: 'bpl-4', item: 'Registros de treinamento atualizados', status: null, obs: '' },
      { id: 'bpl-5', item: 'Responsável técnico designado', status: null, obs: '' },
    ],
    facilities: [
      { id: 'bpl-6', item: 'Áreas adequadas para atividades', status: null, obs: '' },
      { id: 'bpl-7', item: 'Controle ambiental (temperatura, umidade)', status: null, obs: '' },
      { id: 'bpl-8', item: 'Separação de áreas incompatíveis', status: null, obs: '' },
      { id: 'bpl-9', item: 'Iluminação adequada', status: null, obs: '' },
      { id: 'bpl-10', item: 'Programa de limpeza e sanitização', status: null, obs: '' },
    ],
    equipment: [
      { id: 'bpl-11', item: 'Equipamentos qualificados (IQ/OQ/PQ)', status: null, obs: '' },
      { id: 'bpl-12', item: 'Calibração em dia', status: null, obs: '' },
      { id: 'bpl-13', item: 'Manutenção preventiva realizada', status: null, obs: '' },
      { id: 'bpl-14', item: 'Logbooks de uso preenchidos', status: null, obs: '' },
      { id: 'bpl-15', item: 'Identificação clara de status', status: null, obs: '' },
    ],
    materials: [
      { id: 'bpl-16', item: 'Reagentes identificados corretamente', status: null, obs: '' },
      { id: 'bpl-17', item: 'Controle de validade implementado', status: null, obs: '' },
      { id: 'bpl-18', item: 'Armazenamento adequado', status: null, obs: '' },
      { id: 'bpl-19', item: 'Padrões de referência rastreáveis', status: null, obs: '' },
      { id: 'bpl-20', item: 'FISPQ disponíveis', status: null, obs: '' },
    ],
    documentation: [
      { id: 'bpl-21', item: 'POPs atualizados e aprovados', status: null, obs: '' },
      { id: 'bpl-22', item: 'Registros preenchidos corretamente', status: null, obs: '' },
      { id: 'bpl-23', item: 'Dados brutos preservados', status: null, obs: '' },
      { id: 'bpl-24', item: 'Correções com data e assinatura', status: null, obs: '' },
      { id: 'bpl-25', item: 'Controle de documentos implementado', status: null, obs: '' },
    ],
  });

  // Checklist BPF - Boas Práticas de Fabricação
  const [bpfChecklist, setBpfChecklist] = useState({
    qualitySystem: [
      { id: 'bpf-1', item: 'Sistema de Gestão da Qualidade implantado', status: null, obs: '' },
      { id: 'bpf-2', item: 'Manual da Qualidade disponível', status: null, obs: '' },
      { id: 'bpf-3', item: 'Política da Qualidade divulgada', status: null, obs: '' },
      { id: 'bpf-4', item: 'Indicadores de qualidade monitorados', status: null, obs: '' },
      { id: 'bpf-5', item: 'Revisão gerencial periódica', status: null, obs: '' },
    ],
    personnel: [
      { id: 'bpf-6', item: 'Qualificação técnica documentada', status: null, obs: '' },
      { id: 'bpf-7', item: 'Exames médicos periódicos', status: null, obs: '' },
      { id: 'bpf-8', item: 'EPIs disponíveis e utilizados', status: null, obs: '' },
      { id: 'bpf-9', item: 'Higiene pessoal controlada', status: null, obs: '' },
      { id: 'bpf-10', item: 'Treinamento em BPF realizado', status: null, obs: '' },
    ],
    production: [
      { id: 'bpf-11', item: 'Ordem de produção aprovada', status: null, obs: '' },
      { id: 'bpf-12', item: 'Reconciliação de materiais', status: null, obs: '' },
      { id: 'bpf-13', item: 'Controle em processo realizado', status: null, obs: '' },
      { id: 'bpf-14', item: 'Identificação de status clara', status: null, obs: '' },
      { id: 'bpf-15', item: 'Prevenção de contaminação cruzada', status: null, obs: '' },
    ],
    qualityControl: [
      { id: 'bpf-16', item: 'Métodos analíticos validados', status: null, obs: '' },
      { id: 'bpf-17', item: 'Amostras de retenção armazenadas', status: null, obs: '' },
      { id: 'bpf-18', item: 'Estudos de estabilidade em dia', status: null, obs: '' },
      { id: 'bpf-19', item: 'Certificados de análise emitidos', status: null, obs: '' },
      { id: 'bpf-20', item: 'Investigação de OOS documentada', status: null, obs: '' },
    ],
    deviations: [
      { id: 'bpf-21', item: 'Sistema de desvios implementado', status: null, obs: '' },
      { id: 'bpf-22', item: 'CAPA efetivo', status: null, obs: '' },
      { id: 'bpf-23', item: 'Controle de mudanças funcional', status: null, obs: '' },
      { id: 'bpf-24', item: 'Reclamações de clientes tratadas', status: null, obs: '' },
      { id: 'bpf-25', item: 'Recalls documentados (se aplicável)', status: null, obs: '' },
    ],
  });

  // Auditorias
  const [audits, setAudits] = useState([]);
  const [newAudit, setNewAudit] = useState({
    type: 'internal',
    scope: 'bpl',
    date: '',
    auditor: '',
    auditee: '',
    findings: '',
    classification: 'observation',
    status: 'open',
  });

  const categoryLabels = {
    // BPL
    organization: 'Organização e Pessoal',
    facilities: 'Instalações',
    equipment: 'Equipamentos',
    materials: 'Materiais e Reagentes',
    documentation: 'Documentação',
    // BPF
    qualitySystem: 'Sistema da Qualidade',
    personnel: 'Pessoal',
    production: 'Produção',
    qualityControl: 'Controle de Qualidade',
    deviations: 'Desvios e CAPA',
  };

  const updateChecklistItem = (checklist, setChecklist, category, itemId, field, value) => {
    setChecklist(prev => ({
      ...prev,
      [category]: prev[category].map(item =>
        item.id === itemId ? { ...item, [field]: value } : item
      ),
    }));
  };

  const calculateScore = (checklist) => {
    let total = 0;
    let compliant = 0;
    let nonCompliant = 0;
    let notEvaluated = 0;

    Object.values(checklist).forEach(category => {
      category.forEach(item => {
        total++;
        if (item.status === 'compliant') compliant++;
        else if (item.status === 'non-compliant') nonCompliant++;
        else notEvaluated++;
      });
    });

    const score = total > 0 ? ((compliant / total) * 100).toFixed(1) : 0;
    return { total, compliant, nonCompliant, notEvaluated, score };
  };

  const addAudit = () => {
    if (!newAudit.date || !newAudit.auditor || !newAudit.findings) {
      toast.error('Preencha data, auditor e achados');
      return;
    }

    const audit = {
      ...newAudit,
      id: `AUD-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    setAudits([...audits, audit]);
    setNewAudit({
      type: 'internal',
      scope: 'bpl',
      date: '',
      auditor: '',
      auditee: '',
      findings: '',
      classification: 'observation',
      status: 'open',
    });
    toast.success('Auditoria registrada');
  };

  const updateAuditStatus = (auditId, newStatus) => {
    setAudits(audits.map(a => a.id === auditId ? { ...a, status: newStatus } : a));
    toast.success(`Status atualizado: ${newStatus}`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'compliant': return 'text-emerald-400';
      case 'non-compliant': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getClassificationColor = (classification) => {
    switch (classification) {
      case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/50';
      case 'major': return 'bg-orange-500/20 text-orange-400 border-orange-500/50';
      case 'minor': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
      default: return 'bg-blue-500/20 text-blue-400 border-blue-500/50';
    }
  };

  const renderChecklist = (checklist, setChecklist) => {
    return Object.entries(checklist).map(([category, items]) => (
      <div key={category} className="mb-6">
        <h4 className="text-lg font-semibold text-purple-400 mb-3 flex items-center gap-2">
          <ClipboardCheck size={18} />
          {categoryLabels[category]}
        </h4>
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-slate-700/50 rounded-lg p-3 flex items-center gap-4"
            >
              <div className="flex gap-2">
                <button
                  onClick={() => updateChecklistItem(checklist, setChecklist, category, item.id, 'status', 'compliant')}
                  className={`p-1.5 rounded transition-colors ${
                    item.status === 'compliant' ? 'bg-emerald-500/30 text-emerald-400' : 'hover:bg-emerald-500/20 text-gray-400'
                  }`}
                  title="Conforme"
                >
                  <CheckCircle size={18} />
                </button>
                <button
                  onClick={() => updateChecklistItem(checklist, setChecklist, category, item.id, 'status', 'non-compliant')}
                  className={`p-1.5 rounded transition-colors ${
                    item.status === 'non-compliant' ? 'bg-red-500/30 text-red-400' : 'hover:bg-red-500/20 text-gray-400'
                  }`}
                  title="Não Conforme"
                >
                  <XCircle size={18} />
                </button>
              </div>
              <span className={`flex-1 ${getStatusColor(item.status)}`}>{item.item}</span>
              <input
                type="text"
                placeholder="Observações"
                value={item.obs}
                onChange={(e) => updateChecklistItem(checklist, setChecklist, category, item.id, 'obs', e.target.value)}
                className="bg-slate-600/50 border border-slate-500 rounded px-2 py-1 text-sm w-48"
              />
            </div>
          ))}
        </div>
      </div>
    ));
  };

  const bplScore = calculateScore(bplChecklist);
  const bpfScore = calculateScore(bpfChecklist);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Shield className="text-purple-400" size={28} />
        <div>
          <h1 className="text-2xl font-bold">Conformidade Regulatória</h1>
          <p className="text-gray-400">BPL • BPF • Auditorias</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'bpl', label: 'BPL', icon: FileText },
          { id: 'bpf', label: 'BPF', icon: Building },
          { id: 'audits', label: 'Auditorias', icon: ClipboardCheck },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              activeTab === id
                ? 'bg-purple-600 text-white'
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </div>

      {/* Score Cards */}
      {(activeTab === 'bpl' || activeTab === 'bpf') && (
        <div className="grid grid-cols-4 gap-4">
          {(() => {
            const score = activeTab === 'bpl' ? bplScore : bpfScore;
            return (
              <>
                <div className="bg-slate-800 rounded-xl p-4 text-center">
                  <div className="text-3xl font-bold text-purple-400">{score.score}%</div>
                  <div className="text-sm text-gray-400">Score Geral</div>
                </div>
                <div className="bg-slate-800 rounded-xl p-4 text-center">
                  <div className="text-3xl font-bold text-emerald-400">{score.compliant}</div>
                  <div className="text-sm text-gray-400">Conformes</div>
                </div>
                <div className="bg-slate-800 rounded-xl p-4 text-center">
                  <div className="text-3xl font-bold text-red-400">{score.nonCompliant}</div>
                  <div className="text-sm text-gray-400">Não Conformes</div>
                </div>
                <div className="bg-slate-800 rounded-xl p-4 text-center">
                  <div className="text-3xl font-bold text-gray-400">{score.notEvaluated}</div>
                  <div className="text-sm text-gray-400">Não Avaliados</div>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* BPL Checklist */}
      {activeTab === 'bpl' && (
        <div className="bg-slate-800 rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <FileText className="text-blue-400" />
            Checklist BPL - Boas Práticas de Laboratório
          </h3>
          <p className="text-gray-400 text-sm mb-6">
            Baseado na RDC 17/2010 e normas internacionais de BPL
          </p>
          {renderChecklist(bplChecklist, setBplChecklist)}
        </div>
      )}

      {/* BPF Checklist */}
      {activeTab === 'bpf' && (
        <div className="bg-slate-800 rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Building className="text-green-400" />
            Checklist BPF - Boas Práticas de Fabricação
          </h3>
          <p className="text-gray-400 text-sm mb-6">
            Baseado na RDC 658/2022 (Anvisa) e cGMP (FDA)
          </p>
          {renderChecklist(bpfChecklist, setBpfChecklist)}
        </div>
      )}

      {/* Audits Tab */}
      {activeTab === 'audits' && (
        <div className="space-y-6">
          {/* New Audit Form */}
          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4">Registrar Auditoria</h3>
            <div className="grid grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Tipo</label>
                <select
                  value={newAudit.type}
                  onChange={(e) => setNewAudit({ ...newAudit, type: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                >
                  <option value="internal">Interna</option>
                  <option value="external">Externa</option>
                  <option value="regulatory">Regulatória</option>
                  <option value="certification">Certificação</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Escopo</label>
                <select
                  value={newAudit.scope}
                  onChange={(e) => setNewAudit({ ...newAudit, scope: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                >
                  <option value="bpl">BPL</option>
                  <option value="bpf">BPF</option>
                  <option value="iso17025">ISO 17025</option>
                  <option value="system">Sistema Geral</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Data</label>
                <input
                  type="date"
                  value={newAudit.date}
                  onChange={(e) => setNewAudit({ ...newAudit, date: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Classificação</label>
                <select
                  value={newAudit.classification}
                  onChange={(e) => setNewAudit({ ...newAudit, classification: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                >
                  <option value="observation">Observação</option>
                  <option value="minor">Menor</option>
                  <option value="major">Maior</option>
                  <option value="critical">Crítica</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Auditor</label>
                <input
                  type="text"
                  value={newAudit.auditor}
                  onChange={(e) => setNewAudit({ ...newAudit, auditor: e.target.value })}
                  placeholder="Nome do auditor"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Área Auditada</label>
                <input
                  type="text"
                  value={newAudit.auditee}
                  onChange={(e) => setNewAudit({ ...newAudit, auditee: e.target.value })}
                  placeholder="Setor ou processo"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm text-gray-400 mb-1">Achados / Não Conformidades</label>
              <textarea
                value={newAudit.findings}
                onChange={(e) => setNewAudit({ ...newAudit, findings: e.target.value })}
                placeholder="Descreva os achados da auditoria..."
                rows={3}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
              />
            </div>
            <button
              onClick={addAudit}
              className="bg-purple-600 hover:bg-purple-700 px-6 py-2 rounded-lg transition-colors"
            >
              Registrar Auditoria
            </button>
          </div>

          {/* Audits List */}
          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4">Histórico de Auditorias</h3>
            {audits.length === 0 ? (
              <p className="text-gray-400 text-center py-8">Nenhuma auditoria registrada</p>
            ) : (
              <div className="space-y-4">
                {audits.map((audit) => (
                  <div key={audit.id} className="bg-slate-700/50 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-1 rounded text-xs border ${getClassificationColor(audit.classification)}`}>
                          {audit.classification === 'critical' ? 'Crítica' :
                           audit.classification === 'major' ? 'Maior' :
                           audit.classification === 'minor' ? 'Menor' : 'Observação'}
                        </span>
                        <span className="text-sm text-gray-400">{audit.id}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={audit.status}
                          onChange={(e) => updateAuditStatus(audit.id, e.target.value)}
                          className={`text-sm rounded px-2 py-1 ${
                            audit.status === 'closed' ? 'bg-emerald-500/20 text-emerald-400' :
                            audit.status === 'in_progress' ? 'bg-yellow-500/20 text-yellow-400' :
                            'bg-red-500/20 text-red-400'
                          }`}
                        >
                          <option value="open">Aberta</option>
                          <option value="in_progress">Em Andamento</option>
                          <option value="closed">Fechada</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-4 text-sm mb-3">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-gray-400" />
                        <span>{new Date(audit.date).toLocaleDateString('pt-BR')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <User size={14} className="text-gray-400" />
                        <span>{audit.auditor}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Building size={14} className="text-gray-400" />
                        <span>{audit.auditee || '-'}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Escopo:</span>{' '}
                        <span className="uppercase">{audit.scope}</span>
                      </div>
                    </div>
                    <p className="text-gray-300 text-sm">{audit.findings}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Audit Summary */}
          {audits.length > 0 && (
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-slate-800 rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-purple-400">{audits.length}</div>
                <div className="text-sm text-gray-400">Total de Auditorias</div>
              </div>
              <div className="bg-slate-800 rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-red-400">
                  {audits.filter(a => a.status === 'open').length}
                </div>
                <div className="text-sm text-gray-400">Abertas</div>
              </div>
              <div className="bg-slate-800 rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-yellow-400">
                  {audits.filter(a => a.status === 'in_progress').length}
                </div>
                <div className="text-sm text-gray-400">Em Andamento</div>
              </div>
              <div className="bg-slate-800 rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-emerald-400">
                  {audits.filter(a => a.status === 'closed').length}
                </div>
                <div className="text-sm text-gray-400">Fechadas</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Compliance;
