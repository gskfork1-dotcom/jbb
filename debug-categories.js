// Debug logging untuk kategori produk
console.log("=== DEBUG KATEGORI PRODUK ===");

// 1. Cek kategori di homepage
console.log("1. Kategori di homepage (app/page.tsx):");
const homepageCategories = [
  { name: "Hasil Kebun", icon: "🌾", color: "bg-green-100 text-green-700" },
  { name: "Hasil Ternak", icon: "🐄", color: "bg-amber-100 text-amber-700" },
  { name: "Hasil Dapur", icon: "🍲", color: "bg-red-100 text-red-700" },
  { name: "Kerajinan Tangan", icon: "🎨", color: "bg-blue-100 text-blue-700" },
  { name: "Sayur Mayur", icon: "🥬", color: "bg-lime-100 text-lime-700" },
  { name: "Buah-buahan", icon: "🍎", color: "bg-orange-100 text-orange-700" },
];
homepageCategories.forEach(cat => console.log(`  - ${cat.name} (${cat.icon})`));

// 2. Cek kategori di form seller
console.log("\n2. Kategori di form seller (dashboard/seller/products/page.tsx):");
const sellerCategories = ["Makanan", "Minuman", "Kerajinan", "Fashion", "Lainnya"];
sellerCategories.forEach(cat => console.log(`  - ${cat.name}`));

// 3. Cek perbedaan
console.log("\n3. Analisis perbedaan:");
console.log("Kategori di homepage tapi tidak di form seller:");
homepageCategories.forEach(cat => {
  if (!sellerCategories.includes(cat.name)) {
    console.log(`  - ${cat.name} (${cat.icon})`);
  }
});

console.log("\nKategori di form seller tapi tidak di homepage:");
sellerCategories.forEach(cat => {
  if (!homepageCategories.find(hc => hc.name === cat)) {
    console.log(`  - ${cat}`);
  }
});

// 4. Kategori yang diinginkan user
console.log("\n4. Kategori yang diinginkan user:");
const desiredCategories = [
  "🐄 Hasil Ternak",
  "🍲 Hasil Dapur", 
  "🎨 Kerajinan Tangan",
  "🥬 Sayur Mayur",
  "🍎 Buah-buahan",
  "Makanan",
  "Minuman", 
  "Kerajinan",
  "Fashion",
  "Lainnya"
];
desiredCategories.forEach(cat => console.log(`  - ${cat}`));

console.log("\n=== END DEBUG KATEGORI PRODUK ===");