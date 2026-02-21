import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Samples from './pages/Samples'
import Dixon from './pages/Dixon'
import Descriptive from './pages/Descriptive'
import SvdConcentration from './pages/SvdConcentration'
import SvdPurity from './pages/SvdPurity'
import PCA from './pages/PCA'
import Reports from './pages/Reports'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="samples" element={<Samples />} />
        <Route path="dixon" element={<Dixon />} />
        <Route path="descriptive" element={<Descriptive />} />
        <Route path="svd-concentration" element={<SvdConcentration />} />
        <Route path="svd-purity" element={<SvdPurity />} />
        <Route path="pca" element={<PCA />} />
        <Route path="reports" element={<Reports />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default App