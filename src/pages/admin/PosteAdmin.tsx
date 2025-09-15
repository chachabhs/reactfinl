import React, { useEffect, useState, useCallback } from "react";
import { useTranslation } from 'react-i18next';
import {
  Plus,
  Edit,
  Trash2,
  Building,
  Users,
  Filter,
  Search,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { posteService } from '../../services/admin';
import { Poste, PosteFormData } from '../../types/admin';

const PosteAdmin: React.FC = () => {
  const { t } = useTranslation();
  
  const [postes, setPostes] = useState<Poste[]>([]);
  const [filteredPostes, setFilteredPostes] = useState<Poste[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<PosteFormData>({
    nom_poste: "",
    description: "",
    service_id: 0,
    id_station: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [stats, setStats] = useState({
    total_postes: 0,
    postes_par_service: [],
    postes_populaires: [],
  });
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc'|'desc'}>({
    key: 'id',
    direction: 'asc'
  });

  const fetchPostes = useCallback(async () => {
    try {
      setLoading(true);
      const response = await posteService.getAll();
      setPostes(response.data);
      setFilteredPostes(response.data);
    } catch (err) {
      setError(t('Erreur lors du chargement des postes'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [t]);

  const fetchStats = useCallback(async () => {
    try {
      const response = await posteService.getDashboardStats();
      const statsData = response.data.data || response.data;
      setStats({
        total_postes: statsData.total || 0,
        postes_par_service: statsData.par_service || [],
        postes_populaires: statsData.plus_utilises || [],
      });
    } catch (err) {
      console.error('Erreur lors du chargement des statistiques:', err);
    }
  }, []);

  useEffect(() => {
    fetchPostes();
    fetchStats();
  }, [fetchPostes, fetchStats]);

  useEffect(() => {
    let filtered = postes;
    
    if (searchTerm) {
      filtered = filtered.filter(poste => 
        poste.nom_poste.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (poste.description && poste.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (poste.service?.nom_service && poste.service.nom_service.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    if (serviceFilter !== "all") {
      filtered = filtered.filter(poste => poste.service_id === parseInt(serviceFilter));
    }
    
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key as keyof Poste];
        const bValue = b[sortConfig.key as keyof Poste];
        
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
    
    setFilteredPostes(filtered);
  }, [postes, searchTerm, serviceFilter, sortConfig]);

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
      // Convert form to expected service format
      const payload = {
        nom_poste: form.nom_poste,
        description: form.description,
        service_id: form.service_id || 0,
      };

      if (editingId !== null) {
        await posteService.update(editingId, payload);
        setSuccess(t('Poste modifié avec succès'));
      } else {
        await posteService.create(payload);
        setSuccess(t('Poste ajouté avec succès'));
      }
      
      await fetchPostes();
      await fetchStats();
      resetForm();
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const errorResponse = (err as { response?: { data?: { errors?: Record<string, string[]>; message?: string } } }).response;
        if (errorResponse?.data?.errors) {
          const messages = Object.values(errorResponse.data.errors).flat().join(" ");
          setError(messages);
        } else if (errorResponse?.data?.message) {
          setError(errorResponse.data.message);
        }
      } else {
        setError(t('Erreur lors de l\'enregistrement du poste'));
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (poste: Poste) => {
    setEditingId(poste.id);
    setForm({
      nom_poste: poste.nom_poste,
      description: poste.description || "",
      service_id: poste.service_id,
      id_station: poste.id_station || 0,
    });
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(t('Voulez-vous vraiment supprimer ce poste ?'))) return;
    
    setLoading(true);
    try {
      await posteService.delete(id);
      setSuccess(t('Poste supprimé avec succès'));
      await fetchPostes();
      await fetchStats();
    } catch (err) {
      setError(t('Erreur lors de la suppression du poste'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      nom_poste: "",
      description: "",
      service_id: 0,
      id_station: 0,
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
      [name]: name.includes('_id') ? Number(value) : value
    }));
  };

  const SortIndicator = ({ columnKey }: { columnKey: string }) => {
    if (sortConfig.key !== columnKey) return null;
    return sortConfig.direction === 'asc' ? 
      <ChevronUp className="h-4 w-4 inline" /> : 
      <ChevronDown className="h-4 w-4 inline" />;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                {t('Gestion des Postes')}
              </h1>
              <p className="text-gray-600">
                {t('Gérez les postes de travail de votre organisation')}
              </p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg transition-colors"
            >
              <Plus className="h-5 w-5" />
              <span>{showForm ? t('Masquer le formulaire') : t('Nouveau poste')}</span>
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Total Postes')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total_postes}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Building className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Postes Populaires')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.postes_populaires.length}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('Répartition par Service')}</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.postes_par_service.length}</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-lg">
                  <Filter className="h-6 w-6 text-purple-600" />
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
                placeholder={t('Rechercher un poste...')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="flex items-center space-x-4">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                value={serviceFilter}
                onChange={(e) => setServiceFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">{t('Tous les services')}</option>
                {/* Les options de services devraient être chargées depuis l'API */}
                <option value="1">Service 1</option>
                <option value="2">Service 2</option>
              </select>
              <button 
                onClick={() => { fetchPostes(); fetchStats(); }}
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
                {editingId ? t('Modifier un poste') : t('Ajouter un nouveau poste')}
              </h2>
              <p className="text-gray-500 text-sm mt-1">
                {t('Remplissez les informations nécessaires pour')} {editingId ? t('modifier') : t('ajouter')} {t('un poste')}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="nom_poste" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Nom du poste')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="nom_poste"
                    type="text"
                    name="nom_poste"
                    value={form.nom_poste}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="service_id" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Service')} <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="service_id"
                    name="service_id"
                    value={form.service_id || ""}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  >
                    <option value="">{t('Sélectionner un service')}</option>
                    {/* Les options de services devraient être chargées depuis l'API */}
                    <option value="1">Service 1</option>
                    <option value="2">Service 2</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Description')} <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={form.description}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="id_station" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('Station')}
                  </label>
                  <select
                    id="id_station"
                    name="id_station"
                    value={form.id_station || ""}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  >
                    <option value="">{t('Sélectionner une station')}</option>
                    {/* Les options de stations devraient être chargées depuis l'API */}
                    <option value="1">Station 1</option>
                    <option value="2">Station 2</option>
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
                    t('Modifier le poste')
                  ) : (
                    t('Ajouter un poste')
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

        {/* Tableau des postes */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-800">{t('Liste des postes')}</h3>
            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-500">
                {filteredPostes.length} {filteredPostes.length === 1 ? t('élément') : t('éléments')}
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
                    onClick={() => handleSort('nom_poste')}
                  >
                    <div className="flex items-center">
                      {t('Nom du poste')}
                      <SortIndicator columnKey="nom_poste" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('Description')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('Service')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('Station')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('Actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center">
                      <div className="flex justify-center">
                        <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      </div>
                    </td>
                  </tr>
                ) : filteredPostes.length > 0 ? (
                  filteredPostes.map((poste) => (
                    <tr key={poste.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {poste.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {poste.nom_poste}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <div className="max-w-xs truncate" title={poste.description || ""}>
                          {poste.description || ""}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {poste.service?.nom_service || t('Non assigné')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {poste.station?.nom_station || t('Non assigné')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEdit(poste)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                            title={t('Modifier')}
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(poste.id)}
                            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                            title={t('Supprimer')}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center">
                      <div className="flex flex-col items-center justify-center text-gray-500">
                        <Building className="h-12 w-12 mb-3 opacity-30" />
                        <p className="text-lg font-medium">{t('Aucun poste trouvé')}</p>
                        <p className="text-sm mt-1">
                          {searchTerm || serviceFilter !== "all" 
                            ? t('Aucun résultat ne correspond à vos critères de recherche.') 
                            : t('Commencez par ajouter votre premier poste.')}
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

export default PosteAdmin;