import React, { memo, useState } from 'react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onBuyNow?: (product: Product) => void;
  accentColor: string;
  isEditMode?: boolean;
  onEdit?: (product: Product) => void;
  onDelete?: (id: string) => void;
}

type ZoomTheme = 'dark' | 'light' | 'gray';

export const ProductCard = memo(({ 
  product, 
  onAddToCart,
  onBuyNow,
  accentColor,
  isEditMode = false,
  onEdit,
  onDelete
}: ProductCardProps) => {
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isAdded, setIsAdded] = useState(false);
  const [zoomTheme, setZoomTheme] = useState<ZoomTheme>('dark');

  // Consolidated media list (Images + Video)
  const mediaItems = [
    ...(product.images || (product.imageUrl ? [product.imageUrl] : [])),
    ...(product.videoUrl ? [{ type: 'video', url: product.videoUrl }] : [])
  ];

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);
  };

  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPercentage = hasDiscount 
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100) 
    : 0;

  // Cover image logic
  const coverImage = product.images && product.images.length > 0 
    ? product.images[0] 
    : product.imageUrl;

  const handleNextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlideIndex((prev) => (prev + 1) % mediaItems.length);
  };

  const handlePrevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlideIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length);
  };

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isEditMode) return;
    
    onAddToCart(product);
    setIsAdded(true);
    
    // Reset state after animation
    setTimeout(() => {
      setIsAdded(false);
    }, 1500);
  };

  const handleBuyNowClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isEditMode || !onBuyNow) return;
    onBuyNow(product);
  };

  // Theme Configuration
  const themes = {
    dark: {
      bg: 'bg-zinc-950/98',
      text: 'text-white',
      subText: 'text-zinc-400',
      iconBtn: 'text-zinc-400 hover:text-white hover:bg-white/10',
      activeThumbBorder: 'border-blue-500 ring-2 ring-blue-500',
      inactiveThumb: 'opacity-50 hover:opacity-100',
      toolbarBg: 'bg-white/10 border border-white/10'
    },
    light: {
      bg: 'bg-white/98',
      text: 'text-gray-900',
      subText: 'text-gray-500',
      iconBtn: 'text-gray-600 hover:text-gray-900 hover:bg-black/5',
      activeThumbBorder: 'border-blue-500 ring-2 ring-blue-500',
      inactiveThumb: 'opacity-70 hover:opacity-100',
      toolbarBg: 'bg-black/5 border border-black/5'
    },
    gray: {
      bg: 'bg-gray-100/98',
      text: 'text-gray-900',
      subText: 'text-gray-600',
      iconBtn: 'text-gray-600 hover:text-gray-900 hover:bg-black/5',
      activeThumbBorder: 'border-gray-800 ring-2 ring-gray-800',
      inactiveThumb: 'opacity-70 hover:opacity-100',
      toolbarBg: 'bg-white border border-gray-200 shadow-sm'
    }
  };

  const currentTheme = themes[zoomTheme];

  return (
    <>
      <div className={`bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-300 flex flex-col h-full group ${isEditMode ? 'ring-2 ring-dashed ring-gray-300' : ''}`}>
        <div 
          className="relative h-48 overflow-hidden bg-gray-100 cursor-pointer"
          onClick={() => {
            if (!isEditMode) {
              setCurrentSlideIndex(0);
              setIsZoomOpen(true);
            }
          }}
        >
          <img 
            src={coverImage} 
            alt={product.name} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            loading="lazy"
          />
          
          <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-semibold text-gray-700 shadow-sm z-10">
            {product.category}
          </div>

          {/* Discount Badge */}
          {hasDiscount && (
             <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-md text-xs font-bold shadow-sm z-10">
               -{discountPercentage}%
             </div>
          )}

           {/* Multiple Media Indicator */}
           {mediaItems.length > 1 && (
            <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-md text-[10px] font-medium text-white shadow-sm flex items-center gap-1 z-10">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
              </svg>
              {mediaItems.length}
            </div>
           )}

          {/* Zoom Icon Button (Only in View Mode) */}
          {!isEditMode && !hasDiscount && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setCurrentSlideIndex(0);
                setIsZoomOpen(true);
              }}
              className="absolute top-2 right-2 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-sm text-gray-600 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white hover:text-blue-600 transform translate-y-2 group-hover:translate-y-0 z-10"
              title="Ver detalhes"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
              </svg>
            </button>
          )}

          {/* Admin Actions Overlay */}
          {isEditMode && (
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center gap-2 opacity-100 z-20">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit?.(product);
                }}
                className="p-3 bg-white rounded-full text-blue-600 hover:bg-blue-50 transition-colors shadow-lg"
                title="Editar"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2V5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete?.(product.id);
                }}
                className="p-3 bg-white rounded-full text-red-600 hover:bg-red-50 transition-colors shadow-lg"
                title="Excluir"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          )}
        </div>
        
        <div className="p-4 flex flex-col flex-grow">
          <div className="flex-grow">
            <h3 className="font-bold text-gray-800 text-lg leading-tight mb-1">{product.name}</h3>
            <p className="text-gray-500 text-sm mb-3 line-clamp-2">{product.description}</p>
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-50 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                {hasDiscount ? (
                  <>
                    <span className="text-xs text-gray-400 line-through font-medium">
                      De {formatPrice(product.originalPrice!)}
                    </span>
                    <span className="text-xl font-bold text-red-600 leading-none">
                      Por {formatPrice(product.price)}
                    </span>
                  </>
                ) : (
                  <span className="text-xl font-bold text-gray-900">
                    {formatPrice(product.price)}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleAddToCartClick}
                disabled={isEditMode}
                className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-300 active:scale-95 flex items-center justify-center gap-1.5 border border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 ${isEditMode ? 'opacity-50 cursor-not-allowed' : ''}`}
                title="Adicionar ao carrinho"
              >
                {isEditMode ? '...' : isAdded ? (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-600 animate-bounce" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span className="text-green-700">Adicionado</span>
                  </>
                ) : 'Adicionar'}
              </button>

              <button
                onClick={handleBuyNowClick}
                disabled={isEditMode}
                className={`px-3 py-2 rounded-lg text-xs font-bold text-white transition-all duration-300 active:scale-95 shadow-md hover:shadow-lg flex items-center justify-center gap-1 ${isEditMode ? 'opacity-50 cursor-not-allowed' : ''}`}
                style={{ backgroundColor: accentColor }}
                title="Comprar imediatamente"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                Comprar agora
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Gallery/Zoom Modal */}
      {isZoomOpen && !isEditMode && (
        <div 
          className={`fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md p-4 transition-all duration-300 ${currentTheme.bg}`}
          onClick={() => setIsZoomOpen(false)}
        >
          <div 
            className="relative w-full max-w-5xl h-full flex flex-col items-center justify-center" 
            onClick={e => e.stopPropagation()}
          >
            {/* Top Bar: Close & Background Toggles */}
            <div className={`absolute top-4 left-4 right-4 flex justify-between items-center z-50 px-4 py-2.5 rounded-full ${currentTheme.toolbarBg} backdrop-blur-sm transition-colors shadow-sm`}>
               {/* Background Selector */}
               <div className="flex gap-2 p-0.5">
                  <button 
                    onClick={() => setZoomTheme('dark')}
                    className={`w-6 h-6 rounded-full border-2 transition-all ${zoomTheme === 'dark' ? 'border-white scale-110 shadow-sm' : 'border-transparent opacity-40 hover:opacity-100'}`}
                    style={{ backgroundColor: '#09090b' }}
                    title="Fundo Escuro"
                  />
                   <button 
                    onClick={() => setZoomTheme('gray')}
                    className={`w-6 h-6 rounded-full border-2 transition-all ${zoomTheme === 'gray' ? 'border-gray-500 scale-110 shadow-sm' : 'border-transparent opacity-40 hover:opacity-100'}`}
                    style={{ backgroundColor: '#f3f4f6' }}
                    title="Fundo Cinza"
                  />
                  <button 
                    onClick={() => setZoomTheme('light')}
                    className={`w-6 h-6 rounded-full border-2 transition-all ${zoomTheme === 'light' ? 'border-gray-900 scale-110 shadow-sm' : 'border-transparent opacity-40 hover:opacity-100'}`}
                    style={{ backgroundColor: '#ffffff' }}
                    title="Fundo Claro"
                  />
               </div>

               {/* Close Button - Enhanced */}
               <button 
                onClick={() => setIsZoomOpen(false)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-semibold transition-all ${currentTheme.iconBtn} hover:bg-black/5 active:scale-95`}
                title="Fechar (Esc)"
              >
                <span className="hidden sm:inline text-sm uppercase tracking-wide">Voltar</span>
                <div className={`p-1 rounded-full ${zoomTheme === 'dark' ? 'bg-white/10' : 'bg-black/5'}`}>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
              </button>
            </div>
            
            {/* Main Content Area */}
            <div className="flex-grow w-full flex items-center justify-center relative px-4 md:px-12 mt-12 md:mt-0">
               
               {/* Nav Prev */}
               {mediaItems.length > 1 && (
                 <button 
                   onClick={handlePrevSlide}
                   className={`absolute left-0 p-3 rounded-full transition-transform hover:scale-110 ${currentTheme.iconBtn}`}
                 >
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 md:h-10 md:w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                   </svg>
                 </button>
               )}

               {/* Media Display */}
               <div className="max-h-[60vh] md:max-h-[70vh] w-full flex items-center justify-center p-4">
                  {typeof mediaItems[currentSlideIndex] === 'object' ? (
                     // It's a video object { type: 'video', url: ... }
                     <video 
                       src={(mediaItems[currentSlideIndex] as any).url} 
                       controls 
                       autoPlay 
                       className="max-h-full max-w-full rounded-lg shadow-2xl"
                     />
                  ) : (
                     // It's an image string
                     <img 
                       src={mediaItems[currentSlideIndex] as string} 
                       alt={product.name}
                       className="max-h-full max-w-full object-contain rounded-lg shadow-2xl animate-fadeIn"
                     />
                  )}
               </div>

               {/* Nav Next */}
               {mediaItems.length > 1 && (
                 <button 
                   onClick={handleNextSlide}
                   className={`absolute right-0 p-3 rounded-full transition-transform hover:scale-110 ${currentTheme.iconBtn}`}
                 >
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 md:h-10 md:w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                   </svg>
                 </button>
               )}
            </div>
            
            {/* Thumbnails */}
            {mediaItems.length > 1 && (
              <div className="mt-4 flex gap-2 overflow-x-auto max-w-full pb-2 px-4 no-scrollbar justify-center">
                {mediaItems.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentSlideIndex(idx)}
                    className={`relative w-14 h-14 flex-shrink-0 rounded-md overflow-hidden border-2 transition-all ${
                      currentSlideIndex === idx ? `${currentTheme.activeThumbBorder} scale-110 shadow-md` : `border-transparent ${currentTheme.inactiveThumb}`
                    }`}
                  >
                    {typeof item === 'object' ? (
                      <div className="w-full h-full bg-gray-900 flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                    ) : (
                      <img src={item as string} alt="" className="w-full h-full object-cover" />
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Info */}
            <div className="mt-4 text-center px-4 mb-4">
              <h3 className={`font-bold text-xl md:text-2xl ${currentTheme.text}`}>{product.name}</h3>
              <p className={`text-sm mt-2 max-w-2xl mx-auto leading-relaxed ${currentTheme.subText}`}>{product.description}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
});

ProductCard.displayName = 'ProductCard';