import React, { useState, useEffect } from 'react';
import { SocialLink } from '../types';

interface SocialMediaManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  socialLinks: SocialLink[];
  onSave: (links: SocialLink[]) => void;
  accentColor: string;
}

export const SocialMediaManagerModal: React.FC<SocialMediaManagerModalProps> = ({
  isOpen,
  onClose,
  socialLinks,
  onSave,
  accentColor
}) => {
  const [localLinks, setLocalLinks] = useState<SocialLink[]>([]);
  const [selectedPlatform, setSelectedPlatform] = useState<SocialLink['platform']>('instagram');
  const [url, setUrl] = useState('');

  useEffect(() => {
    if (isOpen) {
      setLocalLinks([...socialLinks]);
      setUrl('');
    }
  }, [isOpen, socialLinks]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    const newLink: SocialLink = {
      id: `social-${Date.now()}`,
      platform: selectedPlatform,
      url: url.trim()
    };
    
    setLocalLinks([...localLinks, newLink]);
    setUrl('');
  };

  const handleDelete = (id: string) => {
    setLocalLinks(localLinks.filter(l => l.id !== id));
  };

  const handleSave = () => {
    onSave(localLinks);
    onClose();
  };

  const platforms = [
    { value: 'instagram', label: 'Instagram' },
    { value: 'facebook', label: 'Facebook' },
    { value: 'whatsapp', label: 'WhatsApp' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'twitter', label: 'Twitter (X)' },
    { value: 'pinterest', label: 'Pinterest' },
    { value: 'tiktok', label: 'TikTok' },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-bold text-gray-800">Redes Sociais</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 flex flex-col gap-6 overflow-y-auto">
          
          <form onSubmit={handleAdd} className="flex flex-col gap-3 bg-gray-50 p-4 rounded-xl border border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700">Adicionar Rede Social</h3>
            
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value as SocialLink['platform'])}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
            >
              {platforms.map(p => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>

            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Link (URL completa)"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
            
            <button
              type="submit"
              disabled={!url.trim()}
              className="w-full py-2 text-white font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              style={{ backgroundColor: accentColor }}
            >
              Adicionar
            </button>
          </form>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-gray-700">Redes Ativas</h3>
            {localLinks.length === 0 ? (
              <p className="text-gray-400 text-sm italic">Nenhuma rede social adicionada.</p>
            ) : (
              <ul className="space-y-2">
                {localLinks.map((item) => (
                    <li key={item.id} className="flex justify-between items-center p-3 bg-white border border-gray-100 rounded-lg shadow-sm">
                    <div className="flex items-center gap-2">
                        <span className="capitalize font-medium text-gray-800">{item.platform}</span>
                        <span className="text-xs text-gray-400 truncate max-w-[150px]">{item.url}</span>
                    </div>
                    <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                        title="Remover"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                    </button>
                    </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-2">
            <button
              onClick={handleSave}
              className="w-full py-3 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all"
              style={{ backgroundColor: accentColor }}
            >
              Salvar Alterações
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};