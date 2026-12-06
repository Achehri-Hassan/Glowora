/** All product data lives here. Edit this file to add or change products. */

export type Category = 'makeup' | 'skincare' | 'fragrances';

export interface Product {
  id: string;
  name: string;
  desc: string;
  category: Category;
  price: number;
  oldPrice: number;
  rating: number;
  reviews: string;
  image: string; // put your own images at these paths
  bestSeller: boolean;
}

export const products: Product[] = [
  {
    id: 'perfume',
    name: 'Glowora Perfume',
    desc: 'Elegant fragrance for all occasions.',
    category: 'fragrances',
    price: 49.99,
    oldPrice: 69.99,
    rating: 4.8,
    reviews: '1.2k',
    image: '/assets/products/perfume.webp',
    bestSeller: true,
  },
  {
    id: 'lipstick',
    name: 'Luxury Lipstick',
    desc: 'Long-lasting matte lipstick.',
    category: 'makeup',
    price: 24.99,
    oldPrice: 34.99,
    rating: 4.7,
    reviews: '856',
    image: '/assets/products/lipstick.webp',
    bestSeller: false,
  },
  {
    id: 'cream',
    name: 'Hydrating Cream',
    desc: 'Deep moisture care.',
    category: 'skincare',
    price: 34.99,
    oldPrice: 44.99,
    rating: 4.9,
    reviews: '723',
    image: '/assets/products/cream.webp',
    bestSeller: true,
  },
  {
    id: 'palette',
    name: 'Eyeshadow Palette',
    desc: 'Rich colors & blendable.',
    category: 'makeup',
    price: 29.99,
    oldPrice: 39.99,
    rating: 4.8,
    reviews: '631',
    image: '/assets/products/palette.webp',
    bestSeller: true,
  },
];

export const money = (value: number): string => `$${value.toFixed(2)}`;

export const productById = new Map<string, Product>(products.map((p) => [p.id, p]));