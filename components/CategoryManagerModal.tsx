import React, { useState, useEffect } from 'react';

interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: string[];
  onSave: (categories: string[]) => void;
  accentColor: string;
}

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({
  isOpen,
  onClose,
  categories,
  onSave,
  accentColor
}) => {
  const [localCategories, setLocalCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState('');
  
  // States for editing
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState('');

  useEffect(() => {
    if (isOpen) {
      setLocalCategories([...categories]);
      setEditingIndex(null);
    }
  }, [isOpen, categories]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    
    if (localCategories.some(c => c.toLowerCase() === newCategory.trim().toLowerCase())) {
      alert('Esta categoria já existe!');
      return;
    }

    setLocalCategories([...localCategories, newCategory.trim()]);
    setNewCategory('');
  };

  const handleDelete = (index: number) => {
    if (window.confirm('Excluir esta categoria?')) {
      const updated = [...localCategories];
      updated.splice(index, 1);
      setLocalCategories(updated);
    }
  };

  const startEditing = (index: number) => {
    setEditingIndex(index);
    setEditingValue(localCategories[index]);
  };

  const saveEditing = (index: number) => {
    if (!editingValue.trim()) return;
    
    const updated = [...localCategories];
    updated[index] = editingValue.trim();
    setLocalCategories(updated);
    setEditingIndex(null);
    setEditingValue('');
  };

  const cancelEditing = () => {
    setEditingIndex(null);
    setEditingValue('');
  };

  const handleSave = () => {
    onSave(localCategories);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-bold text-gray-800">Gerenciar Categorias</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-blue-50 text-blue-800 p-3 rounded-lg text-sm mb-4">
            <p>O botão <strong>"Todos"</strong> é fixo. Edite ou adicione novas categorias abaixo.</p>
          </div>

          <form onSubmit={handleAdd} className="flex gap-2">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Nova categoria (ex: Papelaria)"
              className="flex-grow px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <button
              type="submit"
              disabled={!newCategory.trim()}
              className="px-4 py-2 text-white font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: accentColor }}
            >
              Adicionar
            </button>
          </form>

          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {localCategories.length === 0 ? (
              <p className="text-gray-500 text-center py-4">Nenhuma categoria personalizada.</p>
            ) : (
              localCategories.map((cat, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200 group">
                  
                  {editingIndex === index ? (
                    <div className="flex-grow flex gap-2 mr-2">
                      <input 
                        type="text" 
                        value={editingValue}
                        onChange={(e) => setEditingValue(e.target.value)}
                        className="flex-grow px-2 py-1 border border-blue-400 rounded outline-none text-sm"
                        autoFocus
                      />
                      <button onClick={() => saveEditing(index)} className="text-green-600 hover:bg-green-100 p-1 rounded">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </button>
                      <button onClick={cancelEditing} className="text-red-500 hover:bg-red-100 p-1 rounded">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="font-medium text-gray-700">{cat}</span>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button
                          onClick={() => startEditing(index)}
                          className="p-1.5 text-blue-500 hover:bg-blue-100 rounded-full transition-colors"
                          title="Editar nome"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(index)}
                          className="p-1.5 text-red-500 hover:bg-red-100 rounded-full transition-colors"
                          title="Excluir"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    </>
                  )}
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