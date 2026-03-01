import { NextRequest } from "next/server";
import {
  PRODUCT_CATEGORIES,
  getCategoryById,
  getCategoryByName,
  isValidCategory,
  migrateCategory,
  CATEGORY_MIGRATION_MAP
} from "@/lib/constants";
import { createErrorResponse, createSuccessResponse } from "@/lib/auth-utils";
import { validateRequest } from "@/lib/validation-schemas";
import { z } from "zod";

/**
 * API endpoint untuk kategori produk
 * GET: Mendapatkan semua kategori
 * POST: Validasi dan migrasi kategori
 */

const CategoryValidationSchema = z.object({
  category: z.string().min(1, "Category harus diisi"),
  action: z.enum(["validate", "migrate"]),
});

export async function GET() {
  try {
    return createSuccessResponse({
      categories: PRODUCT_CATEGORIES,
      migrationMap: CATEGORY_MIGRATION_MAP,
      validIds: PRODUCT_CATEGORIES.map(cat => cat.id),
      validNames: PRODUCT_CATEGORIES.map(cat => cat.name),
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return createErrorResponse("Failed to fetch categories", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      return createErrorResponse("Content-Type must be application/json", 400);
    }

    const body = await request.json();

    // Validate request body
    const validation = await validateRequest(CategoryValidationSchema, body);
    if (!validation.success) {
      return createErrorResponse(
        `Validation failed: ${Object.entries(validation.errors).map(([key, errors]) => `${key}: ${errors.join(", ")}`).join("; ")}`,
        400
      );
    }

    const { category, action } = validation.data;

    if (action === "validate") {
      const isValid = isValidCategory(category);
      const categoryInfo = getCategoryById(category) || getCategoryByName(category);

      return createSuccessResponse({
        isValid,
        category: categoryInfo,
        migrated: !isValid ? migrateCategory(category) : null
      });
    }

    if (action === "migrate") {
      const migrated = migrateCategory(category);
      const categoryInfo = getCategoryById(migrated);

      return createSuccessResponse({
        original: category,
        migrated: migrated,
        category: categoryInfo
      });
    }

    return createErrorResponse("Invalid action", 400);
  } catch (error) {
    console.error("Unexpected error:", error);
    return createErrorResponse(
      "Failed to process request",
      500
    );
  }
}
