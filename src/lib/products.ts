import type { Product } from "@/types/theme.types";
const img = (id: string) => `https://images.unsplash.com/${id}?w=800&q=80&auto=format&fit=crop`;
export const PRODUCTS: Product[] = [
  { id: "p1", name: "Linen Overshirt", price: 49, compareAt: 69, image: img("photo-1596755094514-f87e34085b2c"), category: "Men", rating: 4.8 },
  { id: "p2", name: "Minimal Leather Tote", price: 129, compareAt: 159, image: img("photo-1548036328-c9fa89d128fa"), category: "Bags", rating: 4.9 },
  { id: "p3", name: "Ceramic Vase Set", price: 39, image: img("photo-1578500494198-246f612d3b3d"), category: "Home", rating: 4.7 },
  { id: "p4", name: "Classic White Sneakers", price: 89, compareAt: 110, image: img("photo-1549298916-b41d501d3772"), category: "Shoes", rating: 4.8 },
  { id: "p5", name: "Wool Blend Coat", price: 149, compareAt: 199, image: img("photo-1539533018447-63fcce2678e3"), category: "Women", rating: 4.9 },
  { id: "p6", name: "Aviator Sunglasses", price: 59, image: img("photo-1572635196237-14b3f281503f"), category: "Accessories", rating: 4.6 },
  { id: "p7", name: "Scented Candle — Amber", price: 24, compareAt: 32, image: img("photo-1602874801007-bd458bb1b8b6"), category: "Home", rating: 4.7 },
  { id: "p8", name: "Canvas Backpack", price: 79, image: img("photo-1553062407-98eeb64c6a62"), category: "Bags", rating: 4.8 },
];
