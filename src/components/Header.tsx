import { Menu, X, Scale } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function Header({ currentPage, onNavigate }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: 'home', label: 'Home' },
    { id: 'how-it-works', label: 'Como funciona' },
    { id: 'areas', label: 'Áreas' },
    { id: 'chat', label: 'Chat IA' },
    { id: 'contact', label: 'Contato' },
  ];

  const handleNavigation = (page: string) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 left-0 right-0 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b-4 border-blue-500/50 z-50 shadow-2xl backdrop-blur-sm">
      <nav className="container-custom">
        <div className="flex items-center justify-between h-16 md:h-20">
          <button
            onClick={() => handleNavigation('home')}
            className="flex items-center gap-2 text-white hover:text-blue-400 transition-colors"
          >
            <Scale className="w-7 h-7 md:w-8 md:h-8 drop-shadow-lg" />
            <div className="flex flex-col items-start">
              <span className="text-lg md:text-xl font-bold leading-tight drop-shadow">
                Atendimento Jurídico
              </span>
              <span className="text-xs md:text-sm text-blue-400 font-medium leading-tight drop-shadow">
                Inteligente
              </span>
            </div>
          </button>

          <div className="hidden lg:flex items-center gap-8">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavigation(item.id)}
                className={`text-base font-medium transition-all ${
                  currentPage === item.id
                    ? 'text-white border-b-2 border-blue-500 pb-1 drop-shadow'
                    : 'text-gray-300 hover:text-white hover:drop-shadow'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-white hover:bg-slate-700 rounded-lg transition-colors"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden absolute top-16 md:top-20 left-0 right-0 bg-gradient-to-br from-slate-800 to-slate-900 border-b-4 border-blue-500/50 shadow-2xl">
            <div className="container-custom py-4 flex flex-col gap-1">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavigation(item.id)}
                  className={`text-left px-4 py-3 rounded-lg transition-all ${
                    currentPage === item.id
                      ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium shadow-lg'
                      : 'text-gray-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
