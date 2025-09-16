import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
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
  Briefcase,
  Plus
} from "lucide-react";
import { Affictation } from '../types/api';
import { affictationService } from '../services/affictationUser';

const AffictationUser: React.FC = () => {
  const { t } = useTranslation();
  const [affictations, setAffictations] = useState<Affictation[]>([]);
  const [filteredAffictations, setFilteredAffictations] = useState<Affictation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [stats, setStats] = useState({
    total_affectations: 0,
    affectations_en_attente: 0,
    affectations_actives: 0,
    affectations_terminees: 0,
  });
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc'|'desc'}>({
    key: 'date_debut',
    direction: 'desc'
  });

  // Form state
  const [formData, setFormData] = useState({
    employe_id: '',
    poste_id: '',
    station_id: '',
    date_debut: '',
    date_fin: '',
  });

  const fetchAffictations = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await affictationService.getAll();
      // Handle both paginated response and direct array response
      let affictationsData: Affictation[] = [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const responseData = response.data.data as any;
      if (Array.isArray(responseData)) {
        affictationsData = responseData;
      } else if (responseData?.data && Array.isArray(responseData.data)) {
        affictationsData = responseData.data;
      }
      setAffictations(affictationsData);
      setFilteredAffictations(affictationsData);
      calculateStats(affictationsData);
    } catch (error) {
      console.error(error);
      setError(t('Erreur lors du chargement des affectations'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchAffictations();
  }, [fetchAffictations]);

  const calculateStats = (affictationsList: Affictation[]) => {
    const total = affictationsList.length;
    const en_attente = affictationsList.filter(affictation => affictation.statut === 'en_attente').length;
    const actives = affictationsList.filter(affictation => affictation.statut === 'active').length;
    const terminees = affictationsList.filter(affictation => affictation.statut === 'terminee').length;

    setStats({
      total_affectations: total,
      affectations_en_attente: en_attente,
      affectations_actives: actives,
      affectations_terminees: terminees,
    });
  };

  useEffect(() => {
    let filtered = affictations;
    
    if (searchTerm) {
      filtered = filtered.filter(affictation => 
        affictation.employe?.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        affictation.employe?.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        affictation.station?.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        affictation.poste?.nom.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter !== "all") {
      filtered = filtered.filter(affictation => affictation.statut === statusFilter);
    }
    
    // Trier les résultats
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        if (sortConfig.key === 'id' || sortConfig.key === 'date_debut' || sortConfig.key === 'date_fin') {
          const aValue = a[sortConfig.key as keyof Affictation];
          const bValue = b[sortConfig.key as keyof Affictation];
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
    
    setFilteredAffictations(filtered);
  }, [affictations, searchTerm, statusFilter, sortConfig]);

  const handleSort = (key: string) => {
    let direction: 'asc'|'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleValidate = async (id: number) => {
    setLoading(true);
    try {
      await affictationService.validate(id);
      setSuccess(t('Affectation validée avec succès'));
      await fetchAffictations();
    } catch (err) {
      setError(t('Erreur lors de la validation de l\'affectation'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: number, newStatus: string) => {
    setLoading(true);
    try {
      await affictationService.updateStatus(id, { statut: newStatus });
      setSuccess(t('Statut de l\'affectation mis à jour avec succès'));
      await fetchAffictations();
    } catch (err) {
      setError(t('Erreur lors de la mise à jour du statut'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(t('Êtes-vous sûr de vouloir supprimer cette affectation ?'))) {
      return;
    }
    
    setLoading(true);
    try {
      await affictationService.delete(id);
      setSuccess(t('Affectation supprimée avec succès'));
      await fetchAffictations();
    } catch (err) {
      setError(t('Erreur lors de la suppression de l\'affectation'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await affictationService.create(formData);
      setSuccess(t('Affectation créée avec succès'));
      setShowCreateModal(false);
      setFormData({
        employe_id: '',
        poste_id: '',
        station_id: '',
        date_debut: '',
        date_fin: '',
      });
      await fetchAffictations();
    } catch (err) {
      setError(t('Erreur lors de la création de l\'affectation'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (statut: string) => {
    switch (statut) {
      case "active": return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "terminee": return <CheckCircle className="h-5 w-5 text-blue-500" />;
      case "annulee": return <XCircle className="h-5 w-5 text-red-500" />;
      default: return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (statut: string) => {
    switch (statut) {
      case "active": return "bg-green-100 text-green-800";
      case "terminee": return "bg-blue-100 text-blue-800";
      case "annulee": return "bg-red-100 text-red-800";
      default: return "bg-yellow-100 text-yellow-800";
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
      case 'en_attente': return t('En attente');
      case 'active': return t('Active');
      case 'terminee': return t('Terminée');
      case 'annulee': return t('Annulée');
      default: return statut;
    }
  };

  const handleViewDetails = (affictation: Affictation) => {
    console.log('Viewing details for affictation:', affictation);
    alert(`Détails de l'affectation:\nID: ${affictation.id}\nEmployé: ${affictation.employe?.prenom} ${affictation.employe?.nom}\nStation: ${affictation.station?.nom}\nPoste: ${affictation.poste?.nom}\nPériode: ${formatDate(affictation.date_debut)} - ${affictation.date_fin ? formatDate(affictation.date_fin) : t('Non définie')}\nStatut: ${getTranslatedStatus(affictation.statut)}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                {t('Gestion des Affectations')}
              </h1>
              <p className="text-gray-600">
                {t('Consultez et gérez les affectations de personnel')}
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
            >
              <Plus className="h-5 w-5 mr-2" />
              {t('Nouvelle affectation')}
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Total Affectations')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total_affectations ?? 0}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <User className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('En Attente')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.affectations_en_attente ?? 0}</p>
                </div>
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Actives')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.affectations_actives ?? 0}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Terminées')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.affectations_terminees ?? 0}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-blue-600" />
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
                <option value="active">{t('Active')}</option>
                <option value="terminee">{t('Terminée')}</option>
                <option value="annulee">{t('Annulée')}</option>
              </select>
              <button 
                onClick={fetchAffictations}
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

        {/* Tableau des affectations */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-800">{t('Liste des affectations')}</h3>
            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-500">
                {filteredAffictations.length} {filteredAffictations.length === 1 ? t('élément') : t('éléments')}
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Station')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Poste')}</th>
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
                ) : filteredAffictations.length > 0 ? (
                  filteredAffictations.map((affictation) => (
                    <tr key={affictation.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {affictation.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {affictation.employe?.prenom} {affictation.employe?.nom}
                            </div>
                            <div className="text-sm text-gray-500">ID: {affictation.employe?.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <Building className="h-4 w-4 text-gray-400 mr-2" />
                          {affictation.station?.nom}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <Briefcase className="h-4 w-4 text-gray-400 mr-2" />
                          {affictation.poste?.nom}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{formatDate(affictation.date_debut)}</div>
                        <div className="text-sm text-gray-500">
                          {affictation.date_fin 
                            ? t('au') + ` ${formatDate(affictation.date_fin)}`
                            : t('Date de fin non définie')
                          }
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {typeof calculateDuration(affictation.date_debut, affictation.date_fin) === 'number'
                          ? `${calculateDuration(affictation.date_debut, affictation.date_fin)} ${t('jours')}`
                          : calculateDuration(affictation.date_debut, affictation.date_fin)
                        }
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(affictation.statut)}`}>
                          {getStatusIcon(affictation.statut)}
                          <span className="ml-1">
                            {getTranslatedStatus(affictation.statut)}
                          </span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          {affictation.statut === 'en_attente' && (
                            <button
                              onClick={() => handleValidate(affictation.id)}
                              className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50 transition-colors"
                              title={t('Valider')}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </button>
                          )}
                          {(affictation.statut === 'active' || affictation.statut === 'en_attente') && (
                            <button
                              onClick={() => handleUpdateStatus(affictation.id, 'terminee')}
                              className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                              title={t('Terminer')}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </button>
                          )}
                          {(affictation.statut === 'active' || affictation.statut === 'en_attente') && (
                            <button
                              onClick={() => handleUpdateStatus(affictation.id, 'annulee')}
                              className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                              title={t('Annuler')}
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleViewDetails(affictation)}
                            className="text-gray-600 hover:text-gray-900 p-1 rounded hover:bg-gray-50 transition-colors"
                            title={t('Voir détails')}
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(affictation.id)}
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
                    <td colSpan={8} className="px-6 py-8 text-center">
                      <div className="flex flex-col items-center justify-center text-gray-500">
                        <User className="h-12 w-12 mb-3 opacity-30" />
                        <p className="text-lg font-medium">{t('Aucune affectation trouvée')}</p>
                        <p className="text-sm mt-1">
                          {searchTerm || statusFilter !== "all"
                            ? t('Aucun résultat ne correspond à vos critères de recherche.') 
                            : t('Aucune affectation enregistrée.')}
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

      {/* Modal de création */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">{t('Nouvelle affectation')}</h3>
            <form onSubmit={handleCreate}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('ID Employé')}
                  </label>
                  <input
                    type="text"
                    value={formData.employe_id}
                    onChange={(e) => setFormData({...formData, employe_id: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('ID Poste')}
                  </label>
                  <input
                    type="text"
                    value={formData.poste_id}
                    onChange={(e) => setFormData({...formData, poste_id: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('ID Station')}
                  </label>
                  <input
                    type="text"
                    value={formData.station_id}
                    onChange={(e) => setFormData({...formData, station_id: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('Date de début')}
                  </label>
                  <input
                    type="date"
                    value={formData.date_debut}
                    onChange={(e) => setFormData({...formData, date_debut: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('Date de fin (optionnelle)')}
                  </label>
                  <input
                    type="date"
                    value={formData.date_fin}
                    onChange={(e) => setFormData({...formData, date_fin: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  {t('Annuler')}
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                >
                  {t('Créer')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AffictationUser;