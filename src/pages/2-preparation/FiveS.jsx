import { useState } from 'react';
import { ClipboardCheck, Plus, Trash2, CheckCircle, XCircle, Calendar, Star, BarChart3 } from 'lucide-react';
import { toast } from 'react-toastify';

const FiveS = () => {
  // Auditorias 5S
  const [audits, setAudits] = useState([]);
  
  // Nova auditoria
  const [showNewAudit, setShowNewAudit] = useState(false);
  const [newAudit, setNewAudit] = useState({
    area: '',
    auditor: '',
    date: new Date().toISOString().split('T')[0],
  });

  // Auditoria em andamento
  const [currentAudit, setCurrentAudit] = useState(null);

  // Definição dos 5S
  const fiveSCategories = [
    {
      id: 'seiri',
      name: 'Seiri (利用)',
      title: 'Utilização',
      description: 'Separar o necessário do desnecessário',
      color: 'text-red-500',
      bgColor: 'bg-red-50 dark:bg-red-900/20',
      items: [
        { id: 'seiri-1', text: 'Materiais desnecessários foram removidos da área' },
        { id: 'seiri-2', text: 'Equipamentos sem uso estão identificados/descartados' },
        { id: 'seiri-3', text: 'Documentos obsoletos foram descartados' },
        { id: 'seiri-4', text: 'Reagentes vencidos foram removidos' },
        { id: 'seiri-5', text: 'Não há itens pessoais em excesso na bancada' },
      ],
    },
    {
      id: 'seiton',
      name: 'Seiton (整頓)',
      title: 'Organização',
      description: 'Um lugar para cada coisa, cada coisa em seu lugar',
      color: 'text-orange-500',
      bgColor: 'bg-orange-50 dark:bg-orange-900/20',
      items: [
        { id: 'seiton-1', text: 'Materiais estão organizados e de fácil acesso' },
        { id: 'seiton-2', text: 'Locais de armazenamento estão identificados' },
        { id: 'seiton-3', text: 'Equipamentos têm local definido e sinalizado' },
        { id: 'seiton-4', text: 'Reagentes estão organizados por categoria/uso' },
        { id: 'seiton-5', text: 'Documentação está arquivada de forma sistemática' },
      ],
    },
    {
      id: 'seiso',
      name: 'Seiso (清掃)',
      title: 'Limpeza',
      description: 'Manter o ambiente limpo e agradável',
      color: 'text-blue-500',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
      items: [
        { id: 'seiso-1', text: 'Bancadas estão limpas e desimpedidas' },
        { id: 'seiso-2', text: 'Equipamentos estão limpos e bem conservados' },
        { id: 'seiso-3', text: 'Pisos e paredes estão limpos' },
        { id: 'seiso-4', text: 'Não há resíduos ou derramamentos visíveis' },
        { id: 'seiso-5', text: 'Materiais de limpeza estão disponíveis e organizados' },
      ],
    },
    {
      id: 'seiketsu',
      name: 'Seiketsu (清潔)',
      title: 'Padronização',
      description: 'Criar e manter padrões para os 3S anteriores',
      color: 'text-green-500',
      bgColor: 'bg-green-50 dark:bg-green-900/20',
      items: [
        { id: 'seiketsu-1', text: 'Existem procedimentos de limpeza definidos' },
        { id: 'seiketsu-2', text: 'Cronogramas de organização são seguidos' },
        { id: 'seiketsu-3', text: 'Identificações visuais estão padronizadas' },
        { id: 'seiketsu-4', text: 'Colaboradores conhecem suas responsabilidades 5S' },
        { id: 'seiketsu-5', text: 'Padrões estão documentados e acessíveis' },
      ],
    },
    {
      id: 'shitsuke',
      name: 'Shitsuke (躾)',
      title: 'Disciplina',
      description: 'Manter e melhorar os padrões estabelecidos',
      color: 'text-purple-500',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20',
      items: [
        { id: 'shitsuke-1', text: 'EPIs estão sendo utilizados corretamente' },
        { id: 'shitsuke-2', text: 'Procedimentos de segurança são seguidos' },
        { id: 'shitsuke-3', text: 'Auditorias 5S são realizadas regularmente' },
        { id: 'shitsuke-4', text: 'Melhorias contínuas são implementadas' },
        { id: 'shitsuke-5', text: 'Cultura 5S está incorporada na rotina' },
      ],
    },
  ];

  // Estado dos itens da auditoria atual
  const [auditResponses, setAuditResponses] = useState({});

  const startAudit = () => {
    if (!newAudit.area || !newAudit.auditor) {
      toast.error('Informe a área e o auditor');
      return;
    }

    // Inicializa respostas como null (não avaliado)
    const initialResponses = {};
    fiveSCategories.forEach(cat => {
      cat.items.forEach(item => {
        initialResponses[item.id] = null;
      });
    });

    setAuditResponses(initialResponses);
    setCurrentAudit({
      ...newAudit,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    });
    setShowNewAudit(false);
  };

  const setResponse = (itemId, value) => {
    setAuditResponses({ ...auditResponses, [itemId]: value });
  };

  const calculateCategoryScore = (category) => {
    const items = category.items;
    const responses = items.map(i => auditResponses[i.id]).filter(r => r !== null);
    if (responses.length === 0) return null;
    
    const conformes = responses.filter(r => r === true).length;
    return Math.round((conformes / responses.length) * 100);
  };

  const calculateTotalScore = () => {
    const allResponses = Object.values(auditResponses).filter(r => r !== null);
    if (allResponses.length === 0) return null;
    
    const conformes = allResponses.filter(r => r === true).length;
    return Math.round((conformes / allResponses.length) * 100);
  };

  const finishAudit = () => {
    const allResponses = Object.values(auditResponses);
    const notAnswered = allResponses.filter(r => r === null).length;
    
    if (notAnswered > 0) {
      toast.warning(`${notAnswered} item(s) não avaliado(s)`);
    }

    const audit = {
      ...currentAudit,
      responses: auditResponses,
      scores: {
        total: calculateTotalScore(),
        categories: fiveSCategories.reduce((acc, cat) => {
          acc[cat.id] = calculateCategoryScore(cat);
          return acc;
        }, {}),
      },
      finishedAt: new Date().toISOString(),
    };

    setAudits([audit, ...audits]);
    setCurrentAudit(null);
    setAuditResponses({});
    setNewAudit({
      area: '',
      auditor: '',
      date: new Date().toISOString().split('T')[0],
    });
    
    toast.success('Auditoria finalizada');
  };

  const cancelAudit = () => {
    setCurrentAudit(null);
    setAuditResponses({});
  };

  const deleteAudit = (id) => {
    setAudits(audits.filter(a => a.id !== id));
    toast.success('Auditoria removida');
  };

  const getScoreColor = (score) => {
    if (score === null) return 'text-gray-500';
    if (score >= 90) return 'text-green-500';
    if (score >= 70) return 'text-amber-500';
    return 'text-red-500';
  };

  const getScoreBgColor = (score) => {
    if (score === null) return 'bg-gray-100 dark:bg-gray-800';
    if (score >= 90) return 'bg-green-100 dark:bg-green-900/30';
    if (score >= 70) return 'bg-amber-100 dark:bg-amber-900/30';
    return 'bg-red-100 dark:bg-red-900/30';
  };

  // Stats
  const stats = {
    total: audits.length,
    avgScore: audits.length > 0 
      ? Math.round(audits.reduce((sum, a) => sum + (a.scores.total || 0), 0) / audits.length)
      : 0,
    lastAudit: audits.length > 0 ? audits[0].date : null,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="lab-page-title">
            <ClipboardCheck className="w-6 h-6 text-emerald-500" />
            Metodologia 5S
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Auditoria e gestão da organização laboratorial
          </p>
        </div>
        {!currentAudit && (
          <button
            onClick={() => setShowNewAudit(true)}
            className="lab-btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Nova Auditoria
          </button>
        )}
      </div>

      {/* Stats */}
      {!currentAudit && (
        <div className="grid grid-cols-3 gap-4">
          <div className="lab-card p-4 text-center">
            <ClipboardCheck className="w-6 h-6 mx-auto mb-2 text-emerald-500" />
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-xs text-[var(--text-tertiary)]">Auditorias</p>
          </div>
          <div className="lab-card p-4 text-center">
            <Star className="w-6 h-6 mx-auto mb-2 text-amber-500" />
            <p className={`text-2xl font-bold ${getScoreColor(stats.avgScore)}`}>{stats.avgScore}%</p>
            <p className="text-xs text-[var(--text-tertiary)]">Média Geral</p>
          </div>
          <div className="lab-card p-4 text-center">
            <Calendar className="w-6 h-6 mx-auto mb-2 text-blue-500" />
            <p className="text-lg font-bold">{stats.lastAudit || '-'}</p>
            <p className="text-xs text-[var(--text-tertiary)]">Última Auditoria</p>
          </div>
        </div>
      )}

      {/* Modal Nova Auditoria */}
      {showNewAudit && !currentAudit && (
        <div className="lab-card border-2 border-emerald-500">
          <h2 className="lab-section-title">Iniciar Nova Auditoria</h2>
          
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <label className="lab-label">Área *</label>
              <input
                type="text"
                value={newAudit.area}
                onChange={(e) => setNewAudit({ ...newAudit, area: e.target.value })}
                placeholder="Ex: Laboratório CQ"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Auditor *</label>
              <input
                type="text"
                value={newAudit.auditor}
                onChange={(e) => setNewAudit({ ...newAudit, auditor: e.target.value })}
                placeholder="Nome do auditor"
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Data</label>
              <input
                type="date"
                value={newAudit.date}
                onChange={(e) => setNewAudit({ ...newAudit, date: e.target.value })}
                className="lab-input"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={startAudit}
              className="lab-btn-primary flex items-center gap-2"
            >
              <ClipboardCheck className="w-4 h-4" />
              Iniciar Auditoria
            </button>
            <button
              onClick={() => setShowNewAudit(false)}
              className="lab-btn-secondary"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Auditoria em Andamento */}
      {currentAudit && (
        <div className="space-y-4">
          {/* Info da auditoria */}
          <div className="lab-card">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-lg">Auditoria em Andamento</h2>
                <p className="text-sm text-[var(--text-tertiary)]">
                  {currentAudit.area} • {currentAudit.auditor} • {currentAudit.date}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className={`px-4 py-2 rounded-lg ${getScoreBgColor(calculateTotalScore())}`}>
                  <span className={`text-2xl font-bold ${getScoreColor(calculateTotalScore())}`}>
                    {calculateTotalScore() ?? '-'}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Categorias 5S */}
          {fiveSCategories.map(category => {
            const score = calculateCategoryScore(category);
            
            return (
              <div key={category.id} className={`lab-card ${category.bgColor}`}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className={`font-semibold text-lg ${category.color}`}>
                      {category.name}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {category.title} - {category.description}
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-lg ${getScoreBgColor(score)}`}>
                    <span className={`font-bold ${getScoreColor(score)}`}>
                      {score ?? '-'}%
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  {category.items.map(item => (
                    <div 
                      key={item.id} 
                      className="flex items-center justify-between p-3 rounded-lg bg-white/50 dark:bg-black/20"
                    >
                      <span className="text-sm flex-1">{item.text}</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setResponse(item.id, true)}
                          className={`p-2 rounded-lg transition-all ${
                            auditResponses[item.id] === true 
                              ? 'bg-green-500 text-white' 
                              : 'bg-gray-200 dark:bg-gray-700 hover:bg-green-100 dark:hover:bg-green-900/30'
                          }`}
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => setResponse(item.id, false)}
                          className={`p-2 rounded-lg transition-all ${
                            auditResponses[item.id] === false 
                              ? 'bg-red-500 text-white' 
                              : 'bg-gray-200 dark:bg-gray-700 hover:bg-red-100 dark:hover:bg-red-900/30'
                          }`}
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Ações */}
          <div className="flex gap-2">
            <button
              onClick={finishAudit}
              className="lab-btn-primary flex items-center gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              Finalizar Auditoria
            </button>
            <button
              onClick={cancelAudit}
              className="lab-btn-secondary"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Histórico de Auditorias */}
      {!currentAudit && audits.length > 0 && (
        <div className="lab-card">
          <h2 className="lab-section-title flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Histórico de Auditorias
          </h2>
          
          <div className="space-y-3">
            {audits.map(audit => (
              <div 
                key={audit.id} 
                className="p-4 rounded-lg border border-[var(--border-light)] hover:border-[var(--color-purple)] transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-medium">{audit.area}</p>
                    <p className="text-sm text-[var(--text-tertiary)]">
                      {audit.auditor} • {audit.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className={`px-4 py-2 rounded-lg ${getScoreBgColor(audit.scores.total)}`}>
                      <span className={`text-xl font-bold ${getScoreColor(audit.scores.total)}`}>
                        {audit.scores.total ?? '-'}%
                      </span>
                    </div>
                    <button
                      onClick={() => deleteAudit(audit.id)}
                      className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Scores por categoria */}
                <div className="grid grid-cols-5 gap-2">
                  {fiveSCategories.map(cat => (
                    <div 
                      key={cat.id} 
                      className={`p-2 rounded text-center ${getScoreBgColor(audit.scores.categories[cat.id])}`}
                    >
                      <p className="text-xs text-[var(--text-tertiary)]">{cat.title}</p>
                      <p className={`font-bold ${getScoreColor(audit.scores.categories[cat.id])}`}>
                        {audit.scores.categories[cat.id] ?? '-'}%
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5S Reference */}
      {!currentAudit && !showNewAudit && (
        <div className="lab-card">
          <h2 className="lab-section-title">Referência 5S</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {fiveSCategories.map(cat => (
              <div key={cat.id} className={`p-4 rounded-lg ${cat.bgColor}`}>
                <h3 className={`font-bold ${cat.color}`}>{cat.name}</h3>
                <p className="text-sm font-medium mt-1">{cat.title}</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-2">{cat.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!currentAudit && audits.length === 0 && !showNewAudit && (
        <div className="lab-card text-center py-12">
          <ClipboardCheck className="w-12 h-12 mx-auto text-[var(--text-tertiary)] mb-4" />
          <h3 className="text-lg font-medium mb-2">Nenhuma auditoria realizada</h3>
          <p className="text-[var(--text-tertiary)] mb-4">
            Realize auditorias 5S para manter a organização do laboratório
          </p>
          <button
            onClick={() => setShowNewAudit(true)}
            className="lab-btn-primary mx-auto"
          >
            Iniciar Primeira Auditoria
          </button>
        </div>
      )}
    </div>
  );
};

export default FiveS;
