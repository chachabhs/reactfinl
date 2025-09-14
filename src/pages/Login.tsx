import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { User, Lock } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuthStore } from '../store/auth';

const Login: React.FC = () => {
  const { user, login, isLoading, error } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await login(email, password);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-login-gradient">
      <div className="max-w-md w-full mx-auto">
        <div className="bg-white py-8 px-6 shadow-lg rounded-lg">
          <div className="flex justify-center mb-6">
            <div className="p-3 rounded-full bg-primary-100">
              <img src="/LogoNAFTAL.svg" alt="Logo" className="h-20 w-40 object-contain" />
            </div>
          </div>

          <p className="text-center text-gray-600 mb-6" style={{ fontFamily: 'Poppins' }}>
            Gestion du Personnel des Stations-Service
          </p>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              type="email"
              label="Email"
              placeholder="Entrer votre email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<User className="h-6 w-6 text-gray-400" />}
              required
              className="text-lg px-5 py-4 placeholder-poppins text-zinc-600 ring-1 ring-zinc-400 focus:ring-2 focus:ring-[#F0B518] outline-none duration-300 placeholder:text-zinc-600 placeholder:opacity-50 rounded-full shadow-md focus:shadow-lg focus:shadow-[#F0B518]"
            />

            <Input
              type="password"
              label="Mot de passe"
              placeholder="Entrer votre mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<Lock className="h-6 w-6 text-gray-400" />}
              required
              className="text-lg px-5 py-4 placeholder-poppins text-zinc-600 ring-1 ring-[#002366] focus:ring-2 focus:ring-[#002366] outline-none duration-300 placeholder:text-zinc-600 placeholder:opacity-50 rounded-full shadow-md focus:shadow-lg focus:shadow-[#002366]"
            />

            <div className="mt-6">
              <Button
                type="submit"
                className="w-full bg-[#F0B518] text-[#002366] hover:bg-[#002366] hover:text-[#F0B518] font-poppins py-3 px-6 rounded-full shadow-md transition duration-300 ease-in-out text-lg mx-auto block"
                isLoading={isLoading}
              >
                Se connecter
              </Button>
            </div>
          </form>

          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              Identifiants de démo:
            </p>
            <p className="text-xs text-gray-500">
              chef_station@naftal.com / password123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;