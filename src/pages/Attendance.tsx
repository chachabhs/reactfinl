// src/pages/Attendance.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  User,
  Clock,
  CheckCircle,
  XCircle,
  Filter,
  Search,
  RefreshCw,
  Eye,
  ChevronDown,
  ChevronUp,
  CheckSquare,
  Square,
  Download,
  BarChart3
} from "lucide-react";
import { attendanceService } from '../services/attendance';

interface PointageWithRelations {
  id: number;
  date: string;
  heure_arrivee: string | null;
  heure_depart: string | null;
  etat: string;
  remarque: string | null;
  shift: string;
  employe_id: number;
  planning_id: number;
  employe?: {
    id_employe: number;
    nom: string;
    prenom: string;
    station_id?: number;
  };
  planning?: {
    id: number;
    shift: string;
    date_debut: string;
    date_fin: string;
  };
}

const Attendance: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [pointages, setPointages] = useState<PointageWithRelations[]>([]);
  const [filteredPointages, setFilteredPointages] = useState<PointageWithRelations[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState("");
  const [shiftFilter, setShiftFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stats, setStats] = useState({
    total_pointages: 0,
    presents: 0,
    retards: 0,
    absents: 0,
  });
  const [sortConfig, setSortConfig] = useState<{key: keyof PointageWithRelations, direction: 'asc'|'desc'}>({
    key: 'date',
    direction: 'desc'
  });

  const fetchPointages = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await attendanceService.getAll();
      
      // Handle paginated response
      let pointagesData: PointageWithRelations[] = [];
      
      if (response.data && typeof response.data === 'object') {
        if (Array.isArray(response.data.data.data)) {
          pointagesData = response.data.data.data;
        } else if (Array.isArray(response.data)) {
          pointagesData = response.data;
        }
      }
      
      setPointages(pointagesData);
      setFilteredPointages(pointagesData);
      calculateStats(pointagesData);
    } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      console.error('Error in fetchPointages:', error);
      
      if (error.response?.status === 403 || error.status === 403) {
        setError(t('Accès refusé. Redirection vers la page de connexion.'));
        localStorage.removeItem('token');
        localStorage.removeItem('admin-token');
        navigate('/login');
      } else if (error.response?.status === 401 || error.status === 401) {
        setError(t('Session expirée. Redirection vers la page de connexion.'));
        localStorage.removeItem('token');
        localStorage.removeItem('admin-token');
        navigate('/login');
      } else {
        setError(t('Erreur lors du chargement des pointages'));
      }
    } finally {
      setLoading(false);
    }
  }, [t, navigate]);

  useEffect(() => {
    fetchPointages();
  }, [fetchPointages]);

  const calculateStats = (pointagesList: PointageWithRelations[]) => {
    const total = pointagesList.length;
    const presents = pointagesList.filter(pointage => 
      pointage.etat === 'present' || pointage.etat === 'à l heure'
    ).length;
    
    const retards = pointagesList.filter(pointage => 
      pointage.etat === 'retard' || (pointage.heure_arrivee && pointage.heure_arrivee > '08:00:00')
    ).length;
    
    const absents = total - presents;

    setStats({
      total_pointages: total,
      presents,
      retards,
      absents,
    });
  };

  useEffect(() => {
    let filtered = [...pointages];
    
    // Filtre par recherche
    if (searchTerm) {
      filtered = filtered.filter(pointage => 
        pointage.employe?.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pointage.employe?.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pointage.shift?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Filtre par équipe
    if (shiftFilter !== "all") {
      filtered = filtered.filter(pointage => pointage.shift === shiftFilter);
    }
    
    // Filtre par statut
    if (statusFilter !== "all") {
      filtered = filtered.filter(pointage => {
        if (statusFilter === 'present') {
          return pointage.etat === 'present' || pointage.etat === 'à l heure';
        }
        if (statusFilter === 'retard') {
          return pointage.etat === 'retard' || (pointage.heure_arrivee && pointage.heure_arrivee > '08:00:00');
        }
        if (statusFilter === 'absent') {
          return !pointage.heure_arrivee;
        }
        return pointage.etat === statusFilter;
      });
    }
    
    // Tri des résultats
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        
        if (aValue == null && bValue == null) return 0;
        if (aValue == null) return sortConfig.direction === 'asc' ? -1 : 1;
        if (bValue == null) return sortConfig.direction === 'asc' ? 1 : -1;
        
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    
    setFilteredPointages(filtered);
  }, [pointages, searchTerm, shiftFilter, statusFilter, sortConfig]);

  const handleSort = (key: keyof PointageWithRelations) => {
    let direction: 'asc'|'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleCheckIn = async (employeId: number, planningId: number, shift?: string) => {
    setLoading(true);
    try {
      await attendanceService.checkIn({ 
        employe_id: employeId, 
        planning_id: planningId, 
        shift 
      });
      setSuccess(t('Pointage d\'arrivée enregistré avec succès'));
      setError('');
      await fetchPointages();
    } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      console.error('Error in handleCheckIn:', err);
      
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.response?.status === 403 || err.status === 403) {
        setError(t('Accès refusé. Veuillez vous reconnecter.'));
        localStorage.removeItem('token');
        localStorage.removeItem('admin-token');
        navigate('/login');
      } else if (err.response?.status === 401 || err.status === 401) {
        setError(t('Session expirée. Veuillez vous reconnecter.'));
        localStorage.removeItem('token');
        localStorage.removeItem('admin-token');
        navigate('/login');
      } else {
        setError(t('Erreur lors de l\'enregistrement du pointage'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async (employeId: number, planningId: number, shift: string) => {
    setLoading(true);
    try {
      await attendanceService.checkOut({ 
        employe_id: employeId, 
        planning_id: planningId, 
        shift 
      });
      setSuccess(t('Pointage de départ enregistré avec succès'));
      setError('');
      await fetchPointages();
    } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      console.error('Error in handleCheckOut:', err);
      
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.response?.status === 403 || err.status === 403) {
        setError(t('Accès refusé. Veuillez vous reconnecter.'));
        localStorage.removeItem('token');
        localStorage.removeItem('admin-token');
        navigate('/login');
      } else if (err.response?.status === 401 || err.status === 401) {
        setError(t('Session expirée. Veuillez vous reconnecter.'));
        localStorage.removeItem('token');
        localStorage.removeItem('admin-token');
        navigate('/login');
      } else {
        setError(t('Erreur lors de l\'enregistrement du pointage'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await attendanceService.export();
      
      // Créer un blob pour le téléchargement
      const blob = new Blob([JSON.stringify(response.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pointages-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setSuccess(t('Export réussi'));
    } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      console.error('Error exporting data:', err);
      setError(t('Erreur lors de l\'export'));
    }
  };

  const getStatusIcon = (etat: string | undefined) => {
    if (!etat) return <XCircle className="h-5 w-5 text-red-500" />;
    
    switch (etat.toLowerCase()) {
      case "present":
      case "à l heure":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "retard":
        return <Clock className="h-5 w-5 text-yellow-500" />;
      default:
        return <XCircle className="h-5 w-5 text-red-500" />;
    }
  };

  const getStatusColor = (etat: string | undefined) => {
    if (!etat) return "bg-red-100 text-red-800";
    
    switch (etat.toLowerCase()) {
      case "present":
      case "à l heure":
        return "bg-green-100 text-green-800";
      case "retard":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-red-100 text-red-800";
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('fr-FR');
    } catch {
      return dateString;
    }
  };

  const formatTime = (timeString: string | null | undefined) => {
    if (!timeString) return '-';
    try {
      return new Date(`1970-01-01T${timeString}`).toLocaleTimeString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch {
      return timeString;
    }
  };

  const SortIndicator = ({ columnKey }: { columnKey: keyof PointageWithRelations }) => {
    if (sortConfig.key !== columnKey) return null;
    return sortConfig.direction === 'asc' ? 
      <ChevronUp className="h-4 w-4 inline" /> : 
      <ChevronDown className="h-4 w-4 inline" />;
  };

  const getTranslatedStatus = (etat: string | undefined) => {
    if (!etat) return t('Non pointé');
    
    switch (etat.toLowerCase()) {
      case 'present':
      case 'à l heure':
        return t('Présent');
      case 'retard':
        return t('Retard');
      case 'absent':
        return t('Absent');
      default:
        return etat;
    }
  };

  const getTranslatedShift = (shift: string | undefined) => {
    if (!shift) return t('Non défini');
    
    switch (shift) {
      case 'matinee':
        return t('Matinée');
      case 'apres_midi':
        return t('Après-midi');
      case 'nuit':
        return t('Nuit');
      default:
        return shift;
    }
  };

  const handleViewDetails = (pointage: PointageWithRelations) => {
    const details = `
Détails du pointage:
ID: ${pointage.id}
Employé: ${pointage.employe?.prenom || 'N/A'} ${pointage.employe?.nom || 'N/A'}
Date: ${formatDate(pointage.date)}
Arrivée: ${formatTime(pointage.heure_arrivee)}
Départ: ${formatTime(pointage.heure_depart)}
Statut: ${getTranslatedStatus(pointage.etat)}
Équipe: ${getTranslatedShift(pointage.shift)}
    `;
    alert(details);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                {t('Gestion des Pointages')}
              </h1>
              <p className="text-gray-600">
                {t('Suivez les présences et absences de vos employés')}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleExport}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Download className="h-5 w-5 mr-2" />
                {t('Exporter')}
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <BarChart3 className="h-5 w-5 mr-2" />
                {t('Tableau de bord')}
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Total Pointages')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total_pointages ?? 0}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Présents')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.presents ?? 0}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Retards')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.retards ?? 0}</p>
                </div>
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Absents')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.absents ?? 0}</p>
                </div>
                <div className="p-3 bg-red-100 rounded-lg">
                  <XCircle className="h-6 w-6 text-red-600" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder={t('Rechercher un employé ou équipe...')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="flex items-center space-x-4">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                aria-label={t('Filtrer par équipe')}
                value={shiftFilter}
                onChange={(e) => setShiftFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">{t('Toutes les équipes')}</option>
                <option value="matinee">{t('Matinée')}</option>
                <option value="apres_midi">{t('Après-midi')}</option>
                <option value="nuit">{t('Nuit')}</option>
              </select>
              <select
                aria-label={t('Filtrer par statut')}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">{t('Tous les statuts')}</option>
                <option value="present">{t('Présent')}</option>
                <option value="retard">{t('Retard')}</option>
                <option value="absent">{t('Absent')}</option>
              </select>
              <button 
                onClick={fetchPointages}
                className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                title={t('Actualiser')}
              >
                <RefreshCw className="h-5 w-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Messages d'alerte */}
        {error && (
          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-6 rounded shadow-sm">
            <div className="flex">
              <div className="flex-shrink-0">
                <XCircle className="h-5 w-5 text-yellow-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700">{error}</p>
              </div>
            </div>
          </div>
        )}
        
        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-6 rounded shadow-sm">
            <div className="flex">
              <div className="flex-shrink-0">
                <CheckCircle className="h-5 w-5 text-green-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-green-700">{success}</p>
              </div>
            </div>
          </div>
        )}

        {/* Tableau des pointages */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-800">{t('Liste des pointages')}</h3>
            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-500">
                {filteredPointages.length} {filteredPointages.length === 1 ? t('élément') : t('éléments')}
              </span>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                    onClick={() => handleSort('id')}
                  >
                    <div className="flex items-center">
                      {t('ID')}
                      <SortIndicator columnKey="id" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('Employé')}
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                    onClick={() => handleSort('date')}
                  >
                    <div className="flex items-center">
                      {t('Date')}
                      <SortIndicator columnKey="date" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('Équipe')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('Arrivée')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('Départ')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('Statut')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('Actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-8 text-center">
                      <div className="flex justify-center">
                        <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      </div>
                    </td>
                  </tr>
                ) : filteredPointages.length > 0 ? (
                  filteredPointages.map((pointage) => (
                    <tr key={pointage.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {pointage.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {pointage.employe?.prenom} {pointage.employe?.nom}
                            </div>
                            <div className="text-sm text-gray-500">ID: {pointage.employe?.id_employe}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(pointage.date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {getTranslatedShift(pointage.shift)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatTime(pointage.heure_arrivee)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatTime(pointage.heure_depart)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(pointage.etat)}`}>
                          {getStatusIcon(pointage.etat)}
                          <span className="ml-1">
                            {getTranslatedStatus(pointage.etat)}
                          </span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          {!pointage.heure_arrivee && pointage.employe && (
                            <button
                              onClick={() => handleCheckIn(pointage.employe!.id_employe, pointage.planning_id, pointage.shift)}
                              className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50 transition-colors"
                              title={t('Pointer arrivée')}
                            >
                              <CheckSquare className="h-4 w-4" />
                            </button>
                          )}
                          {pointage.heure_arrivee && !pointage.heure_depart && pointage.employe && (
                            <button
                              onClick={() => handleCheckOut(pointage.employe!.id_employe, pointage.planning_id, pointage.shift)}
                              className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                              title={t('Pointer départ')}
                            >
                              <Square className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleViewDetails(pointage)}
                            className="text-gray-600 hover:text-gray-900 p-1 rounded hover:bg-gray-50 transition-colors"
                            title={t('Voir détails')}
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="px-6 py-8 text-center">
                      <div className="flex flex-col items-center justify-center text-gray-500">
                        <Clock className="h-12 w-12 mb-3 opacity-30" />
                        <p className="text-lg font-medium">{t('Aucun pointage trouvé')}</p>
                        <p className="text-sm mt-1">
                          {searchTerm || shiftFilter !== "all" || statusFilter !== "all"
                            ? t('Aucun résultat ne correspond à vos critères de recherche.') 
                            : t('Aucun pointage enregistré.')}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Attendance;