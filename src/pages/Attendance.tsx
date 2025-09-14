import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { fr, enUS, ar } from 'date-fns/locale';
import { AttendanceRecord, Employee } from '../types/api';
import { attendanceService } from '../services/attendance';
import { employeeService } from '../services/employee';
import { useTranslation } from 'react-i18next';

const Attendance: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');

  // Get appropriate date-fns locale based on current language
  const getDateLocale = () => {
    switch (i18n.language) {
      case 'fr': return fr;
      case 'ar': return ar;
      default: return enUS;
    }
  };

  // Fonction utilitaire générique pour extraire un tableau depuis différents formats de réponse
  const extractArray = <T,>(res: unknown): T[] => {
    if (Array.isArray(res)) return res;
    if (Array.isArray((res as { data?: unknown })?.data)) {
      return (res as { data: T[] }).data;
    }
    if (Array.isArray((res as { data?: { data?: unknown } })?.data?.data)) {
      return (res as { data: { data: T[] } }).data.data;
    }
    return [];
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [attendanceRes, employeeRes] = await Promise.all([
          attendanceService.getAll(),
          employeeService.getAll()
        ]);
        
        console.log('Attendance API response:', attendanceRes);
        setRecords(extractArray<AttendanceRecord>(attendanceRes));

        console.log('Employee API response:', employeeRes);
        setEmployees(extractArray<Employee>(employeeRes));

      } catch (error) {
        console.error(t('Erreur lors du chargement des données'), error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [t]);

  const getEmployee = (id: number) =>
    employees.find(e => e.id_employe === id) || {} as Employee;

  // Filter records based on selected filters
  const filteredRecords = records.filter(record => {
    if (filter === 'all') return true;
    return record.etat === filter;
  });

  // Get today's date for display
  const today = new Date();
  const formattedDate = format(today, 'EEEE, MMMM d, yyyy', { locale: getDateLocale() });

  return (
    <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl shadow-lg p-6 text-white">
            <h2 className="text-3xl font-bold">{t('Liste des pointages')}</h2>
            <p className="text-blue-100 mt-2">{t('Gérez et consultez les pointages de vos employés')}</p>
            <div className="flex items-center mt-4">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
              </svg>
              <span className="font-medium">{formattedDate}</span>
            </div>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-sm p-6 flex items-center border-l-4 border-blue-500">
            <div className="bg-blue-100 p-3 rounded-xl mr-4">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-gray-500">{t('Total des employés')}</p>
              <p className="text-2xl font-bold text-gray-800">{employees.length}</p>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm p-6 flex items-center border-l-4 border-green-500">
            <div className="bg-green-100 p-3 rounded-xl mr-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-gray-500">{t('Présents aujourd\'hui')}</p>
              <p className="text-2xl font-bold text-gray-800">
                {records.filter(r => r.etat === 'present').length}
              </p>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm p-6 flex items-center border-l-4 border-red-500">
            <div className="bg-red-100 p-3 rounded-xl mr-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-gray-500">{t('Absents aujourd\'hui')}</p>
              <p className="text-2xl font-bold text-gray-800">
                {records.filter(r => r.etat === 'absent').length}
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">{t('Filtres')}</h3>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('Filtrer par statut')}</label>
              <select 
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">{t('Tous les statuts')}</option>
                <option value="present">{t('Présent')}</option>
                <option value="absent">{t('Absent')}</option>
                <option value="retard">{t('Retard')}</option>
              </select>
            </div>
            
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('Filtrer par date')}</label>
              <input 
                type="date" 
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>
            
            <div className="flex items-end">
              <button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl transition-all shadow-md hover:shadow-lg">
                {t('Appliquer les filtres')}
              </button>
            </div>
          </div>
        </div>

        {/* Attendance Table */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="border-b border-gray-200 px-6 py-4 bg-gray-50">
            <h3 className="text-lg font-semibold text-gray-800">{t('Détails des pointages')}</h3>
          </div>
          
          {isLoading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              <p className="mt-4 text-gray-600">{t('Chargement des données...')}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-8 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('Employé')}
                    </th>
                    <th scope="col" className="px-8 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('Heure d\'arrivée')}
                    </th>
                    <th scope="col" className="px-8 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('Heure de départ')}
                    </th>
                    <th scope="col" className="px-8 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('Remarque')}
                    </th>
                    <th scope="col" className="px-8 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('État')}
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredRecords.length > 0 ? (
                    filteredRecords.map((record) => {
                      const employee = getEmployee(record.employe_id);
                      return (
                        <tr key={record.id_pointage} className="hover:bg-blue-50 transition-colors group">
                          <td className="px-8 py-5 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-12 w-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold shadow-sm">
                                {(employee.nom?.charAt(0) || '') + (employee.prenom?.charAt(0) || '')}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-semibold text-gray-900">
                                  {employee.nom} {employee.prenom}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {employee.epouse || '--'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-5 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {record.heure_arrivee
                                ? format(new Date(`1970-01-01T${record.heure_arrivee}`), 'HH:mm', { locale: getDateLocale() })
                                : '--'}
                            </div>
                          </td>
                          <td className="px-8 py-5 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {record.heure_depart
                                ? format(new Date(`1970-01-01T${record.heure_depart}`), 'HH:mm', { locale: getDateLocale() })
                                : '--'}
                            </div>
                          </td>
                          <td className="px-8 py-5 text-sm text-gray-500 max-w-xs truncate group-hover:whitespace-normal">
                            {record.remarque || '--'}
                          </td>
                          <td className="px-8 py-5 whitespace-nowrap">
                            <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${
                              record.etat === 'present'
                                ? 'bg-green-100 text-green-800'
                                : record.etat === 'absent'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {t(record.etat === 'present'
                                ? 'Présent'
                                : record.etat === 'absent'
                                ? 'Absent'
                                : 'Retard')}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center">
                        <div className="inline-flex items-center justify-center rounded-full bg-gray-100 p-4 mb-4">
                          <svg className="h-10 w-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">{t('Aucun pointage trouvé')}</h3>
                        <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
                          {t('Aucun enregistrement ne correspond à vos filtres. Essayez de modifier vos critères de recherche.')}
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Attendance;