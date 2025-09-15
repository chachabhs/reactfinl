// src/pages/admin/AffictationAdmin.tsx
import React, { useEffect, useState, useCallback } from "react";
import { useTranslation } from 'react-i18next';
import {
  Plus,
  Edit,
  Trash2,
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
  Calendar,
  UserCheck,
  Briefcase,
  MapPin
} from "lucide-react";
import { affectationService } from '../../services/adminservices/affectationService';
import { employeeService, posteService, stationService } from '../../services/admin';
import type { Affictation, AffectationFormData, Employee, Poste, Station } from '../../types/admin';
import{useAdminAuthStore} from '../../store/authStore';

const AffictationAdmin: React.FC = () => {
  const {admin, fetchAdmin}=useAdminAuthStore();
    const isAdmin = !!admin ||  localStorage.getItem('admin-token');
  const { t } = useTranslation();
  const [affectations, setAffectations] = useState<Affictation[]>([]);
  const [filteredAffectations, setFilteredAffectations] = useState<Affictation[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AffectationFormData>({
    employe_id: 0,
    poste_id: 0,
    station_id: 0,
    date_debut: "",
    date_fin: "",
    statut: "active",
  });
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [postes, setPostes] = useState<Poste[]>([]);
  const [stations, setStations] = useState<Station[]>([]);

  // Remove unused state variables warning by using them in the form select inputs
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    en_attente: 0,
    terminee: 0,
    annulee: 0,
  });
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc'|'desc'}>({
    key: 'date_debut',
    direction: 'desc'
  });
 useEffect(() => {
    fetchAdmin();
  }, [fetchAdmin]);
  const fetchAffectations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await affectationService.getAll();
      
      if (!response?.data || !Array.isArray(response.data.data)) {
        console.error('Invalid data format:', response);
        throw new Error('Format de données invalide reçu du serveur');
      }
      
      setAffectations(response.data.data);
      setFilteredAffectations(response.data.data);
      calculateStats(response.data.data);
    } catch (err) {
      console.error('Erreur lors du chargement des affectations:', err);
      let errorMessage = t('Erreur lors du chargement des affectations');
      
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
      setAffectations([]);
      setFilteredAffectations([]);
      setStats({
        total: 0,
        active: 0,
        en_attente: 0,
        terminee: 0,
        annulee: 0,
      });
    } finally {
      setLoading(false);
    }
  }, [t]);

  const fetchOptions = useCallback(async () => {
    try {
      const [empRes, posteRes, statRes] = await Promise.all([
        employeeService.getAll(),
        posteService.getAll(),
        stationService.getAll()
      ]);
      setEmployees(Array.isArray(empRes.data.data) ? empRes.data.data : []);
      setPostes(Array.isArray(posteRes.data) ? posteRes.data : []);
      setStations(Array.isArray(statRes.data) ? statRes.data : []);
    } catch (err) {
      console.error('Erreur lors du chargement des options:', err);
      setEmployees([]);
      setPostes([]);
      setStations([]);
    }
  }, []);

  useEffect(() => {
    fetchAffectations();
    fetchOptions();
  }, [fetchAffectations, fetchOptions]);
  

  const calculateStats = (affectationsList: Affictation[]) => {
    const total = affectationsList.length;
    const active = affectationsList.filter(aff => aff.statut === 'active').length;
    const en_attente = affectationsList.filter(aff => aff.statut === 'en_attente').length;
    const terminee = affectationsList.filter(aff => aff.statut === 'terminee').length;
    const annulee = affectationsList.filter(aff => aff.statut === 'annulee').length;

    setStats({
      total,
      active,
      en_attente,
      terminee,
      annulee,
    });
  };

  useEffect(() => {
    let filtered = affectations;

    if (statusFilter !== "all") {
      filtered = filtered.filter(affectation => affectation.statut === statusFilter);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(affectation => 
        affectation.employe?.nom?.toLowerCase().includes(term) ||
        affectation.employe?.prenom?.toLowerCase().includes(term) ||
        affectation.poste?.name?.toLowerCase().includes(term) ||
        affectation.station?.nom_station?.toLowerCase().includes(term)
      );
    }

    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key as keyof Affictation];
        const bValue = b[sortConfig.key as keyof Affictation];
        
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

    setFilteredAffectations(filtered);
  }, [affectations, searchTerm, statusFilter, sortConfig]);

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
        await affectationService.update(editingId, form);
        setSuccess(t('Affectation modifiée avec succès'));
      } else {
        await affectationService.create(form);
        setSuccess(t('Affectation ajoutée avec succès'));
      }

      await fetchAffectations();
      resetForm();
    } catch (err: unknown) {
      console.error('Erreur complète:', err);

      if (err && typeof err === 'object' && 'response' in err) {
        const response = err.response as { status: number; data: { errors?: Record<string, string[]>; message?: string } };
        const { status, data } = response;

        if (status === 422 && data?.errors) {
          const messages = Object.values(data.errors).flat();
          setError(messages.join(" "));
        } else if (status === 500) {
          setError(t('Erreur serveur (500). Vérifiez les données saisies ou contactez l\'administrateur.'));
        } else if (status === 404) {
          setError(t('Endpoint non trouvé (404). Vérifiez la configuration de l\'API.'));
        } else if (data?.message) {
          setError(data.message);
        } else {
          setError(`${t('Erreur HTTP')} ${status}: ${t('Vérifiez les données saisies.')}`);
        }
      } else if (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
        setError(err.message);
      } else {
        setError(t('Erreur lors de l\'enregistrement de l\'affectation'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (affectation: Affictation) => {
    setEditingId(affectation.id);
    setForm({
      employe_id: affectation.employe_id,
      poste_id: affectation.poste_id,
      station_id: affectation.station_id,
      date_debut: affectation.date_debut,
      date_fin: affectation.date_fin || '',
      statut: affectation.statut,
    });
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(t('Voulez-vous vraiment supprimer cette affectation ?'))) return;

    setLoading(true);
    try {
      await affectationService.delete(id);
      setSuccess(t('Affectation supprimée avec succès'));
      await fetchAffectations();
    } catch (err) {
      setError(t('Erreur lors de la suppression de l\'affectation'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeStatus = async (id: number, newStatus: string) => {
    setLoading(true);
    try {
      const response = await affectationService.changeStatut(id, newStatus);
      if (response.data.success) {
        setSuccess(response.data.message || t('Statut mis à jour avec succès'));
        await fetchAffectations();
      } else {
        setError(response.data.message || t('Erreur lors de la modification du statut'));
      }
    } catch (err) {
      setError(t('Erreur lors de la modification du statut'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      employe_id: 0,
      poste_id: 0,
      station_id: 0,
      date_debut: "",
      date_fin: "",
      statut: "active",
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
      [name]: name === 'employe_id' || name === 'poste_id' || name === 'station_id' 
        ? (value ? parseInt(value) : 0) 
        : value
    }));
  };

  const handleViewDetails = (affectation: Affictation) => {
    alert(`Détails de l'affectation:\nID: ${affectation.id}\nEmployé: ${affectation.employe?.prenom} ${affectation.employe?.nom}\nPoste: ${affectation.poste?.name || 'N/A'}\nStation: ${affectation.station?.nom_station || 'N/A'}\nDate début: ${formatDate(affectation.date_debut)}\nDate fin: ${affectation.date_fin ? formatDate(affectation.date_fin) : 'N/A'}\nStatut: ${getTranslatedStatus(affectation.statut)}`);
  };

  const getStatusIcon = (statut: string) => {
    switch (statut) {
      case "active": return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "terminee": return <XCircle className="h-5 w-5 text-blue-500" />;
      case "annulee": return <XCircle className="h-5 w-5 text-red-500" />;
      case "en_attente": return <Clock className="h-5 w-5 text-yellow-500" />;
      default: return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (statut: string) => {
    switch (statut) {
      case "active": return "bg-green-100 text-green-800";
      case "terminee": return "bg-blue-100 text-blue-800";
      case "annulee": return "bg-red-100 text-red-800";
      case "en_attente": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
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
      case 'active': return t('Active');
      case 'terminee': return t('Terminée');
      case 'annulee': return t('Annulée');
      case 'en_attente': return t('En attente');
      default: return statut;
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
                {t('Gestion des Affectations')}
              </h1>
              <p className="text-gray-600">
                {t('Gérez les affectations employés-postes de votre entreprise')}
              </p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg transition-colors"
            >
              <Plus className="h-5 w-5" />
              <span>{showForm ? t('Masquer le formulaire') : t('Nouvelle affectation')}</span>
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Total Affectations')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Briefcase className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Actives')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('En attente')}</p>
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
                  <p className="text-sm font-medium text-gray-600">{t('Terminées')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.terminee}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Clock className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Annulées')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.annulee}</p>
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
                placeholder={t('Rechercher un employé, poste ou station...')}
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
                <option value="active">{t('Active')}</option>
                <option value="en_attente">{t('En attente')}</option>
                <option value="terminee">{t('Terminée')}</option>
                <option value="annulee">{t('Annulée')}</option>
              </select>
              <button
                onClick={fetchAffectations}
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
                {editingId ? t('Modifier une affectation') : t('Nouvelle affectation')}
              </h2>
              <p className="text-gray-500 text-sm mt-1">
                {t('Remplissez les informations nécessaires pour')} {editingId ? t('modifier') : t('ajouter')} {t('une affectation')}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <label htmlFor="employe_id" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('ID Employé')} <span className="text-red-500">*</span>
                  </label>
                <select
                  id="employe_id"
                  name="employe_id"
                  value={form.employe_id || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  required
                >
                  <option value="">-- {t('Sélectionnez un employé')} --</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.prenom} {emp.nom}
                    </option>
                  ))}
                </select>
                </div>

                <div>
                  <label htmlFor="poste_id" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('ID Poste')} <span className="text-red-500">*</span>
                  </label>
                <select
                  id="poste_id"
                  name="poste_id"
                  value={form.poste_id || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  required
                >
                  <option value="">-- {t('Sélectionnez un poste')} --</option>
                  {postes.map(poste => (
                    <option key={poste.id} value={poste.id}>
                      {poste.nom_poste}
                    </option>
                  ))}
                </select>
                </div>

                <div>
                  <label htmlFor="station_id" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('ID Station')} <span className="text-red-500">*</span>
                  </label>
                <select
                  id="station_id"
                  name="station_id"
                  value={form.station_id || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  required
                >
                  <option value="">-- {t('Sélectionnez une station')} --</option>
                  {stations.map(station => (
                    <option key={station.id_station} value={station.id_station}>
                      {station.nom_station}
                    </option>
                  ))}
                </select>
                </div>

                <div>
                  <label htmlFor="date_debut" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Date début')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="date_debut"
                    type="date"
                    name="date_debut"
                    value={form.date_debut}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="date_fin" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Date fin')}
                  </label>
                  <input
                    id="date_fin"
                    type="date"
                    name="date_fin"
                    value={form.date_fin}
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
                    <option value="active">{t('Active')}</option>
                    <option value="en_attente">{t('En attente')}</option>
                    <option value="terminee">{t('Terminée')}</option>
                    <option value="annulee">{t('Annulée')}</option>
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
                    t('Modifier l\'affectation')
                  ) : (
                    t('Ajouter une affectation')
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

        {/* Tableau des affectations */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-800">{t('Liste des affectations')}</h3>
            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-500">
                {filteredAffectations.length} {filteredAffectations.length === 1 ? t('élément') : t('éléments')}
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Employé')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Poste')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Station')}</th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                    onClick={() => handleSort('date_debut')}
                  >
                    <div className="flex items-center">
                      {t('Date début')}
                      <SortIndicator columnKey="date_debut" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Date fin')}</th>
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
                ) : filteredAffectations.length > 0 ? (
                  filteredAffectations.map((affectation) => (
                    <tr key={affectation.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {affectation.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {affectation.employe?.prenom} {affectation.employe?.nom}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-green-100 rounded-full flex items-center justify-center">
                            <Briefcase className="h-5 w-5 text-green-600" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {affectation.poste?.name}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                          {affectation.station?.nom_station || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                          {formatDate(affectation.date_debut)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {affectation.date_fin ? (
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                            {formatDate(affectation.date_fin)}
                          </div>
                        ) : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(affectation.statut)}`}>
                          {getStatusIcon(affectation.statut)}
                          <span className="ml-1">
                            {getTranslatedStatus(affectation.statut)}
                          </span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          {affectation.statut === 'active' && !isAdmin && (
                            <button
                              onClick={() => handleChangeStatus(affectation.id, 'terminee')}
                              className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                              title={t('Terminer')}
                            >
                              <UserCheck className="h-4 w-4" />
                            </button>
                          )}
                          {affectation.statut === 'en_attente' &&  !isAdmin && (
                            <button
                              onClick={() => handleChangeStatus(affectation.id, 'active')}
                              className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50 transition-colors"
                              title={t('Activer')}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleEdit(affectation)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                            title={t('Modifier')}
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(affectation.id)}
                            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                            title={t('Supprimer')}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleViewDetails(affectation)}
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
                        <Briefcase className="h-12 w-12 mb-3 opacity-30" />
                        <p className="text-lg font-medium">{t('Aucune affectation trouvée')}</p>
                        <p className="text-sm mt-1">
                          {searchTerm || statusFilter !== "all"
                            ? t('Aucun résultat ne correspond à vos critères de recherche.')
                            : t('Commencez par ajouter votre première affectation.')}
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

export default AffictationAdmin;