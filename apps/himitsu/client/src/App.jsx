import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'

// Dashboard
import Dashboard from './pages/Dashboard'

// 1-Input
import Samples from './pages/1-input/Samples'
import Reagents from './pages/1-input/Reagents'
import Materials from './pages/1-input/Materials'

// 2-Preparation
import Equipment from './pages/2-preparation/Equipment'
import FiveS from './pages/2-preparation/FiveS'

// 3-Analysis - Statistical
import Dixon from './pages/3-analysis/statistical/Dixon'
import Descriptive from './pages/3-analysis/statistical/Descriptive'
import SvdConcentration from './pages/3-analysis/statistical/SvdConcentration'
import SvdPurity from './pages/3-analysis/statistical/SvdPurity'
import PCA from './pages/3-analysis/statistical/PCA'

// 3-Analysis - Instrumental
import UVVis from './pages/3-analysis/instrumental/UVVis'
import HPLC from './pages/3-analysis/instrumental/HPLC'
import GC from './pages/3-analysis/instrumental/GC'
import FTIR from './pages/3-analysis/instrumental/FTIR'
import AA from './pages/3-analysis/instrumental/AA'

// 3-Analysis - Volumetric
import Titration from './pages/3-analysis/volumetric/Titration'

// 3-Analysis - Quality
import PurifiedWater from './pages/3-analysis/quality/PurifiedWater'
import PackagingMaterials from './pages/3-analysis/quality/PackagingMaterials'
import IntermediateProduct from './pages/3-analysis/quality/IntermediateProduct'
import FinishedProduct from './pages/3-analysis/quality/FinishedProduct'

// 4-Validation
import MethodValidation from './pages/4-validation/MethodValidation'
import OOSInvestigation from './pages/4-validation/OOSInvestigation'
import Deviations from './pages/4-validation/Deviations'
import Compliance from './pages/4-validation/Compliance'

// 5-Output
import Reports from './pages/5-output/Reports'
import SOPs from './pages/5-output/SOPs'
import ChangeControl from './pages/5-output/ChangeControl'
import AnalysisRecords from './pages/5-output/AnalysisRecords'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* Dashboard */}
        <Route index element={<Dashboard />} />
        
        {/* 1-Input */}
        <Route path="input/samples" element={<Samples />} />
        <Route path="input/reagents" element={<Reagents />} />
        <Route path="input/materials" element={<Materials />} />
        
        {/* 2-Preparation */}
        <Route path="prep/equipment" element={<Equipment />} />
        <Route path="prep/5s" element={<FiveS />} />
        
        {/* 3-Analysis - Statistical */}
        <Route path="analysis/dixon" element={<Dixon />} />
        <Route path="analysis/descriptive" element={<Descriptive />} />
        <Route path="analysis/svd-concentration" element={<SvdConcentration />} />
        <Route path="analysis/svd-purity" element={<SvdPurity />} />
        <Route path="analysis/pca" element={<PCA />} />
        
        {/* 3-Analysis - Instrumental */}
        <Route path="analysis/uv-vis" element={<UVVis />} />
        <Route path="analysis/hplc" element={<HPLC />} />
        <Route path="analysis/gc" element={<GC />} />
        <Route path="analysis/ftir" element={<FTIR />} />
        <Route path="analysis/aa" element={<AA />} />
        
        {/* 3-Analysis - Volumetric */}
        <Route path="analysis/titration" element={<Titration />} />
        
        {/* 3-Analysis - Quality */}
        <Route path="analysis/water" element={<PurifiedWater />} />
        <Route path="analysis/packaging" element={<PackagingMaterials />} />
        <Route path="analysis/intermediate" element={<IntermediateProduct />} />
        <Route path="analysis/finished" element={<FinishedProduct />} />
        
        {/* 4-Validation */}
        <Route path="validation/rdc166" element={<MethodValidation />} />
        <Route path="validation/oos" element={<OOSInvestigation />} />
        <Route path="validation/deviations" element={<Deviations />} />
        <Route path="validation/compliance" element={<Compliance />} />
        
        {/* 5-Output */}
        <Route path="output/reports" element={<Reports />} />
        <Route path="output/sops" element={<SOPs />} />
        <Route path="output/changes" element={<ChangeControl />} />
        <Route path="output/records" element={<AnalysisRecords />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default App