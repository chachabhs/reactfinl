import FuzzyText from '../components/ui/FuzzyText';
// import { useTranslation } from 'react-i18next';

const NotFound = () => (
  <div className="flex justify-center items-center min-h-screen bg-black">
    <FuzzyText fontSize="8vw" color="#fff" baseIntensity={0.2} hoverIntensity={0.5}>
      404 
      Page non trouvée
    </FuzzyText>
  </div>
);

export default NotFound;