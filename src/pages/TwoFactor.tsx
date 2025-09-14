import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/auth';

const TwoFactor: React.FC = () => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Récupère le token temporaire (à adapter selon ton store ou localStorage)
  const userId = Number(localStorage.getItem('userId'));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await authService.verify2fa(userId, code);
      // Si succès, redirige vers le dashboard ou la page d'accueil
      navigate('/');
    } catch (err) {
      if (err && typeof err === 'object' && 'response' in err) {
        // @ts-expect-error: accès dynamique à err.response pour extraire le message d'erreur de l'API
        setError(err.response?.data?.message || 'Code invalide.');
      } else {
        setError('Code invalide.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded shadow-md w-full max-w-sm">
        <h2 className="text-2xl font-bold mb-4 text-center">Vérification 2FA</h2>
        <p className="mb-4 text-gray-600 text-center">Veuillez entrer le code de vérification à 6 chiffres.</p>
        <input
          type="text"
          value={code}
          onChange={e => setCode(e.target.value)}
          maxLength={6}
          className="w-full px-4 py-2 border rounded mb-4 focus:outline-none focus:ring"
          placeholder="Code 2FA"
          required
        />
        {error && <div className="text-red-500 mb-2 text-center">{error}</div>}
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
          disabled={loading}
        >
          {loading ? 'Vérification...' : 'Valider'}
        </button>
      </form>
    </div>
  );
};

export default TwoFactor; 