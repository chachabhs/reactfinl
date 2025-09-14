import React from 'react';
import { Menu, Sun, Moon, Languages, Shield, User as UserIcon, Settings, LogOut } from 'lucide-react';
import { useAuthStore } from '../../store/auth';
import { useThemeStore } from '../../store/theme';
import { useAdminAuthStore } from '../../store/authStore';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  toggleSidebar: () => void;
  title: string;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar, title }) => {
  const { user, logout } = useAuthStore();
  const { admin, logout: adminLogout } = useAdminAuthStore();
  const darkMode = useThemeStore((state) => state.darkMode);
  const toggleDarkMode = useThemeStore((state) => state.toggleDarkMode);
  const { i18n, t } = useTranslation();
  const navigate = useNavigate();

  // Déterminer si l'utilisateur est un admin
  const isAdmin = !!admin || localStorage.getItem('admin-token');
  const currentUser = admin || user;

  const handleLangChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    i18n.changeLanguage(e.target.value);
    localStorage.setItem('lang', e.target.value);
  };

  const handleLogout = () => {
    if (isAdmin) {
      adminLogout();
      navigate('/admin/login');
    } else {
      logout();
      navigate('/login');
    }
  };

  const getInitial = () => {
    if (currentUser?.name && typeof currentUser.name === 'string') {
      return currentUser.name.charAt(0).toUpperCase();
    }
    return '?';
  };

  const getUserName = () => {
    if (currentUser?.name) return currentUser.name;
    return t('Utilisateur');
  };

  return (
    <header 
      className="sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800 h-16 shadow-sm"
      style={{
        backgroundImage: 'linear-gradient(90deg, rgba(240, 181, 24, 1) 8%, rgba(0, 35, 102, 1) 55%)'
      }}
    >
      <div className="px-4 sm:px-6 h-full flex items-center justify-between">
        <div className="flex items-center">
          <button
            type="button"
            onClick={toggleSidebar}
            className="p-2 mr-3 rounded-lg lg:hidden hover:bg-black/10 transition-colors duration-200"
            aria-label={t('Toggle sidebar')}
          >
            <Menu className="h-5 w-5 text-white" />
          </button>
          <h1 className="text-xl font-semibold text-white">
            {t(title)}
          </h1>
        </div>

        <div className="flex items-center space-x-4">
          {/* Language Selector */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 flex items-center pl-2 pointer-events-none text-gray-200 group-hover:text-white transition-colors">
              <Languages className="h-4 w-4" />
            </div>
            <select
              value={i18n.language}
              onChange={handleLangChange}
              className={`pl-8 pr-10 py-1.5 rounded-lg border border-white/30 bg-white/20 backdrop-blur-sm text-white focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent appearance-none cursor-pointer ${i18n.language === 'ar' ? 'rtl' : ''}`}
              aria-label={t('Language selector')}
            >
              <option value="fr" className="bg-blue-900 text-white">FR</option>
              <option value="en" className="bg-blue-900 text-white">EN</option>
              <option value="ar" className="bg-blue-900 text-white">عربي</option>
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
              <svg className="h-4 w-4 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </div>
          </div>

          {/* Admin Quick Actions */}
          {isAdmin && (
            <div className="hidden md:flex items-center space-x-2">
              <button
                onClick={() => navigate('/admin/settings')}
                className="p-2 rounded-lg text-white hover:bg-black/20 transition-colors duration-200 group"
                aria-label={t('Paramètres administrateur')}
              >
                <Settings className="h-5 w-5 group-hover:scale-110 transition-transform" />
              </button>
            </div>
          )}

          {/* Dark Mode Toggle */}
          <button
            type="button"
            onClick={toggleDarkMode}
            className="p-2.5 rounded-full text-white hover:bg-black/20 transition-colors duration-200 group"
            aria-label={t('Toggle dark mode')}
          >
            {darkMode ? (
              <Sun className="h-5 w-5 group-hover:rotate-12 transition-transform" />
            ) : (
              <Moon className="h-5 w-5 group-hover:rotate-12 transition-transform" />
            )}
          </button>

          {/* User Profile Dropdown */}
          <div className="flex items-center ml-2 relative group">
            <div className="h-9 w-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-bold shadow-md border border-white/30 cursor-pointer">
              {getInitial()}
            </div>
            <div className="ml-3 hidden md:block">
              <p className="text-sm font-medium text-white">{getUserName()}</p>
              {/* Condition selon rôle */}
              {isAdmin ? (
                <p className="text-xs text-blue-200 flex items-center gap-1">
                  <Shield size={12} /> {t('Administrateur')}
                </p>
              ) : (
                <p className="text-xs text-amber-200 flex items-center gap-1">
                  <UserIcon size={12} /> {t('Utilisateur')}
                </p>
              )}
            </div>

            {/* Dropdown Menu */}
            <div className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
                <p className="text-sm font-medium text-gray-900 dark:text-white">{getUserName()}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{currentUser?.email}</p>
              </div>
              
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
              >
                <LogOut size={14} />
                {t('Déconnexion')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;