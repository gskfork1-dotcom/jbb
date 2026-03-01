"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { useCartStore } from "@/lib/store";
import { useSession } from "@/lib/auth-client";
import { ShoppingCart, Store, Package } from "lucide-react";
import Image from "next/image";
import { SupabaseImageFixed as SupabaseImage } from "@/components/ui/supabase-image-fixed";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { CategoryBadge } from "@/components/ui/category-select";
import { useState } from "react";

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  imageUrl?: string;
  category: string;
  sellerId: string;
  seller?: {
    name: string;
  };
}

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCartStore();
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!session) {
      router.push("/auth");
      return;
    }

    if (product.stock <= 0) {
      toast.error("Stok habis");
      return;
    }

    setLoading(true);
    try {
      await addItem(product);
      toast.success("Hasil bumi berhasil ditambah ke keranjang");
    } catch (error: any) {
      toast.error(error.message || "Gagal menambahkan ke keranjang");
    } finally {
      setLoading(false);
    }
  };

  const getStockStatus = () => {
    if (product.stock <= 0) return { text: "Habis", color: "bg-red-100 text-red-600" };
    if (product.stock <= 5) return { text: `Tersisa ${product.stock}`, color: "bg-orange-100 text-orange-600" };
    return { text: "Tersedia", color: "bg-green-100 text-green-600" };
  };

  const stockStatus = getStockStatus();

  return (
    <Card 
      className="group cursor-pointer overflow-hidden transition-all hover:shadow-lg"
      onClick={() => router.push(`/products/${product.id}`)}
    >
      <div className="relative aspect-square overflow-hidden">
        <SupabaseImage
          src={product.imageUrl || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80"}
          alt={product.name}
          fill
          className="object-cover transition-transform group-hover:scale-105"
        />
        <div className="absolute top-2 left-2">
          <CategoryBadge categoryId={product.category} />
        </div>
        {product.stock <= 5 && (
          <Badge className={`absolute top-2 right-2 ${stockStatus.color} text-xs font-bold`}>
            {stockStatus.text}
          </Badge>
        )}
      </div>
      <CardHeader className="p-3">
        <div className="space-y-1">
          <h3 className="line-clamp-2 text-sm font-medium leading-tight h-10">{product.name}</h3>
        </div>
      </CardHeader>
      <CardContent className="p-3 pt-0">
        <div className="flex items-center justify-between mb-2">
          <p className="text-lg font-bold text-green-700">
            Rp {product.price.toLocaleString("id-ID")}
          </p>
          <div className="flex items-center text-xs text-muted-foreground">
            <Package className="mr-1 h-3 w-3" />
            <span>{product.stock} stok</span>
          </div>
        </div>
        <div 
          className="mt-2 flex items-center text-xs text-muted-foreground hover:text-green-700 transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            if (product.sellerId) {
                router.push(`/shop/${product.sellerId}`);
            }
          }}
        >
          <Store className="mr-1 h-3 w-3" />
          <span>{product.seller?.name || "Warga Desa Buntu"}</span>
        </div>
      </CardContent>
      <CardFooter className="p-3 space-y-2">
        <Button
          variant="outline"
          className={`w-full ${
            product.stock <= 0
              ? "border-gray-300 text-gray-400 cursor-not-allowed"
              : "border-green-700 text-green-700 hover:bg-green-50"
          }`}
          onClick={handleAddToCart}
          disabled={loading || product.stock <= 0}
        >
          {loading ? (
            <>
              <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-green-700 border-t-transparent" />
              Menambahkan...
            </>
          ) : product.stock <= 0 ? (
            "Stok Habis"
          ) : (
            <>
              <ShoppingCart className="mr-2 h-4 w-4" />
              Tambah
            </>
          )}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-green-700 hover:text-green-800 hover:bg-green-50"
          onClick={(e) => {
            e.stopPropagation();
            router.push("/products");
          }}
        >
          Lihat Produk Lainnya
        </Button>
      </CardFooter>
    </Card>
  );
}
