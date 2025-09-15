// pages/Leaves.tsx
import React, { useEffect, useState } from 'react';
import { Leave } from '../types/api';
import { leaveService } from '../services/leave';

const Leaves: React.FC = () => {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLeaves = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await leaveService.getAll();
        setLeaves(data?.data?.data);
      } catch (error) {
        console.error(error);
        setError('Erreur lors du chargement des congés.');
      } finally {
        setLoading(false);
      }
    };
    fetchLeaves();
  }, []);

  // Function to determine status badge color
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approuvé':
        return 'bg-green-100 text-green-800 border border-green-200';
      case 'en attente':
        return 'bg-amber-100 text-amber-800 border border-amber-200';
      case 'rejeté':
        return 'bg-red-100 text-red-800 border border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  // Function to determine employee avatar color based on name
  const getAvatarColor = (name: string) => {
    if (!name) return 'bg-blue-100 text-blue-600';
    
    const colors = [
      'bg-blue-100 text-blue-600',
      'bg-purple-100 text-purple-600',
      'bg-amber-100 text-amber-600',
      'bg-emerald-100 text-emerald-600',
      'bg-rose-100 text-rose-600',
      'bg-indigo-100 text-indigo-600'
    ];
    
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <div className="max-w-6xl mx-auto mt-8 p-6">
      <div className="bg-gradient-to-br from-white to-blue-50 rounded-2xl shadow-lg border border-blue-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-blue-200 bg-gradient-to-r from-blue-600 to-indigo-600">
          <h2 className="text-2xl font-bold text-white">Gestion des Congés</h2>
          <p className="text-sm text-blue-100 mt-1">Liste de toutes les demandes de congés</p>
        </div>

        {loading && (
          <div className="flex flex-col justify-center items-center py-16">
            <div className="animate-spin rounded-full h-14 w-14 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-blue-600 font-medium">Chargement des congés...</p>
          </div>
        )}

        {error && (
          <div className="mx-6 mt-6 p-4 bg-red-50 text-red-800 rounded-xl border border-red-200 shadow-sm">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium">Erreur de chargement</h3>
                <p className="mt-1 text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}

        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-900 text-sm">
                  <th className="px-6 py-4 text-left font-semibold">Employé</th>
                  <th className="px-6 py-4 text-left font-semibold">Type</th>
                  <th className="px-6 py-4 text-left font-semibold">Période</th>
                  <th className="px-6 py-4 text-left font-semibold">Durée</th>
                  <th className="px-6 py-4 text-left font-semibold">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-100">
                {leaves.map((leave) => {
                  const startDate = new Date(leave.date_debut);
                  const endDate = new Date(leave.date_fin);
                  const duration = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24)) + 1;
                  const employeeName = leave.employe ? `${leave.employe.prenom} ${leave.employe.nom}` : 'Employé inconnu';
                  
                  return (
                    <tr key={leave.id_conge} className="hover:bg-blue-50 transition-all duration-150">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${getAvatarColor(employeeName)}`}>
                            <span className="font-bold">
                              {leave.employe ? `${leave.employe.prenom.charAt(0)}${leave.employe.nom.charAt(0)}` : 'N/A'}
                            </span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-semibold text-gray-900">
                              {employeeName}
                            </div>
                            <div className="text-xs text-gray-500">
                              ID: {leave.id_conge}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-800 bg-blue-50 px-3 py-1 rounded-full inline-block">
                          {leave.type_conge?.nom ?? 'Inconnu'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{formatDate(leave.date_debut)}</div>
                        <div className="text-xs text-gray-500">au {formatDate(leave.date_fin)}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-semibold text-blue-700">
                          {duration} jour{duration > 1 ? 's' : ''}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(leave.etat)}`}>
                          {leave.etat.toLowerCase()}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            
            {leaves.length === 0 && (
              <div className="text-center py-16">
                <div className="inline-flex items-center justify-center rounded-full bg-blue-50 p-4 mb-4">
                  <svg className="h-12 w-12 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900">Aucun congé trouvé</h3>
                <p className="mt-1 text-sm text-gray-500">Aucune demande de congé n'a été enregistrée pour le moment.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaves;