import React, { useState, useEffect } from 'react';
import { FooterLink } from '../types';

interface FooterLinkManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  links: FooterLink[];
  onSave: (links: FooterLink[]) => void;
  accentColor: string;
}

export const FooterLinkManagerModal: React.FC<FooterLinkManagerModalProps> = ({
  isOpen,
  onClose,
  title,
  links,
  onSave,
  accentColor
}) => {
  const [localLinks, setLocalLinks] = useState<FooterLink[]>([]);
  
  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formLabel, setFormLabel] = useState('');
  const [formUrl, setFormUrl] = useState('#');
  const [formContent, setFormContent] = useState('');

  useEffect(() => {
    if (isOpen) {
      setLocalLinks([...links]);
      resetForm();
    }
  }, [isOpen, links]);

  const resetForm = () => {
    setEditingId(null);
    setFormLabel('');
    setFormUrl('#');
    setFormContent('');
  };

  const handleEditClick = (link: FooterLink) => {
    setEditingId(link.id);
    setFormLabel(link.label);
    setFormUrl(link.url);
    setFormContent(link.content || '');
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formLabel.trim()) return;

    const newItem: FooterLink = {
      id: editingId || `link-${Date.now()}`,
      label: formLabel.trim(),
      url: formUrl.trim() || '#',
      content: formContent.trim()
    };
    
    if (editingId) {
      setLocalLinks(localLinks.map(l => l.id === editingId ? newItem : l));
    } else {
      setLocalLinks([...localLinks, newItem]);
    }
    
    resetForm();
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Tem certeza que deseja remover este item?")) {
        setLocalLinks(localLinks.filter(l => l.id !== id));
        if (editingId === id) resetForm();
    }
  };

  const handleSaveAll = () => {
    onSave(localLinks);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-bold text-gray-800">Gerenciar: {title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex flex-col md:flex-row h-full overflow-hidden">
            {/* Sidebar List */}
            <div className="w-full md:w-1/3 border-r border-gray-100 bg-gray-50 overflow-y-auto p-4 max-h-[200px] md:max-h-full">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold text-gray-700">Itens do Menu</h3>
                    <button 
                        onClick={resetForm}
                        className="text-xs bg-white border border-gray-200 px-2 py-1 rounded hover:bg-gray-100"
                    >
                        + Novo
                    </button>
                </div>
                
                {localLinks.length === 0 ? (
                    <p className="text-gray-400 text-xs italic text-center">Nenhum item cadastrado.</p>
                ) : (
                    <ul className="space-y-2">
                        {localLinks.map((item) => (
                            <li 
                                key={item.id} 
                                className={`flex justify-between items-center p-3 rounded-lg border cursor-pointer transition-all ${editingId === item.id ? 'bg-white border-blue-500 shadow-sm' : 'bg-white border-gray-200 hover:border-gray-300'}`}
                                onClick={() => handleEditClick(item)}
                            >
                                <span className="font-medium text-sm text-gray-800 truncate">{item.label}</span>
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                                    className="p-1 text-gray-400 hover:text-red-500 rounded-full transition-colors"
                                    title="Remover"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* Editor Area */}
            <div className="w-full md:w-2/3 p-6 overflow-y-auto">
                <form onSubmit={handleSaveItem} className="flex flex-col gap-4">
                    <h3 className="text-lg font-bold text-gray-800">
                        {editingId ? 'Editar Item' : 'Novo Item'}
                    </h3>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Link</label>
                        <input
                            type="text"
                            value={formLabel}
                            onChange={(e) => setFormLabel(e.target.value)}
                            placeholder="Ex: Sobre a Loja"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Descrição / Conteúdo
                            <span className="text-xs font-normal text-gray-500 ml-1">(O que aparece ao clicar)</span>
                        </label>
                        <textarea
                            value={formContent}
                            onChange={(e) => setFormContent(e.target.value)}
                            placeholder="Escreva aqui o texto explicativo (ex: Nossa loja foi fundada em...)"
                            rows={6}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow resize-none"
                        />
                    </div>

                    <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">
                            Link Externo (Opcional)
                            <span className="text-xs font-normal text-gray-500 ml-1">(Só funciona se a descrição estiver vazia)</span>
                        </label>
                        <input
                            type="text"
                            value={formUrl}
                            onChange={(e) => setFormUrl(e.target.value)}
                            placeholder="https://..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-gray-50"
                        />
                    </div>

                    <div className="pt-2 flex justify-end gap-2">
                        {editingId && (
                            <button
                                type="button"
                                onClick={resetForm}
                                className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
                            >
                                Cancelar
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={!formLabel.trim()}
                            className="px-6 py-2 text-white font-bold rounded-lg shadow-sm disabled:opacity-50"
                            style={{ backgroundColor: accentColor }}
                        >
                            {editingId ? 'Atualizar Item' : 'Adicionar Item'}
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end">
             <button
              onClick={handleSaveAll}
              className="w-full md:w-auto px-8 py-3 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all"
              style={{ backgroundColor: accentColor }}
            >
              Concluir Edição
            </button>
        </div>
      </div>
    </div>
  );
};