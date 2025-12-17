import React, { useState } from 'react';
import { NewsletterConfig } from '../types';

interface NewsletterSectionProps {
  config: NewsletterConfig;
  isEditMode: boolean;
  onEdit: () => void;
}

export const NewsletterSection: React.FC<NewsletterSectionProps> = ({ 
  config, 
  isEditMode,
  onEdit
}) => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'success'>('idle');

  // Default values fallback
  const headline = config?.headline || "Seja o primeiro a saber!";
  const description = config?.description || "Imagine receber as melhores ofertas e novidades diretamente por email. Bom, né? Cadastre-se gratuitamente.";
  const btnText = config?.buttonText || "Assinar";
  const bg = config?.backgroundColor || "#5BC0DE";
  const text = config?.textColor || "#1F6278";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus('success');
    setTimeout(() => {
        setEmail('');
        setStatus('idle');
    }, 3000);
  };

  return (
    <div 
      className="w-full relative overflow-hidden py-16 px-4 border-t border-b border-black/5 group"
      style={{ backgroundColor: bg }}
    >
      {/* Edit Overlay */}
      {isEditMode && (
        <div className="absolute top-4 right-4 z-20">
          <button 
            onClick={onEdit}
            className="flex items-center gap-2 px-4 py-2 bg-white text-gray-800 rounded-full shadow-lg hover:bg-gray-50 transition-all font-bold text-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            Editar Newsletter
          </button>
        </div>
      )}

      {/* Abstract Background Pattern - Mimicking bamboo/nature feel - Color adapted to be darker/lighter variant of bg */}
      <div className="absolute inset-0 flex justify-around opacity-20 pointer-events-none select-none overflow-hidden mix-blend-overlay">
          <div className="w-2 md:w-6 h-[120%] bg-black skew-x-6 mx-4 -mt-4"></div>
          <div className="w-3 md:w-8 h-[120%] bg-black -skew-x-3 mx-12 hidden md:block -mt-4"></div>
          <div className="w-2 md:w-5 h-[120%] bg-white skew-x-2 mx-2 -mt-4"></div>
          <div className="w-4 md:w-10 h-[120%] bg-black skew-x-12 mx-20 hidden lg:block -mt-4"></div>
          <div className="w-2 md:w-6 h-[120%] bg-white -skew-x-6 mx-8 -mt-4"></div>
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="bg-white/20 backdrop-blur-md rounded-3xl md:rounded-[50px] p-8 md:px-12 md:py-10 shadow-xl flex flex-col md:flex-row items-center gap-6 md:gap-12 border border-white/20">
            
            <div className="flex-1 text-center md:text-left space-y-2">
                <h2 
                  className="text-2xl md:text-3xl lg:text-4xl font-black mb-1 uppercase tracking-tight font-sans"
                  style={{ color: text }}
                >
                    {headline}
                </h2>
                <p 
                  className="font-medium text-sm md:text-base leading-snug max-w-md mx-auto md:mx-0 opacity-90"
                  style={{ color: text }}
                >
                    {description}
                </p>
            </div>

            <div className="flex-1 w-full max-w-md">
                {status === 'success' ? (
                     <div 
                        className="bg-white rounded-full h-12 flex items-center justify-center font-bold animate-fadeIn shadow-inner"
                        style={{ color: text }}
                     >
                         Inscrição realizada com sucesso!
                     </div>
                ) : (
                    <form onSubmit={handleSubmit} className="relative w-full group">
                        <input 
                            type="email" 
                            placeholder="INSIRA SEU E-MAIL"
                            className="w-full h-12 pl-6 pr-28 rounded-full border-2 border-transparent focus:border-white/50 focus:ring-0 text-sm md:text-base text-gray-700 placeholder-gray-400 shadow-sm outline-none transition-all uppercase placeholder:text-xs md:placeholder:text-sm bg-white"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />
                        <button 
                            type="submit"
                            className="absolute right-1 top-1 bottom-1 px-4 md:px-6 rounded-full font-black text-sm md:text-base hover:opacity-90 transition-opacity uppercase tracking-wide shadow-sm"
                            style={{ backgroundColor: text, color: bg }}
                        >
                            {btnText}
                        </button>
                    </form>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};