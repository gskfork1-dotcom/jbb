# Dokumentasi Kategori Produk

## Overview

Sistem kategori produk telah direstrukturisasi untuk menggunakan **source of truth** terpusat dengan konsistensi penuh di seluruh aplikasi.

## Struktur File

### 1. Constants Terpusat
- **File**: `lib/constants.ts`
- **Fungsi**: Mendefinisikan semua kategori yang valid
- **Export**: `PRODUCT_CATEGORIES`, helper functions, migration map

### 2. Komponen UI Reusable
- **File**: `components/ui/category-select.tsx`
- **Komponen**:
  - `CategorySelect`: Dropdown untuk form
  - `CategoryBadge`: Badge untuk menampilkan kategori
  - `CategoryCard`: Card untuk homepage

### 3. API Endpoints
- **File**: `app/api/categories/route.ts`
- **Fungsi**: Validasi dan migrasi kategori

### 4. Script Migrasi
- **File**: `scripts/migrate-categories.ts`
- **Fungsi**: Migrasi data lama ke format baru

## Daftar Kategori Resmi

| ID | Nama Lengkap | Icon | Warna |
|----|--------------|------|-------|
| `hasil_ternak` | 🐄 Hasil Ternak | 🐄 | bg-amber-100 text-amber-700 |
| `hasil_dapur` | 🍲 Hasil Dapur | 🍲 | bg-red-100 text-red-700 |
| `kerajinan_tangan` | 🎨 Kerajinan Tangan | 🎨 | bg-blue-100 text-blue-700 |
| `sayur_mayur` | 🥬 Sayur Mayur | 🥬 | bg-lime-100 text-lime-700 |
| `buah_buahan` | 🍎 Buah-buahan | 🍎 | bg-orange-100 text-orange-700 |
| `makanan` | Makanan | 🍽️ | bg-green-100 text-green-700 |
| `minuman` | Minuman | 🥤 | bg-cyan-100 text-cyan-700 |
| `kerajinan` | Kerajinan | 🎭 | bg-purple-100 text-purple-700 |
| `fashion` | Fashion | 👕 | bg-pink-100 text-pink-700 |
| `lainnya` | Lainnya | 📦 | bg-gray-100 text-gray-700 |

## Integrasi di Berbagai Bagian

### 1. Form Seller (Dashboard)
```tsx
import { CategorySelect } from "@/components/ui/category-select";

<CategorySelect
  value={formData.category}
  onChange={(value) => setFormData({...formData, category: value})}
  placeholder="Pilih kategori produk"
/>
```

### 2. Homepage Filter
```tsx
import { CategoryCard, PRODUCT_CATEGORIES } from "@/components/ui/category-select";

{PRODUCT_CATEGORIES.map((cat) => (
  <Link key={cat.id} href={`/?category=${cat.id}`}>
    <CategoryCard category={cat} isSelected={category === cat.id} />
  </Link>
))}
```

### 3. Product Cards
```tsx
import { CategoryBadge } from "@/components/ui/category-select";

<CategoryBadge categoryId={product.category} />
```

### 4. API Validation
```tsx
import { isValidCategory, migrateCategory } from "@/lib/constants";

// Validasi kategori
if (!isValidCategory(category)) {
  const validCategory = migrateCategory(category);
  // Gunakan validCategory
}
```

## Database Schema

### Current Schema
```sql
CREATE TABLE products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price INTEGER NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  image_url TEXT,
  seller_id TEXT NOT NULL,
  category TEXT NOT NULL,  -- Menyimpan ID kategori (tanpa emoji)
  created_at INTEGER,
  updated_at INTEGER
);
```

### Mengapa Tidak Pakai Enum?
1. **Flexibilitas**: Mudah menambah kategori baru tanpa alter table
2. **Migrasi**: Lebih mudah migrasi dari data lama
3. **Kompatibilitas**: SQLite memiliki batasan pada enum
4. **Validasi**: Validasi dilakukan di aplikasi level

## Strategi Migrasi Data

### 1. Mapping Kategori Lama
```typescript
const CATEGORY_MIGRATION_MAP = {
  // Dari homepage lama
  "Hasil Kebun": "sayur_mayur",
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
```

### 2. Jalankan Migrasi
```bash
cd jbb
npx tsx scripts/migrate-categories.ts
```

### 3. Auto-Migration di API
API akan otomatis migrasi kategori lama saat create/update produk.

## Validasi UI-Database

### 1. Client-side Validation
- Form hanya menampilkan kategori valid
- Dropdown menggunakan ID yang valid

### 2. Server-side Validation
- API validasi kategori sebelum save
- Auto-migration untuk kategori tidak valid

### 3. Display Logic
- CategoryBadge menampilkan fallback untuk kategori tidak valid
- Homepage filter menggunakan ID yang valid

## Testing

### 1. Test Kategori Valid
```bash
# Test API kategori
curl http://localhost:3000/api/categories

# Test validasi
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -d '{"action": "validate", "category": "hasil_ternak"}'
```

### 2. Test Migrasi
```bash
# Test migrasi kategori lama
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -d '{"action": "migrate", "category": "Hasil Ternak"}'
```

### 3. Test Form
- Buka dashboard seller
- Tambah produk baru
- Pastikan dropdown menampilkan semua kategori dengan icon

### 4. Test Homepage
- Buka homepage
- Klik kategori
- Pastikan filter berfungsi dengan benar

## Troubleshooting

### 1. Kategori Tidak Muncul
- Cek import `PRODUCT_CATEGORIES`
- Pastikan file constants tidak error

### 2. Filter Tidak Berfungsi
- Cek URL parameter menggunakan ID bukan nama
- Pastikan homepage menggunakan `getCategoryById`

### 3. Badge Tidak Muncul
- Pastikan `categoryId` menggunakan ID yang valid
- Cek import `CategoryBadge`

### 4. Data Lama Tidak Muncul
- Jalankan script migrasi
- Cek log API untuk auto-migration

## Best Practices

### 1. Menambah Kategori Baru
1. Update `PRODUCT_CATEGORIES` di `lib/constants.ts`
2. Tidak perlu update database schema
3. UI akan otomatis update

### 2. Mengubah Kategori
1. Update di `lib/constants.ts`
2. Jalankan migrasi jika perlu
3. Test semua integrasi

### 3. Debugging
1. Cek browser console untuk error
2. Cek server logs untuk migrasi
3. Gunakan API endpoint untuk validasi

## Future Enhancements

### 1. Sub-kategori
- Bisa ditambahkan sebagai nested structure
- Contoh: `makanan > makanan_ringan`, `makanan > makanan_berat`

### 2. Multi-kategori
- Ubah schema ke array atau junction table
- Update UI untuk multi-select

### 3. Kategori Dinamis
- Admin bisa tambah/edit kategori
- Database-driven categories

---

**Catatan**: Selalu gunakan helper functions dari `lib/constants.ts` untuk memastikan konsistensi!