import { Link } from 'react-router-dom';
import { FlaskConical } from 'lucide-react';

const Header = () => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <FlaskConical className="w-6 h-6 text-primary-600 mr-2" />
            <h1 className="text-xl font-semibold text-gray-900">
              Análise de Amostragem Química
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">
              MVP - Sistema de Análise Estatística
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;