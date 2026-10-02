import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import FormulaPanel from './FormulaPanel';

const Layout = () => {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] transition-colors duration-300">
      <Sidebar />
      <div className="lab-main flex flex-col min-h-screen">
        <Header />
        {/* Spacer for fixed header */}
        <div className="h-16" />
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
        
        {/* Footer */}
        <footer className="px-8 py-4 border-t border-[var(--border-light)]">
          <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)]">
            <span>© 2026 Himitsu - Análise de Amostragem Química</span>
            <span>ISO/IEC 17025 Compliance Ready</span>
          </div>
        </footer>
      </div>
      
      {/* Formula Panel (Secondary Sidebar) */}
      <FormulaPanel />
    </div>
  );
};

export default Layout;