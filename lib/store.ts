import { create } from 'zustand';

interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    imageUrl: string;
    stock?: number;
    seller: {
      name: string;
    };
  };
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  setItems: (items: CartItem[]) => void;
  addItem: (product: any) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  clearCart: () => void;
  total: number;
  fetchCart: () => Promise<void>;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  isOpen: false,
  total: 0,
  setIsOpen: (isOpen) => set({ isOpen }),
  setItems: (items) => {
    const total = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    set({ items, total });
  },
  fetchCart: async () => {
    try {
      const res = await fetch('/api/cart');
      if (res.ok) {
        const data = await res.json();
        get().setItems(data);
      }
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    }
  },
  addItem: async (product) => {
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        productId: product.id, 
        quantity: product.quantity || 1 
      }),
    });
    
    if (res.ok) {
      const data = await res.json();
      get().setItems(data);
      get().setIsOpen(true); // Open cart automatically
    } else {
      const error = await res.json();
      throw new Error(error.error || 'Failed to add to cart');
    }
  },
  removeItem: async (id) => {
    const res = await fetch(`/api/cart?productId=${id}`, {
      method: 'DELETE',
    });
    
    if (res.ok) {
      const data = await res.json();
      get().setItems(data);
    } else {
      const error = await res.json();
      throw new Error(error.error || 'Failed to remove from cart');
    }
  },
  clearCart: () => set({ items: [], total: 0 }),
}));
