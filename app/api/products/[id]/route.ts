import { NextRequest, NextResponse } from "next/server";
import { db } from "@/server/db";
import { products } from "@/server/db/schema";
import { eq, and } from "drizzle-orm";
import { withAuth } from "@/lib/with-auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await db.query.products.findFirst({
      where: eq(products.id, id),
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAuth(request, async (request, session) => {
    try {
      const { id } = await params;
      const body = await request.json();
      const { name, description, price, stock, imageUrl, category } = body;

      // Ensure the product belongs to the seller
      const product = await db.query.products.findFirst({
        where: and(eq(products.id, id), eq(products.sellerId, session.user.id)),
      });

      if (!product) {
        return NextResponse.json(
          { error: "Unauthorized or product not found" },
          { status: 403 }
        );
      }

      const [updatedProduct] = await db
        .update(products)
        .set({
          name,
          description,
          price: Number(price),
          stock: Number(stock),
          imageUrl,
          category,
          updatedAt: new Date(),
        })
        .where(eq(products.id, id))
        .returning();

      return NextResponse.json(updatedProduct);
    } catch (error) {
      return NextResponse.json(
        { error: "Failed to update product" },
        { status: 500 }
      );
    }
  });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAuth(request, async (request, session) => {
    try {
      const { id } = await params;

      // Check if product exists and belongs to seller
      const product = await db.query.products.findFirst({
        where: eq(products.id, id),
      });

      if (!product) {
        return NextResponse.json(
          { error: "Product not found" },
          { status: 404 }
        );
      }

      if (product.sellerId !== session.user.id) {
        return NextResponse.json(
          { error: "Unauthorized - product does not belong to this seller" },
          { status: 403 }
        );
      }

      // Soft delete by prefixing the name with [DELETED]
      const [deletedProduct] = await db
        .update(products)
        .set({
          name: `[DELETED] ${product.name}`,
          updatedAt: new Date(),
        })
        .where(eq(products.id, id))
        .returning();

      return NextResponse.json({
        success: true,
        message: "Product deleted successfully",
        product: deletedProduct,
        softDelete: true,
      });
    } catch (error) {
      return NextResponse.json(
        { error: "Failed to delete product" },
        { status: 500 }
      );
    }
  });
}
