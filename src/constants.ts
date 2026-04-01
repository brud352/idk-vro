export interface Game {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  downloadUrl: string;
  categories: string[];
  price: string;
  notice?: string;
  rating: number;
  createdAt?: any;
}

export const CATEGORIES = ['Todos', 'Ação', 'RPG', 'Estratégia', 'Aventura', 'Simulação', 'Apps', 'Metroidvania', '2D', 'Indie'];
export const DISCORD_URL = 'https://discord.gg/35ByhHv7bk';
export const WHITELISTED_EMAIL = 'luisplayzcanal@gmail.com';
