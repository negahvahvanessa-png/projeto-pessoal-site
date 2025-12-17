import React, { useState, useEffect } from 'react';
import { NewsletterConfig } from '../types';

interface NewsletterManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: NewsletterConfig;
  onSave: (config: NewsletterConfig) => void;
  accentColor: string;
}

export const NewsletterManagerModal: React.FC<NewsletterManagerModalProps> = ({
  isOpen,
  onClose,
  config,
  onSave,
  accentColor
}) => {
  const [formData, setFormData] = useState<NewsletterConfig>(config);

  useEffect(() => {
    if (isOpen) {
      setFormData(config);
    }
  }, [isOpen, config]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-bold text-gray-800">Editar Newsletter</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
            <input
              type="text"
              value={formData.headline}
              onChange={(e) => setFormData({...formData, headline: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Texto do Botão</label>
            <input
              type="text"
              value={formData.buttonText}
              onChange={(e) => setFormData({...formData, buttonText: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cor de Fundo</label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={formData.backgroundColor}
                  onChange={(e) => setFormData({...formData, backgroundColor: e.target.value})}
                  className="h-10 w-10 rounded border border-gray-300 cursor-pointer"
                />
                <span className="text-xs text-gray-500">{formData.backgroundColor}</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cor do Texto</label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={formData.textColor}
                  onChange={(e) => setFormData({...formData, textColor: e.target.value})}
                  className="h-10 w-10 rounded border border-gray-300 cursor-pointer"
                />
                <span className="text-xs text-gray-500">{formData.textColor}</span>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full py-3 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all"
              style={{ backgroundColor: accentColor }}
            >
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};