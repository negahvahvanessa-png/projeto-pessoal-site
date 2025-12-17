import React, { useState, useEffect } from 'react';
import { Highlight } from '../types';

interface HighlightManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  highlights: Highlight[];
  onSave: (highlights: Highlight[]) => void;
  accentColor: string;
}

export const HighlightManagerModal: React.FC<HighlightManagerModalProps> = ({
  isOpen,
  onClose,
  highlights,
  onSave,
  accentColor
}) => {
  const [localHighlights, setLocalHighlights] = useState<Highlight[]>([]);
  const [newLabel, setNewLabel] = useState('');

  useEffect(() => {
    if (isOpen) {
      setLocalHighlights([...highlights]);
    }
  }, [isOpen, highlights]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;

    const newItem: Highlight = {
      id: `hl-${Date.now()}`,
      label: newLabel.trim()
    };
    
    setLocalHighlights([...localHighlights, newItem]);
    setNewLabel('');
  };

  const handleDelete = (id: string) => {
    setLocalHighlights(localHighlights.filter(h => h.id !== id));
  };

  const handleSave = () => {
    onSave(localHighlights);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-bold text-gray-800">Gerenciar Destaques</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-6">
          
          <form onSubmit={handleAdd} className="flex gap-2">
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Novo destaque (ex: Verão)"
              className="flex-grow px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <button
              type="submit"
              disabled={!newLabel.trim()}
              className="px-4 py-2 text-white font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: accentColor }}
            >
              Adicionar
            </button>
          </form>

          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {localHighlights.length === 0 ? (
              <p className="text-gray-500 text-center py-4">Nenhum destaque cadastrado.</p>
            ) : (
              localHighlights.map((item) => (
                <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="font-medium text-gray-700">{item.label}</span>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 text-red-500 hover:bg-red-100 rounded-full transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              ))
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