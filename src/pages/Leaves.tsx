import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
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
  ChevronUp
} from "lucide-react";
import { Leave } from '../types/api';
import { leaveService } from '../services/leave';

const Leaves: React.FC = () => {
  const { t } = useTranslation();
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [filteredLeaves, setFilteredLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stats, setStats] = useState({
    total_leaves: 0,
    leaves_en_attente: 0,
    leaves_approuves: 0,
    leaves_refuses: 0,
  });
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc'|'desc'}>({
    key: 'date_demande',
    direction: 'desc'
  });

  const fetchLeaves = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await leaveService.getAll();
      // Handle both paginated response and direct array response
      let leavesData: Leave[] = [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const responseData = response.data as any; // Type assertion for flexible response handling
      if (Array.isArray(responseData)) {
        leavesData = responseData;
      } else if (responseData?.data && Array.isArray(responseData.data)) {
        leavesData = responseData.data;
      }
      setLeaves(leavesData);
      setFilteredLeaves(leavesData);
      calculateStats(leavesData);
    } catch (error) {
      console.error(error);
      setError(t('Erreur lors du chargement des congés'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const calculateStats = (leavesList: Leave[]) => {
    const total = leavesList.length;
    const en_attente = leavesList.filter(leave => leave.etat === 'en_attente').length;
    const approuves = leavesList.filter(leave => leave.etat === 'approuve').length;
    const refuses = leavesList.filter(leave => leave.etat === 'refuse').length;

    setStats({
      total_leaves: total,
      leaves_en_attente: en_attente,
      leaves_approuves: approuves,
      leaves_refuses: refuses,
    });
  };

  useEffect(() => {
    let filtered = leaves;
    
    if (searchTerm) {
      filtered = filtered.filter(leave => 
        leave.employe?.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        leave.employe?.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        leave.type_conge?.nom.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter !== "all") {
      filtered = filtered.filter(leave => leave.etat === statusFilter);
    }
    
    // Trier les résultats
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        if (sortConfig.key === 'id_conge' || sortConfig.key === 'date_demande' || sortConfig.key === 'date_debut') {
          const aValue = a[sortConfig.key as keyof Leave];
          const bValue = b[sortConfig.key as keyof Leave];
          if (aValue === undefined || bValue === undefined) return 0;
          if (aValue < bValue) {
            return sortConfig.direction === 'asc' ? -1 : 1;
          }
          if (aValue > bValue) {
            return sortConfig.direction === 'asc' ? 1 : -1;
          }
        }
        return 0;
      });
    }
    
    setFilteredLeaves(filtered);
  }, [leaves, searchTerm, statusFilter, sortConfig]);

  const handleSort = (key: string) => {
    let direction: 'asc'|'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Add these service methods to your leaveService
  const handleApprove = async (id: number) => {
    setLoading(true);
    try {
      // Assuming you have an approve method in your leaveService
      await leaveService.approve(id);
      setSuccess(t('Congé approuvé avec succès'));
      await fetchLeaves();
    } catch (err) {
      setError(t('Erreur lors de l\'approbation du congé'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (id: number) => {
    setLoading(true);
    try {
      // Assuming you have a reject method in your leaveService
      await leaveService.reject(id);
      setSuccess(t('Congé refusé avec succès'));
      await fetchLeaves();
    } catch (err) {
      setError(t('Erreur lors du refus du congé'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (etat: string) => {
    switch (etat) {
      case "approuve": return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "refuse": return <XCircle className="h-5 w-5 text-red-500" />;
      default: return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (etat: string) => {
    switch (etat) {
      case "approuve": return "bg-green-100 text-green-800";
      case "refuse": return "bg-red-100 text-red-800";
      default: return "bg-yellow-100 text-yellow-800";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  const calculateDuration = (start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const SortIndicator = ({ columnKey }: { columnKey: string }) => {
    if (sortConfig.key !== columnKey) return null;
    return sortConfig.direction === 'asc' ? 
      <ChevronUp className="h-4 w-4 inline" /> : 
      <ChevronDown className="h-4 w-4 inline" />;
  };

  const getTranslatedStatus = (etat: string) => {
    switch (etat) {
      case 'en_attente': return t('En attente');
      case 'approuve': return t('Approuvée');
      case 'refuse': return t('Refusée');
      default: return etat;
    }
  };

  const handleViewDetails = (leave: Leave) => {
    console.log('Viewing details for leave:', leave);
    alert(`Détails du congé:\nID: ${leave.id_conge}\nEmployé: ${leave.employe?.prenom} ${leave.employe?.nom}\nType: ${leave.type_conge?.nom}\nPériode: ${formatDate(leave.date_debut)} - ${formatDate(leave.date_fin)}\nStatut: ${getTranslatedStatus(leave.etat)}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                {t('Gestion des Congés')}
              </h1>
              <p className="text-gray-600">
                {t('Consultez les demandes de congés de vos employés')}
              </p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Total Congés')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total_leaves ?? 0}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('En Attente')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.leaves_en_attente ?? 0}</p>
                </div>
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Approuvés')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.leaves_approuves ?? 0}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Refusés')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.leaves_refuses ?? 0}</p>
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
                placeholder={t('Rechercher un employé ou type de congé...')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="flex items-center space-x-4">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                aria-label={t('Filtrer par statut')}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">{t('Tous les statuts')}</option>
                <option value="en_attente">{t('En attente')}</option>
                <option value="approuve">{t('Approuvée')}</option>
                <option value="refuse">{t('Refusée')}</option>
              </select>
              <button 
                onClick={fetchLeaves}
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

        {/* Tableau des congés */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-800">{t('Liste des congés')}</h3>
            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-500">
                {filteredLeaves.length} {filteredLeaves.length === 1 ? t('élément') : t('éléments')}
              </span>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                    onClick={() => handleSort('id_conge')}
                  >
                    <div className="flex items-center">
                      {t('ID')}
                      <SortIndicator columnKey="id_conge" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('Employé')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Type')}</th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                    onClick={() => handleSort('date_debut')}
                  >
                    <div className="flex items-center">
                      {t('Période')}
                      <SortIndicator columnKey="date_debut" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Durée')}</th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                    onClick={() => handleSort('date_demande')}
                  >
                    <div className="flex items-center">
                      {t('Date demande')}
                      <SortIndicator columnKey="date_demande" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Statut')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Actions')}</th>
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
                ) : filteredLeaves.length > 0 ? (
                  filteredLeaves.map((leave) => (
                    <tr key={leave.id_conge} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {leave.id_conge}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {leave.employe?.prenom} {leave.employe?.nom}
                            </div>
                            <div className="text-sm text-gray-500">ID: {leave.employe?.id_employe}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {leave.type_conge?.nom}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{formatDate(leave.date_debut)}</div>
                        <div className="text-sm text-gray-500">au {formatDate(leave.date_fin)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {calculateDuration(leave.date_debut, leave.date_fin)} {t('jours')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(leave.date_demande)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(leave.etat)}`}>
                          {getStatusIcon(leave.etat)}
                          <span className="ml-1">
                            {getTranslatedStatus(leave.etat)}
                          </span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          {leave.etat === 'en_attente' && (
                            <>
                              <button
                                onClick={() => handleApprove(leave.id)}
                                className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50 transition-colors"
                                title={t('Approuver')}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleReject(leave.id)}
                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                                title={t('Refuser')}
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleViewDetails(leave)}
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
                        <Calendar className="h-12 w-12 mb-3 opacity-30" />
                        <p className="text-lg font-medium">{t('Aucun congé trouvé')}</p>
                        <p className="text-sm mt-1">
                          {searchTerm || statusFilter !== "all" 
                            ? t('Aucun résultat ne correspond à vos critères de recherche.') 
                            : t('Aucune demande de congé enregistrée.')}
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

export default Leaves;