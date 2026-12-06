import { useState } from 'react';
import { Package, Plus, CheckCircle, XCircle, FileText, Calendar, TrendingUp, Award, Download } from 'lucide-react';
import { toast } from 'react-toastify';

const FinishedProduct = () => {
  const [activeTab, setActiveTab] = useState('release'); // release, stability, coa

  // Especificações de liberação por forma farmacêutica
  const releaseSpecs = {
    tablet: [
      { id: 'appearance', name: 'Aspecto', spec: 'Conforme padrão', type: 'text' },
      { id: 'identification', name: 'Identificação', spec: 'Positiva', type: 'text' },
      { id: 'assay', name: 'Teor', spec: '95.0 - 105.0', unit: '%', type: 'numeric' },
      { id: 'dissolution', name: 'Dissolução', spec: '≥ 80 (Q)', unit: '%', type: 'numeric' },
      { id: 'uniformity', name: 'Uniformidade de Doses', spec: 'AV ≤ 15', unit: '', type: 'numeric' },
      { id: 'degradation', name: 'Produtos de Degradação', spec: '≤ 0.5 (individual)', unit: '%', type: 'numeric' },
      { id: 'total_impurities', name: 'Impurezas Totais', spec: '≤ 2.0', unit: '%', type: 'numeric' },
      { id: 'water', name: 'Água', spec: '≤ 5.0', unit: '%', type: 'numeric' },
      { id: 'microbio', name: 'Contagem Microbiana', spec: '≤ 10³ UFC/g', unit: 'UFC/g', type: 'numeric' },
    ],
    capsule: [
      { id: 'appearance', name: 'Aspecto', spec: 'Conforme padrão', type: 'text' },
      { id: 'identification', name: 'Identificação', spec: 'Positiva', type: 'text' },
      { id: 'assay', name: 'Teor', spec: '95.0 - 105.0', unit: '%', type: 'numeric' },
      { id: 'dissolution', name: 'Dissolução', spec: '≥ 75 (Q)', unit: '%', type: 'numeric' },
      { id: 'uniformity', name: 'Uniformidade de Doses', spec: 'AV ≤ 15', unit: '', type: 'numeric' },
      { id: 'disintegration', name: 'Desintegração', spec: '≤ 30', unit: 'min', type: 'numeric' },
      { id: 'water', name: 'Água', spec: '≤ 10.0', unit: '%', type: 'numeric' },
    ],
    liquid: [
      { id: 'appearance', name: 'Aspecto', spec: 'Límpido, sem partículas', type: 'text' },
      { id: 'identification', name: 'Identificação', spec: 'Positiva', type: 'text' },
      { id: 'assay', name: 'Teor', spec: '95.0 - 105.0', unit: '%', type: 'numeric' },
      { id: 'ph', name: 'pH', spec: '5.5 - 7.5', unit: '', type: 'numeric' },
      { id: 'density', name: 'Densidade', spec: '0.98 - 1.02', unit: 'g/mL', type: 'numeric' },
      { id: 'viscosity', name: 'Viscosidade', spec: '50 - 200', unit: 'cP', type: 'numeric' },
      { id: 'preservative', name: 'Eficácia do Conservante', spec: 'Efetivo', type: 'text' },
    ],
    injectable: [
      { id: 'appearance', name: 'Aspecto', spec: 'Límpido, sem partículas', type: 'text' },
      { id: 'identification', name: 'Identificação', spec: 'Positiva', type: 'text' },
      { id: 'assay', name: 'Teor', spec: '95.0 - 105.0', unit: '%', type: 'numeric' },
      { id: 'ph', name: 'pH', spec: '6.0 - 8.0', unit: '', type: 'numeric' },
      { id: 'osmolality', name: 'Osmolalidade', spec: '280 - 320', unit: 'mOsm/kg', type: 'numeric' },
      { id: 'sterility', name: 'Esterilidade', spec: 'Estéril', type: 'text' },
      { id: 'endotoxin', name: 'Endotoxinas', spec: '≤ 5', unit: 'UE/mL', type: 'numeric' },
      { id: 'particles', name: 'Partículas', spec: '≤ 6000 (≥10µm)', unit: '/container', type: 'numeric' },
    ],
  };

  // Condições de estabilidade
  const stabilityConditions = [
    { id: 'long_term', name: 'Longa Duração', condition: '25°C ± 2°C / 60% ± 5% RH', duration: '24 meses' },
    { id: 'intermediate', name: 'Intermediário', condition: '30°C ± 2°C / 65% ± 5% RH', duration: '12 meses' },
    { id: 'accelerated', name: 'Acelerado', condition: '40°C ± 2°C / 75% ± 5% RH', duration: '6 meses' },
    { id: 'refrigerated', name: 'Refrigerado', condition: '5°C ± 3°C', duration: '24 meses' },
    { id: 'frozen', name: 'Congelado', condition: '-20°C ± 5°C', duration: '24 meses' },
  ];

  // Estado do produto atual
  const [currentProduct, setCurrentProduct] = useState({
    name: '',
    batch: '',
    form: 'tablet',
    manufacturer: '',
    manufactureDate: '',
    expiryDate: '',
    results: {},
  });

  // Estudos de estabilidade
  const [stabilityStudies, setStabilityStudies] = useState([]);
  const [newStudy, setNewStudy] = useState({
    product: '',
    batch: '',
    condition: 'accelerated',
    startDate: new Date().toISOString().split('T')[0],
    timepoints: [],
  });

  // Histórico de liberações
  const [releases, setReleases] = useState([
    {
      id: 'REL-2026-001',
      name: 'Paracetamol 500mg',
      batch: 'LT-2026-001',
      form: 'tablet',
      date: '2026-02-20',
      status: 'released',
      analyst: 'Maria Silva',
    },
  ]);

  const formLabels = {
    tablet: 'Comprimido',
    capsule: 'Cápsula',
    liquid: 'Líquido Oral',
    injectable: 'Injetável',
  };

  const initializeResults = (form) => {
    const specs = releaseSpecs[form];
    const results = {};
    specs.forEach(spec => {
      results[spec.id] = { value: '', status: 'pending' };
    });
    setCurrentProduct(prev => ({ ...prev, form, results }));
  };

  const updateResult = (testId, value) => {
    const spec = releaseSpecs[currentProduct.form].find(s => s.id === testId);
    let status = 'pending';

    if (spec.type === 'text') {
      status = value.toLowerCase().includes('conforme') || value.toLowerCase().includes('positiv') || value.toLowerCase().includes('estéril') || value.toLowerCase().includes('efetiv') ? 'pass' : 'pending';
    } else {
      const numValue = parseFloat(value);
      const specStr = spec.spec;

      if (specStr.includes('-')) {
        const [min, max] = specStr.split('-').map(s => parseFloat(s.trim()));
        if (!isNaN(min) && !isNaN(max) && !isNaN(numValue)) {
          status = numValue >= min && numValue <= max ? 'pass' : 'fail';
        }
      } else if (specStr.includes('≤')) {
        const limit = parseFloat(specStr.replace(/[≤≥()Q\s]/g, '').trim());
        if (!isNaN(limit) && !isNaN(numValue)) {
          status = numValue <= limit ? 'pass' : 'fail';
        }
      } else if (specStr.includes('≥')) {
        const limit = parseFloat(specStr.replace(/[≤≥()Q\s]/g, '').trim());
        if (!isNaN(limit) && !isNaN(numValue)) {
          status = numValue >= limit ? 'pass' : 'fail';
        }
      }
    }

    setCurrentProduct(prev => ({
      ...prev,
      results: {
        ...prev.results,
        [testId]: { value, status },
      },
    }));
  };

  const releaseProduct = () => {
    if (!currentProduct.name || !currentProduct.batch) {
      toast.error('Preencha nome do produto e lote');
      return;
    }

    const hasFailures = Object.values(currentProduct.results).some(r => r.status === 'fail');
    const allEvaluated = Object.values(currentProduct.results).every(r => r.value);

    if (!allEvaluated) {
      toast.error('Preencha todos os resultados');
      return;
    }

    const release = {
      id: `REL-${new Date().getFullYear()}-${String(releases.length + 1).padStart(3, '0')}`,
      ...currentProduct,
      date: new Date().toISOString().split('T')[0],
      status: hasFailures ? 'rejected' : 'released',
      analyst: 'Analista',
    };

    setReleases([...releases, release]);
    toast.success(hasFailures ? 'Produto REPROVADO' : 'Produto LIBERADO');

    setCurrentProduct({
      name: '',
      batch: '',
      form: 'tablet',
      manufacturer: '',
      manufactureDate: '',
      expiryDate: '',
      results: {},
    });
  };

  const addStabilityStudy = () => {
    if (!newStudy.product || !newStudy.batch) {
      toast.error('Preencha produto e lote');
      return;
    }

    const study = {
      ...newStudy,
      id: `EST-${Date.now().toString().slice(-6)}`,
      status: 'ongoing',
    };

    setStabilityStudies([...stabilityStudies, study]);
    toast.success('Estudo de estabilidade iniciado');

    setNewStudy({
      product: '',
      batch: '',
      condition: 'accelerated',
      startDate: new Date().toISOString().split('T')[0],
      timepoints: [],
    });
  };

  const generateCOA = (release) => {
    toast.success(`Certificado de Análise ${release.id} gerado`);
  };

  const getStatusBadge = (status) => {
    const styles = {
      released: 'bg-emerald-500/20 text-emerald-400',
      rejected: 'bg-red-500/20 text-red-400',
      pending: 'bg-yellow-500/20 text-yellow-400',
      ongoing: 'bg-blue-500/20 text-blue-400',
      pass: 'bg-emerald-500/20 text-emerald-400',
      fail: 'bg-red-500/20 text-red-400',
    };
    const labels = {
      released: 'Liberado',
      rejected: 'Reprovado',
      pending: 'Pendente',
      ongoing: 'Em andamento',
      pass: 'OK',
      fail: 'NC',
    };
    return <span className={`px-2 py-1 rounded text-xs ${styles[status]}`}>{labels[status]}</span>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Award className="text-emerald-400" size={28} />
        <div>
          <h1 className="text-2xl font-bold">Produto Acabado</h1>
          <p className="text-gray-400">Liberação • Estabilidade • Certificado de Análise</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'release', label: 'Liberação', icon: CheckCircle },
          { id: 'stability', label: 'Estabilidade', icon: TrendingUp },
          { id: 'coa', label: 'Certificados', icon: FileText },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              activeTab === id
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </div>

      {/* Release Tab */}
      {activeTab === 'release' && (
        <div className="space-y-6">
          {/* Product Info */}
          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4">Informações do Produto</h3>
            <div className="grid grid-cols-5 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Produto *</label>
                <input
                  type="text"
                  value={currentProduct.name}
                  onChange={(e) => setCurrentProduct({ ...currentProduct, name: e.target.value })}
                  placeholder="Nome do produto"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Lote *</label>
                <input
                  type="text"
                  value={currentProduct.batch}
                  onChange={(e) => setCurrentProduct({ ...currentProduct, batch: e.target.value })}
                  placeholder="Número do lote"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Forma Farmacêutica</label>
                <select
                  value={currentProduct.form}
                  onChange={(e) => initializeResults(e.target.value)}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                >
                  {Object.entries(formLabels).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Data Fabricação</label>
                <input
                  type="date"
                  value={currentProduct.manufactureDate}
                  onChange={(e) => setCurrentProduct({ ...currentProduct, manufactureDate: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Validade</label>
                <input
                  type="date"
                  value={currentProduct.expiryDate}
                  onChange={(e) => setCurrentProduct({ ...currentProduct, expiryDate: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
            </div>
          </div>

          {/* Test Results */}
          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4">Especificações de Liberação - {formLabels[currentProduct.form]}</h3>
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-400 border-b border-slate-700">
                  <th className="pb-2">Teste</th>
                  <th className="pb-2">Especificação</th>
                  <th className="pb-2">Resultado</th>
                  <th className="pb-2">Unidade</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {releaseSpecs[currentProduct.form]?.map(spec => (
                  <tr key={spec.id} className="border-b border-slate-700/50">
                    <td className="py-2 font-medium">{spec.name}</td>
                    <td className="py-2 text-gray-400">{spec.spec}</td>
                    <td className="py-2">
                      <input
                        type="text"
                        value={currentProduct.results[spec.id]?.value || ''}
                        onChange={(e) => updateResult(spec.id, e.target.value)}
                        placeholder={spec.type === 'text' ? 'Descrição' : 'Valor'}
                        className="w-full bg-slate-700/50 border border-slate-600 rounded px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="py-2 text-gray-400">{spec.unit || '-'}</td>
                    <td className="py-2">
                      {currentProduct.results[spec.id]?.status === 'pass' && <CheckCircle size={18} className="text-emerald-400" />}
                      {currentProduct.results[spec.id]?.status === 'fail' && <XCircle size={18} className="text-red-400" />}
                      {currentProduct.results[spec.id]?.status === 'pending' && <span className="text-gray-400">-</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 flex justify-end">
              <button
                onClick={releaseProduct}
                className="bg-emerald-600 hover:bg-emerald-700 px-6 py-2 rounded-lg"
              >
                Finalizar Análise
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stability Tab */}
      {activeTab === 'stability' && (
        <div className="space-y-6">
          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4">Novo Estudo de Estabilidade</h3>
            <div className="grid grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Produto *</label>
                <input
                  type="text"
                  value={newStudy.product}
                  onChange={(e) => setNewStudy({ ...newStudy, product: e.target.value })}
                  placeholder="Nome do produto"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Lote *</label>
                <input
                  type="text"
                  value={newStudy.batch}
                  onChange={(e) => setNewStudy({ ...newStudy, batch: e.target.value })}
                  placeholder="Número do lote"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Condição</label>
                <select
                  value={newStudy.condition}
                  onChange={(e) => setNewStudy({ ...newStudy, condition: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                >
                  {stabilityConditions.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.condition})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Data Início</label>
                <input
                  type="date"
                  value={newStudy.startDate}
                  onChange={(e) => setNewStudy({ ...newStudy, startDate: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
            </div>
            <button
              onClick={addStabilityStudy}
              className="bg-emerald-600 hover:bg-emerald-700 px-6 py-2 rounded-lg"
            >
              Iniciar Estudo
            </button>
          </div>

          {/* Stability Conditions Reference */}
          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4">Condições de Armazenamento (ICH)</h3>
            <div className="grid grid-cols-3 gap-4">
              {stabilityConditions.map(c => (
                <div key={c.id} className="bg-slate-700/50 rounded-lg p-4">
                  <h4 className="font-semibold">{c.name}</h4>
                  <p className="text-sm text-gray-400 mt-1">{c.condition}</p>
                  <p className="text-sm text-emerald-400 mt-1">Duração: {c.duration}</p>
                </div>
              ))}
            </div>
          </div>

          {stabilityStudies.length > 0 && (
            <div className="bg-slate-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Estudos em Andamento</h3>
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-400 border-b border-slate-700">
                    <th className="pb-2">ID</th>
                    <th className="pb-2">Produto</th>
                    <th className="pb-2">Lote</th>
                    <th className="pb-2">Condição</th>
                    <th className="pb-2">Início</th>
                    <th className="pb-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stabilityStudies.map(study => (
                    <tr key={study.id} className="border-b border-slate-700/50">
                      <td className="py-2 font-mono text-emerald-400">{study.id}</td>
                      <td className="py-2">{study.product}</td>
                      <td className="py-2">{study.batch}</td>
                      <td className="py-2">{stabilityConditions.find(c => c.id === study.condition)?.name}</td>
                      <td className="py-2">{new Date(study.startDate).toLocaleDateString('pt-BR')}</td>
                      <td className="py-2">{getStatusBadge(study.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* COA Tab */}
      {activeTab === 'coa' && (
        <div className="bg-slate-800 rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4">Certificados de Análise</h3>
          {releases.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Nenhum certificado disponível</p>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-400 border-b border-slate-700">
                  <th className="pb-2">ID</th>
                  <th className="pb-2">Produto</th>
                  <th className="pb-2">Lote</th>
                  <th className="pb-2">Forma</th>
                  <th className="pb-2">Data</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2">Ações</th>
                </tr>
              </thead>
              <tbody>
                {releases.map(release => (
                  <tr key={release.id} className="border-b border-slate-700/50">
                    <td className="py-2 font-mono text-emerald-400">{release.id}</td>
                    <td className="py-2">{release.name}</td>
                    <td className="py-2">{release.batch}</td>
                    <td className="py-2">{formLabels[release.form]}</td>
                    <td className="py-2">{release.date}</td>
                    <td className="py-2">{getStatusBadge(release.status)}</td>
                    <td className="py-2">
                      <button
                        onClick={() => generateCOA(release)}
                        className="text-emerald-400 hover:text-emerald-300"
                      >
                        <Download size={18} />
                      </button>
                    </td>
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
          <div className="text-3xl font-bold text-emerald-400">{releases.length}</div>
          <div className="text-sm text-gray-400">Produtos Analisados</div>
        </div>
        <div className="bg-slate-800 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-emerald-400">
            {releases.filter(r => r.status === 'released').length}
          </div>
          <div className="text-sm text-gray-400">Liberados</div>
        </div>
        <div className="bg-slate-800 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-red-400">
            {releases.filter(r => r.status === 'rejected').length}
          </div>
          <div className="text-sm text-gray-400">Reprovados</div>
        </div>
        <div className="bg-slate-800 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-blue-400">{stabilityStudies.length}</div>
          <div className="text-sm text-gray-400">Estudos Estabilidade</div>
        </div>
      </div>
    </div>
  );
};

export default FinishedProduct;
