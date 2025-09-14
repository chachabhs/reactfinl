import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { employeeService } from "../services/employee";
import { Employee } from "../types/api";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { 
  User, 
  Phone, 
  MapPin, 
  Calendar, 
  Briefcase, 
  Building,
  ArrowLeft,
  // Edit,
  Clock,
  Award,
  Shield,
  // Trash2
} from "lucide-react";

// Skeleton Loader Component
const Skeleton = ({ sizeClass, className = "" }: { sizeClass: string; className?: string }) => (
  <div
    className={`bg-gray-200 animate-pulse rounded-xl ${sizeClass} ${className}`}
  ></div>
);

const EmployeeProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  // const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const fetchEmployee = async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError("");
      const data = await employeeService.getById(Number(id));
      const maybeWrapped = data as unknown as { data?: Employee };
      setEmployee(maybeWrapped?.data ?? (data as unknown as Employee));
    } catch (err) {
      console.error("Erreur lors du chargement du profil employé:", err);
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Impossible de charger le profil (500).";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployee();
  }, [id]);

  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  // Calculate years of service
  const calculateYearsOfService = (recruitmentDate: string) => {
    const start = new Date(recruitmentDate);
    const today = new Date();
    const years = today.getFullYear() - start.getFullYear();
    return years;
  };

  // Handle employee deletion
  // const handleDelete = async () => {
  //   if (!employee) return;
    
  //   if (!window.confirm(`Êtes-vous sûr de vouloir supprimer l'employé ${employee.prenom} ${employee.nom} ? Cette action est irréversible.`)) {
  //     return;
  //   }

    // try {
    //   setIsDeleting(true);
    //   await employeeService.delete(employee.id);
    //   navigate("/employees", { 
    //     state: { message: `Employé ${employee.prenom} ${employee.nom} supprimé avec succès` } 
    //   });
    // } catch (err) {
    //   console.error("Erreur lors de la suppression de l'employé:", err);
    //   alert("Erreur lors de la suppression de l'employé");
    // } finally {
    //   setIsDeleting(false);
    // }
  // };

  return (
    <div className="max-w-4xl mx-auto mt-8 p-6">
      {/* Header Section */}
      <div className="mb-6">
        <button
          onClick={() => navigate("/employees")}
          className="flex items-center text-blue-600 hover:text-blue-800 mb-4 transition-colors"
        >
          <ArrowLeft size={20} className="mr-2" />
          Retour aux employés
        </button>
        
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Profil Employé</h1>
              <p className="text-blue-100">Détails complets du profil de l'employé</p>
            </div>
            <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
              <User className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {error && (
          <div className="bg-red-50 border-b border-red-200 p-4 flex items-center justify-between">
            <span className="text-sm text-red-700">{error}</span>
            <button
              onClick={fetchEmployee}
              className="ml-3 inline-flex items-center px-3 py-1.5 text-sm rounded bg-red-600 text-white hover:bg-red-700"
            >
              Réessayer
            </button>
          </div>
        )}
        {loading ? (
          // Skeleton Loader
          <div className="p-8">
            <div className="flex items-center mb-8">
              <Skeleton sizeClass="w-20 h-20" className="rounded-full" />
              <div className="ml-6 space-y-3">
                <Skeleton sizeClass="w-48 h-6" />
                <Skeleton sizeClass="w-36 h-5" />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton sizeClass="w-24 h-4" />
                  <Skeleton sizeClass="w-full h-10" />
                </div>
              ))}
            </div>
            
            <div className="flex space-x-4 mt-8 pt-6 border-t border-gray-100">
              <Skeleton sizeClass="w-28 h-10" />
              <Skeleton sizeClass="w-28 h-10" />
            </div>
          </div>
        ) : (
          employee && (
            <div className="p-8">
              {/* Employee Header */}
              <div className="flex items-center mb-8">
                <div className="flex-shrink-0">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                    {employee.prenom.charAt(0)}{employee.nom.charAt(0)}
                  </div>
                </div>
                <div className="ml-6">
                  <h2 className="text-2xl font-bold text-gray-800">
                    {employee.prenom} {employee.nom}
                  </h2>
                  <p className="text-gray-600 flex items-center">
                    <Briefcase className="w-4 h-4 mr-2" />
                    ID: {employee.id}
                  </p>
                </div>
              </div>

              {/* Employee Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-500 flex items-center">
                    <User className="w-4 h-4 mr-2" />
                    Nom complet
                  </label>
                  <Input
                    value={`${employee.prenom} ${employee.nom}`}
                    readOnly
                    className="bg-gray-50 border-gray-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-500">
                    Nom d'épouse
                  </label>
                  <Input
                    value={employee.epouse || 'Non spécifié'}
                    readOnly
                    className="bg-gray-50 border-gray-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-500 flex items-center">
                    <Phone className="w-4 h-4 mr-2" />
                    Téléphone
                  </label>
                  <Input
                    value={employee.telephone || 'Non spécifié'}
                    readOnly
                    className="bg-gray-50 border-gray-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-500 flex items-center">
                    <MapPin className="w-4 h-4 mr-2" />
                    Adresse
                  </label>
                  <Input
                    value={employee.adresse || 'Non spécifiée'}
                    readOnly
                    className="bg-gray-50 border-gray-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-500 flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    Date de naissance
                  </label>
                  <Input
                    value={employee.date_naissance ? formatDate(employee.date_naissance) : 'Non spécifiée'}
                    readOnly
                    className="bg-gray-50 border-gray-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-500 flex items-center">
                    <Clock className="w-4 h-4 mr-2" />
                    Date de recrutement
                  </label>
                  <Input
                    value={formatDate(employee.date_recrutement)}
                    readOnly
                    className="bg-gray-50 border-gray-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-500 flex items-center">
                    <Award className="w-4 h-4 mr-2" />
                    Ancienneté
                  </label>
                  <Input
                    value={`${calculateYearsOfService(employee.date_recrutement)} ans`}
                    readOnly
                    className="bg-gray-50 border-gray-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-500 flex items-center">
                    <Building className="w-4 h-4 mr-2" />
                    Station
                  </label>
                  <Input
                    value={employee.station ? employee.station.nom_station : `Station #${employee.station_id}`}
                    readOnly
                    className="bg-gray-50 border-gray-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-500 flex items-center">
                    <Briefcase className="w-4 h-4 mr-2" />
                    Poste
                  </label>
                  <Input
                    value={employee.poste ? employee.poste.nom_poste : `Poste #${employee.poste_id}`}
                    readOnly
                    className="bg-gray-50 border-gray-200"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-end pt-6 border-t border-gray-100">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => navigate("/employees")}
                  className="border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Retour
                </Button>
                {/* <Button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="bg-red-600 hover:bg-red-700 text-white border border-red-700"
                  icon={<Trash2 size={18} className="mr-2" />}
                >
                  {isDeleting ? "Suppression..." : "Supprimer"}
                </Button> */}
                {/* <Button
                  type="button"
                  variant="primary"
                  onClick={() => navigate(`employeesedit/${employee.id}`)}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                  icon={<Edit size={18} className="mr-2" />}
                >
                  Modifier le profil
                </Button> */}
              </div>
            </div>
          )
        )}
      </div>

      {/* Additional Info Card */}
      {!loading && employee && (
        <div className="mt-6 bg-blue-50 rounded-xl p-6 border border-blue-200">
          <h3 className="font-semibold text-blue-800 mb-3 flex items-center">
            <Shield className="w-5 h-5 mr-2" />
            Informations supplémentaires
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-600">
            <p><span className="font-medium">Statut:</span> {employee.statut || 'Actif'}</p>
            <p><span className="font-medium">Dernière mise à jour:</span> {formatDate(employee.updated_at || new Date().toISOString())}</p>
            <p><span className="font-medium">Date de création:</span> {formatDate(employee.created_at || new Date().toISOString())}</p>
            {employee.station && (
              <p><span className="font-medium">Adresse station:</span> {employee.station.adresse}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeProfile;