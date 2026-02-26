import { NextRequest, NextResponse } from "next/server";
import { db } from "@/server/db";
import { cartItems, products } from "@/server/db/schema";
import { nanoid } from "nanoid";
import { auth } from "@/lib/auth";
import { eq, and, lt, gte } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) return NextResponse.json([], { status: 200 });

    const items = await db.query.cartItems.findMany({
      where: eq(cartItems.userId, session.user.id),
      with: {
        product: {
          with: { seller: true }
        }
      }
    });

    return NextResponse.json(items);
  } catch (error) {
    console.error("Failed to fetch cart:", error);
    return NextResponse.json({ error: "Failed to fetch cart" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { productId, quantity = 1 } = await request.json();

    // Validate input
    if (!productId || quantity <= 0) {
      return NextResponse.json({ error: "Invalid product ID or quantity" }, { status: 400 });
    }

    // Get product info to check stock
    const product = await db.query.products.findFirst({
      where: eq(products.id, productId)
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Check if item already in cart
    const existing = await db.query.cartItems.findFirst({
      where: and(eq(cartItems.userId, session.user.id), eq(cartItems.productId, productId))
    });

    if (existing) {
      const newQuantity = existing.quantity + quantity;
      
      // Check if new quantity exceeds stock
      if (newQuantity > product.stock) {
        return NextResponse.json({ 
          error: `Stok tidak mencukupi. Tersedia ${product.stock} produk, Anda mencoba menambah ${newQuantity}.` 
        }, { status: 400 });
      }

      const updated = await db.update(cartItems)
        .set({ quantity: newQuantity })
        .where(eq(cartItems.id, existing.id))
        .returning();
      
      // Return updated cart
      const updatedCart = await db.query.cartItems.findMany({
        where: eq(cartItems.userId, session.user.id),
        with: {
          product: {
            with: { seller: true }
          }
        }
      });
      
      return NextResponse.json(updatedCart);
    }

    // Check if quantity exceeds stock for new item
    if (quantity > product.stock) {
      return NextResponse.json({ 
        error: `Stok tidak mencukupi. Tersedia ${product.stock} produk.` 
      }, { status: 400 });
    }

    const [newItem] = await db.insert(cartItems).values({
      id: nanoid(),
      userId: session.user.id,
      productId,
      quantity,
    }).returning();

    // Return updated cart
    const updatedCart = await db.query.cartItems.findMany({
      where: eq(cartItems.userId, session.user.id),
      with: {
        product: {
          with: { seller: true }
        }
      }
    });

    return NextResponse.json(updatedCart);
  } catch (error) {
    console.error("Failed to add to cart:", error);
    return NextResponse.json({ error: "Failed to add to cart" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { productId, quantity } = await request.json();

    // Validate input
    if (!productId || quantity <= 0) {
      return NextResponse.json({ error: "Invalid product ID or quantity" }, { status: 400 });
    }

    // Get product info to check stock
    const product = await db.query.products.findFirst({
      where: eq(products.id, productId)
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Check if quantity exceeds stock
    if (quantity > product.stock) {
      return NextResponse.json({ 
        error: `Stok tidak mencukupi. Tersedia ${product.stock} produk.` 
      }, { status: 400 });
    }

    // Find existing cart item
    const existing = await db.query.cartItems.findFirst({
      where: and(eq(cartItems.userId, session.user.id), eq(cartItems.productId, productId))
    });

    if (!existing) {
      return NextResponse.json({ error: "Item not found in cart" }, { status: 404 });
    }

    // Update quantity
    const updated = await db.update(cartItems)
      .set({ quantity })
      .where(eq(cartItems.id, existing.id))
      .returning();

    // Return updated cart
    const updatedCart = await db.query.cartItems.findMany({
      where: eq(cartItems.userId, session.user.id),
      with: {
        product: {
          with: { seller: true }
        }
      }
    });

    return NextResponse.json(updatedCart);
  } catch (error) {
    console.error("Failed to update cart:", error);
    return NextResponse.json({ error: "Failed to update cart" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");
    const id = searchParams.get("id");

    if (productId) {
      // Delete by productId (for CartSheet compatibility)
      await db.delete(cartItems).where(
        and(eq(cartItems.userId, session.user.id), eq(cartItems.productId, productId))
      );
    } else if (id) {
      // Delete by cart item id
      await db.delete(cartItems).where(
        and(eq(cartItems.userId, session.user.id), eq(cartItems.id, id))
      );
    } else {
      return NextResponse.json({ error: "Missing productId or id parameter" }, { status: 400 });
    }

    // Return updated cart
    const updatedCart = await db.query.cartItems.findMany({
      where: eq(cartItems.userId, session.user.id),
      with: {
        product: {
          with: { seller: true }
        }
      }
    });

    return NextResponse.json(updatedCart);
  } catch (error) {
    console.error("Failed to remove from cart:", error);
    return NextResponse.json({ error: "Failed to remove from cart" }, { status: 500 });
  }
}
