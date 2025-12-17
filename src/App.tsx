import React, { useState, useCallback, useEffect, useRef } from 'react';
import { SetupScreen } from './components/SetupScreen';
import { ProductCard } from './components/ProductCard';
import { CartSidebar } from './components/CartSidebar';
import { HeroCarousel } from './components/HeroCarousel';
import { ProductFormModal } from './components/ProductFormModal';
import { BannerManagerModal } from './components/BannerManagerModal';
import { HighlightManagerModal } from './components/HighlightManagerModal';
import { CategoryManagerModal } from './components/CategoryManagerModal';
import { ConfirmationModal } from './components/ConfirmationModal';
import { AboutSection } from './components/AboutSection';
import { FooterLinkManagerModal } from './components/FooterLinkManagerModal';
import { SocialMediaManagerModal } from './components/SocialMediaManagerModal';
import { ContactManagerModal } from './components/ContactManagerModal';
import { ContentDisplayModal } from './components/ContentDisplayModal';
import { NewsletterSection } from './components/NewsletterSection';
import { NewsletterManagerModal } from './components/NewsletterManagerModal';
import { AuthModal } from './components/AuthModal';
import { generateStoreData } from './services/geminiService';
import { Product, CartItem, StoreConfig, SetupFormData, Banner, Highlight, AboutSectionData, FooterLink, SocialLink, NewsletterConfig, User } from './types';

// Constants - Paleta "Toques de Dourado e Cores Claras"
const ACCENT_COLORS = [
  '#D4AF37', // Metallic Gold
  '#C5A059', // Soft Gold / Camel
  '#B8860B', // Dark Goldenrod
  '#A67B5B', // Light Bronze
  '#BC8F8F', // Rosy Brown / Rose Gold
  '#8B7E66', // Taupe / Antique Gold
];

type PriceFilterType = 'all' | 'under-50' | '50-100' | 'over-100';
type SortOrderType = 'default' | 'price-asc' | 'price-desc';
type FooterSectionType = 'institutional' | 'account' | null;

const App: React.FC = () => {
  const [storeConfig, setStoreConfig] = useState<StoreConfig | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [priceFilter, setPriceFilter] = useState<PriceFilterType>('all');
  const [sortOrder, setSortOrder] = useState<SortOrderType>('default');
  const [showFilters, setShowFilters] = useState(false);
  
  // Edit Mode State
  const [isEditMode, setIsEditMode] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [isHighlightModalOpen, setIsHighlightModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Footer & Newsletter Edit State
  const [activeFooterSection, setActiveFooterSection] = useState<FooterSectionType>(null);
  const [isSocialModalOpen, setIsSocialModalOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState(false);

  // Content Modal State
  const [contentModal, setContentModal] = useState<{isOpen: boolean, title: string, content: string}>({
    isOpen: false,
    title: '',
    content: ''
  });

  // Delete Confirmation State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);

  // Logo Upload Refs
  const logoInputRef = useRef<HTMLInputElement>(null);
  const footerLogoInputRef = useRef<HTMLInputElement>(null);

  const handleSetupComplete = async (data: SetupFormData) => {
    setIsLoading(true);
    try {
      const generatedData = await generateStoreData(data.theme, data.storeName);
      
      const randomColor = ACCENT_COLORS[0]; // Default to Metallic Gold
      
      setStoreConfig({
        name: data.storeName,
        description: `Os melhores produtos de ${data.theme}`,
        phoneNumber: data.phoneNumber,
        theme: data.theme,
        accentColor: randomColor,
        // Initialize About Section
        aboutSection: {
          title: `Olá! Sou a criadora da ${data.storeName}`,
          description: `Seja muito bem-vindo(a) à nossa loja! Somos apaixonados por ${data.theme} e nossa missão é trazer produtos de qualidade com um toque especial de carinho.\n\nCada item do nosso catálogo foi selecionado pensando em você. Trabalhamos todos os dias para entregar não apenas um produto, mas uma experiência encantadora.`,
          imageUrl: '' 
        },
        // Initialize Newsletter
        newsletter: {
          headline: "Seja o primeiro a saber!",
          description: "Imagine receber as melhores ofertas e novidades diretamente por email. Bom, né? Cadastre-se gratuitamente.",
          buttonText: "Assinar",
          backgroundColor: "#5BC0DE",
          textColor: "#1F6278"
        },
        // Initialize Footer
        footer: {
          logoUrl: '', // Will default to main logo if empty
          institutionalLinks: [
            { id: '1', label: `Sobre a ${data.storeName}`, url: '#', content: `Bem-vindo à ${data.storeName}!\n\nSomos uma loja dedicada a oferecer o melhor em ${data.theme}. Nossa história começou com a paixão por qualidade e bom atendimento.` },
            { id: '2', label: 'Como comprar', url: '#', content: '1. Navegue pelo nosso catálogo.\n2. Escolha seus produtos favoritos.\n3. Adicione ao carrinho.\n4. Clique em "Enviar Pedido no Zap".\n5. Finalize o pagamento e combine a entrega diretamente conosco!' },
            { id: '3', label: 'Segurança', url: '#', content: 'Sua segurança é nossa prioridade. Todos os pagamentos são processados de forma segura e seus dados são mantidos em sigilo.' },
            { id: '4', label: 'Política de Privacidade', url: '#', content: 'Respeitamos sua privacidade. Seus dados pessoais são utilizados apenas para processar seus pedidos e melhorar sua experiência de compra.' },
            { id: '5', label: 'Trocas e Devoluções', url: '#', content: 'Aceitamos trocas e devoluções dentro de 7 dias após o recebimento do produto, desde que esteja em perfeitas condições.' },
          ],
          accountLinks: [
            { id: '1', label: 'Minha conta', url: '#', content: 'Para acessar sua conta, entre em contato conosco pelo WhatsApp informando seu e-mail de cadastro.' },
            { id: '2', label: 'Criar uma conta', url: '#', content: 'Para se cadastrar, faça seu primeiro pedido! Seus dados serão salvos automaticamente em nosso sistema.' },
            { id: '3', label: 'Meus pedidos', url: '#', content: 'Você pode consultar o status dos seus pedidos enviando uma mensagem para nós.' },
            { id: '4', label: 'Rastrear meu pedido', url: '#', content: 'Assim que seu pedido for enviado, você receberá o código de rastreio pelo WhatsApp ou E-mail.' },
            { id: '5', label: 'Ajuda / Suporte', url: '#', content: 'Precisa de ajuda? Clique no botão do WhatsApp no canto da tela ou envie um e-mail para nós.' },
          ],
          socialLinks: [
            { id: 's1', platform: 'instagram', url: '#' },
            { id: 's2', platform: 'facebook', url: '#' },
            { id: 's3', platform: 'whatsapp', url: '#' }
          ],
          contactInfo: {
            phone: data.phoneNumber || '(11) 99999-9999',
            email: `contato@${data.storeName.toLowerCase().replace(/\s/g, '')}.com.br`,
            hours: 'Seg. a Sex.: das 09:00 às 17:00'
          }
        }
      });
      setProducts(generatedData.products);
      setBanners(generatedData.banners);
      setHighlights(generatedData.highlights);
      
      const uniqueCats = Array.from(new Set(generatedData.products.map(p => p.category)));
      setCustomCategories(uniqueCats);
    } catch (error) {
      console.error("Failed to setup store", error);
      alert("Houve um erro ao gerar a loja. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && storeConfig) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setStoreConfig({
          ...storeConfig,
          logoUrl: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFooterLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && storeConfig && storeConfig.footer) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setStoreConfig({
          ...storeConfig,
          footer: {
            ...storeConfig.footer!,
            logoUrl: reader.result as string
          }
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const updateAccentColor = (color: string) => {
    if (storeConfig) {
      setStoreConfig({ ...storeConfig, accentColor: color });
    }
  };

  const handleUpdateAboutSection = (data: AboutSectionData) => {
    if (storeConfig) {
      setStoreConfig({
        ...storeConfig,
        aboutSection: data
      });
    }
  };

  const handleUpdateNewsletter = (config: NewsletterConfig) => {
    if (storeConfig) {
      setStoreConfig({
        ...storeConfig,
        newsletter: config
      });
    }
  };

  const handleUpdateFooterLinks = (links: FooterLink[]) => {
    if (!storeConfig || !storeConfig.footer || !activeFooterSection) return;
    
    setStoreConfig({
      ...storeConfig,
      footer: {
        ...storeConfig.footer,
        [activeFooterSection === 'institutional' ? 'institutionalLinks' : 'accountLinks']: links
      }
    });
  };

  const handleUpdateSocialLinks = (links: SocialLink[]) => {
     if (!storeConfig || !storeConfig.footer) return;
     setStoreConfig({
       ...storeConfig,
       footer: {
         ...storeConfig.footer,
         socialLinks: links
       }
     });
  };

  const handleUpdateContactInfo = (data: { phone: string; email: string; hours: string }) => {
    if (!storeConfig || !storeConfig.footer) return;
    setStoreConfig({
      ...storeConfig,
      footer: {
        ...storeConfig.footer,
        contactInfo: data
      }
    });
  };

  const handleFooterLinkClick = (e: React.MouseEvent, link: FooterLink) => {
    e.preventDefault();
    if (link.content) {
      setContentModal({
        isOpen: true,
        title: link.label,
        content: link.content
      });
    } else if (link.url && link.url !== '#') {
      window.open(link.url, '_blank');
    }
  };

  const handleAddToCart = useCallback((product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }, []);

  const handleBuyNow = useCallback((product: Product) => {
    handleAddToCart(product);
    setIsCartOpen(true);
  }, [handleAddToCart]);

  const handleUpdateQuantity = useCallback((id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean) as CartItem[]);
  }, []);

  // CRUD Operations
  const handleAddProduct = () => {
    setEditingProduct(null);
    setIsProductModalOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsProductModalOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setProductToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteProduct = () => {
    if (productToDelete) {
      setProducts(prev => prev.filter(p => p.id !== productToDelete));
      setCart(prev => prev.filter(p => p.id !== productToDelete));
    }
    setIsDeleteModalOpen(false);
    setProductToDelete(null);
  };

  const getDeleteMessage = () => {
    const product = products.find(p => p.id === productToDelete);
    if (product) {
      return `Tem certeza que deseja excluir "${product.name}"? Esta ação não pode ser desfeita.`;
    }
    return "Tem certeza que deseja excluir este produto? Esta ação não pode ser desfeita.";
  };

  const handleSaveProduct = (product: Product) => {
    setProducts(prev => {
      const exists = prev.find(p => p.id === product.id);
      if (exists) {
        return prev.map(p => p.id === product.id ? product : p);
      } else {
        return [product, ...prev];
      }
    });

    if (product.category && !customCategories.includes(product.category)) {
      setCustomCategories(prev => [...prev, product.category]);
    }
  };

  const handleSaveBanners = (updatedBanners: Banner[]) => {
    setBanners(updatedBanners);
  };

  const handleSaveHighlights = (updatedHighlights: Highlight[]) => {
    setHighlights(updatedHighlights);
  };

  const handleSaveCategories = (updatedCategories: string[]) => {
    setCustomCategories(updatedCategories);
    if (selectedCategory !== 'Todos' && !updatedCategories.includes(selectedCategory)) {
      setSelectedCategory('Todos');
    }
  };

  const handleHighlightClick = (label: string) => {
      setSearchTerm(label);
      window.scrollTo({ top: document.getElementById('product-grid')?.offsetTop || 0, behavior: 'smooth' });
  };

  // Helper to get SVG for social platform
  const getSocialIcon = (platform: string) => {
    switch (platform) {
      case 'facebook': return <svg fill="currentColor" viewBox="0 0 24 24" className="w-4 h-4"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>;
      case 'instagram': return <svg fill="currentColor" viewBox="0 0 24 24" className="w-4 h-4"><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37zm1.5-4.87h.01M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 01-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 017.8 2m-.2 2A3.6 3.6 0 004 7.6v8.8A3.6 3.6 0 007.6 20h8.8a3.6 3.6 0 003.6-3.6V7.6A3.6 3.6 0 0016.4 4H7.6z"/></svg>;
      case 'twitter': return <svg fill="currentColor" viewBox="0 0 24 24" className="w-4 h-4"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>;
      case 'youtube': return <svg fill="currentColor" viewBox="0 0 24 24" className="w-4 h-4"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/></svg>;
      case 'pinterest': return <svg fill="currentColor" viewBox="0 0 24 24" className="w-4 h-4"><path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.966 1.407-5.966s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.992 3.995-.283 1.195.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.65 0-5.789 2.738-5.789 5.57 0 1.104.425 2.286.956 2.929.105.128.12.242.089.375-.098.408-.316 1.289-.359 1.47-.058.24-.191.29-.441.175-1.647-.768-2.678-3.176-2.678-5.111 0-4.159 3.023-7.974 8.715-7.974 4.576 0 8.134 3.264 8.134 7.636 0 4.558-2.871 8.225-6.855 8.225-1.339 0-2.597-.697-3.029-1.518l-.824 3.138c-.297 1.139-1.103 2.567-1.643 3.441C9.695 23.904 10.835 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z"/></svg>;
      case 'tiktok': return <svg fill="currentColor" viewBox="0 0 24 24" className="w-4 h-4"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.63 2.58-4.9.57-.66 1.34-1.22 2.05-1.67.66-3.92.65-3.92.65-3.92h4.04c0 1.31-.01 2.62 0 3.93-.02 1.25.1 2.53.59 3.69.92 2.2 3.53 3.48 5.86 2.62 1.46-.54 2.49-1.92 2.57-3.48.06-1.28-.01-2.57-.01-3.85-.01-1.31.01-2.61 0-3.92 0-.25 0-.5.01-.75.05-2.54 1.25-4.75 3.26-6.17-2.01-.22-4.05-1.02-5.69-2.32-1.67-1.32-2.76-3.26-2.94-5.38L12.525.02z"/></svg>;
      case 'whatsapp': return <svg fill="currentColor" viewBox="0 0 24 24" className="w-4 h-4"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>;
    }
  };

  // Derived state
  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const categories = ['Todos', ...customCategories];
  
  const filteredProducts = products
    .filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            p.category.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = selectedCategory === 'Todos' || p.category === selectedCategory;

      let matchesPrice = true;
      if (priceFilter === 'under-50') matchesPrice = p.price <= 50;
      else if (priceFilter === '50-100') matchesPrice = p.price > 50 && p.price <= 100;
      else if (priceFilter === 'over-100') matchesPrice = p.price > 100;

      return matchesSearch && matchesCategory && matchesPrice;
    })
    .sort((a, b) => {
      if (sortOrder === 'price-asc') return a.price - b.price;
      if (sortOrder === 'price-desc') return b.price - a.price;
      return a.name.localeCompare(b.name);
    });

  if (!storeConfig) {
    return <SetupScreen onSetupComplete={handleSetupComplete} isLoading={isLoading} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <nav className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
              {/* Logo / Initial */}
              <div 
                 className={`relative group flex-shrink-0 ${isEditMode ? 'cursor-pointer' : ''}`}
                 onClick={() => isEditMode && logoInputRef.current?.click()}
                 title={isEditMode ? "Clique para alterar o logo" : ""}
              >
                <div 
                  className={`w-10 h-10 rounded-lg flex items-center justify-center overflow-hidden transition-all shadow-sm ${isEditMode ? 'hover:ring-2 hover:ring-gray-300 hover:opacity-90' : ''}`}
                  style={{ backgroundColor: storeConfig.logoUrl ? 'transparent' : storeConfig.accentColor }}
                >
                  {storeConfig.logoUrl ? (
                    <img src={storeConfig.logoUrl} alt={storeConfig.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white font-bold text-lg">
                      {storeConfig.name.substring(0, 1)}
                    </span>
                  )}
                </div>

                {isEditMode && (
                  <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-1 shadow-md border border-gray-200 pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-gray-600" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                    </svg>
                  </div>
                )}
                
                <input 
                  type="file" 
                  ref={logoInputRef} 
                  onChange={handleLogoUpload} 
                  className="hidden" 
                  accept="image/*"
                />
              </div>

              <h1 className="text-xl font-bold text-gray-900 tracking-tight hidden sm:block whitespace-nowrap">{storeConfig.name}</h1>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsEditMode(!isEditMode)}
                  className={`ml-2 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all border whitespace-nowrap ${
                    isEditMode 
                      ? 'bg-gray-800 text-white border-gray-800' 
                      : 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200'
                  }`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    {isEditMode 
                      ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    }
                  </svg>
                  {isEditMode ? 'Concluir' : 'Editar'}
                </button>

                {isEditMode && (
                  <div className="flex items-center gap-1.5 pl-3 border-l border-gray-200 animate-fadeIn">
                     {ACCENT_COLORS.map(color => (
                        <button
                           key={color}
                           onClick={() => updateAccentColor(color)}
                           className={`w-5 h-5 rounded-full border transition-all ${storeConfig.accentColor === color ? 'ring-2 ring-offset-1 ring-gray-400 scale-110 border-gray-400' : 'border-gray-200 hover:scale-110'}`}
                           style={{ backgroundColor: color }}
                           title="Mudar cor do tema"
                        />
                     ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
               {/* User/Login Button */}
               {currentUser ? (
                 <div className="flex items-center gap-3">
                    <span className="hidden sm:inline text-sm font-medium text-gray-700">Olá, {currentUser.name}</span>
                    <button 
                      onClick={handleLogout}
                      className="text-xs text-red-500 hover:text-red-700 font-semibold"
                    >
                      Sair
                    </button>
                 </div>
               ) : (
                 <button 
                  onClick={() => setIsAuthModalOpen(true)}
                  className="px-4 py-2 rounded-full hover:bg-gray-100 transition-colors text-gray-700 text-sm font-semibold hidden sm:flex items-center gap-2 border border-gray-200"
                  title="Entrar / Cadastrar"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Entrar
                </button>
               )}

              {/* Cart Button */}
              <button 
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 rounded-full hover:bg-gray-100 transition-colors flex-shrink-0"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {cartItemCount > 0 && (
                  <span 
                    className="absolute top-0 right-0 w-5 h-5 flex items-center justify-center text-xs font-bold text-white rounded-full ring-2 ring-white transform translate-x-1 -translate-y-1 shadow-sm"
                    style={{ backgroundColor: storeConfig.accentColor }}
                  >
                    {cartItemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Carousel */}
      <HeroCarousel 
        banners={banners} 
        accentColor={storeConfig.accentColor} 
        isEditMode={isEditMode}
        onManageBanners={() => setIsBannerModalOpen(true)}
      />

      {/* Section Title: Novidades & Highlights */}
      <div className="bg-gray-50 pt-8 pb-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="flex items-center gap-3 mb-4 group">
             <div className="h-8 w-1 rounded-full" style={{ backgroundColor: storeConfig.accentColor }}></div>
             <h2 className="text-2xl md:text-3xl font-bold text-gray-800 tracking-tight">Novidades</h2>
             
             {isEditMode && (
                 <button
                    onClick={() => setIsHighlightModalOpen(true)}
                    className="ml-2 p-1.5 bg-white border border-gray-300 rounded-full text-blue-600 hover:text-blue-800 hover:border-blue-500 shadow-sm transition-all"
                    title="Editar botões de destaque"
                 >
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                   </svg>
                 </button>
             )}
           </div>

           <div className="flex gap-3 overflow-x-auto pb-2 ml-4 no-scrollbar">
              {highlights.map(item => (
                  <button
                    key={item.id}
                    onClick={() => handleHighlightClick(item.label)}
                    className="flex-shrink-0 px-5 py-2 rounded-full bg-white border border-gray-200 text-gray-700 font-medium shadow-sm hover:shadow-md hover:border-gray-300 hover:text-gray-900 transition-all active:scale-95 text-sm"
                  >
                    {item.label}
                  </button>
              ))}
              {highlights.length === 0 && (
                  <p className="text-gray-400 text-sm italic">
                    {isEditMode ? 'Clique no lápis acima para adicionar botões de destaque.' : 'Confira os últimos lançamentos e ofertas.'}
                  </p>
              )}
           </div>
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-white border-y border-gray-200 py-4 px-4 sticky top-16 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
             {/* Search Bar */}
             <div className="relative flex-grow max-w-lg flex gap-2">
                <div className="relative flex-grow">
                  <input
                    type="text"
                    placeholder="Buscar produtos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-full bg-gray-100 border-transparent focus:bg-white focus:border-gray-300 focus:ring-0 transition-colors"
                  />
                  <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`p-2 rounded-full border transition-all ${showFilters ? 'bg-gray-200 border-gray-300' : 'bg-white border-gray-200 hover:bg-gray-50'}`}
                  title="Filtros avançados"
                >
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                   </svg>
                </button>
             </div>
             
             {/* Categories */}
             <div className="flex items-center gap-2 max-w-full overflow-hidden">
                <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
                    {categories.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors border ${
                          selectedCategory === cat 
                            ? 'text-white border-transparent shadow-sm' 
                            : 'text-gray-600 bg-white border-gray-200 hover:bg-gray-50'
                        }`}
                        style={selectedCategory === cat ? { backgroundColor: storeConfig.accentColor } : {}}
                      >
                        {cat}
                      </button>
                    ))}
                </div>
                
                {isEditMode && (
                  <button
                    onClick={() => setIsCategoryModalOpen(true)}
                    className="p-1.5 flex-shrink-0 bg-white border border-gray-300 rounded-full text-blue-600 hover:text-blue-800 hover:border-blue-500 shadow-sm transition-all"
                    title="Gerenciar Categorias"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </button>
                )}
             </div>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="pt-2 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Ordenar por</h4>
                <div className="flex flex-wrap gap-2">
                  {['default', 'price-asc', 'price-desc'].map((option) => (
                      <button 
                        key={option}
                        onClick={() => setSortOrder(option as SortOrderType)}
                        className={`px-3 py-1 rounded-md text-sm transition-colors border ${sortOrder === option ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
                      >
                        {option === 'default' ? 'Relevância' : option === 'price-asc' ? 'Menor Preço' : 'Maior Preço'}
                      </button>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Faixa de Preço</h4>
                <div className="flex flex-wrap gap-2">
                   {['all', 'under-50', '50-100', 'over-100'].map((option) => (
                      <button 
                        key={option}
                        onClick={() => setPriceFilter(option as PriceFilterType)}
                        className={`px-3 py-1 rounded-md text-sm transition-colors border ${priceFilter === option ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
                      >
                         {option === 'all' ? 'Todos' : option === 'under-50' ? 'Até R$ 50' : option === '50-100' ? 'R$ 50 - R$ 100' : 'Acima de R$ 100'}
                      </button>
                   ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Product Grid */}
      <main id="product-grid" className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="flex items-center justify-between mb-6">
           <h2 className="text-xl font-bold text-gray-800">
             {selectedCategory === 'Todos' ? 'Produtos' : selectedCategory}
             {(searchTerm || priceFilter !== 'all') && <span className="text-gray-500 font-normal ml-2 text-base">- Resultados filtrados</span>}
           </h2>
           {isEditMode && (
             <span className="text-sm font-medium text-gray-500 bg-gray-100 px-3 py-1 rounded-full animate-pulse">
               Modo Edição Ativo
             </span>
           )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {isEditMode && (
            <button
              onClick={handleAddProduct}
              className="flex flex-col items-center justify-center h-full min-h-[300px] bg-white border-2 border-dashed border-gray-300 rounded-xl hover:border-gray-400 hover:bg-gray-50 transition-all group"
            >
              <div className="w-16 h-16 rounded-full bg-gray-100 group-hover:bg-gray-200 flex items-center justify-center mb-4 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400 group-hover:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <span className="font-semibold text-gray-500 group-hover:text-gray-700">Adicionar Novo Produto</span>
            </button>
          )}

          {filteredProducts.map(product => (
            <ProductCard 
              key={product.id} 
              product={product} 
              onAddToCart={handleAddToCart} 
              onBuyNow={handleBuyNow}
              accentColor={storeConfig.accentColor}
              isEditMode={isEditMode}
              onEdit={handleEditProduct}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>

        {!isEditMode && filteredProducts.length === 0 && (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg">Nenhum produto encontrado com os filtros atuais.</p>
            <button 
              onClick={() => {
                setSearchTerm(''); 
                setSelectedCategory('Todos');
                setPriceFilter('all');
                setSortOrder('default');
              }}
              className="mt-4 underline"
              style={{ color: storeConfig.accentColor }}
            >
              Limpar todos os filtros
            </button>
          </div>
        )}
      </main>

      {/* About Section */}
      {storeConfig.aboutSection && (
        <AboutSection
          data={storeConfig.aboutSection}
          isEditMode={isEditMode}
          onUpdate={handleUpdateAboutSection}
          accentColor={storeConfig.accentColor}
        />
      )}

      {storeConfig.newsletter && (
        <NewsletterSection 
          config={storeConfig.newsletter} 
          isEditMode={isEditMode}
          onEdit={() => setIsNewsletterModalOpen(true)}
        />
      )}

      {/* Footer / Credits */}
      <footer className="bg-white border-t border-gray-200 mt-auto pt-12 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            
            {/* Col 1: Logo & Social */}
            <div className="flex flex-col items-center lg:items-start relative group">
               <div 
                 className={`w-48 h-48 relative mb-4 flex items-center justify-center ${isEditMode ? 'cursor-pointer' : ''}`}
                 onClick={() => isEditMode && footerLogoInputRef.current?.click()}
               >
                  {/* Prioritize Footer Logo, then Main Logo */}
                  {storeConfig.footer?.logoUrl || storeConfig.logoUrl ? (
                      <img src={storeConfig.footer?.logoUrl || storeConfig.logoUrl} alt={storeConfig.name} className="max-w-full max-h-full object-contain" />
                  ) : (
                      <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 font-bold text-3xl">
                          {storeConfig.name.substring(0,1)}
                      </div>
                  )}
                  {isEditMode && (
                     <div className="absolute inset-0 bg-black/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                       <span className="bg-black/70 text-white text-xs px-2 py-1 rounded">Alterar Logo Rodapé</span>
                     </div>
                  )}
               </div>
               <input 
                  type="file" 
                  ref={footerLogoInputRef} 
                  onChange={handleFooterLogoUpload} 
                  className="hidden" 
                  accept="image/*"
               />

               <div className="flex items-center gap-2">
                 <div className="flex gap-2 flex-wrap justify-center lg:justify-start">
                     {storeConfig.footer?.socialLinks?.map((social, idx) => (
                        <a 
                          key={idx} 
                          href={social.url} 
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-8 h-8 rounded-full text-white flex items-center justify-center hover:opacity-90 transition-opacity shadow-sm"
                          style={{ backgroundColor: storeConfig.accentColor }}
                        >
                            {getSocialIcon(social.platform)}
                        </a>
                     ))}
                 </div>
                 {isEditMode && (
                      <button 
                          onClick={() => setIsSocialModalOpen(true)}
                          className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500"
                          title="Editar redes sociais"
                      >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                      </button>
                  )}
               </div>
            </div>

            {/* Col 2: Institucional */}
            <div>
              <div className="flex items-center gap-2 mb-6">
                <h3 className="text-xl font-bold" style={{ color: storeConfig.accentColor }}>Institucional</h3>
                {isEditMode && (
                    <button 
                        onClick={() => setActiveFooterSection('institutional')}
                        className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500"
                        title="Editar links"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                    </button>
                )}
              </div>
              <ul className="space-y-3 text-gray-500 text-sm">
                  {storeConfig.footer?.institutionalLinks.map((link) => (
                    <li key={link.id}>
                        <a 
                          href={link.url} 
                          onClick={(e) => handleFooterLinkClick(e, link)}
                          className="hover:text-gray-800 hover:underline cursor-pointer"
                        >
                          {link.label}
                        </a>
                    </li>
                  ))}
              </ul>
            </div>

            {/* Col 3: Minha Conta */}
            <div>
              <div className="flex items-center gap-2 mb-6">
                <h3 className="text-xl font-bold" style={{ color: storeConfig.accentColor }}>Minha Conta</h3>
                {isEditMode && (
                    <button 
                        onClick={() => setActiveFooterSection('account')}
                        className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500"
                        title="Editar links"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                    </button>
                )}
              </div>
              <ul className="space-y-3 text-gray-500 text-sm">
                  {storeConfig.footer?.accountLinks.map((link) => (
                    <li key={link.id}>
                         <a 
                          href={link.url} 
                          onClick={(e) => handleFooterLinkClick(e, link)}
                          className="hover:text-gray-800 hover:underline cursor-pointer"
                        >
                          {link.label}
                        </a>
                    </li>
                  ))}
              </ul>
            </div>

            {/* Col 4: Fale Conosco */}
            <div>
              <div className="flex items-center gap-2 mb-6">
                 <h3 className="text-xl font-bold" style={{ color: storeConfig.accentColor }}>Fale Conosco</h3>
                 {isEditMode && (
                    <button 
                        onClick={() => setIsContactModalOpen(true)}
                        className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500"
                        title="Editar contato"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                    </button>
                )}
              </div>
              <div className="space-y-5 text-sm text-gray-500">
                  {/* WhatsApp / Phone */}
                  <a 
                    href={storeConfig.footer?.contactInfo?.phone ? `https://wa.me/55${storeConfig.footer.contactInfo.phone.replace(/\D/g, '')}` : '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 hover:opacity-80 transition-opacity group"
                  >
                      <div className="p-2.5 bg-green-50 rounded-full group-hover:bg-green-100 transition-colors shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-[#25D366]" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                        </svg>
                      </div>
                      <div>
                        <span className="block font-bold text-gray-800 text-base mb-0.5">WhatsApp</span>
                        <span className="block font-medium">{storeConfig.footer?.contactInfo?.phone || 'Não informado'}</span>
                        <span className="text-xs text-green-600 font-semibold">Clique para conversar</span>
                      </div>
                  </a>

                  {/* Email */}
                  <a 
                    href={storeConfig.footer?.contactInfo?.email ? `mailto:${storeConfig.footer.contactInfo.email}` : '#'}
                    className="flex items-start gap-3 hover:opacity-80 transition-opacity group"
                  >
                      <div className="p-2.5 bg-blue-50 rounded-full group-hover:bg-blue-100 transition-colors shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div className="min-w-0">
                        <span className="block font-bold text-gray-800 text-base mb-0.5">Email</span>
                        <span className="block break-all">{storeConfig.footer?.contactInfo?.email || 'Não informado'}</span>
                      </div>
                  </a>

                  {/* Hours */}
                  <div className="flex items-start gap-3">
                      <div className="p-2.5 bg-gray-100 rounded-full shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div>
                        <span className="block font-bold text-gray-800 text-base mb-0.5">Horário</span>
                        <span className="block whitespace-pre-line">{storeConfig.footer?.contactInfo?.hours || 'Não informado'}</span>
                      </div>
                  </div>
              </div>
            </div>

          </div>
          
          {/* Payment Methods & Security Section */}
          <div className="border-t border-gray-100 pt-8 pb-8 mt-4">
             <div className="flex flex-col md:flex-row justify-between items-center gap-8">
                
                {/* Payment Flags */}
                <div className="flex flex-col items-center md:items-start gap-3">
                   <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Formas de Pagamento</h4>
                   <div className="flex flex-wrap justify-center md:justify-start gap-2.5">
                      {/* Pix */}
                      <div className="h-10 bg-white border border-gray-200 rounded-lg px-3 flex items-center justify-center shadow-sm" title="Pix">
                         <svg className="h-5 w-auto text-[#32BCAD]" viewBox="0 0 24 24" fill="currentColor"><path d="M12.012 1.99c-5.517 0-9.988 4.471-9.988 9.989 0 5.517 4.471 9.988 9.988 9.988 5.517 0 9.988-4.471 9.988-9.988 0-5.518-4.471-9.989-9.988-9.989zm0 2.946a7.043 7.043 0 110 14.086 7.043 7.043 0 010-14.086zm-2.83 3.636l-1.996 2.05a.734.734 0 000 1.03l1.996 2.052a.734.734 0 001.03 0l1.79-1.84 1.79 1.84a.734.734 0 001.03 0l1.996-2.052a.734.734 0 000-1.03l-1.996-2.05a.734.734 0 00-1.03 0l-1.79 1.838-1.79-1.838a.734.734 0 00-1.03 0z"/></svg>
                         <span className="ml-2 text-[10px] font-black text-gray-600">PIX</span>
                      </div>
                      
                      {/* Visa */}
                      <div className="h-10 w-14 bg-white border border-gray-200 rounded-lg flex items-center justify-center shadow-sm" title="Visa">
                         <svg className="h-3 w-auto" viewBox="0 0 36 11" fill="#1434CB"><path d="M12.2 10.4L15.4.6H12.9L10.7 7.2L8.7.6H6.1L1.6 10.4H4.2L5.1 7.9H8.3L8.6 10.4H12.2ZM5.8 6.1L6.9 3.1L7.5 6.1H5.8ZM22.5 10.4C24.7 10.4 26.2 9.4 26.3 7.9C26.3 6.8 25.3 6.2 24.5 5.8C23.7 5.4 23.2 5.2 23.2 4.8C23.2 4.5 23.6 4.1 24.5 4.1C25.3 4.1 25.9 4.3 26.4 4.5L26.6 4.6L27 2.4C26.5 2.2 25.8 2.1 24.8 2.1C22.5 2.1 20.9 3.3 20.9 5.1C20.9 6 21.8 6.7 23.1 7.4C23.8 7.7 24.0 7.9 24.0 8.2C24.0 8.7 23.5 8.9 22.6 8.9C21.4 8.9 20.7 8.7 20.1 8.5L19.8 8.3L19.4 10.6C20 10.9 21.2 10.4 22.5 10.4ZM29.4 10.4L31.6.2H29.0L27.7 7.2C27.5 6.1 26.7 4.5 25.8 2.7L24.7.2H22.0L26.3 9.9L24.8 15.4L27.5 15.4L29.4 10.4ZM4.0 1.1C3.9 1.6 3.6 2.4 3.5 2.8L3.0 1.1C3.0.8 3.2.7 3.4.7C3.7.7 5.6.7 6.2.7C6.4.7 6.6.7 6.6 1.0L4.0 1.1Z"/></svg>
                      </div>

                      {/* Mastercard */}
                      <div className="h-10 w-14 bg-white border border-gray-200 rounded-lg flex items-center justify-center shadow-sm" title="Mastercard">
                          <div className="flex -space-x-2.5">
                            <div className="w-6 h-6 rounded-full bg-[#EB001B]"></div>
                            <div className="w-6 h-6 rounded-full bg-[#F79E1B] opacity-90"></div>
                          </div>
                      </div>

                      {/* Elo */}
                      <div className="h-10 bg-white border border-gray-200 rounded-lg px-2 flex items-center justify-center shadow-sm gap-1" title="Elo">
                          <span className="text-[10px] font-black italic text-gray-900">elo</span>
                          <div className="flex flex-col gap-0.5">
                             <div className="w-2.5 h-1 bg-[#EF3E42] rounded-full"></div>
                             <div className="w-2.5 h-1 bg-[#FDB813] rounded-full"></div>
                             <div className="w-2.5 h-1 bg-[#00A4E0] rounded-full"></div>
                          </div>
                      </div>

                       {/* Amex */}
                      <div className="h-10 w-14 bg-[#006FCF] rounded-lg flex flex-col items-center justify-center shadow-sm" title="American Express">
                          <span className="text-[7px] font-black text-white leading-none tracking-tighter text-center uppercase">American<br/>Express</span>
                      </div>
                      
                      {/* Boleto */}
                      <div className="h-10 bg-white border border-gray-200 rounded-lg px-2 flex items-center justify-center shadow-sm gap-1.5" title="Boleto">
                         <svg className="h-5 w-auto text-gray-500" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h2v16H4zm4 0h1v16H8zm3 0h3v16h-3zm5 0h2v16h-2zm4 0h2v16h-2z"/></svg>
                         <span className="text-[9px] font-bold text-gray-400">BOLETO</span>
                      </div>
                   </div>
                </div>

                {/* Security Badges */}
                <div className="flex flex-col items-center md:items-end gap-3">
                   <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Segurança</h4>
                   <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 px-4 py-2 bg-green-50 rounded-xl border border-green-100 text-green-700 shadow-sm transition-all hover:bg-green-100 cursor-default">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                          </svg>
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black leading-none uppercase">Site Seguro</span>
                            <span className="text-[8px] font-medium leading-none opacity-80">SSL 256 bits</span>
                          </div>
                      </div>
                   </div>
                </div>

             </div>
          </div>
          
          <div className="border-t border-gray-100 pt-8 mt-8 flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-sm text-gray-500">
                  &copy; {new Date().getFullYear()} {storeConfig.name}. Todos os direitos reservados.
              </p>
              <p className="text-xs text-gray-400 font-medium bg-gray-100 px-3 py-1 rounded-full">
                  Desenvolvido com IA ⚡
              </p>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <CartSidebar 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        storeName={storeConfig.name}
        phoneNumber={storeConfig.phoneNumber}
        accentColor={storeConfig.accentColor}
      />
      
      <ProductFormModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        onSave={editingProduct ? handleSaveProduct : handleSaveProduct}
        initialProduct={editingProduct}
        accentColor={storeConfig.accentColor}
        categories={customCategories}
      />

      <BannerManagerModal
        isOpen={isBannerModalOpen}
        onClose={() => setIsBannerModalOpen(false)}
        banners={banners}
        onSave={handleSaveBanners}
        accentColor={storeConfig.accentColor}
      />

      <HighlightManagerModal
        isOpen={isHighlightModalOpen}
        onClose={() => setIsHighlightModalOpen(false)}
        highlights={highlights}
        onSave={handleSaveHighlights}
        accentColor={storeConfig.accentColor}
      />
      
      <CategoryManagerModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={customCategories}
        onSave={handleSaveCategories}
        accentColor={storeConfig.accentColor}
      />

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDeleteProduct}
        title="Excluir Produto"
        message={getDeleteMessage()}
        confirmLabel="Excluir"
        cancelLabel="Cancelar"
      />

      <FooterLinkManagerModal
        isOpen={!!activeFooterSection}
        onClose={() => setActiveFooterSection(null)}
        title={activeFooterSection === 'institutional' ? 'Institucional' : 'Minha Conta'}
        links={activeFooterSection === 'institutional' ? storeConfig.footer?.institutionalLinks || [] : storeConfig.footer?.accountLinks || []}
        onSave={handleUpdateFooterLinks}
        accentColor={storeConfig.accentColor}
      />

      <SocialMediaManagerModal
        isOpen={isSocialModalOpen}
        onClose={() => setIsSocialModalOpen(false)}
        socialLinks={storeConfig.footer?.socialLinks || []}
        onSave={handleUpdateSocialLinks}
        accentColor={storeConfig.accentColor}
      />

      <ContactManagerModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        initialData={storeConfig.footer?.contactInfo || { phone: '', email: '', hours: '' }}
        onSave={handleUpdateContactInfo}
        accentColor={storeConfig.accentColor}
      />

      {storeConfig.newsletter && (
        <NewsletterManagerModal
          isOpen={isNewsletterModalOpen}
          onClose={() => setIsNewsletterModalOpen(false)}
          config={storeConfig.newsletter}
          onSave={handleUpdateNewsletter}
          accentColor={storeConfig.accentColor}
        />
      )}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLogin={handleLogin}
        accentColor={storeConfig.accentColor}
      />

      <ContentDisplayModal
        isOpen={contentModal.isOpen}
        onClose={() => setContentModal({ ...contentModal, isOpen: false })}
        title={contentModal.title}
        content={contentModal.content}
        accentColor={storeConfig.accentColor}
      />
    </div>
  );
};

export default App;