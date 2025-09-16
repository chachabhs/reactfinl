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
  ChevronUp,
  Building,
  Briefcase
} from "lucide-react";
import { Remplacement } from '../types/api';
import { remplacementService } from '../services/remplacementUser';

const RemplacementUser: React.FC = () => {
  const { t } = useTranslation();
  const [remplacements, setRemplacements] = useState<Remplacement[]>([]);
  const [filteredRemplacements, setFilteredRemplacements] = useState<Remplacement[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [stats, setStats] = useState({
    total_remplacements: 0,
    remplacements_en_cours: 0,
    remplacements_termines: 0,
    remplacements_annules: 0,
  });
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc'|'desc'}>({
    key: 'date_debut_remplacement',
    direction: 'desc'
  });

  const fetchRemplacements = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await remplacementService.getAll();
      // Handle both paginated response and direct array response
      let remplacementsData: Remplacement[] = [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const responseData = response.data as any;
      if (Array.isArray(responseData)) {
        remplacementsData = responseData;
      } else if (responseData?.data && Array.isArray(responseData.data)) {
        remplacementsData = responseData.data;
      }
      setRemplacements(remplacementsData);
      setFilteredRemplacements(remplacementsData);
      calculateStats(remplacementsData);
    } catch (error) {
      console.error(error);
      setError(t('Erreur lors du chargement des remplacements'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchRemplacements();
  }, [fetchRemplacements]);

  const calculateStats = (remplacementsList: Remplacement[]) => {
    const total = remplacementsList.length;
    const en_cours = remplacementsList.filter(remplacement => remplacement.statut === 'en_cours').length;
    const termines = remplacementsList.filter(remplacement => remplacement.statut === 'termine').length;
    const annules = remplacementsList.filter(remplacement => remplacement.statut === 'annule').length;

    setStats({
      total_remplacements: total,
      remplacements_en_cours: en_cours,
      remplacements_termines: termines,
      remplacements_annules: annules,
    });
  };

  useEffect(() => {
    let filtered = remplacements;
    
    if (searchTerm) {
      filtered = filtered.filter(remplacement => 
        remplacement.employeRemplacant?.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        remplacement.employeRemplacant?.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        remplacement.station?.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        remplacement.poste?.nom.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter !== "all") {
      filtered = filtered.filter(remplacement => remplacement.statut === statusFilter);
    }
    
    if (typeFilter !== "all") {
      filtered = filtered.filter(remplacement => remplacement.type_remplacement === typeFilter);
    }
    
    // Trier les résultats
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        if (sortConfig.key === 'id' || sortConfig.key === 'date_debut_remplacement' || sortConfig.key === 'date_fin_remplacement') {
          const aValue = a[sortConfig.key as keyof Remplacement];
          const bValue = b[sortConfig.key as keyof Remplacement];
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
    
    setFilteredRemplacements(filtered);
  }, [remplacements, searchTerm, statusFilter, typeFilter, sortConfig]);

  const handleSort = (key: string) => {
    let direction: 'asc'|'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleUpdateStatus = async (id: number, newStatus: string) => {
    setLoading(true);
    try {
      await remplacementService.update(id, { statut: newStatus });
      setSuccess(t('Statut du remplacement mis à jour avec succès'));
      await fetchRemplacements();
    } catch (err) {
      setError(t('Erreur lors de la mise à jour du statut'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(t('Êtes-vous sûr de vouloir supprimer ce remplacement ?'))) {
      return;
    }
    
    setLoading(true);
    try {
      await remplacementService.delete(id);
      setSuccess(t('Remplacement supprimé avec succès'));
      await fetchRemplacements();
    } catch (err) {
      setError(t('Erreur lors de la suppression du remplacement'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (statut: string) => {
    switch (statut) {
      case "termine": return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "annule": return <XCircle className="h-5 w-5 text-red-500" />;
      default: return <Clock className="h-5 w-5 text-blue-500" />;
    }
  };

  const getStatusColor = (statut: string) => {
    switch (statut) {
      case "termine": return "bg-green-100 text-green-800";
      case "annule": return "bg-red-100 text-red-800";
      default: return "bg-blue-100 text-blue-800";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  const calculateDuration = (start: string, end: string | null) => {
    if (!end) return t('En cours');
    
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

  const getTranslatedStatus = (statut: string) => {
    switch (statut) {
      case 'en_cours': return t('En cours');
      case 'termine': return t('Terminé');
      case 'annule': return t('Annulé');
      default: return statut;
    }
  };

  const getTranslatedType = (type: string) => {
    switch (type) {
      case 'temporaire': return t('Temporaire');
      case 'permanent': return t('Permanent');
      case 'interim': return t('Intérim');
      default: return type;
    }
  };

  const handleViewDetails = (remplacement: Remplacement) => {
    console.log('Viewing details for remplacement:', remplacement);
    alert(`Détails du remplacement:\nID: ${remplacement.id}\nEmployé: ${remplacement.employeRemplacant?.prenom} ${remplacement.employeRemplacant?.nom}\nStation: ${remplacement.station?.nom}\nPoste: ${remplacement.poste?.nom}\nType: ${getTranslatedType(remplacement.type_remplacement)}\nPériode: ${formatDate(remplacement.date_debut_remplacement)} - ${remplacement.date_fin_remplacement ? formatDate(remplacement.date_fin_remplacement) : t('Non définie')}\nStatut: ${getTranslatedStatus(remplacement.statut)}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                {t('Gestion des Remplacements')}
              </h1>
              <p className="text-gray-600">
                {t('Consultez et gérez les remplacements de personnel')}
              </p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Total Remplacements')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total_remplacements ?? 0}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <User className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('En Cours')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.remplacements_en_cours ?? 0}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Clock className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Terminés')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.remplacements_termines ?? 0}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Annulés')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.remplacements_annules ?? 0}</p>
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
                placeholder={t('Rechercher un employé, station ou poste...')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="h-5 w-5 text-gray-400" />
                <select
                  aria-label={t('Filtrer par statut')}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">{t('Tous les statuts')}</option>
                  <option value="en_cours">{t('En cours')}</option>
                  <option value="termine">{t('Terminé')}</option>
                  <option value="annule">{t('Annulé')}</option>
                </select>
              </div>
              
              <div className="flex items-center space-x-2">
                <select
                  aria-label={t('Filtrer par type')}
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">{t('Tous les types')}</option>
                  <option value="temporaire">{t('Temporaire')}</option>
                  <option value="permanent">{t('Permanent')}</option>
                  <option value="interim">{t('Intérim')}</option>
                </select>
              </div>
              
              <button 
                onClick={fetchRemplacements}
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

        {/* Tableau des remplacements */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-800">{t('Liste des remplacements')}</h3>
            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-500">
                {filteredRemplacements.length} {filteredRemplacements.length === 1 ? t('élément') : t('éléments')}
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
                    {t('Employé Remplaçant')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Station')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Poste')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Type')}</th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                    onClick={() => handleSort('date_debut_remplacement')}
                  >
                    <div className="flex items-center">
                      {t('Période')}
                      <SortIndicator columnKey="date_debut_remplacement" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Durée')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Statut')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Actions')}</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-8 text-center">
                      <div className="flex justify-center">
                        <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      </div>
                    </td>
                  </tr>
                ) : filteredRemplacements.length > 0 ? (
                  filteredRemplacements.map((remplacement) => (
                    <tr key={remplacement.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {remplacement.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {remplacement.employeRemplacant?.employe_prenom} {remplacement.employeRemplacant?.employe_nom}
                            </div>
                            <div className="text-sm text-gray-500">ID: {remplacement.employeRemplacant?.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <Building className="h-4 w-4 text-gray-400 mr-2" />
                          {remplacement.station?.nom_station}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <Briefcase className="h-4 w-4 text-gray-400 mr-2" />
                          {remplacement.poste?.nom_poste}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {getTranslatedType(remplacement.type_remplacement)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{formatDate(remplacement.date_debut_remplacement)}</div>
                        <div className="text-sm text-gray-500">
                          {remplacement.date_fin_remplacement 
                            ? t('au') + ` ${formatDate(remplacement.date_fin_remplacement)}`
                            : t('Date de fin non définie')
                          }
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {typeof calculateDuration(remplacement.date_debut_remplacement, remplacement.date_fin_remplacement) === 'number'
                          ? `${calculateDuration(remplacement.date_debut_remplacement, remplacement.date_fin_remplacement)} ${t('jours')}`
                          : calculateDuration(remplacement.date_debut_remplacement, remplacement.date_fin_remplacement)
                        }
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(remplacement.statut)}`}>
                          {getStatusIcon(remplacement.statut)}
                          <span className="ml-1">
                            {getTranslatedStatus(remplacement.statut)}
                          </span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          {remplacement.statut === 'en_cours' && (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(remplacement.id, 'termine')}
                                className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50 transition-colors"
                                title={t('Marquer comme terminé')}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(remplacement.id, 'annule')}
                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                                title={t('Annuler')}
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleViewDetails(remplacement)}
                            className="text-gray-600 hover:text-gray-900 p-1 rounded hover:bg-gray-50 transition-colors"
                            title={t('Voir détails')}
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(remplacement.id)}
                            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                            title={t('Supprimer')}
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={9} className="px-6 py-8 text-center">
                      <div className="flex flex-col items-center justify-center text-gray-500">
                        <User className="h-12 w-12 mb-3 opacity-30" />
                        <p className="text-lg font-medium">{t('Aucun remplacement trouvé')}</p>
                        <p className="text-sm mt-1">
                          {searchTerm || statusFilter !== "all" || typeFilter !== "all"
                            ? t('Aucun résultat ne correspond à vos critères de recherche.') 
                            : t('Aucun remplacement enregistré.')}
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

export default RemplacementUser;