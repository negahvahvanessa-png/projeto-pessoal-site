import React, { useState, useEffect, useRef } from 'react';
import { Product } from '../types';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Product) => void;
  initialProduct?: Product | null;
  accentColor: string;
  categories?: string[];
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialProduct,
  accentColor,
  categories = []
}) => {
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 0,
    originalPrice: undefined,
    category: '',
    imageUrl: '',
    images: [],
    videoUrl: ''
  });
  
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveImageIndex(0);
      setDraggedIndex(null);
      if (initialProduct) {
        setFormData({ 
          ...initialProduct,
          // Ensure images array exists, fallback to imageUrl if necessary
          images: initialProduct.images && initialProduct.images.length > 0 
            ? initialProduct.images 
            : (initialProduct.imageUrl ? [initialProduct.imageUrl] : [])
        });
      } else {
        setFormData({
          name: '',
          description: '',
          price: 0,
          originalPrice: undefined,
          category: categories.length > 0 ? categories[0] : 'Geral',
          imageUrl: '',
          images: [],
          videoUrl: ''
        });
      }
    }
  }, [isOpen, initialProduct, categories]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      // Current images count
      const currentCount = formData.images?.length || 0;
      const remainingSlots = 5 - currentCount;
      
      if (remainingSlots <= 0) return;

      const filesToProcess = Array.from(files).slice(0, remainingSlots);
      
      filesToProcess.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData(prev => ({ 
            ...prev, 
            images: [...(prev.images || []), reader.result as string],
            // Update main imageUrl if it's the first one
            imageUrl: (!prev.images || prev.images.length === 0) ? (reader.result as string) : prev.imageUrl
          }));
        };
        // Explicit cast to Blob to handle TS inference issue with Array.from(FileList)
        reader.readAsDataURL(file as Blob);
      });
      
      // Clear input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Basic size check (limit to ~10MB for browser performance in this demo)
      if (file.size > 10 * 1024 * 1024) {
        alert("O vídeo deve ter no máximo 10MB.");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, videoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => {
      const newImages = [...(prev.images || [])];
      newImages.splice(index, 1);
      
      // Adjust active index if necessary
      if (activeImageIndex >= newImages.length) {
          setActiveImageIndex(Math.max(0, newImages.length - 1));
      }

      return {
        ...prev,
        images: newImages,
        // Update main imageUrl to the first of the remaining, or empty
        imageUrl: newImages.length > 0 ? newImages[0] : ''
      };
    });
  };

  const setAsCover = (index: number) => {
    setFormData(prev => {
        const images = [...(prev.images || [])];
        if (index <= 0 || index >= images.length) return prev;
        
        // Move image at index to 0
        const [selectedImage] = images.splice(index, 1);
        images.unshift(selectedImage);
        
        return {
            ...prev,
            images,
            imageUrl: images[0]
        };
    });
    setActiveImageIndex(0);
  };

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent<HTMLButtonElement>, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
    // Optional: could set a custom drag image here
  };

  const handleDragOver = (e: React.DragEvent<HTMLButtonElement>, index: number) => {
    e.preventDefault(); // Necessary to allow dropping
    if (draggedIndex === null) return;
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent<HTMLButtonElement>, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) return;

    const newImages = [...(formData.images || [])];
    const [movedItem] = newImages.splice(draggedIndex, 1);
    newImages.splice(dropIndex, 0, movedItem);

    // Calculate new active index to keep viewing the same image contextually
    let newActiveIndex = activeImageIndex;
    
    // If we moved the active image itself
    if (activeImageIndex === draggedIndex) {
        newActiveIndex = dropIndex;
    } else {
        // If we moved an item from BEFORE active to AFTER active -> active index decreases
        if (draggedIndex < activeImageIndex && dropIndex >= activeImageIndex) {
            newActiveIndex -= 1;
        }
        // If we moved an item from AFTER active to BEFORE active -> active index increases
        else if (draggedIndex > activeImageIndex && dropIndex <= activeImageIndex) {
            newActiveIndex += 1;
        }
    }

    setFormData(prev => ({
        ...prev,
        images: newImages,
        imageUrl: newImages[0] // Always sync cover with first image
    }));
    setActiveImageIndex(newActiveIndex);
    setDraggedIndex(null);
  };

  const removeVideo = () => {
    setFormData(prev => ({ ...prev, videoUrl: '' }));
  };

  const triggerImageUpload = () => {
    fileInputRef.current?.click();
  };

  const triggerVideoUpload = () => {
    videoInputRef.current?.click();
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || formData.price === undefined) return;

    // Ensure we have at least one image if possible, or placeholder
    const finalImages = formData.images && formData.images.length > 0 
      ? formData.images 
      : ['https://via.placeholder.com/400?text=Sem+Foto'];

    onSave({
      id: initialProduct?.id || Date.now().toString(),
      name: formData.name,
      description: formData.description || '',
      price: Number(formData.price),
      originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
      category: formData.category || 'Geral',
      imageUrl: finalImages[0], // Capa
      images: finalImages,
      videoUrl: formData.videoUrl
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-bold text-gray-800">
            {initialProduct ? 'Editar Produto' : 'Novo Produto'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          
          {/* Media Section: Carousel Editor */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
                <label className="block text-sm font-medium text-gray-700">Fotos do Produto (Máx 5)</label>
                <div className="flex gap-2 text-xs text-gray-500">
                    <span>Arraste para reordenar</span>
                    <span>•</span>
                    <span>{(formData.images?.length || 0)}/5 fotos</span>
                </div>
            </div>

            {(formData.images && formData.images.length > 0) ? (
                <div className="space-y-3">
                    {/* Main Preview */}
                    <div className="relative h-64 w-full bg-gray-50 rounded-lg overflow-hidden border border-gray-200 group">
                        <img 
                            src={formData.images[activeImageIndex]} 
                            alt={`Preview ${activeImageIndex}`} 
                            className="w-full h-full object-contain"
                        />
                        
                        {/* Overlay Controls */}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors pointer-events-none" />
                        
                        {/* Navigation Arrows */}
                        {formData.images.length > 1 && (
                            <>
                                <button 
                                    type="button"
                                    onClick={() => setActiveImageIndex(prev => (prev - 1 + formData.images!.length) % formData.images!.length)}
                                    className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white shadow-sm text-gray-700 pointer-events-auto opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                    </svg>
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => setActiveImageIndex(prev => (prev + 1) % formData.images!.length)}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white shadow-sm text-gray-700 pointer-events-auto opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>
                            </>
                        )}

                        {/* Top Actions */}
                        <div className="absolute top-2 right-2 flex gap-2 pointer-events-auto opacity-0 group-hover:opacity-100 transition-opacity">
                             <button
                                type="button"
                                onClick={() => removeImage(activeImageIndex)}
                                className="p-2 bg-red-500 text-white rounded-lg shadow-md hover:bg-red-600 transition-colors"
                                title="Excluir foto"
                             >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                   <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                             </button>
                        </div>

                        {/* Bottom Status/Actions */}
                        <div className="absolute bottom-3 left-0 right-0 flex justify-center pointer-events-auto">
                            {activeImageIndex === 0 ? (
                                <span className="px-3 py-1 bg-green-500/90 backdrop-blur-sm text-white text-xs font-bold rounded-full shadow-sm">
                                    Capa Principal
                                </span>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setAsCover(activeImageIndex)}
                                    className="px-3 py-1 bg-white/90 hover:bg-white text-gray-800 text-xs font-semibold rounded-full shadow-sm backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    Definir como Capa
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Thumbnails Strip - Draggable */}
                    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                        {formData.images.map((img, idx) => (
                            <button
                                key={idx}
                                type="button"
                                draggable
                                onDragStart={(e) => handleDragStart(e, idx)}
                                onDragOver={(e) => handleDragOver(e, idx)}
                                onDrop={(e) => handleDrop(e, idx)}
                                onClick={() => setActiveImageIndex(idx)}
                                className={`relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all cursor-move ${
                                    activeImageIndex === idx 
                                        ? 'border-blue-500 ring-1 ring-blue-500' 
                                        : 'border-gray-200 opacity-70 hover:opacity-100'
                                } ${draggedIndex === idx ? 'opacity-30' : ''}`}
                            >
                                <img src={img} alt="" className="w-full h-full object-cover pointer-events-none" />
                                {idx === 0 && (
                                    <div className="absolute bottom-0 left-0 right-0 bg-green-500 h-1" />
                                )}
                            </button>
                        ))}
                        
                        {(formData.images.length < 5) && (
                            <button
                                type="button"
                                onClick={triggerImageUpload}
                                className="w-16 h-16 flex-shrink-0 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center hover:border-blue-500 hover:bg-blue-50 text-gray-400 hover:text-blue-500 transition-all bg-gray-50"
                                title="Adicionar foto"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                <div 
                    onClick={triggerImageUpload}
                    className="w-full h-48 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors text-gray-400 hover:text-blue-500 gap-2 bg-gray-50"
                >
                    <div className="p-3 bg-white rounded-full shadow-sm">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <div className="text-center">
                        <span className="block text-sm font-medium text-gray-600">Clique para adicionar fotos</span>
                        <span className="block text-xs mt-1 text-gray-400">Arraste para reordenar ou defina a capa</span>
                    </div>
                </div>
            )}
            
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              accept="image/*" 
              multiple
              className="hidden" 
            />

            {/* Video Section */}
            <div className="mt-4 pt-4 border-t border-gray-100">
               <label className="block text-sm font-medium text-gray-700 mb-2">Vídeo Demonstrativo (Máx 1)</label>
               
               {formData.videoUrl ? (
                 <div className="relative rounded-lg overflow-hidden bg-gray-900 border border-gray-200 group">
                    <video src={formData.videoUrl} className="w-full h-40 object-contain" controls />
                    <button
                      type="button"
                      onClick={removeVideo}
                      className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-md text-xs shadow-md opacity-0 group-hover:opacity-100 transition-opacity font-medium"
                    >
                      Remover Vídeo
                    </button>
                 </div>
               ) : (
                 <div 
                    onClick={triggerVideoUpload}
                    className="w-full h-16 rounded-lg border border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors gap-2 text-gray-500 bg-gray-50"
                 >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm font-medium">Carregar Vídeo (MP4, WebM)</span>
                 </div>
               )}
               <input 
                  type="file" 
                  ref={videoInputRef} 
                  onChange={handleVideoUpload} 
                  accept="video/*" 
                  className="hidden" 
                />
            </div>
          </div>

          <div className="grid gap-4">
             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Produto</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
                  placeholder="Ex: Camiseta Básica"
                />
             </div>

             <div className="grid grid-cols-2 gap-4">
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Preço Original (De)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.originalPrice || ''}
                    onChange={e => setFormData({...formData, originalPrice: e.target.value ? parseFloat(e.target.value) : undefined})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
                    placeholder="R$ (Opcional)"
                  />
                  <span className="text-[10px] text-gray-500">Para mostrar desconto</span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Preço Atual (Por)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
                    placeholder="R$"
                  />
                </div>
             </div>

             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                <input
                  type="text"
                  list="categories"
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
                  placeholder="Selecione ou digite"
                />
                <datalist id="categories">
                  {categories.map(cat => (
                    <option key={cat} value={cat} />
                  ))}
                  {/* Fallbacks if empty */}
                  {categories.length === 0 && (
                    <>
                      <option value="Geral" />
                      <option value="Promoções" />
                    </>
                  )}
                </datalist>
             </div>

             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none transition-shadow"
                  placeholder="Detalhes do produto..."
                />
             </div>
          </div>

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 bg-white border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3 px-4 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-[0.98]"
              style={{ backgroundColor: accentColor }}
            >
              Salvar Produto
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};