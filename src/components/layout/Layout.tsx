import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useTranslation } from 'react-i18next';

const Layout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { t } = useTranslation();

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('/dashboard')) return t('Tableau de bord');
    if (path.includes('/employees')) return t('Personnel');
    if (path.includes('/attendance')) return t('Pointage');
    if (path.includes('/leaves')) return t('Congés');
    if (path.includes('/stations')) return t('Stations');
    if (path.includes('/transfers')) return t('Mutations');
    return 'NAFTAL - Gestion du Personnel';
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
      {/* Mobile sidebar */}
      <div className={`lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 z-40" onClick={toggleSidebar}></div>
        <Sidebar isMobile={true} toggleSidebar={toggleSidebar} />
      </div>
      
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <Sidebar isMobile={false} toggleSidebar={toggleSidebar} />
      </div>
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header toggleSidebar={toggleSidebar} title={getPageTitle()} />
        
        <main className="flex-1 overflow-y-auto p-4">
          <div className="container mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
      
    </div>
  );
};

export default Layout;