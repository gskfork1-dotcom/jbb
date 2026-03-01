"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ImageUploadFixed as ImageUpload } from "@/components/ui/image-upload-fixed";
import { CategorySelect, CategoryBadge } from "@/components/ui/category-select";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { Product } from "@/lib/types";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Plus, Trash2, Edit, Package, ShoppingBag, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { SupabaseImageFixed as SupabaseImage } from "@/components/ui/supabase-image-fixed";

export default function SellerProductsPage() {
  const { data: session } = useSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const router = useRouter();

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    imageUrl: "",
    category: "makanan", // Gunakan ID dari constants
  });

  const fetchProducts = async () => {
    if (!session) return;
    try {
      console.log("VALIDATION: Fetching products for seller:", session.user.id);
      const res = await fetch(`/api/products?sellerId=${session.user.id}`);
      const data: Product[] = await res.json();
      console.log("VALIDATION: Fetched products count:", data.length);
      console.log("VALIDATION: Fetched products:", data.map((p: Product) => ({ id: p.id, name: p.name, imageUrl: p.imageUrl })));
      
      // Filter out soft deleted products (products with [DELETED] prefix)
      const activeProducts = data.filter((p: Product) => !p.name.startsWith('[DELETED]'));
      console.log("VALIDATION: Active products after filtering soft deleted:", activeProducts.length);
      
      // DEBUG: Check if problematic image is in the fetched products
      const problematicProduct = activeProducts.find((p: Product) => p.imageUrl && p.imageUrl.includes("e9b5a3b5-7db9-4533-a84e-7aa727b163bf.png"));
      if (problematicProduct) {
        console.log("DEBUG: Found problematic product in fetched data:", {
          id: problematicProduct.id,
          name: problematicProduct.name,
          imageUrl: problematicProduct.imageUrl
        });
        console.log("DEBUG: This product will trigger the image loading error");
      }
      
      setProducts(activeProducts);
    } catch (err) {
      toast.error("Gagal memuat produk");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session && session.user.role !== 'seller') {
       router.push('/dashboard');
    }
    fetchProducts();
  }, [session]);

  const handleEdit = (p: Product) => {
    setFormData({
      name: p.name,
      description: p.description || "",
      price: p.price.toString(),
      stock: p.stock.toString(),
      imageUrl: p.imageUrl || "",
      category: p.category || "makanan", // Default ke makanan jika tidak ada
    });
    setEditingId(p.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    console.log("=== DELETE PRODUCT DEBUG START ===");
    console.log("DEBUG: Attempting to delete product with ID:", id);
    console.log("DEBUG: Current session:", session);
    
    // VALIDATION: Check current state before delete
    console.log("VALIDATION: Products count before delete:", products.length);
    console.log("VALIDATION: Product being deleted exists in state:", products.some((p: Product) => p.id === id));
    
    // VALIDATION: Check if product exists and get its details
    const productToDelete = products.find((p: Product) => p.id === id);
    if (productToDelete) {
      console.log("VALIDATION: Product details:", {
        id: productToDelete.id,
        name: productToDelete.name,
        sellerId: productToDelete.sellerId,
        currentUserId: session?.user?.id,
        isOwner: productToDelete.sellerId === session?.user?.id
      });
    }
    
    try {
      console.log("DEBUG: Sending DELETE request to:", `/api/products/${id}`);
      
      // Get the session token from localStorage if available
      const sessionData = localStorage.getItem('better-auth.session');
      console.log("DEBUG: Session data from localStorage:", sessionData);
      
      // Check all available cookies
      console.log("DEBUG: Document cookies:", document.cookie);
      
      // Check for better-auth specific cookies
      const sessionToken = document.cookie.split(';').find(cookie => cookie.trim().startsWith('better-auth.session_token='));
      console.log("DEBUG: Better-auth session token:", sessionToken ? sessionToken.substring(0, 50) + '...' : 'Not found');
      
      // Prepare headers
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      
      // Add session token to headers if available
      if (sessionData) {
        try {
          const parsedSession = JSON.parse(sessionData);
          console.log("DEBUG: Parsed session data:", parsedSession);
          if (parsedSession.sessionToken) {
            headers["Authorization"] = `Bearer ${parsedSession.sessionToken}`;
            console.log("DEBUG: Added Authorization header with session token");
          }
        } catch (e) {
          console.log("DEBUG: Failed to parse session data:", e);
        }
      }
      
      console.log("DEBUG: Final request headers:", headers);
      
      // Add delete options to body - auto soft delete if there are dependencies
      const deleteOptions = {
        forceDelete: false,
        softDelete: true, // Always use soft delete to handle dependencies gracefully
        deleteImage: false, // Don't delete image for soft deleted products
      };
      
      console.log("DEBUG: Delete options:", deleteOptions);
      console.log("DEBUG: Using soft delete to handle dependencies gracefully");
      
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
        credentials: "include", // Pastikan cookies dikirim
        headers,
        body: JSON.stringify(deleteOptions),
      });
      
      console.log("DEBUG: Response status:", res.status);
      console.log("DEBUG: Response ok:", res.ok);
      console.log("DEBUG: Response headers:", Object.fromEntries(res.headers.entries()));
      
      const responseText = await res.text();
      console.log("DEBUG: Response body:", responseText);
      
      if (res.ok) {
        console.log("✅ VALIDATION: Delete successful - about to call fetchProducts()");
        console.log("VALIDATION: This will cause a brief period where deleted product might still be visible");
        // Check if it was soft deleted or hard deleted
        try {
          const responseData = JSON.parse(responseText);
          if (responseData.softDelete) {
            toast.success("Produk berhasil diarsipkan");
          } else {
            toast.success("Produk berhasil dihapus permanen");
          }
        } catch {
          toast.success("Produk berhasil dihapus");
        }
        
        // OPTIMISTIC UPDATE: Remove from state immediately
        console.log("VALIDATION: Current products before optimistic update:", products.map((p: Product) => ({ id: p.id, name: p.name })));
        const updatedProducts = products.filter((p: Product) => p.id !== id);
        console.log("VALIDATION: Products after optimistic update:", updatedProducts.map((p: Product) => ({ id: p.id, name: p.name })));
        setProducts(updatedProducts);
        
        // Then fetch fresh data
        fetchProducts();
      } else {
        console.log("❌ DEBUG: Delete failed with status:", res.status);
        
        // Try to parse error response
        let errorMessage = "Gagal menghapus produk";
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.error || errorMessage;
          if (errorData.debug) {
            console.log("DEBUG: Error debug info:", errorData.debug);
          }
          if (errorData.details) {
            console.log("DEBUG: Error details:", errorData.details);
          }
          if (errorData.recommendations) {
            console.log("DEBUG: Error recommendations:", errorData.recommendations);
          }
        } catch (e) {
          console.log("DEBUG: Failed to parse error response:", e);
        }
        
        // Enhanced error handling based on status code
        if (res.status === 401) {
          errorMessage = "Anda tidak memiliki otorisasi. Silakan login kembali.";
          console.log("DEBUG: Authentication error - user needs to re-login");
        } else if (res.status === 403) {
          errorMessage = "Anda tidak bisa menghapus produk ini.";
          console.log("DEBUG: Authorization error - product ownership issue");
        } else if (res.status === 409) {
          errorMessage = "Produk tidak dapat dihapus karena memiliki riwayat pesanan. Produk akan diarsipkan.";
          console.log("DEBUG: Conflict error - product has dependencies, but soft delete should handle this");
        }
        
        toast.error(errorMessage);
      }
    } catch (err) {
      console.log("❌ DEBUG: Exception during delete:", err);
      toast.error("Terjadi kesalahan jaringan. Silakan coba lagi.");
    }
    
    console.log("=== DELETE PRODUCT DEBUG END ===");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/products/${editingId}` : "/api/products";
      const method = editingId ? "PUT" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast.success(editingId ? "Produk berhasil diperbarui" : "Produk berhasil ditambahkan");
        setShowForm(false);
        setEditingId(null);
        setFormData({ name: "", description: "", price: "", stock: "", imageUrl: "", category: "makanan" });
        fetchProducts();
      } else {
        toast.error("Gagal menyimpan produk");
      }
    } catch (err) {
      toast.error("Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ name: "", description: "", price: "", stock: "", imageUrl: "", category: "makanan" });
  };

  if (!session) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Kelola Produk Toko</h1>
            <p className="text-muted-foreground">Tambah, edit, atau hapus produk UMKM Anda.</p>
          </div>
          {!showForm && (
            <Button onClick={() => setShowForm(true)} className="bg-orange-600 hover:bg-orange-700">
              <Plus className="mr-2 h-4 w-4" /> Tambah Produk
            </Button>
          )}
        </div>

        {showForm && (
          <Card className="mb-8 border-orange-200">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{editingId ? "Edit Produk" : "Tambah Produk Baru"}</CardTitle>
              <Button variant="ghost" size="icon" onClick={cancelForm}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nama Produk</Label>
                    <Input id="name" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Contoh: Kripik Tempe Renyah" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Kategori</Label>
                    <CategorySelect
                      value={formData.category}
                      onChange={(value) => setFormData({...formData, category: value})}
                      placeholder="Pilih kategori produk"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="price">Harga (Rp)</Label>
                      <Input id="price" type="number" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} placeholder="15000" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="stock">Stok</Label>
                      <Input id="stock" type="number" required value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} placeholder="100" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Deskripsi</Label>
                    <Textarea id="description" className="min-h-[120px]" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Ceritakan tentang keunggulan produk Anda..." />
                  </div>
                </div>
                
                <div className="space-y-4">
                   <Label>Foto Produk</Label>
                   <ImageUpload
                     route="/api/upload"
                     value={formData.imageUrl}
                     onChange={(url) => setFormData({...formData, imageUrl: Array.isArray(url) ? url[0] : url})}
                   />
                   <div className="flex gap-4 pt-4">
                     <Button type="button" variant="outline" onClick={cancelForm} className="flex-1 h-12">
                       Batal
                     </Button>
                     <Button type="submit" disabled={saving} className="flex-1 bg-orange-600 hover:bg-orange-700 h-12">
                       {saving ? <Loader2 className="animate-spin mr-2" /> : null}
                       {editingId ? "Perbarui Produk" : "Simpan Produk"}
                     </Button>
                   </div>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {loading ? (
            Array(4).fill(0).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="aspect-video bg-gray-200" />
                <CardContent className="p-4 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </CardContent>
              </Card>
            ))
          ) : products.length > 0 ? (
            products.map((p: Product) => {
              // VALIDATION: Check if this is the problematic product
              const isProblematicImage = p.imageUrl && p.imageUrl.includes("e9b5a3b5-7db9-4533-a84e-7aa727b163bf.png");
              if (isProblematicImage) {
                console.log("VALIDATION: About to render problematic product:", {
                  id: p.id,
                  name: p.name,
                  imageUrl: p.imageUrl
                });
                console.log("VALIDATION: This will trigger SupabaseImageFixed component");
              }
              
              return (
                <Card key={p.id} className="overflow-hidden group hover:shadow-md transition-shadow">
                  <div className="relative aspect-video">
                    <SupabaseImage
                      src={p.imageUrl || "https://images.unsplash.com/photo-1542838132-92c53300491e"}
                      alt={p.name}
                      fill
                      className="object-cover"
                      fallbackSrc="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80"
                    />
                    <div className="absolute top-2 right-2">
                      <CategoryBadge categoryId={p.category} className="bg-white/90 hover:bg-white" />
                    </div>
                  </div>
                  <CardContent className="p-4">
                     <h3 className="font-bold text-lg truncate mb-1">{p.name}</h3>
                     <div className="flex items-center justify-between">
                       <p className="text-orange-600 font-bold">Rp {p.price.toLocaleString()}</p>
                       <p className="text-sm text-muted-foreground">Stok: {p.stock}</p>
                     </div>
                  </CardContent>
                  <div className="flex border-t divide-x">
                  <Button 
                    variant="ghost" 
                    onClick={() => handleEdit(p)}
                    className="flex-1 rounded-none h-12 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                  >
                    <Edit className="mr-2 h-4 w-4" /> Edit
                  </Button>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        className="flex-1 rounded-none h-12 hover:bg-red-50 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="mr-2 h-4 w-4" /> Hapus
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Produk?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Apakah Anda yakin ingin menghapus <strong>{p.name}</strong>?
                          <br /><br />
                          <strong>Perhatian:</strong> Jika produk memiliki riwayat pesanan, produk akan diarsipkan (soft delete) dan tidak akan ditampilkan di toko.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(p.id)}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Hapus
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                  </div>
                </Card>
              );
            })
          ) : (
            <div className="col-span-full py-20 text-center bg-white rounded-xl border border-dashed">
               <Package className="mx-auto h-12 w-12 text-gray-300 mb-4" />
               <p className="text-gray-500">Anda belum memiliki produk.</p>
               <Button onClick={() => setShowForm(true)} variant="link" className="text-orange-600 mt-2">
                 Tambah produk pertama Anda
               </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
