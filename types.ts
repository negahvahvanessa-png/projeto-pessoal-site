export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  imageUrl?: string;
  images?: string[];
  videoUrl?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Banner {
  id: string;
  headline: string;
  subheadline: string;
  imageKeyword?: string;
  imageUrl?: string;
}

export interface Highlight {
  id: string;
  label: string;
}

export interface AboutSectionData {
  title: string;
  description: string;
  imageUrl?: string;
}

export interface FooterLink {
  id: string;
  label: string;
  url: string;
  content?: string;
}

export interface SocialLink {
  id: string;
  platform: 'instagram' | 'facebook' | 'whatsapp' | 'twitter' | 'youtube' | 'pinterest' | 'tiktok';
  url: string;
}

export interface NewsletterConfig {
  headline: string;
  description: string;
  buttonText: string;
  backgroundColor: string;
  textColor: string;
}

export interface FooterConfig {
  logoUrl?: string;
  institutionalLinks: FooterLink[];
  accountLinks: FooterLink[];
  socialLinks: SocialLink[];
  contactInfo: {
    phone: string;
    email: string;
    hours: string;
  };
}

export interface StoreData {
  products: Product[];
  banners: Banner[];
  highlights: Highlight[];
}

export interface StoreConfig {
  name: string;
  description: string;
  phoneNumber: string;
  theme: string;
  accentColor: string;
  logoUrl?: string;
  aboutSection?: AboutSectionData;
  newsletter?: NewsletterConfig;
  footer?: FooterConfig;
}

export interface SetupFormData {
  storeName: string;
  theme: string;
  phoneNumber: string;
}

export interface User {
  name: string;
  email: string;
}