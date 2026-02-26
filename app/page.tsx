"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { Navbar } from "@/components/Navbar";
import {
  ShoppingBag,
  Truck,
  ShieldCheck,
  Heart,
  Search,
  ChevronRight,
  Star,
  Award,
  Zap,
  Store,
  MapPin,
  Clock,
  X
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PRODUCT_CATEGORIES, getCategoryById } from "@/lib/constants";
import { CategoryCard } from "@/components/ui/category-select";

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [resolvedSearchParams, setResolvedSearchParams] = useState<{ category?: string }>({});
  const { data: session } = useSession();
  const router = useRouter();
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const category = resolvedSearchParams?.category;
  
  useEffect(() => {
    const resolveParams = async () => {
      try {
        console.log("DEBUG: Resolving searchParams...");
        console.log("DEBUG: searchParams type:", typeof searchParams);
        console.log("DEBUG: searchParams value:", searchParams);
        const params = await searchParams;
        console.log("DEBUG: Resolved searchParams:", params);
        setResolvedSearchParams(params);
      } catch (error) {
        console.error("DEBUG: Error resolving searchParams:", error);
        setResolvedSearchParams({});
      }
    };
    resolveParams();
  }, [searchParams]);

  console.log("DEBUG: Starting products query with category:", category);
  
  useEffect(() => {
    console.log("DEBUG: fetchProducts useEffect triggered, category:", category);
    const fetchProducts = async () => {
      console.log("DEBUG: Starting fetchProducts with category:", category);
      setLoading(true);
      try {
        // Handle category filtering - support both ID and name
        let categoryFilter = category;
        if (category && !getCategoryById(category)) {
          // Jika category adalah nama lama, coba cari berdasarkan nama
          const foundCategory = PRODUCT_CATEGORIES.find(cat =>
            cat.name === category || cat.displayName === category
          );
          categoryFilter = foundCategory?.id || category;
        }

        const response = await fetch(`/api/products${categoryFilter ? `?category=${categoryFilter}` : ''}`);
        if (response.ok) {
          const data = await response.json();
          setAllProducts(data);
          console.log("DEBUG: Products query successful, found:", data.length, "products");
        } else {
          console.error("DEBUG: Failed to fetch products");
          setAllProducts([]);
        }
      } catch (error) {
        console.error("DEBUG: Error in products query:", error);
        setAllProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category, resolvedSearchParams]);

  // Gunakan kategori dari constants
  const categories = PRODUCT_CATEGORIES;

  // Handler untuk tombol dengan pengecekan login
  const handleExploreMarket = () => {
    if (!session) {
      router.push("/auth");
    } else {
      // Menampilkan SEMUA produk - tetap di halaman utama tanpa filter
      router.push("/");
    }
  };

  const handleExploreHarvest = () => {
    if (!session) {
      router.push("/auth");
    } else {
      // Menampilkan produk dengan kategori sayur_mayur
      router.push("/?category=sayur_mayur");
    }
  };

  const handleSellHarvest = () => {
    if (!session) {
      router.push("/auth");
    } else {
      router.push("/dashboard/seller/products");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <Navbar />
      
      {/* Search Header for Mobile */}
      <div className="bg-green-700 p-4 md:hidden">
         <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input className="h-10 border-none bg-white pl-10 text-sm focus-visible:ring-0" placeholder="Cari hasil bumi Desa Buntu..." />
         </div>
      </div>

      {/* Hero Banner Section */}
      {!category && (
        <section className="relative overflow-hidden bg-green-700 pb-16 pt-12 text-white md:pb-24 md:pt-20">
          <div className="container relative z-10 mx-auto px-4">
            <div className="flex flex-col items-center gap-12 lg:flex-row">
              <div className="flex-1 space-y-6 text-center lg:text-left">
                <Badge className="bg-white/20 text-white border-none hover:bg-white/30 text-sm py-1 px-4">
                  🌾 Pasar Digital Warga Desa Buntu
                </Badge>
                <h1 className="text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
                  Hasil Bumi Desa <span className="text-green-200">Untuk Kita Semua</span>
                </h1>
                <p className="max-w-xl text-lg text-green-50 opacity-90 md:text-xl">
                  Pasar digital gotong royong warga Desa Buntu. Jual beli hasil kebun, ternak, dapur, dan kerajinan tangan dengan suasana kekeluargaan.
                </p>
                <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 pt-4">
                  <Button 
                    size="lg" 
                    className="bg-white text-green-700 hover:bg-green-50 px-8 py-6 text-lg font-bold shadow-xl"
                    onClick={handleExploreMarket}
                  >
                    Jelajahi Pasar
                  </Button>
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="border-white text-white hover:bg-white/10 px-8 py-6 text-lg font-bold"
                    onClick={handleExploreHarvest}
                  >
                    Jelajahi Hasil Bumi
                  </Button>
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="border-white text-white hover:bg-white/10 px-8 py-6 text-lg font-bold"
                    onClick={handleSellHarvest}
                  >
                    Jual Hasil Bumi
                  </Button>
                </div>
              </div>
              <div className="hidden lg:block flex-1">
                <div className="relative h-[400px] w-full">
                  <Image 
                    src="https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=800&q=80" 
                    alt="Hasil Bumi Desa" 
                    fill 
                    className="rounded-2xl object-cover shadow-2xl ring-8 ring-white/10"
                  />
                  <div className="absolute -bottom-6 -left-6 rounded-2xl bg-white p-6 shadow-xl">
                     <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                          <Award className="h-6 w-6 text-green-700" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900">100% Hasil Bumi Asli</p>
                          <p className="text-xs text-gray-500">Dari warga Desa Buntu</p>
                        </div>
                     </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 h-[500px] w-[500px] rounded-full bg-green-600/30 blur-3xl" />
          <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 h-[500px] w-[500px] rounded-full bg-green-800/30 blur-3xl" />
        </section>
      )}

      {/* Categories Grid */}
      <section className={`container mx-auto px-4 ${category ? 'pt-8' : '-mt-10'} relative z-20`}>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4 bg-white p-6 rounded-2xl shadow-xl border">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={category === cat.id ? "/" : `/?category=${cat.id}`}
            >
              <CategoryCard
                category={cat}
                isSelected={category === cat.id}
              />
            </Link>
          ))}
        </div>
      </section>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-16 space-y-16">
        
        {/* Featured Section */}
        <section id="products">
          <div className="mb-8 flex items-end justify-between">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
                {category ? `Produk: ${getCategoryById(category)?.displayName || category}` : "Hasil Bumi Terbaru 🌾"}
              </h2>
              <p className="text-muted-foreground">
                {category ? `Menampilkan ${getCategoryById(category)?.displayName || category} dari warga Desa Buntu` : "Produk hasil bumi yang baru saja dipanen oleh warga Desa Buntu."}
              </p>
            </div>
            {category && (
              <Button asChild variant="outline" size="sm" className="rounded-full">
                <Link href="/" className="flex items-center gap-2">
                  <X className="h-4 w-4" /> Hapus Filter
                </Link>
              </Button>
            )}
            {!category && (
              <Button 
                variant="ghost" 
                className="text-green-700 hover:text-green-800 font-bold group"
                onClick={handleExploreMarket}
              >
                Lihat Semua <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            )}
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-3xl border border-dashed">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700 mb-4"></div>
              <h3 className="text-xl font-medium text-gray-600">Memuat produk...</h3>
            </div>
          ) : allProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {allProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-3xl border border-dashed">
              <ShoppingBag className="mb-4 h-16 w-16 text-gray-200" />
              <h3 className="text-xl font-medium text-gray-600">Hasil panen sedang dipersiapkan</h3>
              <p className="text-gray-500">Warga Desa Buntu sedang memanen produk terbaik untuk Anda.</p>
            </div>
          )}
        </section>

        {/* Banner Promo Section */}
        {!category && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="relative h-[240px] rounded-3xl overflow-hidden group">
              <Image 
                src="https://images.unsplash.com/photo-1625246333195-78b9b3f5b3b5?auto=format&fit=crop&w=800&q=80" 
                alt="Hasil Kebun Desa" 
                fill 
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent p-8 flex flex-col justify-center">
                <Badge className="w-fit mb-3 bg-white text-black font-bold">Hasil Kebun</Badge>
                <h3 className="text-3xl font-bold text-white mb-2">Segar dari Kebun<br/>Warga Buntu</h3>
                <Button 
                  size="sm" 
                  className="w-fit bg-white text-black hover:bg-gray-100 font-bold"
                  onClick={handleExploreHarvest}
                >
                  Lihat Kebun
                </Button>
              </div>
            </div>
            <div className="relative h-[240px] rounded-3xl overflow-hidden group">
              <Image 
                src="https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=800&q=80" 
                alt="Masakan Desa" 
                fill 
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent p-8 flex flex-col justify-center">
                <Badge className="w-fit mb-3 bg-white text-black font-bold">Masakan Rumah</Badge>
                <h3 className="text-3xl font-bold text-white mb-2">Rasa Ibu-ibu<br/>Desa Buntu</h3>
                <Button asChild size="sm" className="w-fit bg-white text-black hover:bg-gray-100 font-bold">
                  <Link href="/?category=hasil_dapur">Coba Masakan</Link>
                </Button>
              </div>
            </div>
          </section>
        )}

        {/* Benefits Section */}
        <section className="bg-white p-10 rounded-[40px] border shadow-sm">
           <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900">Mengapa Belanja di JBB?</h2>
              <p className="text-muted-foreground mt-2">Pasar digital gotong royong warga Desa Buntu untuk kemakmuran bersama.</p>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              <div className="text-center space-y-4">
                <div className="mx-auto h-16 w-16 bg-green-100 rounded-2xl flex items-center justify-center">
                  <Heart className="h-8 w-8 text-green-700" />
                </div>
                <h4 className="text-xl font-bold">Dari Warga Untuk Warga</h4>
                <p className="text-gray-500 text-sm leading-relaxed">Hasil bumi langsung dari tetangga sekitar, segar dan masih hangat dari kebun atau dapur.</p>
              </div>
              <div className="text-center space-y-4">
                <div className="mx-auto h-16 w-16 bg-amber-100 rounded-2xl flex items-center justify-center">
                  <Truck className="h-8 w-8 text-amber-700" />
                </div>
                <h4 className="text-xl font-bold">Antar Sesama Warga</h4>
                <p className="text-gray-500 text-sm leading-relaxed">Pengiriman oleh warga Desa Buntu yang kenal baik, barang sampai dengan senyuman hangat.</p>
              </div>
              <div className="text-center space-y-4">
                <div className="mx-auto h-16 w-16 bg-blue-100 rounded-2xl flex items-center justify-center">
                  <Award className="h-8 w-8 text-blue-700" />
                </div>
                <h4 className="text-xl font-bold">Mendukung Ekonomi Desa</h4>
                <p className="text-gray-500 text-sm leading-relaxed">Setiap pembelian Anda membantu warga Desa Buntu sejahtera dan desa kita maju bersama.</p>
              </div>
           </div>
        </section>

        {/* About Section */}
        <section className="bg-green-50 p-10 rounded-[40px] border border-green-100">
           <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900">Tentang JBB - Jual Beli Buntu</h2>
              <p className="text-muted-foreground mt-2">Pasar digital gotong royong warga Desa Buntu Beunta</p>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-green-700">Sejarah Pasar Digital Desa</h3>
                <p className="text-gray-600 leading-relaxed">
                  JBB - Jual Beli Buntu lahir dari kebersamaan warga Desa Buntu Beunta yang ingin memajukan ekonomi desa. Dimulai dari gotong royong para ibu-ibu yang menjual hasil kebun dan dapur secara tradisional, kini berkembang menjadi pasar digital yang mempertahankan nilai-nilai kekeluargaan.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Setiap transaksi di JBB adalah bentuk dukungan langsung kepada warga Desa Buntu. Dari petani kecil hingga ibu rumah tangga yang membuat kerajinan tangan, semua bisa berpartisipasi dalam kemajuan desa bersama.
                </p>
              </div>
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-green-700">Nilai-Nilai Desa Buntu</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-green-700 text-white rounded-full flex items-center justify-center text-sm font-bold">1</div>
                    <div>
                      <h4 className="font-bold text-gray-900">Gotong Royong</h4>
                      <p className="text-gray-600 text-sm">Semua warga saling membantu dalam memajukan ekonomi desa</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-green-700 text-white rounded-full flex items-center justify-center text-sm font-bold">2</div>
                    <div>
                      <h4 className="font-bold text-gray-900">Kekeluargaan</h4>
                      <p className="text-gray-600 text-sm">Setiap pembeli dan penjual dianggap sebagai keluarga besar Desa Buntu</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-green-700 text-white rounded-full flex items-center justify-center text-sm font-bold">3</div>
                    <div>
                      <h4 className="font-bold text-gray-900">Kebersamaan</h4>
                      <p className="text-gray-600 text-sm">Kesejahteraan desa adalah tanggung jawab bersama seluruh warga</p>
                    </div>
                  </div>
                </div>
              </div>
           </div>
        </section>

      </main>

      {/* Footer Section */}
      <footer className="bg-white border-t pt-20 pb-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-4 mb-16">
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                 <div className="bg-green-700 p-1.5 rounded-lg">
                    <ShoppingBag className="h-6 w-6 text-white" />
                 </div>
                 <span className="text-2xl font-black text-green-700 tracking-tighter">JBB</span>
                 <span className="text-sm text-green-600 hidden sm:inline">Jual Beli Buntu</span>
              </div>
              <p className="text-gray-500 leading-relaxed">
                Pasar digital gotong royong warga Desa Buntu. Bersama kita majukan ekonomi desa melalui hasil bumi dan kerajinan tangan.
              </p>
              <div className="flex gap-4">
                 <Link href="#" className="h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-green-700 hover:text-white transition-colors">
                    <Star className="h-5 w-5" />
                 </Link>
                 <Link href="#" className="h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-green-700 hover:text-white transition-colors">
                    <Heart className="h-5 w-5" />
                 </Link>
              </div>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-6">Pasar Desa</h4>
              <ul className="space-y-4 text-gray-500">
                {PRODUCT_CATEGORIES.slice(0, 4).map((cat) => (
                  <li key={cat.id} className="hover:text-green-700 cursor-pointer transition-colors">
                    {cat.displayName}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-6">Bantuan Warga</h4>
              <ul className="space-y-4 text-gray-500">
                <li className="hover:text-green-700 cursor-pointer transition-colors">Hubungi Ketua RW</li>
                <li className="hover:text-green-700 cursor-pointer transition-colors">Cara Jual Hasil Bumi</li>
                <li className="hover:text-green-700 cursor-pointer transition-colors">Aturan Jual Beli</li>
                <li className="hover:text-green-700 cursor-pointer transition-colors">Posko Bantuan</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-6">Kantor Desa</h4>
              <ul className="space-y-4 text-gray-500">
                <li className="flex items-center gap-3">
                   <MapPin className="h-5 w-5 text-green-700" />
                   <span>Kantor Desa Buntu Beunta</span>
                </li>
                <li className="flex items-center gap-3">
                   <Clock className="h-5 w-5 text-green-700" />
                   <span>Setiap Hari: 06:00 - 18:00</span>
                </li>
                <li className="mt-6">
                   <p className="text-sm font-bold text-gray-900 mb-2">Info Pasar Desa</p>
                   <div className="flex gap-2">
                      <Input className="bg-gray-50" placeholder="Nomor WhatsApp" />
                      <Button className="bg-green-700 hover:bg-green-800">Daftar</Button>
                   </div>
                </li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
            <p>© 2024 JBB - Jual Beli Buntu. Gotong Royong Warga Desa Buntu.</p>
            <div className="flex gap-6">
               <span className="hover:text-green-700 cursor-pointer">Aturan Desa</span>
               <span className="hover:text-green-700 cursor-pointer">Kebijakan Privasi</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
