import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeService } from '../services/employee';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { 
  User, 
  Phone, 
  MapPin, 
  Calendar, 
  Briefcase, 
  Building,
  ArrowLeft,
  Save,
  UserPlus
} from 'lucide-react';

interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

const EmployeeNew: React.FC = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    epouse: '',
    telephone: '',
    adresse: '',
    date_naissance: '',
    date_recrutement: '',
    poste_id: '',
    station_id: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await employeeService.create({
        ...form,
        poste_id: Number(form.poste_id),
        station_id: Number(form.station_id),
      });
      navigate('/employees');
    } catch (err: unknown) {
      const errorObj = err as ApiError;
      const message =
        errorObj?.response?.data?.message || 'Erreur lors de la création.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-8 p-6">
      {/* Header Section */}
      <div className="mb-8">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Ajouter un Nouvel Employé</h1>
              <p className="text-blue-100">Remplissez les informations pour créer un nouveau profil employé</p>
            </div>
            <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
              <UserPlus className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Back Button */}
      <button
        onClick={() => navigate('/employees')}
        className="flex items-center text-blue-600 hover:text-blue-800 mb-6 transition-colors"
      >
        <ArrowLeft size={20} className="mr-2" />
        Retour à la liste des employés
      </button>

      {/* Main Form */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {error && (
          <div className="bg-red-50 border-b border-red-200 p-4">
            <div className="flex items-center text-red-800">
              <div className="bg-red-100 p-2 rounded-lg mr-3">
                <User className="w-5 h-5 text-red-600" />
              </div>
              <span>{error}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Personal Information Section */}
            <div className="md:col-span-2">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <div className="bg-blue-100 p-2 rounded-lg mr-3">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                Informations Personnelles
              </h2>
            </div>

            <Input
              name="prenom"
              label="Prénom"
              value={form.prenom}
              onChange={handleChange}
              required
              icon={<User size={18} className="text-gray-400" />}
              placeholder="Entrez le prénom"
            />

            <Input
              name="nom"
              label="Nom"
              value={form.nom}
              onChange={handleChange}
              required
              icon={<User size={18} className="text-gray-400" />}
              placeholder="Entrez le nom de famille"
            />

            <Input
              name="epouse"
              label="Nom d'épouse"
              value={form.epouse}
              onChange={handleChange}
              icon={<User size={18} className="text-gray-400" />}
              placeholder="Nom d'épouse (si applicable)"
            />

            <Input
              name="telephone"
              label="Téléphone"
              value={form.telephone}
              onChange={handleChange}
              icon={<Phone size={18} className="text-gray-400" />}
              placeholder="+212 XXX XXX XXX"
            />

            <Input
              name="adresse"
              label="Adresse"
              value={form.adresse}
              onChange={handleChange}
              icon={<MapPin size={18} className="text-gray-400" />}
              placeholder="Adresse complète"
              className="md:col-span-2"
            />

            <Input
              name="date_naissance"
              label="Date de naissance"
              type="date"
              value={form.date_naissance}
              onChange={handleChange}
              icon={<Calendar size={18} className="text-gray-400" />}
            />

            <Input
              name="date_recrutement"
              label="Date de recrutement"
              type="date"
              value={form.date_recrutement}
              onChange={handleChange}
              required
              icon={<Calendar size={18} className="text-gray-400" />}
            />

            {/* Professional Information Section */}
            <div className="md:col-span-2 mt-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <div className="bg-green-100 p-2 rounded-lg mr-3">
                  <Briefcase className="w-5 h-5 text-green-600" />
                </div>
                Informations Professionnelles
              </h2>
            </div>

            <Input
              name="poste_id"
              label="ID Poste"
              type="number"
              value={form.poste_id}
              onChange={handleChange}
              required
              icon={<Briefcase size={18} className="text-gray-400" />}
              placeholder="ID du poste"
            />

            <Input
              name="station_id"
              label="ID Station"
              type="number"
              value={form.station_id}
              onChange={handleChange}
              required
              icon={<Building size={18} className="text-gray-400" />}
              placeholder="ID de la station"
            />
          </div>

          {/* Form Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-end mt-8 pt-6 border-t border-gray-100">
            <button
              type="button"
              onClick={() => navigate('/employees')}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
            >
              Annuler
            </button>
            <Button
              type="submit"
              isLoading={loading}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-3 rounded-xl font-medium transition-all shadow-md hover:shadow-lg"
              icon={<Save size={18} className="mr-2" />}
            >
              {loading ? 'Création...' : 'Créer l\'employé'}
            </Button>
          </div>
        </form>
      </div>

      {/* Quick Tips */}
      <div className="mt-6 bg-blue-50 rounded-xl p-4 border border-blue-200">
        <h3 className="font-semibold text-blue-800 mb-2 flex items-center">
          <User className="w-4 h-4 mr-2" />
          Conseils de saisie
        </h3>
        <ul className="text-sm text-blue-600 space-y-1">
          <li>• Vérifiez l'exactitude des informations personnelles</li>
          <li>• Assurez-vous que les IDs de poste et station existent</li>
          <li>• Les dates doivent être au format JJ/MM/AAAA</li>
        </ul>
      </div>
    </div>
  );
};

export default EmployeeNew;