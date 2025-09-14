import React, { useState } from 'react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Select from '../ui/Select';
import { useFormValidation } from '../../hooks/useFormValidation';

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

interface EmployeeFormProps {
  onSubmit: (data: EmployeeFormData) => Promise<void>;
  initialData?: Partial<EmployeeFormData>;
  isLoading?: boolean;
  submitLabel?: string;
}

// Règles de validation basées sur Laravel
const validationRules = {
  nom: {
    sometimes: true,
    required: true,
    string: true,
    max: 255
  },
  prenom: {
    sometimes: true,
    required: true,
    string: true,
    max: 255
  },
  epouse: {
    sometimes: true,
    required: true,
    string: true,
    max: 255
  },
  telephone: {
    nullable: true,
    string: true,
    max: 255
  },
  adresse: {
    nullable: true,
    string: true
  },
  date_naissance: {
    nullable: true,
    date: true
  },
  date_recrutement: {
    sometimes: true,
    required: true,
    date: true
  },
  station_id: {
    sometimes: true,
    required: true,
    exists: {
      table: 'stations',
      column: 'id_station'
    }
  },
  poste_id: {
    sometimes: true,
    required: true,
    exists: {
      table: 'postes',
      column: 'id_poste'
    }
  }
};

// Options pour les selects (à remplacer par des données réelles)
const stationOptions = [
  { value: '1', label: 'Station Alger Centre' },
  { value: '2', label: 'Station Oran' },
  { value: '3', label: 'Station Constantine' },
  { value: '4', label: 'Station Annaba' },
  { value: '5', label: 'Station Sétif' }
];

const posteOptions = [
  { value: '1', label: 'Chef de Station' },
  { value: '2', label: 'Pompiste' },
  { value: '3', label: 'Caissier' },
  { value: '4', label: 'Mécanicien' },
  { value: '5', label: 'Agent de Sécurité' }
];

const EmployeeForm: React.FC<EmployeeFormProps> = ({
  onSubmit,
  initialData = {},
  isLoading = false,
  submitLabel = 'Enregistrer'
}) => {
  const [formData, setFormData] = useState<EmployeeFormData>({
    nom: initialData.nom || '',
    prenom: initialData.prenom || '',
    epouse: initialData.epouse || '',
    telephone: initialData.telephone || '',
    adresse: initialData.adresse || '',
    date_naissance: initialData.date_naissance || '',
    date_recrutement: initialData.date_recrutement || '',
    station_id: initialData.station_id || '',
    poste_id: initialData.poste_id || ''
  });

  const { errors, validateForm, validateSingleField, clearFieldError } = useFormValidation(validationRules);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Validation en temps réel
    if (errors[name]) {
      validateSingleField(name, value, { ...formData, [name]: value });
    }
  };

  const handleSelectChange = (name: string) => (value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Validation en temps réel
    if (errors[name]) {
      validateSingleField(name, value, { ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm(formData)) {
      try {
        await onSubmit(formData);
      } catch (error) {
        console.error('Erreur lors de la soumission:', error);
      }
    }
  };

  const handleFieldFocus = (fieldName: string) => {
    if (errors[fieldName]) {
      clearFieldError(fieldName);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Nom et Prénom */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          name="nom"
          label="Nom *"
          value={formData.nom}
          onChange={handleInputChange}
          onFocus={() => handleFieldFocus('nom')}
          error={errors.nom}
          placeholder="Entrez le nom"
          className="transition-all duration-200"
        />
        <Input
          name="prenom"
          label="Prénom *"
          value={formData.prenom}
          onChange={handleInputChange}
          onFocus={() => handleFieldFocus('prenom')}
          error={errors.prenom}
          placeholder="Entrez le prénom"
          className="transition-all duration-200"
        />
      </div>

      {/* Épouse */}
      <Input
        name="epouse"
        label="Nom de l'épouse *"
        value={formData.epouse}
        onChange={handleInputChange}
        onFocus={() => handleFieldFocus('epouse')}
        error={errors.epouse}
        placeholder="Entrez le nom de l'épouse"
        className="transition-all duration-200"
      />

      {/* Téléphone */}
      <Input
        name="telephone"
        label="Téléphone"
        type="tel"
        value={formData.telephone}
        onChange={handleInputChange}
        onFocus={() => handleFieldFocus('telephone')}
        error={errors.telephone}
        placeholder="Ex: +213 XX XX XX XX"
        className="transition-all duration-200"
      />

      {/* Adresse */}
      <Input
        name="adresse"
        label="Adresse"
        value={formData.adresse}
        onChange={handleInputChange}
        onFocus={() => handleFieldFocus('adresse')}
        error={errors.adresse}
        placeholder="Entrez l'adresse complète"
        className="transition-all duration-200"
      />

      {/* Dates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          name="date_naissance"
          label="Date de naissance"
          type="date"
          value={formData.date_naissance}
          onChange={handleInputChange}
          onFocus={() => handleFieldFocus('date_naissance')}
          error={errors.date_naissance}
          className="transition-all duration-200"
        />
        <Input
          name="date_recrutement"
          label="Date de recrutement *"
          type="date"
          value={formData.date_recrutement}
          onChange={handleInputChange}
          onFocus={() => handleFieldFocus('date_recrutement')}
          error={errors.date_recrutement}
          className="transition-all duration-200"
        />
      </div>

      {/* Station et Poste */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Station *"
          options={stationOptions}
          value={formData.station_id}
          onChange={handleSelectChange('station_id')}
          error={errors.station_id}
          className="transition-all duration-200"
        />
        <Select
          label="Poste *"
          options={posteOptions}
          value={formData.poste_id}
          onChange={handleSelectChange('poste_id')}
          error={errors.poste_id}
          className="transition-all duration-200"
        />
      </div>

      {/* Bouton de soumission */}
      <div className="flex justify-end pt-4">
        <Button
          type="submit"
          isLoading={isLoading}
          className="min-w-[120px] bg-primary-600 hover:bg-primary-700 text-white"
        >
          {submitLabel}
        </Button>
      </div>

      {/* Légende */}
      <div className="text-sm text-gray-500 mt-4">
        <p>* Champs obligatoires</p>
      </div>
    </form>
  );
};

export default EmployeeForm;