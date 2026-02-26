/**
 * Script untuk migrasi kategori produk lama ke format baru
 * Run dengan: npx tsx scripts/migrate-categories.ts
 */

import { db } from "../server/db";
import { products } from "../server/db/schema";
import { migrateCategory, getCategoryById } from "../lib/constants";
import { eq } from "drizzle-orm";

async function migrateCategories() {
  console.log("🔄 Starting category migration...");
  
  try {
    // 1. Ambil semua produk yang ada
    const allProducts = await db.select().from(products);
    console.log(`📦 Found ${allProducts.length} products to check`);
    
    let migratedCount = 0;
    let skippedCount = 0;
    const errors: Array<{ id: string; name: string; error: string }> = [];
    
    // 2. Proses setiap produk
    for (const product of allProducts) {
      try {
        if (!product.category) {
          console.log(`⚠️  Product ${product.name} has no category, skipping...`);
          skippedCount++;
          continue;
        }
        
        // Cek apakah kategori sudah valid
        if (getCategoryById(product.category)) {
          console.log(`✅ Product ${product.name} already has valid category: ${product.category}`);
          skippedCount++;
          continue;
        }
        
        // Migrasi kategori
        const newCategory = migrateCategory(product.category);
        console.log(`🔄 Migrating "${product.name}": "${product.category}" → "${newCategory}"`);
        
        // Update database
        await db
          .update(products)
          .set({ category: newCategory, updatedAt: new Date() })
          .where(eq(products.id, product.id));
        
        migratedCount++;
        
      } catch (error) {
        console.error(`❌ Error migrating product ${product.name}:`, error);
        errors.push({
          id: product.id,
          name: product.name,
          error: error instanceof Error ? error.message : String(error)
        });
      }
    }
    
    // 3. Report hasil
    console.log("\n📊 Migration Report:");
    console.log(`✅ Successfully migrated: ${migratedCount} products`);
    console.log(`⏭️  Skipped (already valid): ${skippedCount} products`);
    console.log(`❌ Errors: ${errors.length} products`);
    
    if (errors.length > 0) {
      console.log("\n❌ Error Details:");
      errors.forEach(err => {
        console.log(`  - ${err.name} (${err.id}): ${err.error}`);
      });
    }
    
    // 4. Verifikasi hasil
    const finalProducts = await db.select().from(products);
    const validCategories = finalProducts.filter(p => getCategoryById(p.category));
    const invalidCategories = finalProducts.filter(p => !getCategoryById(p.category));
    
    console.log("\n🔍 Verification:");
    console.log(`✅ Products with valid categories: ${validCategories.length}`);
    console.log(`❌ Products with invalid categories: ${invalidCategories.length}`);
    
    if (invalidCategories.length > 0) {
      console.log("\n❌ Still invalid categories:");
      const uniqueInvalid = [...new Set(invalidCategories.map(p => p.category))];
      uniqueInvalid.forEach(cat => {
        console.log(`  - "${cat}" (${invalidCategories.filter(p => p.category === cat).length} products)`);
      });
    }
    
    console.log("\n🎉 Migration completed!");
    
  } catch (error) {
    console.error("💥 Migration failed:", error);
    process.exit(1);
  }
}

// Run jika dipanggil langsung
if (require.main === module) {
  migrateCategories()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("💥 Migration failed:", error);
      process.exit(1);
    });
}

export default migrateCategories;