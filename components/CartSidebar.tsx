import React, { useMemo, useState } from 'react';
import { CartItem } from '../types';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  storeName: string;
  phoneNumber: string;
  accentColor: string;
}

type PaymentMethod = 'Pix' | 'Cartão de Crédito' | 'Cartão de Débito' | 'Boleto';

export const CartSidebar: React.FC<CartSidebarProps> = ({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  storeName,
  phoneNumber,
  accentColor
}) => {
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>('Pix');

  const total = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [cart]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;

    let message = `*Novo Pedido - ${storeName}*\n\n`;
    message += `-------------------------------\n`;
    
    cart.forEach(item => {
      message += `${item.quantity}x ${item.name}\n`;
      message += `${formatPrice(item.price * item.quantity)}\n\n`;
    });
    
    message += `-------------------------------\n`;
    message += `*Total: ${formatPrice(total)}*\n`;
    message += `*Forma de Pagamento:* ${selectedPayment}\n\n`;
    message += `Gostaria de confirmar a disponibilidade e entrega.`;

    const encodedMessage = encodeURIComponent(message);
    // Remove non-numeric chars from phone
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    
    // Fallback if no number provided
    const target = cleanPhone ? `https://wa.me/55${cleanPhone}` : `https://wa.me/?`;
    
    window.open(`${target}?text=${encodedMessage}`, '_blank');
  };

  const paymentOptions: { id: PaymentMethod; icon: React.ReactNode }[] = [
    { 
      id: 'Pix', 
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg> 
    },
    { 
      id: 'Cartão de Crédito', 
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg> 
    },
    { 
      id: 'Cartão de Débito', 
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg> 
    },
    { 
      id: 'Boleto', 
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> 
    }
  ];

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <div 
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-2xl transform transition-transform duration-300 flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            Seu Carrinho
          </h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-500"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 space-y-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13L5.4 5M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <p>Seu carrinho está vazio.</p>
              <button 
                onClick={onClose}
                className="text-sm font-semibold underline decoration-2 underline-offset-2"
                style={{ color: accentColor }}
              >
                Continuar comprando
              </button>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex gap-4 p-3 bg-white border border-gray-100 rounded-lg shadow-sm">
                <img src={item.imageUrl} alt={item.name} className="w-16 h-16 object-cover rounded-md bg-gray-100" />
                <div className="flex-grow flex flex-col justify-between">
                  <div>
                    <h4 className="font-medium text-gray-800 line-clamp-1">{item.name}</h4>
                    <span className="text-sm font-semibold text-gray-900">{formatPrice(item.price)}</span>
                  </div>
                  
                  {/* Quantity Selector */}
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center border border-gray-200 rounded-md bg-white">
                      <button 
                        onClick={() => onUpdateQuantity(item.id, -1)}
                        className="px-3 py-1 hover:bg-gray-50 text-gray-600 transition-colors border-r border-gray-200 active:bg-gray-100"
                        title="Diminuir quantidade"
                      >
                        -
                      </button>
                      <span className="w-10 text-center text-sm font-medium text-gray-900">
                        {item.quantity}
                      </span>
                      <button 
                        onClick={() => onUpdateQuantity(item.id, 1)}
                        className="px-3 py-1 hover:bg-gray-50 text-gray-600 transition-colors border-l border-gray-200 active:bg-gray-100"
                        title="Aumentar quantidade"
                      >
                        +
                      </button>
                    </div>
                    
                    {/* Delete button (Implicit by reducing to 0, but explicit looks nice) */}
                    <button 
                        onClick={() => onUpdateQuantity(item.id, -item.quantity)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                        title="Remover item"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                           <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="bg-white border-t border-gray-100 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            
            {/* Payment Method Selection */}
            <div className="px-6 pt-4 pb-2">
              <h3 className="text-sm font-bold text-gray-700 mb-3 uppercase tracking-wide">Forma de Pagamento</h3>
              <div className="grid grid-cols-2 gap-2">
                {paymentOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setSelectedPayment(option.id)}
                    className={`flex items-center gap-2 p-2 rounded-lg border text-sm transition-all ${
                      selectedPayment === option.id 
                        ? 'border-transparent bg-blue-50 text-blue-700 ring-2 ring-blue-500 font-medium' 
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 ${
                       selectedPayment === option.id ? 'border-blue-600' : 'border-gray-300'
                    }`}>
                      {selectedPayment === option.id && <div className="w-2 h-2 rounded-full bg-blue-600" />}
                    </div>
                    {option.icon}
                    <span>{option.id.replace('Cartão de ', '')}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6 pt-2">
              <div className="flex justify-between items-center mb-4 pt-2 border-t border-gray-50">
                <span className="text-gray-600">Total do Pedido</span>
                <span className="text-2xl font-bold text-gray-900">{formatPrice(total)}</span>
              </div>
              
              <button
                onClick={handleCheckout}
                className="w-full py-4 px-6 rounded-xl text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                style={{ backgroundColor: '#25D366' }} // Always WhatsApp green for familiarity
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.463 1.065 2.876 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                </svg>
                Enviar Pedido no Zap
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};