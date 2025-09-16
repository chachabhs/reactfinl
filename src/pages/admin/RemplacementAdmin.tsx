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
  Building,
  Briefcase
} from "lucide-react";
import remplacementService from '../../services/remplacementService';
import { employeeService, stationService, posteService } from '../../services/admin';
import { Remplacement, RemplacementFormData, Employee, Station, Poste } from '../../types/admin';
import { useAdminAuthStore } from '../../store/authStore';

const RemplacementAdmin: React.FC = () => {
  const { admin, fetchAdmin } = useAdminAuthStore();
  const isAdmin = !!admin || localStorage.getItem('admin-token');
  const { t } = useTranslation();
  const [remplacements, setRemplacements] = useState<Remplacement[]>([]);
  const [filteredRemplacements, setFilteredRemplacements] = useState<Remplacement[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<RemplacementFormData>({
    employe_remplacant_id: 0,
    station_id: 0,
    poste_id: 0,
    type_remplacement: "temporaire",
    date_debut_remplacement: "",
    date_fin_remplacement: "",
    statut: "en_cours",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [stats, setStats] = useState({
    total_remplacements: 0,
    remplacements_en_cours: 0,
    remplacements_termines: 0,
    remplacements_annules: 0,
  });
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({
    key: 'date_debut_remplacement',
    direction: 'desc'
  });
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [stations, setStations] = useState<Station[]>([]);
  const [postes, setPostes] = useState<Poste[]>([]);

  const fetchRemplacements = useCallback(async () => {
    try {
      setLoading(true);
      const response = await remplacementService.getAll();
      setRemplacements(response);
      setFilteredRemplacements(response);
      calculateStats(response);
    } catch (err) {
      setError(t('Erreur lors du chargement des remplacements'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchRemplacements();
  }, [fetchRemplacements]);

  useEffect(() => {
    fetchAdmin();
  }, [fetchAdmin]);

  useEffect(() => {
    const fetchLists = async () => {
      try {
        const [employeesRes, stationsRes, postesRes] = await Promise.all([
          employeeService.getAll(),
          stationService.getAll(),
          posteService.getAll()
        ]);
        setEmployees(Array.isArray(employeesRes.data) ? employeesRes.data : []);
        setStations(Array.isArray(stationsRes.data) ? stationsRes.data : []);
        setPostes(Array.isArray(postesRes.data) ? postesRes.data : []);
      } catch (err) {
        console.error('Erreur lors du chargement des listes:', err);
      }
    };
    fetchLists();
  }, []);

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
        remplacement.employe_remplacant?.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        remplacement.employe_remplacant?.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        remplacement.station?.nom_station.toLowerCase().includes(searchTerm.toLowerCase()) ||
        remplacement.poste?.nom_poste.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(remplacement => remplacement.statut === statusFilter);
    }

    if (typeFilter !== "all") {
      filtered = filtered.filter(remplacement => remplacement.type_remplacement === typeFilter);
    }

    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key as keyof Remplacement];
        const bValue = b[sortConfig.key as keyof Remplacement];
        
        if (aValue === undefined || bValue === undefined) return 0;
        
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return sortConfig.direction === 'asc' 
            ? aValue.localeCompare(bValue) 
            : bValue.localeCompare(aValue);
        }
        
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    setFilteredRemplacements(filtered);
  }, [remplacements, searchTerm, statusFilter, typeFilter, sortConfig]);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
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

    if (form.date_fin_remplacement && form.date_fin_remplacement < form.date_debut_remplacement) {
      setError(t('La date de fin doit être postérieure ou égale à la date de début.'));
      setLoading(false);
      return;
    }

    try {
      if (editingId !== null) {
        await remplacementService.update(editingId, form);
        setSuccess(t('Remplacement modifié avec succès'));
      } else {
        await remplacementService.create(form);
        setSuccess(t('Remplacement ajouté avec succès'));
      }

      await fetchRemplacements();
      resetForm();
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const response = (err as { response?: { status?: number, data?: { errors?: Record<string, string[]>, message?: string } } }).response;
        if (response?.status === 422 && response?.data?.errors) {
          const messages = Object.values(response.data.errors).flat();
          setError(messages.join(" "));
        } else if (response?.data?.message) {
          setError(response.data.message);
        } else if (typeof err === 'object' && 'message' in err && typeof (err as { message?: string }).message === 'string') {
          setError((err as { message: string }).message);
        } else {
          setError(t('Erreur lors de l\'enregistrement du remplacement'));
        }
      } else {
        setError(t('Erreur lors de l\'enregistrement du remplacement'));
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (remplacement: Remplacement) => {
    setEditingId(remplacement.id);
    setForm({
      employe_remplacant_id: remplacement.employe_remplacant_id,
      station_id: remplacement.station_id,
      poste_id: remplacement.poste_id,
      type_remplacement: remplacement.type_remplacement,
      date_debut_remplacement: remplacement.date_debut_remplacement,
      date_fin_remplacement: remplacement.date_fin_remplacement || "",
      statut: remplacement.statut,
    });
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(t('Voulez-vous vraiment supprimer ce remplacement ?'))) return;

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

  const handleChangeStatus = async (id: number, newStatus: string) => {
    setLoading(true);
    try {
      await remplacementService.changeStatus(id, newStatus);
      setSuccess(t('Statut du remplacement mis à jour'));
      await fetchRemplacements();
    } catch (err) {
      setError(t('Erreur lors de la mise à jour du statut'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      employe_remplacant_id: 0,
      station_id: 0,
      poste_id: 0,
      type_remplacement: "temporaire",
      date_debut_remplacement: "",
      date_fin_remplacement: "",
      statut: "en_cours",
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
      [name]: name.includes('_id') || name === 'employe_remplacant_id' ? Number(value) : value
    }));
  };

  const handleViewDetails = (remplacement: Remplacement) => {
    console.log('Viewing details for remplacement:', remplacement);
    alert(`Détails du remplacement:\nID: ${remplacement.id}\nEmployé: ${remplacement.employe_remplacant?.prenom} ${remplacement.employe_remplacant?.nom}\nStation: ${remplacement.station?.nom_station}\nPoste: ${remplacement.poste?.nom_poste}\nType: ${getTranslatedType(remplacement.type_remplacement)}\nPériode: ${formatDate(remplacement.date_debut_remplacement)} - ${remplacement.date_fin_remplacement ? formatDate(remplacement.date_fin_remplacement) : t('Non définie')}\nStatut: ${getTranslatedStatus(remplacement.statut)}`);
  };

  const getStatusIcon = (statut: string) => {
    switch (statut) {
      case "termine": return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "annule": return <XCircle className="h-5 w-5 text-red-500" />;
      default: return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (statut: string) => {
    switch (statut) {
      case "termine": return "bg-green-100 text-green-800";
      case "annule": return "bg-red-100 text-red-800";
      default: return "bg-yellow-100 text-yellow-800";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "permanent": return "bg-blue-100 text-blue-800";
      case "interim": return "bg-purple-100 text-purple-800";
      default: return "bg-gray-100 text-gray-800";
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
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1 + ' ' + t('jours');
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

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Accès refusé</h1>
          <p className="text-gray-600">Vous n'avez pas les permissions nécessaires pour accéder à cette page.</p>
        </div>
      </div>
    );
  }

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
                {t('Gérez les remplacements de personnel')}
              </p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg transition-colors"
            >
              <Plus className="h-5 w-5" />
              <span>{showForm ? t('Masquer le formulaire') : t('Nouveau remplacement')}</span>
            </button>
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
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <Clock className="h-6 w-6 text-yellow-600" />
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

            <div className="flex flex-col md:flex-row items-start md:items-center space-y-2 md:space-y-0 md:space-x-4 w-full md:w-auto">
              <div className="flex items-center space-x-2 w-full md:w-auto">
                <Filter className="h-5 w-5 text-gray-400" />
                <select
                  aria-label={t('Filtrer par statut')}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full md:w-auto"
                >
                  <option value="all">{t('Tous les statuts')}</option>
                  <option value="en_cours">{t('En cours')}</option>
                  <option value="termine">{t('Terminé')}</option>
                  <option value="annule">{t('Annulé')}</option>
                </select>
              </div>
              
              <div className="flex items-center space-x-2 w-full md:w-auto">
                <select
                  aria-label={t('Filtrer par type')}
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full md:w-auto"
                >
                  <option value="all">{t('Tous les types')}</option>
                  <option value="temporaire">{t('Temporaire')}</option>
                  <option value="permanent">{t('Permanent')}</option>
                  <option value="interim">{t('Intérim')}</option>
                </select>
              </div>
              
              <button
                onClick={fetchRemplacements}
                className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors w-10 h-10 flex items-center justify-center"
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

        {success &&  (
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
                {editingId ? t('Modifier un remplacement') : t('Ajouter un nouveau remplacement')}
              </h2>
              <p className="text-gray-500 text-sm mt-1">
                {t('Remplissez les informations nécessaires pour')} {editingId ? t('modifier') : t('ajouter')} {t('un remplacement')}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <label htmlFor="employe_remplacant_id" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Employé Remplaçant')} <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="employe_remplacant_id"
                    name="employe_remplacant_id"
                    value={form.employe_remplacant_id || ""}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  >
                    <option value="">{t('Sélectionner un employé')}</option>
                    {(employees || []).map(employee => (
                      <option key={employee.id} value={employee.id}>
                        {employee.prenom} {employee.nom}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="station_id" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Station')} <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="station_id"
                    name="station_id"
                    value={form.station_id || ""}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  >
                    <option value="">{t('Sélectionner une station')}</option>
                    {stations.map(station => (
                      <option key={station.id_station} value={station.id_station}>
                        {station.nom_station}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="poste_id" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Poste')} <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="poste_id"
                    name="poste_id"
                    value={form.poste_id || ""}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  >
                    <option value="">{t('Sélectionner un poste')}</option>
                    {postes.map(poste => (
                      <option key={poste.id} value={poste.id}>
                        {poste.nom_poste}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="type_remplacement" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Type de remplacement')} <span className="text-red-500"></span>
                  </label>
                  <select
                    id="type_remplacement"
                    name="type_remplacement"
                    value={form.type_remplacement}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  >
                    <option value="temporaire">{t('Temporaire')}</option>
                    <option value="permanent">{t('Permanent')}</option>
                    <option value="interim">{t('Intérim')}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="date_debut_remplacement" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Date début')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="date_debut_remplacement"
                    type="date"
                    name="date_debut_remplacement"
                    value={form.date_debut_remplacement}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="date_fin_remplacement" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Date fin')}
                  </label>
                  <input
                    id="date_fin_remplacement"
                    type="date"
                    name="date_fin_remplacement"
                    value={form.date_fin_remplacement}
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
                    <option value="en_cours">{t('En cours')}</option>
                    <option value="termine">{t('Terminé')}</option>
                    <option value="annule">{t('Annulé')}</option>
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
                    t('Modifier le remplacement')
                  ) : (
                    t('Ajouter un remplacement')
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('Station')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('Poste')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('Type')}
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                    onClick={() => handleSort('date_debut_remplacement')}
                  >
                    <div className="flex items-center">
                      {t('Période')}
                      <SortIndicator columnKey="date_debut_remplacement" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('Durée')}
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
                              {remplacement.employe_remplacant?.prenom} {remplacement.employe_remplacant?.nom}
                            </div>
                            <div className="text-sm text-gray-500">ID: {remplacement.employe_remplacant_id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-8 w-8 bg-green-100 rounded-full flex items-center justify-center mr-2">
                            <Building className="h-4 w-4 text-green-600" />
                          </div>
                          <div className="text-sm text-gray-900">
                            {remplacement.station?.nom_station}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center mr-2">
                            <Briefcase className="h-4 w-4 text-purple-600" />
                          </div>
                          <div className="text-sm text-gray-900">
                            {remplacement.poste?.nom_poste}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(remplacement.type_remplacement)}`}>
                          {getTranslatedType(remplacement.type_remplacement)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{formatDate(remplacement.date_debut_remplacement)}</div>
                        <div className="text-sm text-gray-500">
                          {remplacement.date_fin_remplacement ? `au ${formatDate(remplacement.date_fin_remplacement)}` : t('Date fin non définie')}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {calculateDuration(remplacement.date_debut_remplacement, remplacement.date_fin_remplacement)}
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
                          {remplacement.statut === 'en_cours' && !isAdmin && (
                            <>
                              <button
                                onClick={() => handleChangeStatus(remplacement.id, 'termine')}
                                className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50 transition-colors"
                                title={t('Marquer comme terminé')}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleChangeStatus(remplacement.id, 'annule')}
                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                                title={t('Annuler')}
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleEdit(remplacement)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                            title={t('Modifier')}
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(remplacement.id)}
                            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                            title={t('Supprimer')}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleViewDetails(remplacement)}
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
                        <User className="h-12 w-12 mb-3 opacity-30" />
                        <p className="text-lg font-medium">{t('Aucun remplacement trouvé')}</p>
                        <p className="text-sm mt-1">
                          {searchTerm || statusFilter !== "all" || typeFilter !== "all"
                            ? t('Aucun résultat ne correspond à vos critères de recherche.')
                            : t('Commencez par ajouter votre premier remplacement.')}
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

export default RemplacementAdmin;