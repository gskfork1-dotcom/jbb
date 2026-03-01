import { z } from "zod";

/**
 * Product Schemas
 */

export const CreateProductSchema = z.object({
  name: z.string().min(1, "Nama produk harus diisi").max(200, "Nama produk terlalu panjang"),
  description: z.string().optional().default(""),
  price: z.number().positive("Harga harus lebih dari 0"),
  stock: z.number().int().min(0, "Stok tidak boleh negatif"),
  imageUrl: z.string().url("URL gambar tidak valid").optional(),
  category: z.string().min(1, "Kategori harus dipilih"),
});

export const UpdateProductSchema = z.object({
  name: z.string().min(1, "Nama produk harus diisi").optional(),
  description: z.string().optional(),
  price: z.number().positive("Harga harus lebih dari 0").optional(),
  stock: z.number().int().min(0, "Stok tidak boleh negatif").optional(),
  imageUrl: z.string().url("URL gambar tidak valid").optional(),
  category: z.string().min(1, "Kategori harus dipilih").optional(),
});

export type CreateProductInput = z.infer<typeof CreateProductSchema>;
export type UpdateProductInput = z.infer<typeof UpdateProductSchema>;

/**
 * Order Schemas
 */

export const CreateOrderSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().min(1, "Product ID required"),
      quantity: z.number().int().positive("Quantity harus lebih dari 0"),
    })
  ).min(1, "Minimal 1 item harus dipilih"),
  shippingAddress: z.string().min(10, "Alamat pengiriman minimal 10 karakter"),
  phoneNumber: z.string().regex(/^[0-9\-+()]+$/, "Nomor telepon tidak valid"),
});

export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;

/**
 * Cart Schemas
 */

export const AddToCartSchema = z.object({
  productId: z.string().min(1, "Product ID required"),
  quantity: z.number().int().min(1, "Quantity minimal 1"),
});

export type AddToCartInput = z.infer<typeof AddToCartSchema>;

/**
 * Auth Schemas
 */

export const SignUpSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
  name: z.string().min(2, "Nama minimal 2 karakter"),
  role: z.enum(["buyer", "seller", "courier"]).default("buyer"),
});

export const SignInSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(1, "Password harus diisi"),
});

export type SignUpInput = z.infer<typeof SignUpSchema>;
export type SignInInput = z.infer<typeof SignInSchema>;

/**
 * Validation helper function
 */
export async function validateRequest<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): Promise<{ success: true; data: T } | { success: false; errors: Record<string, string[]> }> {
  const result = schema.safeParse(data);

  if (!result.success) {
    const errors = result.error.flatten().fieldErrors as Record<string, string[]>;
    return { success: false, errors };
  }

  return { success: true, data: result.data };
}
