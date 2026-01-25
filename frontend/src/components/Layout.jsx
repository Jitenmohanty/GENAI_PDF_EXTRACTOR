import { Link, useLocation } from 'react-router-dom';
import { Home, FileText, MessageSquare, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';

const Layout = ({ children }) => {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/documents', icon: FileText, label: 'Documents' },
    { path: '/chat', icon: MessageSquare, label: 'Chat' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-[#0b0f1a] text-slate-100 font-sans selection:bg-brand-500/30 selection:text-brand-200">
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-brand-600/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-indigo-600/5 rounded-full blur-[120px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-slate-900/60 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="bg-gradient-to-br from-brand-500 to-indigo-600 p-2.5 rounded-xl shadow-lg shadow-brand-500/20 group-hover:scale-110 transition-transform duration-300">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tighter text-white">AI KNOWLEDGE</span>
                <span className="text-[10px] font-bold text-brand-400 uppercase tracking-widest -mt-1">Extractor Pro</span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={clsx(
                    'relative flex items-center space-x-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300',
                    isActive(item.path)
                      ? 'text-white bg-white/5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  )}
                >
                  <item.icon className={clsx('w-4 h-4', isActive(item.path) ? 'text-brand-400' : 'text-slate-500')} />
                  <span>{item.label}</span>
                  {isActive(item.path) && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-brand-500 rounded-full shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
                  )}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 md:pb-12">
        {children}
      </main>

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm z-50">
        <div className="flex justify-around items-center h-16 bg-slate-900/80 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl p-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={clsx(
                'flex flex-col items-center justify-center flex-1 h-full rounded-xl transition-all duration-300',
                isActive(item.path)
                  ? 'bg-brand-500/10 text-brand-400'
                  : 'text-slate-500 hover:text-slate-300'
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] font-bold mt-1 uppercase tracking-tighter">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default Layout;
