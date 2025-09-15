import React, { useEffect, useState, useCallback } from "react";
import { useTranslation } from 'react-i18next';
import {
  Plus,
  Edit,
  Trash2,
  Calendar,
  User,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Filter,
  Search,
  RefreshCw,
  // Download,
  Eye,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { congeService } from '../../services/congeService';
import { Conge, CongeFormData } from '../../types/admin';
import{useAdminAuthStore} from '../../store/authStore';

const CongeAdmin: React.FC = () => {
  const {admin, fetchAdmin}=useAdminAuthStore();
  const isAdmin = !!admin ||  localStorage.getItem('admin-token');
  const { t } = useTranslation();
  const [conges, setConges] = useState<Conge[]>([]);
  const [filteredConges, setFilteredConges] = useState<Conge[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<CongeFormData>({
    date_debut: "",
    date_fin: "",
    etat: "en_attente",
    date_demande: new Date().toISOString().split("T")[0],
    employe_id: 0,
    type_conge_id: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [stats, setStats] = useState({
    total_conges:0,
    conges_en_attente: 0,
    conges_approuves: 0,
    conges_refuses: 0,
  });
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc'|'desc'}>({
    key: 'date_demande',
    direction: 'desc'
  });

  const fetchConges = useCallback(async () => {
    try {
      setLoading(true);
      const response = await congeService.getAll();
      setConges(response.data);
      setFilteredConges(response.data);
      calculateStats(response.data);
    } catch (err) {
      setError(t('Erreur lors du chargement des congés'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [t]);

  // Charger les données depuis l'API
  useEffect(() => {
    fetchConges();
  }, [fetchConges]);
  
 useEffect(()=>{
  fetchAdmin();
 },[fetchAdmin]);
  const calculateStats = (congesList: Conge[]) => {
    const total = congesList.length;
    const en_attente = congesList.filter(conge => conge.etat === 'en_attente').length;
    const approuves = congesList.filter(conge => conge.etat === 'approuve').length;
    const refuses = congesList.filter(conge => conge.etat === 'refuse').length;

    setStats({
      total_conges: total,
      conges_en_attente: en_attente,
      conges_approuves: approuves,
      conges_refuses: refuses,
    });
  };



  // Filtrer et trier les congés
  useEffect(() => {
    let filtered = conges;
    
    if (searchTerm) {
      filtered = filtered.filter(conge => 
        conge.employe?.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        conge.employe?.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        conge.type_conge?.nom.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter !== "all") {
      filtered = filtered.filter(conge => conge.etat === statusFilter);
    }
    
    // Trier les résultats
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        // Only allow sorting by known keys
        if (sortConfig.key === 'id' || sortConfig.key === 'date_demande' || sortConfig.key === 'date_debut' || sortConfig.key === 'employe_id') {
          const aValue = a[sortConfig.key as keyof Conge];
          const bValue = b[sortConfig.key as keyof Conge];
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
    
    setFilteredConges(filtered);
  }, [conges, searchTerm, statusFilter, sortConfig]);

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

    // Client-side validation for date range
    if (form.date_fin < form.date_debut) {
      setError(t('La date de fin doit être postérieure ou égale à la date de début.'));
      setLoading(false);
      return;
    }
    
    try {
      if (editingId !== null) {
        // Modification
        await congeService.update(editingId, form);
        setSuccess(t('Congé modifié avec succès'));
      } else {
        // Ajout
        await congeService.create(form);
        setSuccess(t('Congé ajouté avec succès'));
      }
      
      // Recharger les données
      await fetchConges();
      resetForm();
    } catch (err: unknown) {
      // Try to extract backend validation errors if available
      if (err && typeof err === 'object' && 'response' in err && err.response && typeof err.response === 'object' && 'data' in err.response && err.response.data && typeof err.response.data === 'object' && 'errors' in err.response.data && err.response.data.errors) {
        const messages = Object.values(err.response.data.errors).flat();
        setError(messages.join(" "));
      } else if (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
        setError(err.message);
      } else {
        setError(t('Erreur lors de l\'enregistrement du congé'));
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (conge: Conge) => {
    setEditingId(conge.id);
    setForm({
      date_debut: conge.date_debut,
      date_fin: conge.date_fin,
      etat: conge.etat,
      date_demande: conge.date_demande,
      employe_id: conge.employe_id,
      type_conge_id: conge.type_conge_id,
    });
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(t('Voulez-vous vraiment supprimer ce congé ?'))) return;
    
    setLoading(true);
    try {
      await congeService.delete(id);
      setSuccess(t('Congé supprimé avec succès'));
      await fetchConges();
    } catch (err) {
      setError(t('Erreur lors de la suppression du congé'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: number) => {
    setLoading(true);
    try {
      await congeService.approve(id);
      setSuccess(t('Congé approuvé avec succès'));
      await fetchConges();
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
      await congeService.reject(id);
      setSuccess(t('Congé refusé avec succès'));
      await fetchConges();
    } catch (err) {
      setError(t('Erreur lors du refus du congé'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      date_debut: "",
      date_fin: "",
      etat: "en_attente",
      date_demande: new Date().toISOString().split("T")[0],
      employe_id: 0,
      type_conge_id: 0,
    });
    setEditingId(null);
    setError("");
    setSuccess("");
    setShowForm(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: name.includes('_id') ? Number(value) : value
    }));
  };

  const handleViewDetails = (conge: Conge) => {
    // For now, just log the details. You can expand this to show a modal or navigate to a details page
    console.log('Viewing details for conge:', conge);
    alert(`Détails du congé:\nID: ${conge.id}\nEmployé: ${conge.employe?.prenom} ${conge.employe?.nom}\nType: ${conge.type_conge?.nom}\nPériode: ${formatDate(conge.date_debut)} - ${formatDate(conge.date_fin)}\nStatut: ${getTranslatedStatus(conge.etat)}`);
  };

  const getStatusIcon = (etat: string) => {
    switch (etat) {
      case "approuve": return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "refuse": return <XCircle className="h-5 w-5 text-red-500" />;
      case "annule": return <XCircle className="h-5 w-5 text-red-500" />;
      default: return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (etat: string) => {
    switch (etat) {
      case "approuve": return "bg-green-100 text-green-800";
      case "refuse": return "bg-red-100 text-red-800";
      case "annule": return "bg-red-100 text-red-800";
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
                {t('Gérez les demandes de congés de vos employés')}
              </p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg transition-colors"
            >
              <Plus className="h-5 w-5" />
              <span>{showForm ? t('Masquer le formulaire') : t('Nouveau congé')}</span>
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Total Congés')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total_conges ?? 0}</p>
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
                  <p className="text-2xl font-bold text-gray-900">{stats.conges_en_attente ?? 0}</p>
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
                  <p className="text-2xl font-bold text-gray-900">{stats.conges_approuves ?? 0}</p>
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
                  <p className="text-2xl font-bold text-gray-900">{stats.conges_refuses ?? 0}</p>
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
                onClick={fetchConges}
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
                {editingId ? t('Modifier un congé') : t('Ajouter un nouveau congé')}
              </h2>
              <p className="text-gray-500 text-sm mt-1">
                {t('Remplissez les informations nécessaires pour')} {editingId ? t('modifier') : t('ajouter')} {t('un congé')}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                    {t('Date fin')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="date_fin"
                    type="date"
                    name="date_fin"
                    value={form.date_fin}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="etat" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('État')} <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="etat"
                    name="etat"
                    value={form.etat}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  >
                    <option value="en_attente">{t('En attente')}</option>
                    <option value="approuve">{t('Approuvée')}</option>
                    <option value="refuse">{t('Refusée')}</option>
                    {/* <option value="annule">{t('Annulée')}</option> */}
                  </select>
                </div>

                <div>
                  <label htmlFor="date_demande" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Date de demande')}
                  </label>
                  <input
                    id="date_demande"
                    type="date"
                    name="date_demande"
                    value={form.date_demande}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="employe_id" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('ID Employé')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="employe_id"
                    type="number"
                    name="employe_id"
                    value={form.employe_id || ""}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                    min="1"
                  />
                </div>

                <div>
                  <label htmlFor="type_conge_id" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('ID Type Congé')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="type_conge_id"
                    type="number"
                    name="type_conge_id"
                    value={form.type_conge_id || ""}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                    min="1"
                  />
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
                    t('Modifier le congé')
                  ) : (
                    t('Ajouter un congé')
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

        {/* Tableau des congés */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-800">{t('Liste des congés')}</h3>
            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-500">
                {filteredConges.length} {filteredConges.length === 1 ? t('élément') : t('éléments')}
              </span>
              {/* <button
                onClick={handleExport}
                className="flex items-center space-x-2 text-sm text-blue-600 hover:text-blue-800 transition-colors"
                title={t('Exporter les données')}
              >
                <Download className="h-4 w-4" />
                <span>{t('Exporter')}</span>
              </button> */}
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
                    onClick={() => handleSort('employe_id')}
                  >
                    <div className="flex items-center">
                      {t('Employé')}
                      <SortIndicator columnKey="employe_id" />
                    </div>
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
                ) : filteredConges.length > 0 ? (
                  filteredConges.map((conge) => (
                    <tr key={conge.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {conge.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {conge.employe?.prenom} {conge.employe?.nom}
                            </div>
                            <div className="text-sm text-gray-500">ID: {conge.employe_id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {conge.type_conge?.nom}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{formatDate(conge.date_debut)}</div>
                        <div className="text-sm text-gray-500">au {formatDate(conge.date_fin)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {calculateDuration(conge.date_debut, conge.date_fin)} {t('jours')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(conge.date_demande)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(conge.etat)}`}>
                          {getStatusIcon(conge.etat)}
                          <span className="ml-1">
                            {getTranslatedStatus(conge.etat)}
                          </span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          {conge.etat === 'en_attente' && !isAdmin && (
                            <>
                              <button
                                onClick={() => handleApprove(conge.id)}
                                className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50 transition-colors"
                                title={t('Approuver')}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleReject(conge.id)}
                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                                title={t('Refuser')}
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleEdit(conge)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                            title={t('Modifier')}
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(conge.id)}
                            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                            title={t('Supprimer')}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleViewDetails(conge)}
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
                    <td colSpan={7} className="px-6 py-8 text-center">
                      <div className="flex flex-col items-center justify-center text-gray-500">
                        <Calendar className="h-12 w-12 mb-3 opacity-30" />
                        <p className="text-lg font-medium">{t('Aucun congé trouvé')}</p>
                        <p className="text-sm mt-1">
                          {searchTerm || statusFilter !== "all" 
                            ? t('Aucun résultat ne correspond à vos critères de recherche.') 
                            : t('Commencez par ajouter votre premier congé.')}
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

export default CongeAdmin;