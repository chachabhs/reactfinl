import React, { useState, useEffect } from 'react';
import { pointageService, employeeService, planningService } from '../../services/admin';
import { Pointage, Employee, Planning } from '../../types/admin';


interface ExtendedPointage extends Pointage {
  datePointage?: string;
  heureArrivee?: string;
  heureDepart?: string;
  statut?: string;
}

interface PointageFormData {
  date: string;
  heure_arrivee: string;
  heure_depart: string;
  etat: string;
  employe_id: string;
  planning_id: string;
}

interface ValidationErrors {
  date?: string;
  heure_arrivee?: string;
  heure_depart?: string;
  etat?: string;
  employe_id?: string;
  planning_id?: string;
}

const PointagePage: React.FC = () => {
  const [pointages, setPointages] = useState<Pointage[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [plannings, setPlannings] = useState<Planning[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPointage, setEditingPointage] = useState<Pointage | null>(null);
  const [formData, setFormData] = useState<PointageFormData>({
    date: new Date().toISOString().split('T')[0],
    heure_arrivee: '',
    heure_depart: '',
    etat: 'présent',
    employe_id: '',
    planning_id: ''
  });
  const [errors, setErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      // Charger les pointages, employés et plannings en parallèle
      const [pointagesResponse, employeesResponse, planningsResponse] = await Promise.all([
        pointageService.getAll(),
        employeeService.getAll(),
        planningService.getAll()
      ]);

      // Normalize responses that may be either arrays or wrapped in { data } or { data: { data: [] } }
      const normalizeArray = function<T>(res: unknown): T[] {
        const d = (res as { data?: unknown })?.data ?? res;
        if (Array.isArray(d)) return d as T[];
        if (Array.isArray((d as { data?: unknown })?.data)) return (d as { data: T[] }).data;
        if (Array.isArray((d as { data?: { data?: unknown } })?.data?.data)) return (d as { data: { data: T[] } }).data.data;
        return [];
      };

      setPointages(normalizeArray(pointagesResponse));
      setEmployees(normalizeArray(employeesResponse));
      setPlannings(normalizeArray(planningsResponse));
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
      alert('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};

    // Date validation
    if (!formData.date) {
      newErrors.date = 'La date est requise.';
    } else if (isNaN(Date.parse(formData.date))) {
      newErrors.date = 'La date doit être une date valide.';
    }

    // Time format validation
    if (formData.heure_arrivee && !/^([01]\d|2[0-3]):[0-5]\d$/.test(formData.heure_arrivee)) {
      newErrors.heure_arrivee = 'Le format de l\'heure d\'arrivée doit être HH:MM.';
    }

    if (formData.heure_depart && !/^([01]\d|2[0-3]):[0-5]\d$/.test(formData.heure_depart)) {
      newErrors.heure_depart = 'Le format de l\'heure de départ doit être HH:MM.';
    }

    // Employee validation
    if (!formData.employe_id) {
      newErrors.employe_id = 'L\'employé est requis.';
    } else if (!employees.some(emp => emp.id.toString() === formData.employe_id)) {
      newErrors.employe_id = 'L\'employé sélectionné est invalide.';
    }

    // Planning validation
    if (!formData.planning_id) {
      newErrors.planning_id = 'Le planning est requis.';
    } else if (!plannings.some(plan => plan.id.toString() === formData.planning_id)) {
      newErrors.planning_id = 'Le planning sélectionné est invalide.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const pointageData = {
        date: formData.date,
        heure_arrivee: formData.heure_arrivee,
        heure_depart: formData.heure_depart || undefined,
        etat: formData.etat,
        employe_id: parseInt(formData.employe_id),
        planning_id: parseInt(formData.planning_id)
      };

      if (editingPointage) {
        await pointageService.update(editingPointage.id, pointageData);
      } else {
        await pointageService.create(pointageData);
      }

      // Reset form
      setShowForm(false);
      setEditingPointage(null);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        heure_arrivee: '',
        heure_depart: '',
        etat: 'présent',
        employe_id: '',
        planning_id: ''
      });

      // Reload data
      loadData();

      alert(editingPointage ? 'Pointage modifié avec succès!' : 'Pointage créé avec succès!');
    } catch (error: unknown) {
      console.error('Erreur lors de la sauvegarde:', error);
      const err = error as {
        response?: { status?: number; statusText?: string; data?: { message?: string; errors?: Record<string, string[]> } };
        message?: string;
        config?: { url?: string; method?: string; data?: unknown };
      };

      console.error('Détails de l\'erreur:', {
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data,
        message: err.message,
        config: {
          url: err.config?.url,
          method: err.config?.method,
          data: err.config?.data
        }
      });

      let errorMessage = 'Erreur lors de la sauvegarde';
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.errors) {
        const errors = Object.values(err.response.data.errors).flat();
        errorMessage = errors.join(', ');
      } else if (err.message) {
        errorMessage = err.message;
      }

      alert(`Erreur: ${errorMessage}\n\nStatus: ${err.response?.status || 'N/A'}\nURL: ${err.config?.url || 'N/A'}`);
    }
  };

  const handleEdit = (pointage: Pointage) => {
    const extendedPointage = pointage as ExtendedPointage;
    setEditingPointage(pointage);
    setFormData({
      date: extendedPointage.date ?? extendedPointage.datePointage ?? '',
      heure_arrivee: extendedPointage.heure_arrivee ?? extendedPointage.heureArrivee ?? '',
      heure_depart: extendedPointage.heure_depart ?? extendedPointage.heureDepart ?? '',
      etat: extendedPointage.etat ?? extendedPointage.statut ?? 'présent',
      employe_id: pointage.employe_id.toString(),
      planning_id: (extendedPointage as { planning_id?: number }).planning_id?.toString() ?? ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce pointage ?')) return;

    try {
      await pointageService.delete(id);
      loadData();
      alert('Pointage supprimé avec succès!');
    } catch (error: unknown) {
      console.error('Erreur lors de la suppression:', error);
      const err = error as { response?: { data?: { message?: string } } };
      alert(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formatTime = (timeString: string | null) => {
    if (!timeString || timeString.trim() === '') return '-';

    // Handle different time formats that might come from API
    const timeStr = timeString.trim();

    // If it's already in HH:MM format, return as is
    if (/^([01]\d|2[0-3]):[0-5]\d$/.test(timeStr)) {
      return timeStr;
    }

    // If it contains seconds (HH:MM:SS), extract HH:MM
    if (/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(timeStr)) {
      return timeStr.substring(0, 5);
    }

    // If it's just HHMM format, add colon
    if (/^([01]\d|2[0-3])[0-5]\d$/.test(timeStr)) {
      return `${timeStr.substring(0, 2)}:${timeStr.substring(2, 4)}`;
    }

    // Fallback: try to parse and format
    try {
      const date = new Date(`1970-01-01T${timeStr}`);
      if (!isNaN(date.getTime())) {
        return date.toTimeString().substring(0, 5);
      }
    } catch {
      // Ignore parsing errors
    }

    return timeStr; // Return original if can't format
  };

  // Fonction pour trouver le nom complet d'un employé
  const getEmployeeName = (employeeId: number): string => {
    const employee = employees.find(emp => emp.id === employeeId);
    return employee ? `${employee.nom} ${employee.prenom}` : `ID: ${employeeId}`;
  };

  // Fonction pour trouver les initiales d'un employé
  const getEmployeeInitials = (employeeId: number): string => {
    const employee = employees.find(emp => emp.id === employeeId);
    return employee ? `${employee.prenom.charAt(0)}${employee.nom.charAt(0)}` : 'NA';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Chargement des données...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Gestion des Pointages</h1>
          <p className="text-lg text-gray-600">Suivez et gérez les présences de vos employés</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 sm:mb-0">Liste des pointages</h2>
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-5 py-3 rounded-xl flex items-center shadow-md hover:shadow-lg transition-all duration-200"
            >
              <span className="mr-2 font-bold">+</span> Nouveau pointage
            </button>
          </div>
          
          {/* Formulaire d'ajout/modification */}
          {showForm && (
            <div className="bg-gray-50 rounded-xl p-6 mb-8 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-800">
                  {editingPointage ? 'Modifier le pointage' : 'Nouveau pointage'}
                </h3>
                <button
                  onClick={() => {
                    setShowForm(false);
                    setEditingPointage(null);
                  }}
                  className="text-gray-500 hover:text-gray-700"
                  aria-label="Fermer le formulaire"
                  title="Fermer"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div>
                    <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                      Date *
                    </label>
                    <input
                      id="date"
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-lg border ${errors.date ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} focus:outline-none focus:ring-2`}
                    />
                    {errors.date && (
                      <p className="text-red-500 text-sm mt-1 flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {errors.date}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="employe_id" className="block text-sm font-medium text-gray-700 mb-2">
                      Employé *
                    </label>
                    <select
                      id="employe_id"
                      name="employe_id"
                      value={formData.employe_id}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-lg border ${errors.employe_id ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} focus:outline-none focus:ring-2`}
                    >
                      <option value="">Sélectionner un employé</option>
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.id}>
                          {emp.prenom} {emp.nom}
                        </option>
                      ))}
                    </select>
                    {errors.employe_id && (
                      <p className="text-red-500 text-sm mt-1 flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {errors.employe_id}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="heure_arrivee" className="block text-sm font-medium text-gray-700 mb-2">
                      Heure d'arrivée
                    </label>
                    <input
                      id="heure_arrivee"
                      type="time"
                      name="heure_arrivee"
                      value={formData.heure_arrivee}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-lg border ${errors.heure_arrivee ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} focus:outline-none focus:ring-2`}
                    />
                    {errors.heure_arrivee && (
                      <p className="text-red-500 text-sm mt-1 flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {errors.heure_arrivee}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="heure_depart" className="block text-sm font-medium text-gray-700 mb-2">
                      Heure de départ
                    </label>
                    <input
                      id="heure_depart"
                      type="time"
                      name="heure_depart"
                      value={formData.heure_depart}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-lg border ${errors.heure_depart ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} focus:outline-none focus:ring-2`}
                    />
                    {errors.heure_depart && (
                      <p className="text-red-500 text-sm mt-1 flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {errors.heure_depart}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="etat" className="block text-sm font-medium text-gray-700 mb-2">
                      État
                    </label>
                    <select
                      id="etat"
                      name="etat"
                      value={formData.etat}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="présent">Présent</option>
                      <option value="absent">Absent</option>
                      <option value="retard">Retard</option>
                      <option value="congé">Congé</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="planning_id" className="block text-sm font-medium text-gray-700 mb-2">
                      Planning *
                    </label>
                    <select
                      id="planning_id"
                      name="planning_id"
                      value={formData.planning_id}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 rounded-lg border ${errors.planning_id ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} focus:outline-none focus:ring-2`}
                    >
                      <option value="">Sélectionner un planning</option>
                      {plannings.map(plan => (
                        <option key={plan.id} value={plan.id}>
                          {plan.shift}
                        </option>
                      ))}
                    </select>
                    {errors.planning_id && (
                      <p className="text-red-500 text-sm mt-1 flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {errors.planning_id}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingPointage(null);
                    }}
                    className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg"
                  >
                    {editingPointage ? 'Modifier' : 'Créer'}
                  </button>
                </div>
              </form>
            </div>
          )}
          
          {/* Liste des pointages */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Employé
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Arrivée
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Départ
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      État
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {pointages.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center">
                        <div className="flex flex-col items-center justify-center text-gray-500">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-3 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                          <p className="text-lg">Aucun pointage trouvé</p>
                          <p className="text-sm mt-1">Commencez par ajouter un nouveau pointage</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    pointages.map((pointage) => {
                      const dateValue = pointage.date ?? null;
                      const arrivee = pointage.heure_arrivee ?? null;
                      const depart = pointage.heure_depart ?? null;
                      
                      return (
                        <tr key={pointage.id} className="hover:bg-gray-50 transition-colors duration-150">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="font-medium text-blue-800">
                                  {getEmployeeInitials(pointage.employe_id)}
                                </span>
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {getEmployeeName(pointage.employe_id)}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {dateValue ? new Date(dateValue).toLocaleDateString('fr-FR') : '-'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900 font-medium">
                              {formatTime(arrivee)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900 font-medium">
                              {formatTime(depart)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              pointage.etat === 'présent' ? 'bg-green-100 text-green-800' :
                              pointage.etat === 'absent' ? 'bg-red-100 text-red-800' :
                              pointage.etat === 'retard' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-blue-100 text-blue-800'
                            }`}>
                              {pointage.etat}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleEdit(pointage)}
                                className="text-blue-600 hover:text-blue-900 p-1 rounded-full hover:bg-blue-50 transition-colors duration-200"
                                title="Modifier"
                                aria-label="Modifier ce pointage"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>
                              <button
                                onClick={() => handleDelete(pointage.id)}
                                className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-50 transition-colors duration-200"
                                title="Supprimer"
                                aria-label="Supprimer ce pointage"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PointagePage;