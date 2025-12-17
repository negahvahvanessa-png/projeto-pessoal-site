import React, { useState } from 'react';
import { User } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: User) => void;
  accentColor: string;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLogin,
  accentColor
}) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simulate API call and validation
    if (!email || !password || (isRegistering && !name)) {
      alert("Por favor, preencha todos os campos.");
      return;
    }

    // Mock User
    const user: User = {
      name: isRegistering ? name : email.split('@')[0], // Extract name from email if logging in without name
      email: email
    };

    onLogin(user);
    onClose();
    
    // Reset form
    setName('');
    setEmail('');
    setPassword('');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col transform transition-all scale-100"
        onClick={e => e.stopPropagation()}
      >
        {/* Header Tabs */}
        <div className="flex border-b border-gray-100">
          <button 
            className={`flex-1 py-4 font-bold text-sm uppercase tracking-wide transition-colors ${!isRegistering ? 'text-gray-900 bg-white' : 'text-gray-400 bg-gray-50 hover:bg-gray-100'}`}
            onClick={() => setIsRegistering(false)}
          >
            Entrar
          </button>
          <button 
            className={`flex-1 py-4 font-bold text-sm uppercase tracking-wide transition-colors ${isRegistering ? 'text-gray-900 bg-white' : 'text-gray-400 bg-gray-50 hover:bg-gray-100'}`}
            onClick={() => setIsRegistering(true)}
          >
            Cadastrar
          </button>
        </div>

        <div className="p-8">
          <h2 className="text-2xl font-extrabold text-gray-800 mb-2">
            {isRegistering ? 'Criar Conta' : 'Bem-vindo de volta!'}
          </h2>
          <p className="text-gray-500 text-sm mb-6">
            {isRegistering 
              ? 'Preencha seus dados para começar a comprar.' 
              : 'Entre para acessar seus pedidos e favoritos.'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegistering && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-opacity-50 outline-none transition-all"
                  style={{ '--tw-ring-color': accentColor } as any}
                  placeholder="Seu nome"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-opacity-50 outline-none transition-all"
                style={{ '--tw-ring-color': accentColor } as any}
                placeholder="seu@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-opacity-50 outline-none transition-all"
                style={{ '--tw-ring-color': accentColor } as any}
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all active:scale-[0.98] mt-4"
              style={{ backgroundColor: accentColor }}
            >
              {isRegistering ? 'Cadastrar' : 'Entrar'}
            </button>
          </form>
        </div>

        <div className="bg-gray-50 px-8 py-4 text-center border-t border-gray-100">
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-sm font-medium"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};