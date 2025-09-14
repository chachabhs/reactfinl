import React from 'react';
import GradientText from '../ui/GradientText';

const Footer: React.FC = () => {
  return (
    <footer className="w-full py-4 px-6 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 flex flex-col md:flex-row items-center justify-between animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center space-y-2 md:space-y-0 md:space-x-6">
        <div className="flex items-center space-x-2">
          <GradientText className="font-semibold text-base animate-gradient" colors={["#FFCC00", "#FF6600", "#FFCC00"]}>
            NAFTAL
          </GradientText>
          <span className="text-gray-500 text-sm ml-2">© {new Date().getFullYear()} Naftal. Tous droits réservés.</span>
        </div>
        <div className="text-xs text-gray-500 mt-2 md:mt-0">
          <div><span className="font-semibold">Siège Direction Générale :</span> Route des dunes Chéraga BP 73, Alger.</div>
          <div><span className="font-semibold">Téléphone :</span> +213 21 38 13 13</div>
          <div><span className="font-semibold">Fax :</span> +213 21 38 19 19</div>
          <div><span className="font-semibold">Email :</span> <a href="mailto:webmaster@naftal.dz" className="hover:underline text-primary-600">webmaster@naftal.dz</a></div>
        </div>
      </div>
      <div className="mt-4 md:mt-0">
        <a
          href="https://www.naftal.dz/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary-600 hover:underline text-sm font-medium"
        >
          Site officiel
        </a>
      </div>
    </footer>
  );
};

export default Footer; 