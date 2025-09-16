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
  Briefcase,
  Mail,
  Phone,
  MapPin
} from "lucide-react";
import { DemandeRecrutement } from '../types/api';
import { recrutementService } from '../services/recrutement';

const Recrutement: React.FC = () => {
  const { t } = useTranslation();
  const [demandes, setDemandes] = useState<DemandeRecrutement[]>([]);
  const [filteredDemandes, setFilteredDemandes] = useState<DemandeRecrutement[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stats, setStats] = useState({
    total_demandes: 0,
    demandes_en_attente: 0,
    demandes_en_cours: 0,
    demandes_approuves: 0,
    demandes_refuses: 0,
    demandes_annules: 0,
  });
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc'|'desc'}>({
    key: 'date_demande',
    direction: 'desc'
  });

  const fetchDemandes = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await recrutementService.getAll();
      // Handle both paginated response and direct array response
      let demandesData: DemandeRecrutement[] = [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const responseData = response.data.data as any;
      if (Array.isArray(responseData)) {
        demandesData = responseData;
      } else if (responseData?.data && Array.isArray(responseData.data)) {
        demandesData = responseData.data;
      }
      setDemandes(demandesData);
      setFilteredDemandes(demandesData);
      calculateStats(demandesData);
    } catch (error) {
      console.error(error);
      setError(t('Erreur lors du chargement des demandes de recrutement'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchDemandes();
  }, [fetchDemandes]);

  const calculateStats = (demandesList: DemandeRecrutement[]) => {
    const total = demandesList.length;
    const en_attente = demandesList.filter(demande => demande.statut === 'en_attente').length;
    const en_cours = demandesList.filter(demande => demande.statut === 'en_cours').length;
    const approuves = demandesList.filter(demande => demande.statut === 'approuve').length;
    const refuses = demandesList.filter(demande => demande.statut === 'refuse').length;
    const annules = demandesList.filter(demande => demande.statut === 'annule').length;

    setStats({
      total_demandes: total,
      demandes_en_attente: en_attente,
      demandes_en_cours: en_cours,
      demandes_approuves: approuves,
      demandes_refuses: refuses,
      demandes_annules: annules,
    });
  };

  useEffect(() => {
    let filtered = demandes;
    
    if (searchTerm) {
      filtered = filtered.filter(demande => 
        demande.nom_candidat.toLowerCase().includes(searchTerm.toLowerCase()) ||
        demande.prenom_candidat.toLowerCase().includes(searchTerm.toLowerCase()) ||
        demande.poste?.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        demande.station?.nom.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter !== "all") {
      filtered = filtered.filter(demande => demande.statut === statusFilter);
    }
    
    // Trier les résultats
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key as keyof DemandeRecrutement];
        const bValue = b[sortConfig.key as keyof DemandeRecrutement];
        
        if (aValue === undefined || bValue === undefined) return 0;
        
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    
    setFilteredDemandes(filtered);
  }, [demandes, searchTerm, statusFilter, sortConfig]);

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
      await recrutementService.updateStatus(id, newStatus);
      setSuccess(t('Statut mis à jour avec succès'));
      await fetchDemandes();
    } catch (err) {
      setError(t('Erreur lors de la mise à jour du statut'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (statut: string) => {
    switch (statut) {
      case "approuve": return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "refuse": return <XCircle className="h-5 w-5 text-red-500" />;
      case "en_cours": return <Clock className="h-5 w-5 text-blue-500" />;
      case "annule": return <XCircle className="h-5 w-5 text-gray-500" />;
      default: return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (statut: string) => {
    switch (statut) {
      case "approuve": return "bg-green-100 text-green-800";
      case "refuse": return "bg-red-100 text-red-800";
      case "en_cours": return "bg-blue-100 text-blue-800";
      case "annule": return "bg-gray-100 text-gray-800";
      default: return "bg-yellow-100 text-yellow-800";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR');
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
      case 'en_cours': return t('En cours');
      case 'approuve': return t('Approuvée');
      case 'refuse': return t('Refusée');
      case 'annule': return t('Annulée');
      default: return statut;
    }
  };

  const handleViewDetails = (demande: DemandeRecrutement) => {
    console.log('Viewing details for demande:', demande);
    alert(`Détails de la demande:\nID: ${demande.id}\nCandidat: ${demande.prenom_candidat} ${demande.nom_candidat}\nPoste: ${demande.poste?.nom}\nStation: ${demande.station?.nom}\nStatut: ${getTranslatedStatus(demande.statut)}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                {t('Gestion des Recrutements')}
              </h1>
              <p className="text-gray-600">
                {t('Consultez les demandes de recrutement de candidats')}
              </p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Total Demandes')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total_demandes ?? 0}</p>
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
                  <p className="text-2xl font-bold text-gray-900">{stats.demandes_en_attente ?? 0}</p>
                </div>
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('En Cours')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.demandes_en_cours ?? 0}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Clock className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Approuvés')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.demandes_approuves ?? 0}</p>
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
                  <p className="text-2xl font-bold text-gray-900">{stats.demandes_refuses ?? 0}</p>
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
                placeholder={t('Rechercher un candidat, poste ou station...')}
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
                <option value="en_cours">{t('En cours')}</option>
                <option value="approuve">{t('Approuvée')}</option>
                <option value="refuse">{t('Refusée')}</option>
                <option value="annule">{t('Annulée')}</option>
              </select>
              <button 
                onClick={fetchDemandes}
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

        {/* Tableau des demandes de recrutement */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-800">{t('Liste des demandes de recrutement')}</h3>
            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-500">
                {filteredDemandes.length} {filteredDemandes.length === 1 ? t('élément') : t('éléments')}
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
                    {t('Candidat')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Contact')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Poste')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Station')}</th>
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
                ) : filteredDemandes.length > 0 ? (
                  filteredDemandes.map((demande) => (
                    <tr key={demande.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {demande.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {demande.prenom_candidat} {demande.nom_candidat}
                            </div>
                            <div className="text-sm text-gray-500">{demande.experience_professionnelle}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 flex items-center">
                          <Mail className="h-4 w-4 mr-1" />
                          {demande.email_candidat}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <Phone className="h-4 w-4 mr-1" />
                          {demande.telephone_candidat}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <Briefcase className="h-4 w-4 mr-1 text-gray-400" />
                          {demande.poste?.nom_poste}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <Building className="h-4 w-4 mr-1 text-gray-400" />
                          {demande.station?.nom_station}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <MapPin className="h-3 w-3 mr-1" />
                          {demande.adresse_candidat}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(demande.date_demande)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(demande.statut)}`}>
                          {getStatusIcon(demande.statut)}
                          <span className="ml-1">
                            {getTranslatedStatus(demande.statut)}
                          </span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          {demande.statut === 'en_attente' && (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(demande.id, 'en_cours')}
                                className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                                title={t('Mettre en cours')}
                              >
                                <Clock className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(demande.id, 'approuve')}
                                className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50 transition-colors"
                                title={t('Approuver')}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(demande.id, 'refuse')}
                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                                title={t('Refuser')}
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          {demande.statut === 'en_cours' && (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(demande.id, 'approuve')}
                                className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50 transition-colors"
                                title={t('Approuver')}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(demande.id, 'refuse')}
                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                                title={t('Refuser')}
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleViewDetails(demande)}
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
                        <User className="h-12 w-12 mb-3 opacity-30" />
                        <p className="text-lg font-medium">{t('Aucune demande trouvée')}</p>
                        <p className="text-sm mt-1">
                          {searchTerm || statusFilter !== "all" 
                            ? t('Aucun résultat ne correspond à vos critères de recherche.') 
                            : t('Aucune demande de recrutement enregistrée.')}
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

export default Recrutement;