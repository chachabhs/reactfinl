// src/pages/Dashboard.tsx
import React, { useEffect, useState } from 'react';
import {
  Users,
  UserCheck,
  Clock,
  CalendarDays,
  AlertTriangle,
  CheckSquare,
} from 'lucide-react';
import Card from '../components/ui/Card';
import StatCard from '../components/dashboard/StatCard';
import AttendanceChart from '../components/dashboard/AttendanceChart';
import { useTranslation } from 'react-i18next';
import { fetchDashboard } from '../services/dashboard';
import type { DashboardData, Employee } from '../types/api';

const Dashboard: React.FC = () => {
  const { t } = useTranslation();

  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch dashboard data from API
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const data = await fetchDashboard();
        setDashboardData(data);
        setError(null);
      } catch (err) {
        setError(t('Erreur lors du chargement des données'));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, [t]);

  if (loading) {
    return <div>{t('Chargement...')}</div>;
  }

  if (error) {
    return <div className="text-red-600">{error}</div>;
  }

  // Calculate some values for display
  const activeEmployees = dashboardData?.employes.actifs ?? 0;
  const presentToday = dashboardData?.pointages.total ?? 0;
  const pendingLeaves = dashboardData?.conges.en_attente ?? 0;
  const totalAttendanceRecords = dashboardData?.pointages.total ?? 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title={t('Personnel Total')}
          value={dashboardData?.employes.total ?? 0}
          change={{ value: '2', positive: true }}
          icon={<Users className="h-5 w-5 text-primary-600" />}
          iconBgColor="bg-primary-100"
        />

        <StatCard
          title={t("Présents Aujourd'hui")}
          value={presentToday}
          change={{ value: '1', positive: true }}
          icon={<UserCheck className="h-5 w-5 text-secondary-600" />}
          iconBgColor="bg-secondary-100"
        />

        <StatCard
          title={t('Taux de Présence')}
          value="94%"
          change={{ value: '2%', positive: true }}
          icon={<Clock className="h-5 w-5 text-green-600" />}
          iconBgColor="bg-green-100"
        />

        <StatCard
          title={t('Demandes de Congé')}
          value={pendingLeaves}
          icon={<CalendarDays className="h-5 w-5 text-amber-600" />}
          iconBgColor="bg-amber-100"
        />

        <StatCard
          title={t('Présences Enregistrées')}
          value={totalAttendanceRecords}
          icon={<CheckSquare className="h-5 w-5 text-indigo-600" />}
          iconBgColor="bg-indigo-100"
        />
      </div>

      {/* Graphique et alertes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <AttendanceChart />
        </div>

        <Card className="h-full" title={t('Alertes Récentes')}>
          <div className="space-y-4">
            <div className="flex items-start space-x-3 p-3 bg-red-50 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-red-800">
                  {t('3 absences non justifiées')}
                </h4>
                <p className="text-xs text-red-600">Karim Benali - Station Oran</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-3 bg-amber-50 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-amber-800">
                  {t('2 retards cette semaine')}
                </h4>
                <p className="text-xs text-amber-600">Ahmed Boumediene - Station Alger</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-blue-800">
                  {t('Demande de congé urgente')}
                </h4>
                <p className="text-xs text-blue-600">Samira Haddad - Station Annaba</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Demandes et activité */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title={t('Demandes Récentes')}>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 border-b">
              <div>
                <p className="text-sm font-medium">{t('Demande de Congé')}</p>
                <p className="text-xs text-gray-500">Karim Benali - 10/05/2023</p>
              </div>
              <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                {t('En attente')}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 border-b">
              <div>
                <p className="text-sm font-medium">{t('Demande de Mutation')}</p>
                <p className="text-xs text-gray-500">Ahmed Boumediene - 08/05/2023</p>
              </div>
              <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                {t('Approuvée')}
              </span>
            </div>
            <div className="flex justify-between items-center p-3">
              <div>
                <p className="text-sm font-medium">{t('Demande de Congé')}</p>
                <p className="text-xs text-gray-500">Samira Haddad - 05/05/2023</p>
              </div>
              <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                {t('Refusée')}
              </span>
            </div>
          </div>
        </Card>

        <Card title={t('Activité Récente')}>
          <div className="space-y-3">
            <div className="flex items-center p-3 border-b">
              <div className="h-8 w-8 rounded-full bg-primary-600 flex items-center justify-center text-white mr-3">
                KB
              </div>
              <div>
                <p className="text-sm font-medium">
                  {t('Karim Benali a pointé son arrivée')}
                </p>
                <p className="text-xs text-gray-500">{t("Aujourd'hui à 07:58")}</p>
              </div>
            </div>
            <div className="flex items-center p-3 border-b">
              <div className="h-8 w-8 rounded-full bg-primary-600 flex items-center justify-center text-white mr-3">
                SH
              </div>
              <div>
                <p className="text-sm font-medium">
                  {t('Samira Haddad a pointé son arrivée')}
                </p>
                <p className="text-xs text-gray-500">{t("Aujourd'hui à 08:02")}</p>
              </div>
            </div>
            <div className="flex items-center p-3">
              <div className="h-8 w-8 rounded-full bg-primary-600 flex items-center justify-center text-white mr-3">
                AB
              </div>
              <div>
                <p className="text-sm font-medium">
                  {t('Ahmed Boumediene a pointé son arrivée')}
                </p>
                <p className="text-xs text-gray-500">{t("Aujourd'hui à 08:15")}</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
