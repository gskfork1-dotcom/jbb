import { NextRequest, NextResponse } from "next/server";
import { db } from "@/server/db";
import { products } from "@/server/db/schema";
import { nanoid } from "nanoid";
import { auth } from "@/lib/auth";
import { desc, eq } from "drizzle-orm";
import { isValidCategory, migrateCategory } from "@/lib/constants";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sellerId = searchParams.get("sellerId");
    const category = searchParams.get("category");
    
    console.log("DEBUG: API Products - sellerId:", sellerId, "category:", category);

    if (sellerId) {
      const allProducts = await db.select().from(products).where(eq(products.sellerId, sellerId)).orderBy(desc(products.createdAt));
      return NextResponse.json(allProducts);
    }

    // Build query with category filter if provided
    let query = db.query.products.findMany({
      where: category ? eq(products.category, category) : undefined,
      orderBy: [desc(products.createdAt)],
      with: {
        seller: {
          columns: {
            name: true,
            id: true,
            image: true,
          }
        }
      }
    });

    const allProducts = await query;
    console.log("DEBUG: API Products - found:", allProducts.length, "products");
    
    return NextResponse.json(allProducts);
  } catch (error) {
    console.error("DEBUG: API Products - error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { name, description, price, stock, imageUrl, category } = body;

    // Validasi kategori
    if (!category) {
      return NextResponse.json({ error: "Category is required" }, { status: 400 });
    }

    // Jika kategori tidak valid, coba migrasi
    let validCategory = category;
    if (!isValidCategory(category)) {
      validCategory = migrateCategory(category);
      console.log(`Migrated category from "${category}" to "${validCategory}"`);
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

    return NextResponse.json(newProduct);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
