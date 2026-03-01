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
    let body;
    try {
      const contentType = request.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        return NextResponse.json(
          { success: false, error: "Content-Type must be application/json" },
          { status: 400 }
        );
      }

      const text = await request.text();
      if (!text.trim()) {
        return NextResponse.json(
          { success: false, error: "Request body is empty" },
          { status: 400 }
        );
      }

      body = JSON.parse(text);
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      return NextResponse.json(
        { success: false, error: "Invalid JSON format in request body" },
        { status: 400 }
      );
    }

    const { category, action } = body;

    if (!action) {
      return NextResponse.json(
        { success: false, error: "Action parameter is required" },
        { status: 400 }
      );
    }

    if (action === "validate") {
      const isValid = isValidCategory(category);
      const categoryInfo = getCategoryById(category) || getCategoryByName(category);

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
      const migrated = migrateCategory(category);
      const categoryInfo = getCategoryById(migrated);

      return NextResponse.json({
        success: true,
        data: {
          original: category,
          migrated: migrated,
          category: categoryInfo
        }
      });
    }

    return NextResponse.json(
      { success: false, error: "Invalid action" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Unexpected error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process request", details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
