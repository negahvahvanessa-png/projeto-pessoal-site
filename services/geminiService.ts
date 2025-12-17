import { GoogleGenAI, Type } from "@google/genai";
import { Product, Banner, Highlight, StoreData } from "../types";

const API_KEY = process.env.API_KEY || '';

export const generateStoreData = async (theme: string, storeName: string): Promise<StoreData> => {
  if (!API_KEY) {
    console.error("API Key is missing");
    return getFallbackData(theme);
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Gere conteúdo para uma loja online chamada "${storeName}" com o tema "${theme}".
      1. Crie uma lista de 8 a 12 produtos realistas.
      2. Crie 3 banners promocionais criativos.
      3. Crie 4 "tags" ou "destaques" curtos (máximo 2 palavras) que sirvam de botões de filtro rápido (ex: "Mais Vendidos", "Ofertas", "Exclusivos").
      
      Preços em Reais (número). Descrições vendedoras.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            products: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  price: { type: Type.NUMBER },
                  category: { type: Type.STRING },
                  imageKeyword: { type: Type.STRING }
                },
                required: ["id", "name", "description", "price", "category", "imageKeyword"]
              }
            },
            banners: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  headline: { type: Type.STRING },
                  subheadline: { type: Type.STRING },
                  imageKeyword: { type: Type.STRING }
                },
                required: ["headline", "subheadline", "imageKeyword"]
              }
            },
            highlights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING }
                },
                required: ["label"]
              }
            }
          },
          required: ["products", "banners", "highlights"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    
    // Process products images
    const products: Product[] = (data.products || []).map((p: any, index: number) => ({
      ...p,
      imageUrl: `https://picsum.photos/seed/${p.imageKeyword}${index}/400/400`
    }));

    // Process banners
    const banners: Banner[] = (data.banners || []).map((b: any, index: number) => ({
      ...b,
      id: `banner-${Date.now()}-${index}`,
      imageUrl: ''
    }));

    // Process highlights
    const highlights: Highlight[] = (data.highlights || []).map((h: any, index: number) => ({
      id: `highlight-${index}`,
      label: h.label
    }));

    return { products, banners, highlights };

  } catch (error) {
    console.error("Gemini generation failed:", error);
    return getFallbackData(theme);
  }
};

const getFallbackData = (theme: string): StoreData => {
  return {
    products: [
      { id: '1', name: 'Produto Exemplo 1', description: 'Um produto incrível para você.', price: 49.90, category: 'Geral', imageUrl: 'https://picsum.photos/seed/p1/400/400' },
      { id: '2', name: 'Produto Exemplo 2', description: 'Qualidade garantida.', price: 29.90, category: 'Geral', imageUrl: 'https://picsum.photos/seed/p2/400/400' },
      { id: '3', name: 'Produto Exemplo 3', description: 'O favorito dos clientes.', price: 99.90, category: 'Destaques', imageUrl: 'https://picsum.photos/seed/p3/400/400' },
    ],
    banners: [
      { id: 'b1', headline: "Bem-vindo à nossa loja!", subheadline: `Tudo de melhor em ${theme}`, imageKeyword: "shop", imageUrl: '' },
      { id: 'b2', headline: "Ofertas Especiais", subheadline: "Confira nossos preços imperdíveis", imageKeyword: "sale", imageUrl: '' },
      { id: 'b3', headline: "Qualidade Premium", subheadline: "Produtos selecionados para você", imageKeyword: "quality", imageUrl: '' }
    ],
    highlights: [
      { id: 'h1', label: 'Mais Vendidos' },
      { id: 'h2', label: 'Lançamentos' },
      { id: 'h3', label: 'Ofertas' },
      { id: 'h4', label: 'Premium' }
    ]
  };
};