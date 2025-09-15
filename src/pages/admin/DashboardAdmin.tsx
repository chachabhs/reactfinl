import React, { useEffect, useCallback, useState } from 'react';
import {
  Users,
  UserCheck,
  Clock,
  CalendarDays,
  AlertTriangle,
  MoreHorizontal,
  Search,
  Filter,
  Download,
  RefreshCw
} from 'lucide-react';
import Card from '../../components/ui/Card';
import StatCard from '../../components/dashboard/StatCard';
import AttendanceChart from '../../components/dashboard/AttendanceChart';
import { useEmployeeStore } from '../../store/employees';
import { useAttendanceStore } from '../../store/attendance';
import { useLeaveStore } from '../../store/leave';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';

const DashboardAdmin: React.FC = () => {
  const [stats, setStats] = useState(null);
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Stores
  const { employees, fetchEmployees } = useEmployeeStore();
  const { attendanceRecords, fetchAttendance } = useAttendanceStore();
  const { leaves, fetchLeaves } = useLeaveStore();

  // Memoize fetch functions to prevent infinite re-renders
  const memoizedFetchEmployees = useCallback(fetchEmployees, []);
  const memoizedFetchAttendance = useCallback(fetchAttendance, []);
  const memoizedFetchLeaves = useCallback(fetchLeaves, []);

  // Fetch data from APIs on mount
  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      await Promise.all([
        memoizedFetchEmployees(),
        memoizedFetchAttendance(),
        memoizedFetchLeaves()
      ]);
    } catch (err) {
      console.error('Erreur lors du chargement des données:', err);
      setError(t('Erreur lors du chargement des données du tableau de bord'));
    } finally {
      setIsLoading(false);
    }
  }, [memoizedFetchEmployees, memoizedFetchAttendance, memoizedFetchLeaves, t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // --- Calculs dynamiques ---
  const activeEmployees = employees.filter((e) => e.status === 'actif').length;
  const today = new Date().toISOString().split('T')[0];
  const presentToday = attendanceRecords.filter(
    (a) => a.datePointage === today
  ).length;
  const pendingLeaves = leaves.filter((l) => l.status === 'pending').length;

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("http://localhost:8000/api/admin/dashboard");

        if (response.data.success) {
          setStats(response.data.dashboard);
        }
      } catch (error) {
        console.error("Erreur lors du chargement du dashboard:", error);
      }
    };

    fetchDashboard();
  }, []);
  const attendanceRate = stats?.employes?.actifs > 0 ? Math.round((presentToday / stats?.employes?.actifs) * 100) : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-12 w-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 text-lg">{t('Chargement du tableau de bord...')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('Erreur de chargement')}</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={loadData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center mx-auto"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            {t('Réessayer')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header avec style Laravel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {t('Tableau de Bord')}
          </h1>
          <p className="text-gray-600 mt-2">{t("Vue d'ensemble de votre personnel et activités")}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-gray-50 transition-colors"
            aria-label={t('Actualiser')}
          >
            <RefreshCw size={18} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder={t("Rechercher un employé, une station...")}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
          />
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-3 bg-white border border-gray-300 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-gray-50 transition-colors">
            <Filter size={18} className="text-gray-600" />
            {t('Filtrer')}
          </button>
          <button className="px-4 py-3 bg-white border border-gray-300 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-gray-50 transition-colors">
            <Download size={18} className="text-gray-600" />
            {t('Exporter')}
          </button>
        </div>
      </div>

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard
          title={t('Personnel Total')}
          value={stats?.employes?.actifs}
          change={{ value: '+2 depuis hier', positive: true }}
          icon={<Users className="h-6 w-6 text-white" />}
          iconBgColor="bg-blue-600"
          loading={isLoading}
        />

        <StatCard
          title={t("Présents Aujourd'hui")}
          value={stats?.pointages?.aujourdhui}
          change={{ value: `sur ${activeEmployees} employés`, positive: true }}
          icon={<UserCheck className="h-6 w-6 text-white" />}
          iconBgColor="bg-green-600"
          loading={isLoading}
        />

        <StatCard
          title={t('Taux de Présence')}
          value={`${attendanceRate}%`}
          change={{ value: '+2% depuis hier', positive: true }}
          icon={<Clock className="h-6 w-6 text-white" />}
          iconBgColor="bg-purple-600"
          loading={isLoading}
        />

        <StatCard
          title={t('Congés en Attente')}
          value={stats?.conges?.en_attente}
          change={{ value: '+1 cette semaine', positive: false }}
          icon={<CalendarDays className="h-6 w-6 text-white" />}
          iconBgColor="bg-amber-600"
          loading={isLoading}
        />
      </div>

      {/* Graphique et alertes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <Card 
            title={t('Présence Mensuelle')} 
            className="bg-white border border-gray-300 rounded-lg overflow-hidden"
            loading={isLoading}
          >
            <div className="p-1">
              <AttendanceChart data={attendanceRecords} loading={isLoading} />
            </div>
          </Card>
        </div>

        <Card 
          className="bg-white border border-gray-300 rounded-lg overflow-hidden"
          loading={isLoading}
        >
          <div className="flex justify-between items-center p-4 border-b border-gray-300">
            <h3 className="text-lg font-semibold text-gray-300">{t('Alertes Récentes')}</h3>
            <button 
              className="text-sm p-1 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label={t('Options')}
            >
              <MoreHorizontal size={18} className="text-gray-500" />
            </button>
          </div>
          <div className="p-4 space-y-4">
            {/* Exemples d'alertes */}
            <div className="flex items-start space-x-3 p-4 bg-red-50 rounded-lg border-l-4 border-red-500">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-red-900">
                  {t('3 absences non justifiées')}
                </h4>
                <p className="text-xs text-red-700">Karim Benali - Station Oran</p>
                <p className="text-xs text-red-500 mt-1">{t('Il y a 2 jours')}</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3 p-4 bg-amber-50 rounded-lg border-l-4 border-amber-500">
              <div className="p-2 bg-amber-100 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-amber-900">
                  {t('2 retards cette semaine')}
                </h4>
                <p className="text-xs text-amber-700">Ahmed Boumediene - Station Alger</p>
                <p className="text-xs text-amber-500 mt-1">{t('Aujourd\'hui à 08:15')}</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Demandes et activité récente */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card 
          className="bg-white border border-gray-300 rounded-lg overflow-hidden"
          loading={isLoading}
        >
          <div className="flex justify-between items-center p-4 border-b border-gray-300">
            <h3 className="text-lg font-semibold text-gray-300">{t('Demandes Récentes')}</h3>
            <button className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors">
              {t('Tout voir')}
            </button>
          </div>
          <div className="p-4 space-y-3">
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                    <CalendarDays size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{t('Demande de congé')}</p>
                    <p className="text-xs text-gray-500">{stats?.conges?.total}</p>
                  </div>
                </div>
                <span className={`px-3 py-1.5 text-xs font-semibold rounded-full ${
                  stats?.conges?.total ? 'bg-blue-200 text-blue-800' :
                  'bg-amber-100 text-amber-800'
                }`}>
                  total
                </span>
              </div>
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                    <CalendarDays size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{t('Demande de congé')}</p>
                    <p className="text-xs text-gray-500">{stats?.conges?.approuves}</p>
                  </div>
                </div>
                <span className={`px-3 py-1.5 text-xs font-semibold rounded-full ${
                  stats?.conges?.approuves ? 'bg-green-200 text-green-800' :
                  'bg-amber-100 text-amber-800'
                }`}>
                  approuves
                </span>
              </div>
              <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                    <CalendarDays size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{t('Demande de congé')}</p>
                    <p className="text-xs text-gray-500">{stats?.conges?.en_attente}</p>
                  </div>
                </div>
                <span className={`px-3 py-1.5 text-xs font-semibold rounded-full ${
                  stats?.conges?.en_attente ? 'bg-yellow-200 text-yellow-800' :
                  'bg-amber-100 text-amber-800'
                }`}>
                  en attente
                </span>
              </div>
              <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                    <CalendarDays size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{t('Demande de congé')}</p>
                    <p className="text-xs text-gray-500">{stats?.conges?.refuses}</p>
                  </div>
                </div>
                <span className={`px-3 py-1.5 text-xs font-semibold rounded-full ${
                  stats?.conges?.refuses ? 'bg-red-200 text-red-800' :
                  'bg-amber-100 text-amber-800'
                }`}>
                  refuses
                </span>
              </div>
          </div>
        </Card>

        <Card 
          className="bg-white border border-gray-300 rounded-lg overflow-hidden"
          loading={isLoading}
        >
          <div className="flex justify-between items-center p-4 border-b border-gray-300">
            <h3 className="text-lg font-semibold text-gray-900">{t('Activité Récente')}</h3>
            <button className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors">
              {t('Voir journal')}
            </button>
          </div>
          <div className="p-4 space-y-4">
            {attendanceRecords.slice(0, 3).map((record) => (
              <div key={record.id} className="flex items-center p-4 bg-gray-50 rounded-lg">
                <div className="h-12 w-12 rounded-lg bg-blue-600 flex items-center justify-center text-white mr-4">
                  {record.employeeName?.substring(0, 2).toUpperCase() || 'UK'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900">
                    {record.employeeName} {t('a pointé son arrivée')}
                  </p>
                  <p className="text-xs text-gray-500">{new Date(record.datePointage).toLocaleDateString()} à {record.time}</p>
                </div>
                <div className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                  record.status === 'on_time' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {t(record.status === 'on_time' ? 'À l\'heure' : 'En retard')}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DashboardAdmin;