export const ITEM_TYPES = ['Parte superior', 'Parte inferior', 'Calzado', 'Complementos'] as const;
export const ITEM_COLORS = ['Blanco', 'Negro', 'Azul', 'Rojo'] as const;
export const ITEM_SEASONS = ['Primavera', 'Verano', 'Otoño', 'Invierno'] as const;
export const ITEM_STYLES = ['Casual', 'Formal', 'Deportivo'] as const;

export const DEFAULT_ITEM_IMAGE_URL =
  'https://images.unsplash.com/photo-1782227286076-4f5153a8cdac?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D';

export const WARDROBE_CATEGORY_TABS = [
  { id: 'all', label: 'Todas las prendas', types: null },
  { id: 'tops', label: 'Parte superior', types: ['Parte superior'] },
  { id: 'bottoms', label: 'Parte inferior', types: ['Parte inferior'] },
  { id: 'shoes', label: 'Calzado', types: ['Calzado'] },
  { id: 'accesories', label: 'Abrigos', types: ['Complementos'] },
] as const;

export type ItemType = (typeof ITEM_TYPES)[number];
export type ItemColor = (typeof ITEM_COLORS)[number];
export type ItemSeason = (typeof ITEM_SEASONS)[number];
export type ItemStyle = (typeof ITEM_STYLES)[number];
