import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  onClick?: () => void; // 👈 Ajout de onClick
}

const Card: React.FC<CardProps> = ({ children, className = '', title, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white dark:bg-gray-900 rounded-lg shadow-md overflow-hidden transition-all hover:shadow-lg ${className} ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      {title && (
        <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          <h3 className="text-lg font-medium text-gray-800 dark:text-gray-100">{title}</h3>
        </div>
      )}
      <div className="p-4">{children}</div>
    </div>
  );
};

export default Card;
