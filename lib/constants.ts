/**
 * Constants terpusat untuk kategori produk
 * Source of truth untuk semua kategori di sistem
 */

export interface ProductCategory {
  id: string;           // ID unik untuk database (tanpa emoji)
  name: string;         // Nama lengkap dengan emoji untuk UI
  displayName: string;  // Nama tanpa emoji untuk fallback
  icon: string;         // Emoji icon
  color: string;        // CSS class untuk styling
  description?: string; // Deskripsi opsional
}

/**
 * Daftar lengkap kategori produk yang diizinkan
 * Urutan sesuai dengan prioritas/kebutuhan user
 */
export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: "hasil_ternak",
    name: "🐄 Hasil Ternak",
    displayName: "Hasil Ternak",
    icon: "🐄",
    color: "bg-amber-100 text-amber-700",
    description: "Produk hasil peternakan seperti daging, susu, telur, dll"
  },
  {
    id: "hasil_dapur",
    name: "🍲 Hasil Dapur",
    displayName: "Hasil Dapur",
    icon: "🍲",
    color: "bg-red-100 text-red-700",
    description: "Makanan olahan, masakan rumahan, kue, dll"
  },
  {
    id: "kerajinan_tangan",
    name: "🎨 Kerajinan Tangan",
    displayName: "Kerajinan Tangan",
    icon: "🎨",
    color: "bg-blue-100 text-blue-700",
    description: "Produk kerajinan, anyaman, ukir, dll"
  },
  {
    id: "sayur_mayur",
    name: "🥬 Sayur Mayur",
    displayName: "Sayur Mayur",
    icon: "🥬",
    color: "bg-lime-100 text-lime-700",
    description: "Sayuran segar dari kebun"
  },
  {
    id: "buah_buahan",
    name: "🍎 Buah-buahan",
    displayName: "Buah-buahan",
    icon: "🍎",
    color: "bg-orange-100 text-orange-700",
    description: "Buah segar dari kebun"
  },
  {
    id: "makanan",
    name: "Makanan",
    displayName: "Makanan",
    icon: "🍽️",
    color: "bg-green-100 text-green-700",
    description: "Makanan siap saji, jajanan, dll"
  },
  {
    id: "minuman",
    name: "Minuman",
    displayName: "Minuman",
    icon: "🥤",
    color: "bg-cyan-100 text-cyan-700",
    description: "Minuman segar, jus, kopi, teh, dll"
  },
  {
    id: "kerajinan",
    name: "Kerajinan",
    displayName: "Kerajinan",
    icon: "🎭",
    color: "bg-purple-100 text-purple-700",
    description: "Kerajinan industri rumahan"
  },
  {
    id: "fashion",
    name: "Fashion",
    displayName: "Fashion",
    icon: "👕",
    color: "bg-pink-100 text-pink-700",
    description: "Pakaian, aksesoris, dll"
  },
  {
    id: "lainnya",
    name: "Lainnya",
    displayName: "Lainnya",
    icon: "📦",
    color: "bg-gray-100 text-gray-700",
    description: "Produk lainnya yang tidak termasuk kategori di atas"
  }
];

/**
 * Helper functions untuk kategori
 */

// Mendapatkan kategori berdasarkan ID
export const getCategoryById = (id: string): ProductCategory | undefined => {
  return PRODUCT_CATEGORIES.find(cat => cat.id === id);
};

// Mendapatkan kategori berdasarkan nama (dengan atau tanpa emoji)
export const getCategoryByName = (name: string): ProductCategory | undefined => {
  return PRODUCT_CATEGORIES.find(cat => 
    cat.name === name || 
    cat.displayName === name ||
    cat.id === name
  );
};

// Mendapatkan semua ID kategori yang valid
export const getValidCategoryIds = (): string[] => {
  return PRODUCT_CATEGORIES.map(cat => cat.id);
};

// Mendapatkan semua nama kategori yang valid (dengan emoji)
export const getValidCategoryNames = (): string[] => {
  return PRODUCT_CATEGORIES.map(cat => cat.name);
};

// Validasi kategori
export const isValidCategory = (category: string): boolean => {
  return getValidCategoryIds().includes(category) || 
         getValidCategoryNames().includes(category);
};

// Mapping kategori lama ke baru (untuk migrasi)
export const CATEGORY_MIGRATION_MAP: Record<string, string> = {
  // Dari homepage lama
  "Hasil Kebun": "sayur_mayur", // Asumsikan hasil kebun = sayur mayur
  "Hasil Ternak": "hasil_ternak",
  "Hasil Dapur": "hasil_dapur", 
  "Kerajinan Tangan": "kerajinan_tangan",
  "Sayur Mayur": "sayur_mayur",
  "Buah-buahan": "buah_buahan",
  
  // Dari form seller lama
  "Makanan": "makanan",
  "Minuman": "minuman",
  "Kerajinan": "kerajinan",
  "Fashion": "fashion",
  "Lainnya": "lainnya"
};

// Fungsi migrasi kategori lama ke format baru
export const migrateCategory = (oldCategory: string): string => {
  return CATEGORY_MIGRATION_MAP[oldCategory] || "lainnya";
};

// Export default untuk kemudahan
export default PRODUCT_CATEGORIES;