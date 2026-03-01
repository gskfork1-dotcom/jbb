import { NextRequest, NextResponse } from "next/server";
import { db } from "@/server/db";
import { products } from "@/server/db/schema";
import { nanoid } from "nanoid";
import { desc, eq } from "drizzle-orm";
import { isValidCategory, migrateCategory } from "@/lib/constants";
import { requireSeller, createErrorResponse, createSuccessResponse } from "@/lib/auth-utils";
import { getSession } from "@/lib/auth-utils";
import { CreateProductSchema, validateRequest } from "@/lib/validation-schemas";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sellerId = searchParams.get("sellerId");
    const category = searchParams.get("category");

    if (sellerId) {
      const allProducts = await db.select().from(products).where(eq(products.sellerId, sellerId)).orderBy(desc(products.createdAt));
      return createSuccessResponse(allProducts);
    }

    let allProducts;
    if (category) {
      allProducts = await db.select().from(products).where(eq(products.category, category)).orderBy(desc(products.createdAt));
    } else {
      allProducts = await db.select().from(products).orderBy(desc(products.createdAt));
    }

    return createSuccessResponse(allProducts);
  } catch (error) {
    console.error("Failed to fetch products:", error);
    return createErrorResponse("Failed to fetch products", 500);
  }
}

export async function POST(request: NextRequest) {
  return requireSeller(request, async (request, session) => {
    try {
      const body = await request.json();

      // Validate request body
      const validation = await validateRequest(CreateProductSchema, body);
      if (!validation.success) {
        return createErrorResponse(
          `Validation failed: ${Object.entries(validation.errors).map(([key, errors]) => `${key}: ${errors.join(", ")}`).join("; ")}`,
          400
        );
      }

      const { name, description, price, stock, imageUrl, category } = validation.data;

      // Validate category
      let validCategory = category;
      if (!isValidCategory(category)) {
        validCategory = migrateCategory(category);
      }

      const [newProduct] = await db.insert(products).values({
        id: nanoid(),
        name,
        description,
        price: Number(price),
        stock: Number(stock),
        imageUrl,
        category: validCategory,
        sellerId: session.user.id,
      }).returning();

      return createSuccessResponse(newProduct, 201);
    } catch (error) {
      console.error("Failed to create product:", error);
      return createErrorResponse("Failed to create product", 500);
    }
  });
}
