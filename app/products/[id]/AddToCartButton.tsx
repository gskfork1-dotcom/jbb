"use client";

import { Button } from "@/components/ui/button";
import { ShoppingCart, Loader2 } from "lucide-react";
import { useCartStore } from "@/lib/store";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ProductQuantitySelector } from "@/components/ProductQuantitySelector";
import { useState } from "react";

interface AddToCartButtonProps {
  product: {
    id: string;
    name: string;
    price: number;
    stock: number;
    seller?: {
      name: string;
    };
  };
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const { addItem } = useCartStore();
  const { data: session } = useSession();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!session) {
      router.push("/auth");
      return;
    }

    if (quantity > product.stock) {
      toast.error(`Stok tidak mencukupi. Tersedia ${product.stock} produk.`);
      return;
    }

    setLoading(true);
    try {
      await addItem({ ...product, quantity });
      toast.success(`${quantity} ${product.name} berhasil ditambahkan ke keranjang`);
    } catch (error) {
      toast.error("Gagal menambahkan produk ke keranjang");
    } finally {
      setLoading(false);
    }
  };

  const totalPrice = product.price * quantity;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-600">Jumlah:</span>
        <ProductQuantitySelector 
          stock={product.stock} 
          onQuantityChange={setQuantity}
        />
      </div>
      
      <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
        <span className="text-sm font-medium">Total Harga:</span>
        <span className="text-lg font-bold text-orange-600">
          Rp {totalPrice.toLocaleString("id-ID")}
        </span>
      </div>

      <div className="flex gap-4">
        <Button 
          variant="outline" 
          className="flex-1 h-14 border-orange-600 text-orange-600 hover:bg-orange-50 text-lg"
          onClick={handleAdd}
          disabled={loading || product.stock === 0}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Menambahkan...
            </>
          ) : (
            <>
              <ShoppingCart className="mr-2 h-5 w-5" />
              Masukkan Keranjang
            </>
          )}
        </Button>
        <Button 
          className="flex-1 bg-orange-600 h-14 text-lg hover:bg-orange-700"
          disabled={loading || product.stock === 0}
          onClick={handleAdd}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Memproses...
            </>
          ) : (
            "Beli Sekarang"
          )}
        </Button>
      </div>
      
      {product.stock === 0 && (
        <div className="text-center text-red-600 font-medium">
          Stok habis
        </div>
      )}
    </div>
  );
}
