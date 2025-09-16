import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Attendance from './pages/Attendance';
import NotFound from './pages/NotFound';
import { useThemeStore } from './store/theme';
import EmployeeNew from './pages/EmployeeNew';
import EmployeeProfile from './pages/EmployeeProfile';
import Stations from './pages/Stations';
import Leaves from './pages/Leaves';
import Transfers from './pages/Transfers';
import EmployeeFormExample from './pages/EmployeeFormExample';
import Register from './pages/Register';
import { useAuthStore } from './store/auth'; 
import EditEmployeeProfile from './pages/EditEmployeeProfile';
import LoginAdmin from './pages/admin/LoginAdmin';
import DashboardAdmin from './pages/admin/DashboardAdmin';
import Conge from './pages/admin/Conge';
import EmployePage from './pages/admin/Employe';
import Pointage from './pages/admin/Pointage';
import Station from './pages/admin/Station';
import Demandemutation from './pages/admin/Demandemutation';
import DemandeRecrutement from './pages/admin/DemanderecrutementAdmin';
import AffictationAdmin from './pages/admin/AffictationAdmin';
import PosteAdmin from './pages/admin/PosteAdmin';
import RemplacementAdmin from './pages/admin/RemplacementAdmin';
import RemplacementUser from './pages/RemplacementUser';
// import Footer from './components/layout/Footer';
import AffictationUser from './pages/AffictationUser';
import Recrutement from './pages/Recrutement';


// Types pour les rôles
type UserRole = 'admin' | 'user' | null;

// Hook personnalisé pour obtenir le rôle de l'utilisateur
const useUserRole = (): UserRole => {
  const token = localStorage.getItem('token');
  const adminToken = localStorage.getItem('admin-token');
  
  if (adminToken) return 'admin';
  if (token) return 'user';
  return null;
};

// Route protégée avec vérification de rôle
const ProtectedRoute: React.FC<{ 
  children: React.ReactNode;
  requiredRole?: 'admin' | 'user';
  fallbackPath?: string;
}> = ({ children, requiredRole, fallbackPath = '/login' }) => {
  const userRole = useUserRole();
  
  // Si aucun rôle n'est requis, vérifier simplement l'authentification
  if (!requiredRole) {
    const token = localStorage.getItem('token') || localStorage.getItem('admin-token');
    if (!token) {
      return <Navigate to={fallbackPath} replace />;
    }
    return <>{children}</>;
  }
  
  // Vérifier le rôle spécifique
  if (userRole !== requiredRole) {
    return <Navigate to={fallbackPath} replace />;
  }
  
  return <>{children}</>;
};

function App() {
  const darkMode = useThemeStore((state) => state.darkMode);
  const fetchUser = useAuthStore((state) => state.fetchUser);

  // ✅ ضبط الوضع الليلي
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // ✅ استرجاع بيانات المستخدم من الـ token
  useEffect(() => {
    const loadUser = async () => {
      await fetchUser();
    };
    loadUser();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* Routes publiques */}
        <Route path="/login" element={<Login />} />
        {/* <Route path="/admin/register" element={<Register />} /> */}
        <Route path="/admin/login" element={<LoginAdmin />} />
        
        {/* Routes utilisateur normales */}
        <Route
          path="/"
          element={
            <ProtectedRoute requiredRole="user">
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="employees" element={<Employees />} />
          <Route path="employes/nouveau" element={<EmployeeNew />} />
          <Route path="employes/:id" element={<EmployeeProfile />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="leaves" element={<Leaves />} />
          <Route path="stations" element={<Stations />} />
          <Route path="transfers" element={<Transfers />} />
          <Route path="employee-form-example" element={<EmployeeFormExample />} />
          <Route path="employeesedit/:id" element={<EditEmployeeProfile />} />
          <Route path='remplacement' element={<RemplacementUser/>}/>
          <Route path='affictation' element={<AffictationUser/>}/>
          <Route path='recrutement' element={<Recrutement/>}/>
        </Route>

        {/* Routes administrateur */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute requiredRole="admin" fallbackPath="/admin/login">
              <Layout />
               {/* <Footer/> */}
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardAdmin />} />
          <Route path="conge" element={<Conge />} />
          <Route path="employe" element={<EmployePage />} />
          <Route path='points' element={<Pointage/>}/>
          <Route path="register" element={<Register />} />
          <Route path='station' element={<Station/>} />
          <Route path='mutation' element={<Demandemutation/>} />
          <Route path='recrutement' element={<DemandeRecrutement/>} />
          <Route path='affictation' element={<AffictationAdmin/>} />
          <Route path='postes' element={<PosteAdmin/>} />
          <Route path='remplacement' element={<RemplacementAdmin/>} />
          


        </Route>
     
        <Route path="*" element={<NotFound />} />
      </Routes>
       
    </BrowserRouter>
  );
}

export default App;