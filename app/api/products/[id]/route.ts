import { NextRequest, NextResponse } from "next/server";
import { db } from "@/server/db";
import { products } from "@/server/db/schema";
import { auth } from "@/lib/auth";
import { eq, and } from "drizzle-orm";
import { isValidCategory, migrateCategory } from "@/lib/constants";
import { withAuth } from "@/lib/with-auth";
import { deleteImageFromSupabase } from "@/lib/delete-image";
import { safeDeleteProduct, softDeleteProduct } from "@/lib/safe-product-delete";
import { auditProductDependencies } from "@/lib/audit-product-dependencies";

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

    // DEBUG: Check if product has problematic image
    if (product.imageUrl && product.imageUrl.includes("e9b5a3b5-7db9-4533-a84e-7aa727b163bf.png")) {
      console.log("DEBUG: Product with problematic image fetched:", {
        id: product.id,
        name: product.name,
        imageUrl: product.imageUrl
      });
      console.log("DEBUG: This will cause image loading error in the UI");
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
        return NextResponse.json({ error: "Unauthorized or product not found" }, { status: 403 });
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

      // DEBUG: Check if updated product has problematic image
      if (updatedProduct.imageUrl && updatedProduct.imageUrl.includes("e9b5a3b5-7db9-4533-a84e-7aa727b163bf.png")) {
        console.log("DEBUG: Product updated with problematic image:", {
          id: updatedProduct.id,
          name: updatedProduct.name,
          imageUrl: updatedProduct.imageUrl
        });
        console.log("DEBUG: This will cause image loading error in the UI");
      }

      return NextResponse.json(updatedProduct);
    } catch (error) {
      console.error(error instanceof Error ? error.message : error);
      return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
    }
  });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  console.log("DEBUG: DELETE request initiated");
  
  return withAuth(request, async (request, session) => {
    try {
      console.log("DEBUG: DELETE request with auth - Session user:", session.user);
      console.log("DEBUG: Session user ID:", session.user.id);
      console.log("DEBUG: Session user role:", session.user.role);

      const { id } = await params;
      console.log("DEBUG: Product ID to delete:", id);
      console.log("DEBUG: User ID from session:", session.user.id);

      // Parse request body for options
      const body = await request.json().catch(() => ({}));
      const { forceDelete = false, softDelete = false, deleteImage = true } = body;

      console.log("DEBUG: Delete options:", { forceDelete, softDelete, deleteImage });

      // First, audit dependencies to understand what we're dealing with
      const audit = await auditProductDependencies(id);
      console.log("DEBUG: Product audit result:", audit);

      // Check if product exists and belongs to seller
      const anyProduct = await db.query.products.findFirst({
        where: eq(products.id, id),
      });
      
      if (!anyProduct) {
        return NextResponse.json({
          error: "Product not found",
          productId: id,
        }, { status: 404 });
      }

      // DEBUG: Check if product being deleted has problematic image
      if (anyProduct.imageUrl && anyProduct.imageUrl.includes("e9b5a3b5-7db9-4533-a84e-7aa727b163bf.png")) {
        console.log("DEBUG: Product with problematic image being deleted:", {
          id: anyProduct.id,
          name: anyProduct.name,
          imageUrl: anyProduct.imageUrl
        });
        console.log("DEBUG: This should resolve the image loading error if image is also deleted from storage");
      }

      if (anyProduct.sellerId !== session.user.id) {
        return NextResponse.json({
          error: "Unauthorized - product does not belong to this seller",
          productId: id,
          sellerId: anyProduct.sellerId,
          userId: session.user.id,
        }, { status: 403 });
      }

      // Handle soft delete if requested or if product has order items
      if (softDelete || (audit.dependencies.orderItems.count > 0 && !forceDelete)) {
        console.log("DEBUG: Performing soft delete");
        const result = await softDeleteProduct(id, session.user.id);
        
        if (result.success) {
          // DEBUG: Check if soft deleted product had problematic image
          if (anyProduct.imageUrl && anyProduct.imageUrl.includes("e9b5a3b5-7db9-4533-a84e-7aa727b163bf.png")) {
            console.log("DEBUG: Product with problematic image soft deleted:", {
              id: anyProduct.id,
              name: anyProduct.name,
              imageUrl: anyProduct.imageUrl
            });
            console.log("DEBUG: Image still exists in storage - this will continue to cause errors");
            console.log("DEBUG: Consider deleting the image from storage as well");
          }
          
          return NextResponse.json({
            success: true,
            message: "Product soft deleted successfully (marked as deleted)",
            productId: id,
            deletedBy: session.user.id,
            softDelete: true,
            audit,
            timestamp: new Date().toISOString()
          });
        } else {
          return NextResponse.json({
            error: result.message,
            productId: id,
            details: result.error,
          }, { status: 500 });
        }
      }

      // Perform safe delete with transaction
      console.log("DEBUG: Performing safe delete with transaction");
      const result = await safeDeleteProduct(id, session.user.id, {
        forceDelete,
        deleteImage,
        skipDependencyCheck: false,
      });

      if (result.success) {
        // DEBUG: Check if deleted product had problematic image
        if (anyProduct.imageUrl && anyProduct.imageUrl.includes("e9b5a3b5-7db9-4533-a84e-7aa727b163bf.png")) {
          console.log("DEBUG: Product with problematic image deleted successfully:", {
            id: anyProduct.id,
            name: anyProduct.name,
            imageUrl: anyProduct.imageUrl,
            deletedImage: result.deletedImage
          });
          console.log("DEBUG: Image deletion status:", result.deletedImage);
          console.log("DEBUG: This should resolve the image loading error if image was deleted from storage");
        }
        
        return NextResponse.json({
          success: true,
          message: result.message,
          productId: id,
          deletedBy: session.user.id,
          deletedImage: result.deletedImage,
          audit: result.audit,
          timestamp: new Date().toISOString()
        });
      } else {
        // Determine appropriate status code based on error type
        let statusCode = 500;
        if (result.message.includes("not found") || result.message.includes("not owned")) {
          statusCode = 404;
        } else if (result.message.includes("Cannot delete product")) {
          statusCode = 409; // Conflict
        }

        return NextResponse.json({
          error: result.message,
          productId: id,
          details: result.error,
          audit: result.audit,
          recommendations: audit.recommendedAction === 'handle_dependencies'
            ? "Delete cart items first or use soft delete"
            : audit.recommendedAction === 'cannot_delete'
            ? "Product has order history - use soft delete instead"
            : "Unknown issue"
        }, { status: statusCode });
      }
    } catch (error) {
      console.error("DEBUG: Error in DELETE endpoint:", error instanceof Error ? error.message : error);
      console.error("DEBUG: Full error object:", error);
      console.error("DEBUG: Error stack:", error instanceof Error ? error.stack : "No stack trace");
      
      // Check if it's a foreign key constraint error
      const errorMessage = error instanceof Error ? error.message : String(error);
      const isForeignKeyError = errorMessage.includes("SQLITE_CONSTRAINT") ||
                               errorMessage.includes("FOREIGN KEY") ||
                               errorMessage.includes("foreign key constraint");

      return NextResponse.json({
        error: "Failed to delete product",
        details: errorMessage,
        isForeignKeyError,
        recommendations: isForeignKeyError
          ? "Product has dependencies. Use soft delete or handle dependencies first."
          : "Unknown error occurred",
        debug: {
          sessionId: session.user?.id,
          productId: await params.then(p => p.id),
          timestamp: new Date().toISOString()
        }
      }, { status: 500 });
    }
  });
}
