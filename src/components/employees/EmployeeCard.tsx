// src/components/employees/EmployeeCard.tsx
import React from 'react';
import { MapPin, Briefcase, Phone } from 'lucide-react';
import { Employee } from '../../types/api';

interface EmployeeCardProps {
  employee: Employee;
  onViewProfile: () => void;
  viewMode: 'grid' | 'list';
}

const EmployeeCard: React.FC<EmployeeCardProps> = ({ employee, onViewProfile, viewMode }) => {
  if (viewMode === 'list') {
    return (
      <div className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow border border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600 font-semibold">
                {employee.prenom.charAt(0)}{employee.nom.charAt(0)}
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">
                {employee.prenom} {employee.nom}
              </h3>
              <p className="text-sm text-gray-500">{employee.poste?.nom_poste}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-500">
              <div className="flex items-center">
                <MapPin size={14} className="mr-1" />
                {employee.station?.nom_station}
              </div>
            </div>
            
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              employee.statut === 'actif' 
                ? 'bg-green-100 text-green-800' 
                : 'bg-gray-100 text-gray-800'
            }`}>
              {employee.statut}
            </span>
            
            <button
              onClick={onViewProfile}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
            >
              Voir profil
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Vue grille
  return (
    <div className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow border border-gray-100">
      <div className="flex flex-col items-center mb-4">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-3">
          <span className="text-blue-600 font-semibold text-lg">
            {employee.prenom.charAt(0)}{employee.nom.charAt(0)}
          </span>
        </div>
        <h3 className="font-semibold text-gray-900 text-center">
          {employee.prenom} {employee.nom}
        </h3>
        <p className="text-sm text-gray-500">{employee.poste?.nom_poste}</p>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center text-sm text-gray-600">
          <Briefcase size={14} className="mr-2" />
          {employee.station?.nom_station}
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <Phone size={14} className="mr-2" />
          {employee.telephone}
        </div>
      </div>

      <div className="flex justify-between items-center">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          employee.statut === 'actif' 
            ? 'bg-green-100 text-green-800' 
            : 'bg-gray-100 text-gray-800'
        }`}>
          {employee.statut}
        </span>
        
        <button
          onClick={onViewProfile}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
        >
          Voir profil
        </button>
      </div>
    </div>
  );
};

export default EmployeeCard;