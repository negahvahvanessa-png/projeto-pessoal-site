import React, { useState, useEffect, useRef } from 'react';
import { Banner } from '../types';

interface BannerManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  banners: Banner[];
  onSave: (banners: Banner[]) => void;
  accentColor: string;
}

export const BannerManagerModal: React.FC<BannerManagerModalProps> = ({
  isOpen,
  onClose,
  banners,
  onSave,
  accentColor
}) => {
  const [localBanners, setLocalBanners] = useState<Banner[]>([]);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setLocalBanners(banners);
      setEditingBanner(null);
      setIsFormOpen(false);
    }
  }, [isOpen, banners]);

  const handleAddNew = () => {
    setEditingBanner({
      id: `new-${Date.now()}`,
      headline: '',
      subheadline: '',
      imageKeyword: '',
      imageUrl: ''
    });
    setIsFormOpen(true);
  };

  const handleEdit = (banner: Banner) => {
    setEditingBanner({ ...banner });
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Excluir este banner?')) {
      const updated = localBanners.filter(b => b.id !== id);
      setLocalBanners(updated);
      onSave(updated);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingBanner) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditingBanner({
          ...editingBanner,
          imageUrl: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFormSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBanner) return;

    let updatedBanners;
    const exists = localBanners.find(b => b.id === editingBanner.id);

    if (exists) {
      updatedBanners = localBanners.map(b => b.id === editingBanner.id ? editingBanner : b);
    } else {
      updatedBanners = [...localBanners, editingBanner];
    }

    setLocalBanners(updatedBanners);
    onSave(updatedBanners);
    setIsFormOpen(false);
    setEditingBanner(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-bold text-gray-800">
            {isFormOpen ? (editingBanner?.headline ? 'Editar Banner' : 'Novo Banner') : 'Gerenciar Banners'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-6">
          {isFormOpen && editingBanner ? (
            <form onSubmit={handleFormSave} className="space-y-6">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Banner Image Preview / Upload */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Imagem do Banner</label>
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="relative h-48 w-full bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl overflow-hidden flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-all group"
                    >
                      {editingBanner.imageUrl ? (
                        <>
                          <img src={editingBanner.imageUrl} alt="Banner" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <span className="bg-white text-gray-800 text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">Trocar Foto</span>
                          </div>
                        </>
                      ) : (
                        <div className="text-center text-gray-400 p-4">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span className="text-sm font-medium">Clique para subir uma foto</span>
                        </div>
                      )}
                    </div>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleImageUpload} 
                      accept="image/*" 
                      className="hidden" 
                    />
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Título do Banner</label>
                      <input
                        type="text"
                        value={editingBanner.headline}
                        onChange={e => setEditingBanner({...editingBanner, headline: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Ex: Ofertas de Verão"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Subtítulo / Descrição Curta</label>
                      <textarea
                        rows={3}
                        value={editingBanner.subheadline}
                        onChange={e => setEditingBanner({...editingBanner, subheadline: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        placeholder="Ex: Descontos de até 50% em toda a loja."
                      />
                    </div>
                  </div>
               </div>

               <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Link / URL da Imagem (Opcional)</label>
                <input
                  type="text"
                  value={editingBanner.imageUrl || ''}
                  onChange={e => setEditingBanner({...editingBanner, imageUrl: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://exemplo.com/imagem.jpg"
                />
                <p className="text-[10px] text-gray-400 mt-1">Você pode fazer o upload acima ou colar um link direto aqui.</p>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all"
                  style={{ backgroundColor: accentColor }}
                >
                  Salvar Banner
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              {localBanners.map((banner, index) => (
                <div key={banner.id} className="flex items-center gap-4 p-4 border border-gray-200 rounded-2xl bg-gray-50 group hover:border-gray-300 transition-colors">
                  <div className="w-20 h-14 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0 shadow-sm">
                     <img 
                       src={banner.imageUrl || `https://picsum.photos/seed/banner_${banner.imageKeyword || 'default'}_${index}/200/100`}
                       alt=""
                       className="w-full h-full object-cover"
                     />
                  </div>
                  <div className="flex-grow min-w-0">
                    <h4 className="font-bold text-gray-800 truncate">{banner.headline || 'Banner sem título'}</h4>
                    <p className="text-xs text-gray-500 truncate">{banner.subheadline}</p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEdit(banner)}
                      className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors"
                      title="Editar"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(banner.id)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-full transition-colors"
                      title="Excluir"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
              
              <button
                onClick={handleAddNew}
                className="w-full py-6 border-2 border-dashed border-gray-300 rounded-2xl text-gray-500 font-bold hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 transition-all flex flex-col items-center justify-center gap-2"
              >
                <div className="p-2 bg-gray-100 rounded-full group-hover:bg-blue-100 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                Adicionar Novo Banner
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};