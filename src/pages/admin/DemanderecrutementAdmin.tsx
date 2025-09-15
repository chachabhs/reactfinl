import React, { useEffect, useState, useCallback } from "react";
import { useTranslation } from 'react-i18next';
import {
  Plus,
  Edit,
  Trash2,
  Building,
  User,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Filter,
  Search,
  RefreshCw,
  Eye,
  ChevronDown,
  ChevronUp,
  Mail,
  Phone,
  GraduationCap,
  Briefcase
} from "lucide-react";
import { demandeRecrutementService } from '../../services/adminservices/demandeRecrutementService';
import type { DemandeRecrutement, RecrutementFormData } from '../../types/admin';
import{useAdminAuthStore} from '../../store/authStore';

const DemandeRecrutement: React.FC = () => {
    const {admin, fetchAdmin}=useAdminAuthStore();
    const isAdmin = !!admin ||  localStorage.getItem('admin-token');
  const { t } = useTranslation();
  const [demandes, setDemandes] = useState<DemandeRecrutement[]>([]);
  const [filteredDemandes, setFilteredDemandes] = useState<DemandeRecrutement[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<RecrutementFormData>({
    nom_candidat: "",
    prenom_candidat: "",
    email_candidat: "",
    telephone_candidat: "",
    adresse_candidat: "",
    experience_professionnelle: "",
    poste_id: undefined,
    station_id: undefined,
    statut: "en_attente",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    en_attente: 0,
    approuvees: 0,
    refusees: 0,
  });
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc'|'desc'}>({
    key: 'created_at',
    direction: 'desc'
  });
  useEffect(() => {
    fetchAdmin();
  }, [fetchAdmin]);

  const fetchDemandes = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await demandeRecrutementService.getAll();
      console.log('API Response:', response);
      
      // Safely access response data with fallback
      const demandesData = response?.data;
      console.log('demandesData:', demandesData);
      
      if (!demandesData || !Array.isArray(demandesData.data)) {
        console.error('Invalid data format. Expected { success: true, data: DemandeRecrutement[] }, got:', demandesData);
        throw new Error('Format de données invalide reçu du serveur');
      }
      
      setDemandes(demandesData.data);
      setFilteredDemandes(demandesData.data);
      calculateStats(demandesData.data);
    } catch (err) {
      console.error('Erreur lors du chargement des demandes:', err);
      let errorMessage = t('Erreur lors du chargement des demandes de recrutement');
      
      if (err && typeof err === 'object' && 'response' in err && err.response && typeof err.response === 'object' && 'status' in err.response) {
        const status = err.response.status as number;
        if (status === 500) {
          errorMessage = t('Erreur serveur (500). Vérifiez la connexion ou contactez l\'administrateur.');
        } else if (status === 404) {
          errorMessage = t('Service non trouvé (404). Vérifiez la configuration.');
        } else if (status >= 400 && status < 500) {
          errorMessage = t('Erreur de requête. Vérifiez vos données.');
        }
      }
      
      setError(errorMessage);
      // Set empty arrays to prevent crashes
      setDemandes([]);
      setFilteredDemandes([]);
      setStats({
        total: 0,
        en_attente: 0,
        approuvees: 0,
        refusees: 0,
      });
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
    const approuvees = demandesList.filter(demande => demande.statut === 'approuve').length;
    const refusees = demandesList.filter(demande => demande.statut === 'refuse').length;

    setStats({
      total,
      en_attente,
      approuvees,
      refusees,
    });
  };

  useEffect(() => {
    let filtered = demandes;


    if (statusFilter !== "all") {
      filtered = filtered.filter(demande => demande.statut === statusFilter);
    }

    if (sortConfig.key) {
      filtered.sort((a, b) => {
        if (sortConfig.key === 'id' || sortConfig.key === 'created_at') {
          const aValue = a[sortConfig.key as keyof DemandeRecrutement];
          const bValue = b[sortConfig.key as keyof DemandeRecrutement];
          if (aValue === undefined || bValue === undefined) return 0;
          if (aValue < bValue) {
            return sortConfig.direction === 'asc' ? -1 : 1;
          }
          if (aValue > bValue) {
            return sortConfig.direction === 'asc' ? 1 : -1;
          }
        } else if (sortConfig.key === 'nom_candidat' || sortConfig.key === 'prenom_candidat') {
          const aValue = a[sortConfig.key];
          const bValue = b[sortConfig.key];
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

    setFilteredDemandes(filtered);
  }, [demandes, searchTerm, statusFilter, sortConfig]);

  const handleSort = (key: string) => {
    let direction: 'asc'|'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (editingId !== null) {
        await demandeRecrutementService.update(editingId, form);
        setSuccess(t('Demande modifiée avec succès'));
      } else {
        await demandeRecrutementService.create(form);
        setSuccess(t('Demande ajoutée avec succès'));
      }

      await fetchDemandes();
      resetForm();
    } catch (err: unknown) {
      console.error('Erreur complète:', err);

      if (err && typeof err === 'object' && 'response' in err) {
        const response = err.response as { status: number; data: { errors?: Record<string, string[]>; message?: string } };
        const { status, data } = response;

        if (status === 422 && data?.errors) {
          // Validation errors
          const messages = Object.values(data.errors).flat();
          setError(messages.join(" "));
        } else if (status === 500) {
          setError(t('Erreur serveur (500). Vérifiez les données saisies ou contactez l\'administrateur.'));
        } else if (status === 404) {
          setError(t('Endpoint non trouvé (404). Vérifiez la configuration de l\'API.'));
        } else if (status === 403) {
          setError(t('Accès refusé (403). Vous n\'avez pas les permissions nécessaires.'));
        } else if (status === 405) {
          setError(t('Méthode non autorisée (405). Vérifiez la méthode HTTP utilisée.'));
        } else if (data?.message) {
          setError(data.message);
        } else {
          setError(`${t('Erreur HTTP')} ${status}: ${t('Vérifiez les données saisies.')}`);
        }
      } else if (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
        setError(err.message);
      } else {
        setError(t('Erreur lors de l\'enregistrement de la demande'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (demande: DemandeRecrutement) => {
    setEditingId(demande.id);
    setForm({
      nom_candidat: demande.nom_candidat,
      prenom_candidat: demande.prenom_candidat,
      email_candidat: demande.email_candidat || '',
      telephone_candidat: demande.telephone_candidat || '',
      adresse_candidat: demande.adresse_candidat || '',
      experience_professionnelle: demande.experience_professionnelle || '',
      poste_id: demande.poste_id,
      station_id: demande.station_id,
      statut: demande.statut,
      // date_demande is not editable in form, so no need to set here
    });
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(t('Voulez-vous vraiment supprimer cette demande ?'))) return;

    setLoading(true);
    try {
      await demandeRecrutementService.delete(id);
      setSuccess(t('Demande supprimée avec succès'));
      await fetchDemandes();
    } catch (err) {
      setError(t('Erreur lors de la suppression de la demande'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: number) => {
    setLoading(true);
    try {
      const response = await demandeRecrutementService.changeStatut(id, 'approuve');
      if (response.data.success) {
        setSuccess(response.data.message || t('Demande approuvée avec succès'));
        await fetchDemandes();
      } else {
        setError(response.data.message || t('Erreur lors de l\'approbation de la demande'));
      }
    } catch (err) {
      setError(t('Erreur lors de l\'approbation de la demande'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (id: number) => {
    setLoading(true);
    try {
      const response = await demandeRecrutementService.changeStatut(id, 'refuse');
      if (response.data.success) {
        setSuccess(response.data.message || t('Demande refusée avec succès'));
        await fetchDemandes();
      } else {
        setError(response.data.message || t('Erreur lors du refus de la demande'));
      }
    } catch (err) {
      setError(t('Erreur lors du refus de la demande'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      nom_candidat: "",
      prenom_candidat: "",
      email_candidat: "",
      telephone_candidat: "",
      adresse_candidat: "",
      experience_professionnelle: "",
      poste_id: undefined,
      station_id: undefined,
      statut: "en_attente",
    });
    setEditingId(null);
    setError("");
    setSuccess("");
    setShowForm(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: name === 'experience_professionnelle' ? value : value
    }));
  };

  const handleViewDetails = (demande: DemandeRecrutement) => {
    alert(`Détails de la demande:\nID: ${demande.id}\nNom: ${demande.nom_candidat}\nPrénom: ${demande.prenom_candidat}\nEmail: ${demande.email_candidat}\nTéléphone: ${demande.telephone_candidat}\nPoste: ${demande.poste?.name || 'N/A'}\nStation: ${demande.station?.nom_station || 'N/A'}\nExpérience: ${demande.experience_professionnelle || 'N/A'}\nAdresse: ${demande.adresse_candidat || 'N/A'}\nDate: ${formatDate(demande.created_at)}\nStatut: ${getTranslatedStatus(demande.statut)}`);
  };

  const getStatusIcon = (etat: string) => {
    switch (etat) {
      case "approuvée": return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "refusée": return <XCircle className="h-5 w-5 text-red-500" />;
      default: return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (etat: string) => {
    switch (etat) {
      case "approuvée": return "bg-green-100 text-green-800";
      case "refusée": return "bg-red-100 text-red-800";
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

  const getTranslatedStatus = (etat: string) => {
    switch (etat) {
      case 'en_attente': return t('En attente');
      case 'approuvée': return t('Approuvée');
      case 'refusée': return t('Refusée');
      default: return etat;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                {t('Gestion des Demandes de Recrutement')}
              </h1>
              <p className="text-gray-600">
                {t('Gérez les demandes de recrutement de votre entreprise')}
              </p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg transition-colors"
            >
              <Plus className="h-5 w-5" />
              <span>{showForm ? t('Masquer le formulaire') : t('Nouvelle demande')}</span>
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Total Demandes')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Building className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('En Attente')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.en_attente}</p>
                </div>
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Approuvées')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.approuvees}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Refusées')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.refusees}</p>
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
                placeholder={t('Rechercher un candidat, poste ou département...')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="flex items-center space-x-4">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">{t('Tous les statuts')}</option>
                <option value="en_attente">{t('En attente')}</option>
                <option value="approuvée">{t('Approuvée')}</option>
                <option value="refusée">{t('Refusée')}</option>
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
                <AlertCircle className="h-5 w-5 text-yellow-400" />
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

        {/* Formulaire */}
        {showForm && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-8 border border-gray-100">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-800">
                {editingId ? t('Modifier une demande') : t('Nouvelle demande de recrutement')}
              </h2>
              <p className="text-gray-500 text-sm mt-1">
                {t('Remplissez les informations nécessaires pour')} {editingId ? t('modifier') : t('ajouter')} {t('une demande')}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <label htmlFor="nom_candidat" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Nom')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="nom_candidat"
                    type="text"
                    name="nom_candidat"
                    value={form.nom_candidat}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="prenom_candidat" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Prénom')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="prenom_candidat"
                    type="text"
                    name="prenom_candidat"
                    value={form.prenom_candidat}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="email_candidat" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Email')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="email_candidat"
                    type="email"
                    name="email_candidat"
                    value={form.email_candidat}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="telephone_candidat" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Téléphone')}
                  </label>
                  <input
                    id="telephone_candidat"
                    type="tel"
                    name="telephone_candidat"
                    value={form.telephone_candidat}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="adresse_candidat" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Adresse')}
                  </label>
                  <input
                    id="adresse_candidat"
                    type="text"
                    name="adresse_candidat"
                    value={form.adresse_candidat}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="experience_professionnelle" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Expérience professionnelle')}
                  </label>
                  <textarea
                    id="experience_professionnelle"
                    name="experience_professionnelle"
                    value={form.experience_professionnelle}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="poste_id" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Poste ID')}
                  </label>
                  <input
                    id="poste_id"
                    type="number"
                    name="poste_id"
                    value={form.poste_id || ''}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="station_id" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Station ID')}
                  </label>
                  <input
                    id="station_id"
                    type="number"
                    name="station_id"
                    value={form.station_id || ''}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="statut" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Statut')} <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="statut"
                    name="statut"
                    value={form.statut}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  >
                    <option value="en_attente">{t('En attente')}</option>
                    <option value="approuve">{t('Approuvée')}</option>
                    <option value="refuse">{t('Refusée')}</option>
                  </select>
                </div>
              </div>



              <div className="flex space-x-3 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center px-5 py-2.5 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-75 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {t('Traiter...')}
                    </>
                  ) : editingId ? (
                    t('Modifier la demande')
                  ) : (
                    t('Ajouter une demande')
                  )}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={loading}
                  className="inline-flex items-center px-4 py-2.5 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-colors"
                >
                  {t('Annuler')}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tableau des demandes */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-800">{t('Liste des demandes')}</h3>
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
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                    onClick={() => handleSort('nom_candidat')}
                  >
                    <div className="flex items-center">
                      {t('Candidat')}
                      <SortIndicator columnKey="nom_candidat" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Contact')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Poste')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Département')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Expérience')}</th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                    onClick={() => handleSort('created_at')}
                  >
                    <div className="flex items-center">
                      {t('Date demande')}
                      <SortIndicator columnKey="created_at" />
                    </div>
                  </th>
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
                              {demande.nom_candidat} {demande.prenom_candidat}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          <div className="flex items-center">
                            <Mail className="h-4 w-4 text-gray-400 mr-2" />
                            {demande.email_candidat}
                          </div>
                          {demande.telephone_candidat && (
                            <div className="flex items-center mt-1">
                              <Phone className="h-4 w-4 text-gray-400 mr-2" />
                              {demande.telephone_candidat}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <Briefcase className="h-4 w-4 text-gray-400 mr-2" />
                          {demande.poste?.nom_poste || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {demande.station?.nom_station || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <GraduationCap className="h-4 w-4 text-gray-400 mr-2" />
                          {demande.experience_professionnelle || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(demande.created_at)}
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
                          {demande.statut === 'en_attente' && !isAdmin && (
                            <>
                              <button
                                onClick={() => handleApprove(demande.id)}
                                className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50 transition-colors"
                                title={t('Approuver')}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleReject(demande.id)}
                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                                title={t('Refuser')}
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleEdit(demande)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                            title={t('Modifier')}
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(demande.id)}
                            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                            title={t('Supprimer')}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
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
                    <td colSpan={9} className="px-6 py-8 text-center">
                      <div className="flex flex-col items-center justify-center text-gray-500">
                        <Building className="h-12 w-12 mb-3 opacity-30" />
                        <p className="text-lg font-medium">{t('Aucune demande trouvée')}</p>
                        <p className="text-sm mt-1">
                          {searchTerm || statusFilter !== "all"
                            ? t('Aucun résultat ne correspond à vos critères de recherche.')
                            : t('Commencez par ajouter votre première demande.')}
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

export default DemandeRecrutement;