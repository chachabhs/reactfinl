import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Card from '../ui/Card';
import { useTranslation } from 'react-i18next';

// Mock data
const data = [
  { day: 'Lun', present: 25, absent: 3, late: 2 },
  { day: 'Mar', present: 28, absent: 1, late: 1 },
  { day: 'Mer', present: 26, absent: 2, late: 2 },
  { day: 'Jeu', present: 24, absent: 4, late: 2 },
  { day: 'Ven', present: 27, absent: 2, late: 1 },
  { day: 'Sam', present: 24, absent: 3, late: 3 },
  { day: 'Dim', present: 22, absent: 5, late: 3 },
];

const AttendanceChart: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Card className="h-full" title={t('Présence hebdomadaire')}>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
            barSize={20}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip 
              formatter={(value, name) => {
                const labels = {
                  present: 'Présents',
                  absent: 'Absents',
                  late: 'En retard'
                };
                return [value, labels[name as keyof typeof labels]];
              }}
            />
            <Bar dataKey="present" stackId="a" fill="#4050cc" radius={[4, 4, 0, 0]} />
            <Bar dataKey="absent" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
            <Bar dataKey="late" stackId="a" fill="#f59e0b" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default AttendanceChart;