import { NextRequest, NextResponse } from "next/server";
import { db } from "@/server/db";
import { products } from "@/server/db/schema";
import { nanoid } from "nanoid";
import { desc, eq } from "drizzle-orm";
import { isValidCategory, migrateCategory } from "@/lib/constants";
import { withAuth } from "@/lib/with-auth";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sellerId = searchParams.get("sellerId");
    const category = searchParams.get("category");

    if (sellerId) {
      const allProducts = await db.select().from(products).where(eq(products.sellerId, sellerId)).orderBy(desc(products.createdAt));
      return NextResponse.json(allProducts);
    }

    let allProducts;
    if (category) {
      allProducts = await db.select().from(products).where(eq(products.category, category)).orderBy(desc(products.createdAt));
    } else {
      allProducts = await db.select().from(products).orderBy(desc(products.createdAt));
    }

    return NextResponse.json(allProducts);
  } catch (error) {
    console.error("Failed to fetch products:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  return withAuth(request, async (request, session) => {
    try {
      const body = await request.json();
      const { name, description, price, stock, imageUrl, category } = body;

      if (!category) {
        return NextResponse.json({ error: "Category is required" }, { status: 400 });
      }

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

      return NextResponse.json(newProduct);
    } catch (error) {
      console.error("Failed to create product:", error);
      return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
    }
  });
}
