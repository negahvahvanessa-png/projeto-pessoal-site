import React, { useRef } from 'react';
import { AboutSectionData } from '../types';

interface AboutSectionProps {
  data: AboutSectionData;
  isEditMode: boolean;
  onUpdate: (data: AboutSectionData) => void;
  accentColor: string;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ 
  data, 
  isEditMode, 
  onUpdate,
  accentColor 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdate({ ...data, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (field: keyof AboutSectionData, value: string) => {
    onUpdate({ ...data, [field]: value });
  };

  return (
    <div className="w-full bg-gradient-to-b from-white to-gray-50 py-16 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative flex flex-col md:flex-row items-center gap-8 md:gap-16">
          
          {/* Image Section */}
          <div className="relative flex-shrink-0 group">
             <div 
               onClick={() => isEditMode && fileInputRef.current?.click()}
               className={`w-48 h-48 md:w-64 md:h-64 rounded-full overflow-hidden border-4 bg-white shadow-xl relative z-10 transition-transform ${isEditMode ? 'cursor-pointer hover:opacity-90' : ''}`}
               style={{ borderColor: accentColor }}
             >
                {data.imageUrl ? (
                  <img 
                    src={data.imageUrl} 
                    alt="Quem sou eu" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
                
                {isEditMode && (
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-white text-xs font-bold uppercase tracking-wide bg-black/50 px-3 py-1 rounded-full">Alterar Foto</span>
                  </div>
                )}
             </div>
             
             {/* Decorative blob behind image */}
             <div className="absolute top-4 -left-4 w-full h-full rounded-full bg-gray-200 opacity-50 blur-xl transform scale-110 -z-0"></div>
             
             <input 
               type="file" 
               ref={fileInputRef} 
               onChange={handleImageUpload} 
               className="hidden" 
               accept="image/*"
             />
          </div>

          {/* Text Section */}
          <div className="flex-grow text-center md:text-left max-w-2xl relative">
             {/* Decorative Quote Mark */}
             <span className="absolute -top-8 -left-8 text-8xl text-gray-200 opacity-50 font-serif leading-none select-none z-0">
               &ldquo;
             </span>

             <div className="relative z-10">
               {isEditMode ? (
                 <input
                   type="text"
                   value={data.title}
                   onChange={(e) => handleChange('title', e.target.value)}
                   className="w-full text-3xl md:text-4xl font-bold text-gray-800 mb-6 bg-transparent border-b-2 border-dashed border-gray-300 focus:border-blue-500 outline-none placeholder-gray-300"
                   placeholder="Título (Ex: Olá! Sou a Maria)"
                   style={{ fontFamily: 'Inter, sans-serif' }} // Ensuring font consistency
                 />
               ) : (
                 <h2 className="text-3xl md:text-4xl font-extrabold text-gray-800 mb-6 tracking-tight">
                   {data.title}
                 </h2>
               )}
               
               {isEditMode ? (
                 <textarea
                   value={data.description}
                   onChange={(e) => handleChange('description', e.target.value)}
                   rows={6}
                   className="w-full text-lg text-gray-600 leading-relaxed bg-transparent border-2 border-dashed border-gray-300 rounded-lg p-4 focus:border-blue-500 outline-none resize-y placeholder-gray-300"
                   placeholder="Escreva um pouco sobre você e sua loja..."
                 />
               ) : (
                 <div className="text-lg text-gray-600 leading-relaxed space-y-4 whitespace-pre-wrap">
                    {data.description}
                 </div>
               )}
               
               {/* Signature Line Decor */}
               <div className="mt-8 flex justify-center md:justify-start">
                  <div className="h-1 w-20 rounded-full" style={{ backgroundColor: accentColor }}></div>
               </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};