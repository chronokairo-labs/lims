import { FlaskConical, Bell, Search, User } from 'lucide-react';

const Header = () => {
  const currentDate = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <header className="lab-header fixed top-0 right-0 left-64 z-40">
      {/* Left Section - Title */}
      <div className="flex items-center gap-4">
        <div className="hidden lg:block">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Sistema de Análise Estatística
          </h2>
          <p className="text-xs text-[var(--text-tertiary)] capitalize">
            {currentDate}
          </p>
        </div>
      </div>

      {/* Right Section - Actions */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="hidden md:flex items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
            <input
              type="text"
              placeholder="Buscar análises..."
              className="w-48 pl-9 pr-4 py-2 text-sm rounded-lg
                       bg-[var(--bg-input)] border border-[var(--border-light)]
                       text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]
                       focus:outline-none focus:border-[var(--color-purple)]
                       transition-colors"
            />
          </div>
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-lg hover:bg-[var(--bg-hover)] transition-colors">
          <Bell className="w-5 h-5 text-[var(--text-secondary)]" />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[var(--color-gold)]" />
        </button>

        {/* Divider */}
        <div className="w-px h-6 bg-[var(--border-light)]" />

        {/* User Menu */}
        <div className="flex items-center gap-3 pl-2">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Laboratório
            </p>
            <p className="text-xs text-[var(--text-tertiary)]">
              Analista
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[var(--color-purple)] flex items-center justify-center">
            <FlaskConical className="w-4 h-4 text-white" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;