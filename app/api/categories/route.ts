import { NextRequest, NextResponse } from "next/server";
import { 
  PRODUCT_CATEGORIES, 
  getCategoryById, 
  getCategoryByName, 
  isValidCategory, 
  migrateCategory,
  CATEGORY_MIGRATION_MAP 
} from "@/lib/constants";

/**
 * API endpoint untuk kategori produk
 * GET: Mendapatkan semua kategori
 * POST: Validasi dan migrasi kategori
 */

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: {
        categories: PRODUCT_CATEGORIES,
        migrationMap: CATEGORY_MIGRATION_MAP,
        validIds: PRODUCT_CATEGORIES.map(cat => cat.id),
        validNames: PRODUCT_CATEGORIES.map(cat => cat.name),
      }
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Debug logging untuk request
    console.log("DEBUG: Categories API - Request method:", request.method);
    console.log("DEBUG: Categories API - Content-Type:", request.headers.get("content-type"));
    
    let body;
    try {
      const contentType = request.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        console.log("DEBUG: Categories API - Invalid Content-Type, attempting to parse anyway");
      }
      
      const text = await request.text();
      console.log("DEBUG: Categories API - Raw request body:", text);
      
      if (!text.trim()) {
        console.log("DEBUG: Categories API - Empty request body");
        return NextResponse.json(
          { success: false, error: "Request body is empty" },
          { status: 400 }
        );
      }
      
      body = JSON.parse(text);
      console.log("DEBUG: Categories API - Parsed body:", body);
    } catch (parseError) {
      console.error("DEBUG: Categories API - JSON parse error:", parseError);
      return NextResponse.json(
        { success: false, error: "Invalid JSON format in request body" },
        { status: 400 }
      );
    }
    
    const { category, action } = body;
    console.log("DEBUG: Categories API - Extracted category:", category, "action:", action);

    if (!action) {
      console.log("DEBUG: Categories API - Missing action parameter");
      return NextResponse.json(
        { success: false, error: "Action parameter is required" },
        { status: 400 }
      );
    }

    if (action === "validate") {
      console.log("DEBUG: Categories API - Validating category:", category);
      // Validasi kategori
      const isValid = isValidCategory(category);
      const categoryInfo = getCategoryById(category) || getCategoryByName(category);
      console.log("DEBUG: Categories API - Validation result:", { isValid, categoryInfo });
      
      return NextResponse.json({
        success: true,
        data: {
          isValid,
          category: categoryInfo,
          migrated: !isValid ? migrateCategory(category) : null
        }
      });
    }

    if (action === "migrate") {
      console.log("DEBUG: Categories API - Migrating category:", category);
      // Migrasi kategori lama ke baru
      const migrated = migrateCategory(category);
      const categoryInfo = getCategoryById(migrated);
      console.log("DEBUG: Categories API - Migration result:", { original: category, migrated, categoryInfo });
      
      return NextResponse.json({
        success: true,
        data: {
          original: category,
          migrated: migrated,
          category: categoryInfo
        }
      });
    }

    console.log("DEBUG: Categories API - Invalid action:", action);
    return NextResponse.json(
      { success: false, error: "Invalid action" },
      { status: 400 }
    );
  } catch (error) {
    console.error("DEBUG: Categories API - Unexpected error:", error);
    console.error("DEBUG: Categories API - Error stack:", error instanceof Error ? error.stack : 'No stack available');
    return NextResponse.json(
      { success: false, error: "Failed to process request", details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}