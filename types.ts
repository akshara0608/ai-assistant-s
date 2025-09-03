import { products } from './data/products';

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  imageUrl: string;
  description: string;
  sizes: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  size: string;
}

export type MessageSender = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  sender: MessageSender;
  text?: string;
  suggestedProducts?: Product[];
  feedback?: 'good' | 'bad' | null;
}

export interface GeminiAction {
    type: 'ADD_TO_CART' | 'REMOVE_FROM_CART' | 'SUMMARIZE_CART' | 'VIEW_PRODUCT' | 'NONE';
    productId?: (typeof products)[number]['id'];
    size?: string;
    quantity?: number;
}