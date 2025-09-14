import React from 'react';
import Card from '../ui/Card';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: {
    value: string | number;
    positive: boolean;
  };
  icon: React.ReactNode;
  iconBgColor?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  icon,
  iconBgColor = 'bg-primary-100',
}) => {
  return (
    <Card className="h-full">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-1 text-2xl font-semibold">{value}</p>
          
          {change && (
            <div className="mt-1 flex items-center">
              <div
                className={`text-xs font-medium ${
                  change.positive ? 'text-green-600' : 'text-red-600'
                }`}
              >
                <span>{change.positive ? '+' : ''}{change.value}</span>
              </div>
              <span className="text-xs text-gray-500 ml-1">vs précédent</span>
            </div>
          )}
        </div>
        
        <div className={`p-2 rounded-lg ${iconBgColor}`}>
          {icon}
        </div>
      </div>
    </Card>
  );
};

export default StatCard;