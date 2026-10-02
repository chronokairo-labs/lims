import { useState } from 'react';
import { Package, Plus, Trash2, Calculator, CheckCircle, XCircle, AlertTriangle, FileText, Ruler, Scale } from 'lucide-react';
import { toast } from 'react-toastify';

const PackagingMaterials = () => {
  const [activeTab, setActiveTab] = useState('physical'); // physical, compatibility, results
  const [materialType, setMaterialType] = useState('primary'); // primary, secondary

  // Tipos de material de embalagem
  const packagingTypes = {
    primary: [
      { id: 'blister-pvc', name: 'Blister PVC', tests: ['thickness', 'tensile', 'seal', 'moisture'] },
      { id: 'blister-pvdc', name: 'Blister PVDC', tests: ['thickness', 'tensile', 'seal', 'moisture', 'oxygen'] },
      { id: 'blister-alu', name: 'Blister Alumínio', tests: ['thickness', 'tensile', 'seal', 'pinhole'] },
      { id: 'bottle-hdpe', name: 'Frasco HDPE', tests: ['weight', 'capacity', 'seal', 'drop'] },
      { id: 'bottle-pet', name: 'Frasco PET', tests: ['weight', 'capacity', 'seal', 'transparency'] },
      { id: 'bottle-glass', name: 'Frasco Vidro', tests: ['weight', 'capacity', 'hydrolytic', 'thermal'] },
      { id: 'tube-alu', name: 'Bisnaga Alumínio', tests: ['weight', 'capacity', 'lacquer', 'fold'] },
      { id: 'sachet', name: 'Sachê', tests: ['thickness', 'seal', 'burst', 'moisture'] },
    ],
    secondary: [
      { id: 'carton', name: 'Cartucho', tests: ['dimensions', 'weight', 'print', 'fold'] },
      { id: 'label', name: 'Rótulo', tests: ['dimensions', 'adhesion', 'print', 'barcode'] },
      { id: 'leaflet', name: 'Bula', tests: ['dimensions', 'print', 'fold', 'paper'] },
      { id: 'box', name: 'Caixa de Embarque', tests: ['dimensions', 'weight', 'compression', 'moisture'] },
    ],
  };

  // Especificações de testes
  const testSpecs = {
    thickness: { name: 'Espessura', unit: 'µm', method: 'Micrômetro digital' },
    tensile: { name: 'Resistência à Tração', unit: 'N/mm²', method: 'Dinamômetro' },
    seal: { name: 'Força de Selagem', unit: 'N/15mm', method: 'Dinamômetro' },
    moisture: { name: 'TPVA', unit: 'g/m²/24h', method: 'Gravimetria' },
    oxygen: { name: 'Permeabilidade O₂', unit: 'cm³/m²/24h', method: 'Coulometria' },
    pinhole: { name: 'Pinhole', unit: 'defeitos/m²', method: 'Inspeção visual' },
    weight: { name: 'Peso', unit: 'g', method: 'Balança analítica' },
    capacity: { name: 'Capacidade', unit: 'mL', method: 'Volumetria' },
    drop: { name: 'Teste de Queda', unit: 'altura (cm)', method: 'Queda livre' },
    transparency: { name: 'Transparência', unit: '%T', method: 'Espectrofotometria' },
    hydrolytic: { name: 'Resistência Hidrolítica', unit: 'mL HCl 0.01N', method: 'Titulação' },
    thermal: { name: 'Choque Térmico', unit: '°C', method: 'Banho térmico' },
    lacquer: { name: 'Aderência Verniz', unit: 'classe', method: 'Tape test' },
    fold: { name: 'Teste de Dobra', unit: 'ciclos', method: 'Dobragem repetida' },
    dimensions: { name: 'Dimensões', unit: 'mm', method: 'Paquímetro' },
    print: { name: 'Qualidade Impressão', unit: 'visual', method: 'Inspeção visual' },
    adhesion: { name: 'Adesão', unit: 'N/25mm', method: 'Dinamômetro' },
    barcode: { name: 'Código de Barras', unit: 'grade', method: 'Verificador' },
    paper: { name: 'Gramatura Papel', unit: 'g/m²', method: 'Balança' },
    compression: { name: 'Compressão', unit: 'kgf', method: 'Compressômetro' },
    burst: { name: 'Estouro', unit: 'kPa', method: 'Burst tester' },
  };

  // Amostras de teste
  const [samples, setSamples] = useState([]);
  const [newSample, setNewSample] = useState({
    id: '',
    type: '',
    batch: '',
    supplier: '',
    receiptDate: new Date().toISOString().split('T')[0],
    tests: {},
  });

  // Resultados de compatibilidade
  const [compatibilityTests, setCompatibilityTests] = useState([]);
  const [newCompatibility, setNewCompatibility] = useState({
    packaging: '',
    product: '',
    condition: '40°C/75%RH',
    duration: '6 meses',
    parameters: [],
    conclusion: '',
  });

  const compatibilityConditions = [
    '25°C/60%RH - Longo prazo',
    '30°C/65%RH - Intermediário',
    '40°C/75%RH - Acelerado',
    '5°C ± 3°C - Refrigerado',
    '-20°C ± 5°C - Congelado',
    '25°C/40%RH - Zona IVa',
    '30°C/75%RH - Zona IVb',
  ];

  const selectMaterial = (typeId) => {
    const allTypes = [...packagingTypes.primary, ...packagingTypes.secondary];
    const material = allTypes.find(t => t.id === typeId);
    if (material) {
      const testsObj = {};
      material.tests.forEach(test => {
        testsObj[test] = { spec: '', result: '', status: 'pending' };
      });
      setNewSample(prev => ({
        ...prev,
        type: typeId,
        id: `EMB-${Date.now().toString().slice(-6)}`,
        tests: testsObj,
      }));
    }
  };

  const updateTestResult = (testKey, field, value) => {
    setNewSample(prev => ({
      ...prev,
      tests: {
        ...prev.tests,
        [testKey]: { ...prev.tests[testKey], [field]: value },
      },
    }));
  };

  const evaluateTest = (testKey) => {
    const test = newSample.tests[testKey];
    if (!test.spec || !test.result) return;

    const spec = test.spec;
    const result = parseFloat(test.result);

    let status = 'pending';
    if (spec.includes('-')) {
      const [min, max] = spec.split('-').map(s => parseFloat(s.trim()));
      if (!isNaN(min) && !isNaN(max) && !isNaN(result)) {
        status = result >= min && result <= max ? 'pass' : 'fail';
      }
    } else if (spec.includes('≤') || spec.includes('<=') || spec.includes('max')) {
      const limit = parseFloat(spec.replace(/[≤<=max\s]/gi, '').trim());
      if (!isNaN(limit) && !isNaN(result)) {
        status = result <= limit ? 'pass' : 'fail';
      }
    } else if (spec.includes('≥') || spec.includes('>=') || spec.includes('min')) {
      const limit = parseFloat(spec.replace(/[≥>=min\s]/gi, '').trim());
      if (!isNaN(limit) && !isNaN(result)) {
        status = result >= limit ? 'pass' : 'fail';
      }
    }

    updateTestResult(testKey, 'status', status);
  };

  const saveSample = () => {
    if (!newSample.type || !newSample.batch) {
      toast.error('Selecione o tipo e informe o lote');
      return;
    }

    const hasFailedTests = Object.values(newSample.tests).some(t => t.status === 'fail');
    const sample = {
      ...newSample,
      conclusion: hasFailedTests ? 'rejected' : 'approved',
      createdAt: new Date().toISOString(),
    };

    setSamples([...samples, sample]);
    toast.success('Amostra salva');

    setNewSample({
      id: '',
      type: '',
      batch: '',
      supplier: '',
      receiptDate: new Date().toISOString().split('T')[0],
      tests: {},
    });
  };

  const addCompatibilityTest = () => {
    if (!newCompatibility.packaging || !newCompatibility.product) {
      toast.error('Preencha embalagem e produto');
      return;
    }

    const test = {
      ...newCompatibility,
      id: `COMP-${Date.now().toString().slice(-6)}`,
      startDate: new Date().toISOString(),
      status: 'ongoing',
    };

    setCompatibilityTests([...compatibilityTests, test]);
    toast.success('Estudo de compatibilidade iniciado');

    setNewCompatibility({
      packaging: '',
      product: '',
      condition: '40°C/75%RH',
      duration: '6 meses',
      parameters: [],
      conclusion: '',
    });
  };

  const getMaterialName = (typeId) => {
    const allTypes = [...packagingTypes.primary, ...packagingTypes.secondary];
    return allTypes.find(t => t.id === typeId)?.name || typeId;
  };

  const getStatusIcon = (status) => {
    if (status === 'pass') return <CheckCircle size={16} className="text-emerald-400" />;
    if (status === 'fail') return <XCircle size={16} className="text-red-400" />;
    return <span className="text-gray-400">-</span>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Package className="text-amber-400" size={28} />
        <div>
          <h1 className="text-2xl font-bold">Material de Embalagem</h1>
          <p className="text-gray-400">Testes físicos • Compatibilidade • Especificações</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'physical', label: 'Testes Físicos', icon: Ruler },
          { id: 'compatibility', label: 'Compatibilidade', icon: Scale },
          { id: 'results', label: 'Resultados', icon: FileText },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              activeTab === id
                ? 'bg-amber-600 text-white'
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </div>

      {/* Physical Tests Tab */}
      {activeTab === 'physical' && (
        <div className="space-y-6">
          {/* Material Type Selection */}
          <div className="bg-slate-800 rounded-xl p-6">
            <div className="flex gap-4 mb-4">
              <button
                onClick={() => setMaterialType('primary')}
                className={`px-4 py-2 rounded-lg ${materialType === 'primary' ? 'bg-amber-600' : 'bg-slate-700'}`}
              >
                Embalagem Primária
              </button>
              <button
                onClick={() => setMaterialType('secondary')}
                className={`px-4 py-2 rounded-lg ${materialType === 'secondary' ? 'bg-amber-600' : 'bg-slate-700'}`}
              >
                Embalagem Secundária
              </button>
            </div>

            {!newSample.type && (
              <div className="grid grid-cols-4 gap-4">
                {packagingTypes[materialType].map(type => (
                  <button
                    key={type.id}
                    onClick={() => selectMaterial(type.id)}
                    className="bg-slate-700 hover:bg-slate-600 p-4 rounded-lg text-center transition-colors"
                  >
                    <Package className="mx-auto mb-2 text-amber-400" size={24} />
                    <span className="text-sm">{type.name}</span>
                    <p className="text-xs text-gray-400 mt-1">{type.tests.length} testes</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Test Form */}
          {newSample.type && (
            <>
              <div className="bg-slate-800 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold">{getMaterialName(newSample.type)}</h3>
                  <span className="font-mono text-amber-400">{newSample.id}</span>
                </div>
                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Lote *</label>
                    <input
                      type="text"
                      value={newSample.batch}
                      onChange={(e) => setNewSample({ ...newSample, batch: e.target.value })}
                      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Fornecedor</label>
                    <input
                      type="text"
                      value={newSample.supplier}
                      onChange={(e) => setNewSample({ ...newSample, supplier: e.target.value })}
                      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Data Recebimento</label>
                    <input
                      type="date"
                      value={newSample.receiptDate}
                      onChange={(e) => setNewSample({ ...newSample, receiptDate: e.target.value })}
                      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-slate-800 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4">Testes Físicos</h3>
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-gray-400 border-b border-slate-700">
                      <th className="pb-2">Teste</th>
                      <th className="pb-2">Método</th>
                      <th className="pb-2">Especificação</th>
                      <th className="pb-2">Resultado</th>
                      <th className="pb-2">Unidade</th>
                      <th className="pb-2">Status</th>
                      <th className="pb-2">Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(newSample.tests).map(([testKey, testData]) => (
                      <tr key={testKey} className="border-b border-slate-700/50">
                        <td className="py-2 font-medium">{testSpecs[testKey]?.name}</td>
                        <td className="py-2 text-sm text-gray-400">{testSpecs[testKey]?.method}</td>
                        <td className="py-2">
                          <input
                            type="text"
                            value={testData.spec}
                            onChange={(e) => updateTestResult(testKey, 'spec', e.target.value)}
                            placeholder="Ex: 200-250"
                            className="w-full bg-slate-700/50 border border-slate-600 rounded px-2 py-1 text-sm"
                          />
                        </td>
                        <td className="py-2">
                          <input
                            type="text"
                            value={testData.result}
                            onChange={(e) => updateTestResult(testKey, 'result', e.target.value)}
                            className="w-full bg-slate-700/50 border border-slate-600 rounded px-2 py-1 text-sm"
                          />
                        </td>
                        <td className="py-2 text-sm text-gray-400">{testSpecs[testKey]?.unit}</td>
                        <td className="py-2">{getStatusIcon(testData.status)}</td>
                        <td className="py-2">
                          <button
                            onClick={() => evaluateTest(testKey)}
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

              <div className="flex justify-between">
                <button
                  onClick={() => setNewSample({ id: '', type: '', batch: '', supplier: '', receiptDate: new Date().toISOString().split('T')[0], tests: {} })}
                  className="bg-slate-600 hover:bg-slate-500 px-6 py-2 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  onClick={saveSample}
                  className="bg-emerald-600 hover:bg-emerald-700 px-6 py-2 rounded-lg"
                >
                  Salvar Análise
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Compatibility Tab */}
      {activeTab === 'compatibility' && (
        <div className="space-y-6">
          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4">Novo Estudo de Compatibilidade</h3>
            <div className="grid grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Embalagem *</label>
                <select
                  value={newCompatibility.packaging}
                  onChange={(e) => setNewCompatibility({ ...newCompatibility, packaging: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                >
                  <option value="">Selecione</option>
                  {[...packagingTypes.primary, ...packagingTypes.secondary].map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Produto *</label>
                <input
                  type="text"
                  value={newCompatibility.product}
                  onChange={(e) => setNewCompatibility({ ...newCompatibility, product: e.target.value })}
                  placeholder="Nome do produto"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Condição</label>
                <select
                  value={newCompatibility.condition}
                  onChange={(e) => setNewCompatibility({ ...newCompatibility, condition: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                >
                  {compatibilityConditions.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Duração</label>
                <select
                  value={newCompatibility.duration}
                  onChange={(e) => setNewCompatibility({ ...newCompatibility, duration: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2"
                >
                  <option value="3 meses">3 meses</option>
                  <option value="6 meses">6 meses</option>
                  <option value="12 meses">12 meses</option>
                  <option value="24 meses">24 meses</option>
                  <option value="36 meses">36 meses</option>
                </select>
              </div>
            </div>
            <button
              onClick={addCompatibilityTest}
              className="bg-amber-600 hover:bg-amber-700 px-6 py-2 rounded-lg"
            >
              Iniciar Estudo
            </button>
          </div>

          {compatibilityTests.length > 0 && (
            <div className="bg-slate-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Estudos em Andamento</h3>
              <div className="space-y-3">
                {compatibilityTests.map(test => (
                  <div key={test.id} className="bg-slate-700/50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-mono text-amber-400">{test.id}</span>
                        <span className="mx-2">•</span>
                        <span>{getMaterialName(test.packaging)}</span>
                        <span className="mx-2">+</span>
                        <span>{test.product}</span>
                      </div>
                      <span className="px-2 py-1 rounded text-xs bg-blue-500/20 text-blue-400">
                        {test.status === 'ongoing' ? 'Em andamento' : test.status}
                      </span>
                    </div>
                    <div className="text-sm text-gray-400 mt-2">
                      {test.condition} • {test.duration} • Início: {new Date(test.startDate).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Results Tab */}
      {activeTab === 'results' && (
        <div className="bg-slate-800 rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4">Histórico de Análises</h3>
          {samples.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Nenhuma análise registrada</p>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-400 border-b border-slate-700">
                  <th className="pb-2">ID</th>
                  <th className="pb-2">Material</th>
                  <th className="pb-2">Lote</th>
                  <th className="pb-2">Fornecedor</th>
                  <th className="pb-2">Data</th>
                  <th className="pb-2">Conclusão</th>
                </tr>
              </thead>
              <tbody>
                {samples.map(sample => (
                  <tr key={sample.id} className="border-b border-slate-700/50">
                    <td className="py-2 font-mono text-amber-400">{sample.id}</td>
                    <td className="py-2">{getMaterialName(sample.type)}</td>
                    <td className="py-2">{sample.batch}</td>
                    <td className="py-2">{sample.supplier || '-'}</td>
                    <td className="py-2">{new Date(sample.receiptDate).toLocaleDateString('pt-BR')}</td>
                    <td className="py-2">
                      <span className={`px-2 py-1 rounded text-xs ${
                        sample.conclusion === 'approved' 
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {sample.conclusion === 'approved' ? 'Aprovado' : 'Reprovado'}
                      </span>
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
          <div className="text-3xl font-bold text-amber-400">{samples.length}</div>
          <div className="text-sm text-gray-400">Análises</div>
        </div>
        <div className="bg-slate-800 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-emerald-400">
            {samples.filter(s => s.conclusion === 'approved').length}
          </div>
          <div className="text-sm text-gray-400">Aprovados</div>
        </div>
        <div className="bg-slate-800 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-red-400">
            {samples.filter(s => s.conclusion === 'rejected').length}
          </div>
          <div className="text-sm text-gray-400">Reprovados</div>
        </div>
        <div className="bg-slate-800 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-blue-400">{compatibilityTests.length}</div>
          <div className="text-sm text-gray-400">Estudos Compat.</div>
        </div>
      </div>
    </div>
  );
};

export default PackagingMaterials;
