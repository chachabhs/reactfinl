import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EmployeeForm from '../components/forms/EmployeeForm';
import Card from '../components/ui/Card';

interface EmployeeFormData {
  nom: string;
  prenom: string;
  epouse: string;
  telephone: string;
  adresse: string;
  date_naissance: string;
  date_recrutement: string;
  station_id: string;
  poste_id: string;
}

const EmployeeFormExample: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (data: EmployeeFormData) => {
    setIsLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      // Simulation d'un appel API
      console.log('Données du formulaire:', data);
      
      // Simulation d'un délai d'API
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Simulation d'une réponse réussie
      setSuccessMessage('Employé créé avec succès!');
      
      // Redirection après 2 secondes
      setTimeout(() => {
        navigate('/employees');
      }, 2000);
      
    } catch (error) {
      setErrorMessage('Erreur lors de la création de l\'employé. Veuillez réessayer.');
      console.error('Erreur:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Formulaire Employé avec Validation Laravel
          </h1>
          <p className="text-gray-600">
            Exemple d'implémentation des règles de validation Laravel en React
          </p>
        </div>

        {/* Messages de statut */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-md">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              {successMessage}
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-md">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errorMessage}
            </div>
          </div>
        )}

        {/* Formulaire */}
        <Card className="p-8">
          <EmployeeForm
            onSubmit={handleSubmit}
            isLoading={isLoading}
            submitLabel="Créer l'employé"
          />
        </Card>

        {/* Documentation des règles */}
        <Card className="mt-8 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Règles de validation implémentées
          </h2>
          <div className="space-y-4 text-sm">
            <div>
              <h3 className="font-medium text-gray-800">Champs obligatoires (sometimes|required):</h3>
              <ul className="list-disc list-inside text-gray-600 ml-4">
                <li><code>nom</code> - Chaîne, max 255 caractères</li>
                <li><code>prenom</code> - Chaîne, max 255 caractères</li>
                <li><code>epouse</code> - Chaîne, max 255 caractères</li>
                <li><code>date_recrutement</code> - Date valide</li>
                <li><code>station_id</code> - Doit exister dans la table stations</li>
                <li><code>poste_id</code> - Doit exister dans la table postes</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-gray-800">Champs optionnels (nullable):</h3>
              <ul className="list-disc list-inside text-gray-600 ml-4">
                <li><code>telephone</code> - Chaîne, max 255 caractères</li>
                <li><code>adresse</code> - Chaîne de caractères</li>
                <li><code>date_naissance</code> - Date valide</li>
              </ul>
            </div>
          </div>
        </Card>

        {/* Bouton retour */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            ← Retour
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmployeeFormExample;