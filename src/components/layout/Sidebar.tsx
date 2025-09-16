import React, { useEffect } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import {
  Users,
  Calendar,
  ClipboardCheck,
  FileText,
  BarChart2,
  LogOut,
  X,
  Building,
  // Shield,
  UserCog,
  // Settings
} from 'lucide-react';
import { useAuthStore } from '../../store/auth';
import { useAdminAuthStore } from '../../store/authStore'; // Import du store admin
import { useTranslation } from 'react-i18next';
import GradientText from '../ui/GradientText';

interface SidebarProps {
  isMobile: boolean;
  toggleSidebar: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isMobile, toggleSidebar }) => {
  const { logout, user,fetchUser } = useAuthStore();
  const { logout: adminLogout, admin ,fetchAdmin } = useAdminAuthStore(); // Hook pour admin
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isExpanded = true;

  // Déterminer si l'utilisateur est un admin
  const isAdmin = !!admin || localStorage.getItem('admin-token');
  const currentUser = admin || user;
useEffect(() => {
      fetchAdmin()
      fetchUser()
  }, [fetchAdmin, fetchUser]);

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isAdmin) {
      adminLogout(); // Déconnexion admin
    } else {
      logout(); // Déconnexion utilisateur normal
    }
    navigate(isAdmin ? '/admin/login' : '/login');
  };

  // Liens pour les utilisateurs normaux
  const userLinks = [
    { to: '/dashboard', label: t('Tableau de bord'), icon: <BarChart2 /> },
    { to: '/employees', label: t('Personnel'), icon: <Users /> },
    { to: '/attendance', label: t('Pointage'), icon: <Calendar /> },
    { to: '/leaves', label: t('Congés'), icon: <ClipboardCheck /> },
    { to: '/stations', label: t('Stations'), icon: <Building /> },
    { to: '/transfers', label: t('Mutations'), icon: <FileText /> },
    { to: '/recrutement', label: t('Recrutement'), icon: <Users /> },
    { to: '/affictation', label: t('Affictation'), icon: <Users /> },
    { to: '/remplacement', label: t('remplacement'), icon: <Users /> },
  ];

  // Liens pour les administrateurs
  const adminLinks = [
    { to: '/admin/dashboard', label: t('Tableau de bord Admin'), icon: <BarChart2 /> },
    { to: '/admin/employe', label: t('Gestion Employés'), icon: <UserCog /> },
    { to: '/admin/conge', label: t('Gestion Congés'), icon: <ClipboardCheck /> },
    { to: '/admin/register', label: t('Utilisateurs'), icon: <Users /> },
    { to: '/admin/station', label: t('Station'), icon: <Building /> },
    {to: '/admin/points', label: t('Pointages'), icon: <Calendar />},
    {to: '/admin/mutation', label: t('Mutations'), icon: <FileText />},
    // { to: '/admin/settings', label: t('Paramètres'), icon: <Settings /> },
    {to :'/admin/recrutement', label: t('Recrutement'), icon: <Users />},
   { to :'/admin/affictation', label: t('Affictation'), icon: <Users />} ,
   {to:'/admin/postes', label: t('Poste'), icon: <Users />},
   {to:'/admin/remplacement', label: t('remplacement'), icon: <Users />},
  ];

  const links = isAdmin ? adminLinks : userLinks;

  return (
    <div 
      className="text-white w-64 h-full shadow-md p-4 flex flex-col"
      style={{
        background: 'linear-gradient(90deg, rgba(240, 181, 24, 1) 8%, rgba(0, 35, 102, 1) 55%)'
      }}
    >
      {/* Logo Section */}
      <div className="mb-6">
        <Link to={isAdmin ? "/admin/dashboard" : "/dashboard"} className="flex items-center space-x-3 group">
          <img
            src="/LogoNAFTAL.svg"
            alt="Logo Naftal"
            className="h-8 w-8 transition-transform duration-300 group-hover:scale-110"
          />
          <div className="flex flex-col">
            <GradientText
              className="font-semibold text-lg animate-gradient group-hover:text-primary-600"
              colors={["#FFFFFF", "#FFFFFF", "#FFFFFF"]}
            >
              NAFTAL
            </GradientText>
            {isAdmin && (
              <span className="text-xs text-white/80 bg-blue-800 px-2 py-1 rounded-full mt-1">
                {t('Administrateur')}
              </span>
            )}
          </div>
        </Link>
      </div>

      {isMobile && (
        <div className="flex justify-end mb-4">
          <button onClick={toggleSidebar} aria-label={t('Fermer le menu')}>
            <X className="text-white" />
          </button>
        </div>
      )}

      <nav className="flex-1">
        <ul>
          {links.map((link) => (
            <li key={link.to} className="mb-2">
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center p-2 rounded hover:bg-white/20 ${
                    isActive ? 'bg-white/30' : ''
                  }`
                }
              >
                {React.cloneElement(link.icon, { className: "text-white" })}
                <span className="ml-2 text-white">{link.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* User Info */}
      <div className="p-4 border-t border-white/30">
        {isExpanded && (
          <div className="flex items-center mb-4">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 rounded-full bg-white/80 flex items-center justify-center text-gray-800 font-bold">
                {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : ''}
              </div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-white">
                {currentUser?.name}
              </p>
              <p className="text-xs text-white/80">
                {currentUser?.email}
              </p>
              {isAdmin && (
                <span className="text-xs text-blue-200 bg-blue-900/30 px-2 py-0.5 rounded-full">
                  {t('Administrateur')}
                </span>
              )}
            </div>
          </div>
        )}
        
        {/* Bouton de déconnexion */}
        <button
          onClick={handleLogout}
          className="flex items-center w-full p-2 rounded hover:bg-white/20 text-white"
        >
          <LogOut className="text-white" />
          <span className="ml-2">{t('Déconnexion')}</span>
        </button>

        {/* Lien pour changer de mode */}
        {/* {isAdmin && (
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center w-full p-2 rounded hover:bg-white/20 text-white mt-2"
          >
            {/* <Shield className="text-white" />
            <span className="ml-2">{t('Mode Utilisateur')}</span> */}
          {/* </button> */}
        {/* )} */} 
      </div>
    </div>
  );
};

export default Sidebar;