import { useState } from 'react';
import { AlertTriangle, Search, FileText, CheckCircle, XCircle, Clock, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';

const OOSInvestigation = () => {
  // Dados do OOS
  const [oosData, setOosData] = useState({
    number: '',
    date: new Date().toISOString().split('T')[0],
    product: '',
    batch: '',
    analyst: '',
    test: '',
    specification: '',
    result: '',
    unit: '',
  });

  // Fase atual da investigação
  const [currentPhase, setCurrentPhase] = useState(1);

  // Checklist Fase 1 - Investigação Laboratorial
  const [phase1Checklist, setPhase1Checklist] = useState({
    calculationVerified: null,
    equipmentVerified: null,
    reagentsVerified: null,
    sampleIntegrity: null,
    methodFollowed: null,
    environmentOk: null,
    analystQualified: null,
    documentationComplete: null,
  });

  // Observações da Fase 1
  const [phase1Notes, setPhase1Notes] = useState('');

  // Decisão Fase 1
  const [phase1Decision, setPhase1Decision] = useState({
    errorFound: null,
    errorDescription: '',
    retestJustified: false,
  });

  // Fase 2 - Investigação Completa
  const [phase2Data, setPhase2Data] = useState({
    processReview: '',
    trendAnalysis: '',
    rootCause: '',
    rootCauseMethod: 'ishikawa', // ishikawa, 5whys
    impactAssessment: '',
  });

  // 5 Porquês
  const [fiveWhys, setFiveWhys] = useState(['', '', '', '', '']);

  // Decisão Final
  const [finalDecision, setFinalDecision] = useState({
    batchDisposition: '', // release, reject, rework
    capaRequired: false,
    capaDescription: '',
    conclusion: '',
  });

  // Resultados
  const [investigation, setInvestigation] = useState(null);

  const phase1ChecklistItems = [
    { key: 'calculationVerified', label: 'Cálculos verificados e corretos' },
    { key: 'equipmentVerified', label: 'Equipamento calibrado e funcionando' },
    { key: 'reagentsVerified', label: 'Reagentes dentro da validade' },
    { key: 'sampleIntegrity', label: 'Integridade da amostra mantida' },
    { key: 'methodFollowed', label: 'Método analítico seguido corretamente' },
    { key: 'environmentOk', label: 'Condições ambientais adequadas' },
    { key: 'analystQualified', label: 'Analista qualificado para o ensaio' },
    { key: 'documentationComplete', label: 'Documentação completa e legível' },
  ];

  const updatePhase1Check = (key, value) => {
    setPhase1Checklist(prev => ({ ...prev, [key]: value }));
  };

  const calculatePhase1Status = () => {
    const checks = Object.values(phase1Checklist);
    const answered = checks.filter(v => v !== null).length;
    const passed = checks.filter(v => v === true).length;
    const failed = checks.filter(v => v === false).length;
    
    return {
      total: checks.length,
      answered,
      passed,
      failed,
      complete: answered === checks.length,
      hasErrors: failed > 0,
    };
  };

  const completePhase1 = () => {
    const status = calculatePhase1Status();
    
    if (!status.complete) {
      toast.error('Complete todos os itens do checklist');
      return;
    }

    if (phase1Decision.errorFound === null) {
      toast.error('Indique se foi encontrado erro laboratorial');
      return;
    }

    if (phase1Decision.errorFound && !phase1Decision.errorDescription) {
      toast.error('Descreva o erro encontrado');
      return;
    }

    setCurrentPhase(2);
    toast.success('Fase 1 concluída - Iniciando Fase 2');
  };

  const generateReport = () => {
    if (!oosData.number || !oosData.product || !oosData.batch) {
      toast.error('Preencha os dados do OOS');
      return;
    }

    const phase1Status = calculatePhase1Status();

    const report = {
      oosNumber: oosData.number,
      date: oosData.date,
      product: oosData.product,
      batch: oosData.batch,
      test: oosData.test,
      specification: oosData.specification,
      result: oosData.result,
      deviation: calculateDeviation(),
      phase1: {
        status: phase1Status,
        errorFound: phase1Decision.errorFound,
        errorDescription: phase1Decision.errorDescription,
        notes: phase1Notes,
      },
      phase2: currentPhase >= 2 ? {
        rootCause: phase2Data.rootCause,
        rootCauseMethod: phase2Data.rootCauseMethod,
        fiveWhys: phase2Data.rootCauseMethod === '5whys' ? fiveWhys : null,
        processReview: phase2Data.processReview,
        trendAnalysis: phase2Data.trendAnalysis,
        impactAssessment: phase2Data.impactAssessment,
      } : null,
      finalDecision: {
        batchDisposition: finalDecision.batchDisposition,
        capaRequired: finalDecision.capaRequired,
        capaDescription: finalDecision.capaDescription,
        conclusion: finalDecision.conclusion,
      },
      generatedAt: new Date().toISOString(),
    };

    setInvestigation(report);
    toast.success('Relatório de investigação gerado');
  };

  const calculateDeviation = () => {
    const result = parseFloat(oosData.result);
    const spec = oosData.specification;
    
    if (isNaN(result) || !spec) return null;

    // Tenta parsear especificação como range (ex: "95-105") ou limite (ex: "≤5.0" ou "≥98")
    if (spec.includes('-')) {
      const [min, max] = spec.split('-').map(s => parseFloat(s.trim()));
      if (result < min) return `${(((min - result) / min) * 100).toFixed(1)}% abaixo do mínimo`;
      if (result > max) return `${(((result - max) / max) * 100).toFixed(1)}% acima do máximo`;
    }
    
    return 'Fora de especificação';
  };

  const StatusBadge = ({ status }) => {
    const configs = {
      pending: { color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400', icon: Clock, label: 'Pendente' },
      inProgress: { color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400', icon: Search, label: 'Em Investigação' },
      closed: { color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400', icon: CheckCircle, label: 'Concluído' },
    };
    
    const config = configs[status] || configs.pending;
    const Icon = config.icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
        <Icon className="w-4 h-4" />
        {config.label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="lab-page-title">
            <AlertTriangle className="w-6 h-6 text-red-500" />
            Investigação OOS
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Out of Specification - Investigação de resultados fora de especificação
          </p>
        </div>
        <StatusBadge status={investigation ? 'closed' : currentPhase === 1 ? 'pending' : 'inProgress'} />
      </div>

      {/* Progress Steps */}
      <div className="lab-card">
        <div className="flex items-center justify-between">
          <div className={`flex items-center gap-2 ${currentPhase >= 1 ? 'text-[var(--color-purple)]' : 'text-[var(--text-tertiary)]'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              currentPhase > 1 ? 'bg-green-500 text-white' : currentPhase === 1 ? 'bg-[var(--color-purple)] text-white' : 'bg-[var(--bg-secondary)]'
            }`}>
              {currentPhase > 1 ? <CheckCircle className="w-5 h-5" /> : '1'}
            </div>
            <span className="font-medium">Fase 1: Investigação Laboratorial</span>
          </div>
          <ChevronRight className="w-5 h-5 text-[var(--text-tertiary)]" />
          <div className={`flex items-center gap-2 ${currentPhase >= 2 ? 'text-[var(--color-purple)]' : 'text-[var(--text-tertiary)]'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              investigation ? 'bg-green-500 text-white' : currentPhase === 2 ? 'bg-[var(--color-purple)] text-white' : 'bg-[var(--bg-secondary)]'
            }`}>
              {investigation ? <CheckCircle className="w-5 h-5" /> : '2'}
            </div>
            <span className="font-medium">Fase 2: Investigação Completa</span>
          </div>
          <ChevronRight className="w-5 h-5 text-[var(--text-tertiary)]" />
          <div className={`flex items-center gap-2 ${investigation ? 'text-green-600' : 'text-[var(--text-tertiary)]'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              investigation ? 'bg-green-500 text-white' : 'bg-[var(--bg-secondary)]'
            }`}>
              {investigation ? <CheckCircle className="w-5 h-5" /> : '3'}
            </div>
            <span className="font-medium">Conclusão</span>
          </div>
        </div>
      </div>

      {/* Dados do OOS */}
      <div className="lab-card">
        <h2 className="lab-section-title">Dados do OOS</h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="lab-label">Nº OOS</label>
            <input
              type="text"
              value={oosData.number}
              onChange={(e) => setOosData({ ...oosData, number: e.target.value })}
              placeholder="OOS-2026-001"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Data</label>
            <input
              type="date"
              value={oosData.date}
              onChange={(e) => setOosData({ ...oosData, date: e.target.value })}
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Produto</label>
            <input
              type="text"
              value={oosData.product}
              onChange={(e) => setOosData({ ...oosData, product: e.target.value })}
              placeholder="Nome do produto"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Lote</label>
            <input
              type="text"
              value={oosData.batch}
              onChange={(e) => setOosData({ ...oosData, batch: e.target.value })}
              placeholder="Nº do lote"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Analista</label>
            <input
              type="text"
              value={oosData.analyst}
              onChange={(e) => setOosData({ ...oosData, analyst: e.target.value })}
              placeholder="Nome do analista"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Ensaio</label>
            <input
              type="text"
              value={oosData.test}
              onChange={(e) => setOosData({ ...oosData, test: e.target.value })}
              placeholder="Ex: Teor, Dissolução"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Especificação</label>
            <input
              type="text"
              value={oosData.specification}
              onChange={(e) => setOosData({ ...oosData, specification: e.target.value })}
              placeholder="Ex: 95-105%"
              className="lab-input"
            />
          </div>
          <div>
            <label className="lab-label">Resultado Obtido</label>
            <input
              type="text"
              value={oosData.result}
              onChange={(e) => setOosData({ ...oosData, result: e.target.value })}
              placeholder="Ex: 92.5"
              className="lab-input"
            />
          </div>
        </div>

        {oosData.result && oosData.specification && (
          <div className="mt-4 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
              <AlertTriangle className="w-5 h-5" />
              <span className="font-medium">Desvio Identificado:</span>
              <span>{calculateDeviation()}</span>
            </div>
          </div>
        )}
      </div>

      {/* Fase 1 - Investigação Laboratorial */}
      {currentPhase === 1 && (
        <div className="lab-card">
          <h2 className="lab-section-title">Fase 1: Investigação Laboratorial</h2>
          <p className="text-sm text-[var(--text-tertiary)] mb-4">
            Verificar se houve erro laboratorial antes de prosseguir com investigação completa
          </p>

          {/* Checklist */}
          <div className="space-y-3 mb-6">
            {phase1ChecklistItems.map(item => (
              <div key={item.key} className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-secondary)]">
                <span className="text-sm">{item.label}</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => updatePhase1Check(item.key, true)}
                    className={`p-2 rounded-lg transition-colors ${
                      phase1Checklist[item.key] === true 
                        ? 'bg-green-500 text-white' 
                        : 'bg-[var(--bg-hover)] hover:bg-green-100 dark:hover:bg-green-900/30'
                    }`}
                  >
                    <CheckCircle className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => updatePhase1Check(item.key, false)}
                    className={`p-2 rounded-lg transition-colors ${
                      phase1Checklist[item.key] === false 
                        ? 'bg-red-500 text-white' 
                        : 'bg-[var(--bg-hover)] hover:bg-red-100 dark:hover:bg-red-900/30'
                    }`}
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Status do checklist */}
          <div className="p-4 rounded-lg bg-[var(--bg-secondary)] mb-6">
            <div className="flex items-center justify-between text-sm">
              <span>Itens verificados: {calculatePhase1Status().answered}/{calculatePhase1Status().total}</span>
              <span className={calculatePhase1Status().hasErrors ? 'text-red-500' : 'text-green-500'}>
                {calculatePhase1Status().hasErrors 
                  ? `${calculatePhase1Status().failed} não-conformidade(s) encontrada(s)` 
                  : 'Nenhum erro identificado'}
              </span>
            </div>
          </div>

          {/* Observações */}
          <div className="mb-6">
            <label className="lab-label">Observações da Fase 1</label>
            <textarea
              value={phase1Notes}
              onChange={(e) => setPhase1Notes(e.target.value)}
              rows={3}
              placeholder="Descreva observações relevantes..."
              className="lab-input"
            />
          </div>

          {/* Decisão Fase 1 */}
          <div className="p-4 rounded-lg border-2 border-[var(--border-medium)] mb-6">
            <h3 className="font-medium mb-4">Decisão da Fase 1</h3>
            
            <div className="mb-4">
              <label className="lab-label">Foi identificado erro laboratorial?</label>
              <div className="flex gap-4 mt-2">
                <button
                  onClick={() => setPhase1Decision({ ...phase1Decision, errorFound: true })}
                  className={`flex-1 p-3 rounded-lg border-2 transition-colors ${
                    phase1Decision.errorFound === true 
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20' 
                      : 'border-[var(--border-light)] hover:border-amber-300'
                  }`}
                >
                  Sim, erro identificado
                </button>
                <button
                  onClick={() => setPhase1Decision({ ...phase1Decision, errorFound: false })}
                  className={`flex-1 p-3 rounded-lg border-2 transition-colors ${
                    phase1Decision.errorFound === false 
                      ? 'border-red-500 bg-red-50 dark:bg-red-900/20' 
                      : 'border-[var(--border-light)] hover:border-red-300'
                  }`}
                >
                  Não, prosseguir para Fase 2
                </button>
              </div>
            </div>

            {phase1Decision.errorFound === true && (
              <div>
                <label className="lab-label">Descrição do erro encontrado</label>
                <textarea
                  value={phase1Decision.errorDescription}
                  onChange={(e) => setPhase1Decision({ ...phase1Decision, errorDescription: e.target.value })}
                  rows={2}
                  placeholder="Descreva o erro identificado..."
                  className="lab-input"
                />
                <label className="flex items-center gap-2 mt-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={phase1Decision.retestJustified}
                    onChange={(e) => setPhase1Decision({ ...phase1Decision, retestJustified: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">Reteste justificado e documentado</span>
                </label>
              </div>
            )}
          </div>

          <button
            onClick={completePhase1}
            className="lab-btn-primary w-full"
          >
            Concluir Fase 1 e Prosseguir
          </button>
        </div>
      )}

      {/* Fase 2 - Investigação Completa */}
      {currentPhase === 2 && !investigation && (
        <div className="lab-card">
          <h2 className="lab-section-title">Fase 2: Investigação Completa</h2>
          <p className="text-sm text-[var(--text-tertiary)] mb-4">
            Investigação aprofundada para identificação da causa raiz
          </p>

          {/* Método de análise de causa raiz */}
          <div className="mb-6">
            <label className="lab-label">Método de Análise de Causa Raiz</label>
            <div className="flex gap-4 mt-2">
              <button
                onClick={() => setPhase2Data({ ...phase2Data, rootCauseMethod: 'ishikawa' })}
                className={`flex-1 p-3 rounded-lg border-2 transition-colors ${
                  phase2Data.rootCauseMethod === 'ishikawa' 
                    ? 'border-[var(--color-purple)] bg-purple-50 dark:bg-purple-900/20' 
                    : 'border-[var(--border-light)]'
                }`}
              >
                Diagrama de Ishikawa
              </button>
              <button
                onClick={() => setPhase2Data({ ...phase2Data, rootCauseMethod: '5whys' })}
                className={`flex-1 p-3 rounded-lg border-2 transition-colors ${
                  phase2Data.rootCauseMethod === '5whys' 
                    ? 'border-[var(--color-purple)] bg-purple-50 dark:bg-purple-900/20' 
                    : 'border-[var(--border-light)]'
                }`}
              >
                5 Porquês
              </button>
            </div>
          </div>

          {/* 5 Porquês */}
          {phase2Data.rootCauseMethod === '5whys' && (
            <div className="mb-6 p-4 rounded-lg bg-[var(--bg-secondary)]">
              <h3 className="font-medium mb-4">Análise dos 5 Porquês</h3>
              <div className="space-y-3">
                {fiveWhys.map((why, index) => (
                  <div key={index}>
                    <label className="lab-label text-xs">Por quê {index + 1}?</label>
                    <input
                      type="text"
                      value={why}
                      onChange={(e) => {
                        const updated = [...fiveWhys];
                        updated[index] = e.target.value;
                        setFiveWhys(updated);
                      }}
                      placeholder={index === 0 ? 'Por que o resultado ficou fora de especificação?' : `Por que ${fiveWhys[index - 1] || '...'}?`}
                      className="lab-input"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Análises */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="lab-label">Revisão do Processo</label>
              <textarea
                value={phase2Data.processReview}
                onChange={(e) => setPhase2Data({ ...phase2Data, processReview: e.target.value })}
                rows={3}
                placeholder="Descreva a revisão do processo de fabricação/análise..."
                className="lab-input"
              />
            </div>
            <div>
              <label className="lab-label">Análise de Tendência</label>
              <textarea
                value={phase2Data.trendAnalysis}
                onChange={(e) => setPhase2Data({ ...phase2Data, trendAnalysis: e.target.value })}
                rows={3}
                placeholder="Análise de dados históricos e tendências..."
                className="lab-input"
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="lab-label">Causa Raiz Identificada</label>
            <textarea
              value={phase2Data.rootCause}
              onChange={(e) => setPhase2Data({ ...phase2Data, rootCause: e.target.value })}
              rows={2}
              placeholder="Descreva a causa raiz identificada..."
              className="lab-input"
            />
          </div>

          <div className="mb-6">
            <label className="lab-label">Avaliação de Impacto</label>
            <textarea
              value={phase2Data.impactAssessment}
              onChange={(e) => setPhase2Data({ ...phase2Data, impactAssessment: e.target.value })}
              rows={2}
              placeholder="Avalie o impacto nos lotes anteriores e subsequentes..."
              className="lab-input"
            />
          </div>

          {/* Decisão Final */}
          <div className="p-4 rounded-lg border-2 border-[var(--border-medium)] mb-6">
            <h3 className="font-medium mb-4">Decisão Final</h3>
            
            <div className="mb-4">
              <label className="lab-label">Disposição do Lote</label>
              <div className="flex gap-4 mt-2">
                <button
                  onClick={() => setFinalDecision({ ...finalDecision, batchDisposition: 'release' })}
                  className={`flex-1 p-3 rounded-lg border-2 transition-colors ${
                    finalDecision.batchDisposition === 'release' 
                      ? 'border-green-500 bg-green-50 dark:bg-green-900/20' 
                      : 'border-[var(--border-light)]'
                  }`}
                >
                  ✓ Liberar
                </button>
                <button
                  onClick={() => setFinalDecision({ ...finalDecision, batchDisposition: 'rework' })}
                  className={`flex-1 p-3 rounded-lg border-2 transition-colors ${
                    finalDecision.batchDisposition === 'rework' 
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20' 
                      : 'border-[var(--border-light)]'
                  }`}
                >
                  ↻ Reprocessar
                </button>
                <button
                  onClick={() => setFinalDecision({ ...finalDecision, batchDisposition: 'reject' })}
                  className={`flex-1 p-3 rounded-lg border-2 transition-colors ${
                    finalDecision.batchDisposition === 'reject' 
                      ? 'border-red-500 bg-red-50 dark:bg-red-900/20' 
                      : 'border-[var(--border-light)]'
                  }`}
                >
                  ✗ Rejeitar
                </button>
              </div>
            </div>

            <div className="mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={finalDecision.capaRequired}
                  onChange={(e) => setFinalDecision({ ...finalDecision, capaRequired: e.target.checked })}
                  className="w-4 h-4"
                />
                <span>CAPA (Ação Corretiva/Preventiva) necessária</span>
              </label>
            </div>

            {finalDecision.capaRequired && (
              <div className="mb-4">
                <label className="lab-label">Descrição da CAPA</label>
                <textarea
                  value={finalDecision.capaDescription}
                  onChange={(e) => setFinalDecision({ ...finalDecision, capaDescription: e.target.value })}
                  rows={2}
                  placeholder="Descreva as ações corretivas e preventivas..."
                  className="lab-input"
                />
              </div>
            )}

            <div>
              <label className="lab-label">Conclusão</label>
              <textarea
                value={finalDecision.conclusion}
                onChange={(e) => setFinalDecision({ ...finalDecision, conclusion: e.target.value })}
                rows={3}
                placeholder="Conclusão final da investigação..."
                className="lab-input"
              />
            </div>
          </div>

          <button
            onClick={generateReport}
            className="lab-btn-primary w-full flex items-center justify-center gap-2"
          >
            <FileText className="w-4 h-4" />
            Gerar Relatório de Investigação
          </button>
        </div>
      )}

      {/* Relatório Final */}
      {investigation && (
        <div className="lab-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="lab-section-title mb-0">Relatório de Investigação OOS</h2>
            <span className="px-4 py-2 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
              ✓ INVESTIGAÇÃO CONCLUÍDA
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
              <p className="text-xs text-[var(--text-tertiary)]">Nº OOS</p>
              <p className="font-bold">{investigation.oosNumber}</p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
              <p className="text-xs text-[var(--text-tertiary)]">Produto</p>
              <p className="font-bold">{investigation.product}</p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
              <p className="text-xs text-[var(--text-tertiary)]">Lote</p>
              <p className="font-bold">{investigation.batch}</p>
            </div>
            <div className={`p-3 rounded-lg ${
              finalDecision.batchDisposition === 'release' ? 'bg-green-100 dark:bg-green-900/30' :
              finalDecision.batchDisposition === 'reject' ? 'bg-red-100 dark:bg-red-900/30' :
              'bg-amber-100 dark:bg-amber-900/30'
            }`}>
              <p className="text-xs text-[var(--text-tertiary)]">Disposição</p>
              <p className="font-bold">
                {finalDecision.batchDisposition === 'release' ? 'LIBERADO' :
                 finalDecision.batchDisposition === 'reject' ? 'REJEITADO' : 'REPROCESSAR'}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-lg border border-[var(--border-light)]">
              <h3 className="font-medium mb-2">Desvio</h3>
              <p className="text-sm">
                <strong>Ensaio:</strong> {investigation.test}<br />
                <strong>Especificação:</strong> {investigation.specification}<br />
                <strong>Resultado:</strong> {investigation.result}<br />
                <strong>Desvio:</strong> {investigation.deviation}
              </p>
            </div>

            {investigation.phase2?.rootCause && (
              <div className="p-4 rounded-lg border border-[var(--border-light)]">
                <h3 className="font-medium mb-2">Causa Raiz</h3>
                <p className="text-sm">{investigation.phase2.rootCause}</p>
              </div>
            )}

            <div className="p-4 rounded-lg border border-[var(--border-light)]">
              <h3 className="font-medium mb-2">Conclusão</h3>
              <p className="text-sm">{investigation.finalDecision.conclusion}</p>
            </div>

            {investigation.finalDecision.capaRequired && (
              <div className="p-4 rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-900/20">
                <h3 className="font-medium mb-2 text-amber-700 dark:text-amber-400">CAPA Requerida</h3>
                <p className="text-sm">{investigation.finalDecision.capaDescription}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OOSInvestigation;
