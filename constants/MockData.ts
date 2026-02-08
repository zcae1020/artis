export interface Product {
  id: string;
  title: string;
  artist: string;
  price: number;
  imageUrl: string;
  description: string;
}

export const PRODUCTS: Product[] = [
  {
    id: '1',
    title: 'Abstract Harmony',
    artist: 'Elena Rossi',
    price: 1200000,
    imageUrl: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=800',
    description: 'A vibrant exploration of color and form, capturing the essence of modern abstract expressionism.',
  },
  {
    id: '2',
    title: 'Neon Dreams',
    artist: 'Marcus Wright',
    price: 850000,
    imageUrl: 'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=800',
    description: 'A cyberpunk-inspired piece that glows with the energy of a futuristic cityscape.',
  },
  {
    id: '3',
    title: 'Pastel Serenity',
    artist: 'Sarah Jenkins',
    price: 640000,
    imageUrl: 'https://images.unsplash.com/photo-1554188248-986adbb73be4?auto=format&fit=crop&q=80&w=800',
    description: 'Soft tones and fluid shapes create a calming atmosphere, perfect for minimalist spaces.',
  },
  {
    id: '4',
    title: 'Geometric Pulse',
    artist: 'David Chen',
    price: 2100000,
    imageUrl: 'https://images.unsplash.com/photo-1508898578281-774ac4893c0c?auto=format&fit=crop&q=80&w=800',
    description: 'Bold lines and sharp angles define this striking geometric composition.',
  },
  {
    id: '5',
    title: 'Floral Whisper',
    artist: 'Yumi Katsura',
    price: 450000,
    imageUrl: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&q=80&w=800',
    description: 'Delicate brushwork brings the beauty of nature into sharp, evocative focus.',
  },
  {
    id: '6',
    title: 'Oceanic Depths',
    artist: 'Robert Thal',
    price: 1550000,
    imageUrl: 'https://images.unsplash.com/photo-1518998053574-53ee75de7a91?auto=format&fit=crop&q=80&w=800',
    description: 'An immersive piece reflecting the infinite movements of the deep blue sea.',
  },
];
