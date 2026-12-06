import type { Prisma } from "@repo/database";
import { z } from "zod";
import {
  createRequestSchema,
  EmptyResponse,
  EmptyResponseSchema,
  SingleItemResponse,
  SingleItemResponseSchema,
} from "./common.js";
import { ImageVariantDTOSchema } from "./image.js";
import { IdValidator } from "./shared.js";

export type CartCreateInput = Prisma.CartCreateInput;
export type CartUpdateInput = Prisma.CartUpdateInput;
export type CartWhereInput = Prisma.CartWhereInput;
export type CartSelect = Prisma.CartSelect;
export type CartItemCreateInput = Prisma.CartItemCreateInput;
export type CartItemUpdateInput = Prisma.CartItemUpdateInput;

export const CartItemDTOSchema = z.object({
  id: IdValidator(),
  productId: IdValidator(),
  cartLabel: z.string(),
  productSlug: z.string(),
  productPrice: z.number().int().positive(),
  productImage: ImageVariantDTOSchema,
  quantity: z.number().int().positive(),
  subtotal: z.number().int().nonnegative(),
});

export type CartItemDTO = z.infer<typeof CartItemDTOSchema>;

export const CartDTOSchema = z.object({
  id: IdValidator(),
  userId: IdValidator(),
  items: z.array(CartItemDTOSchema),
  itemCount: z.number().int().nonnegative(),
  subtotal: z.number().int().nonnegative(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type CartDTO = z.infer<typeof CartDTOSchema>;

export const AddToCartInputSchema = z
  .object({
    productId: IdValidator(),
    quantity: z.number().int().positive().default(1),
  })
  .strict();

export type AddToCartInput = z.infer<typeof AddToCartInputSchema>;

export const SyncCartItemInputSchema = z
  .object({
    productId: IdValidator(),
    quantity: z.number().int().positive(),
  })
  .strict();

export type SyncCartItemInput = z.infer<typeof SyncCartItemInputSchema>;

export const SyncCartInputSchema = z
  .object({
    items: z.array(SyncCartItemInputSchema),
  })
  .strict();

export type SyncCartInput = z.infer<typeof SyncCartInputSchema>;

export const UpdateCartItemInputSchema = z
  .object({
    quantity: z.number().int().positive(),
  })
  .strict();

export type UpdateCartItemInput = z.infer<typeof UpdateCartItemInputSchema>;

export const RemoveFromCartParamsSchema = z.object({
  cartItemId: IdValidator(),
});

export type RemoveFromCartParams = z.infer<typeof RemoveFromCartParamsSchema>;

export const GetCartRequestSchema = createRequestSchema({});

export type GetCartRequest = z.infer<typeof GetCartRequestSchema>;

export const AddToCartRequestSchema = createRequestSchema({
  body: AddToCartInputSchema,
});

export type AddToCartRequest = z.infer<typeof AddToCartRequestSchema>;

export const SyncCartRequestSchema = createRequestSchema({
  body: SyncCartInputSchema,
});

export type SyncCartRequest = z.infer<typeof SyncCartRequestSchema>;

export const UpdateCartItemRequestSchema = createRequestSchema({
  params: z.object({ cartItemId: IdValidator() }),
  body: UpdateCartItemInputSchema,
});

export type UpdateCartItemRequest = z.infer<typeof UpdateCartItemRequestSchema>;

export const RemoveFromCartRequestSchema = createRequestSchema({
  params: RemoveFromCartParamsSchema,
});

export type RemoveFromCartRequest = z.infer<typeof RemoveFromCartRequestSchema>;

export const ClearCartRequestSchema = createRequestSchema({});

export type ClearCartRequest = z.infer<typeof ClearCartRequestSchema>;

export type GetCartResponse = SingleItemResponse<CartDTO>;
export const GetCartResponseSchema = SingleItemResponseSchema(CartDTOSchema);

export type AddToCartResponse = SingleItemResponse<CartDTO>;
export const AddToCartResponseSchema = SingleItemResponseSchema(CartDTOSchema);

export type SyncCartResponse = SingleItemResponse<CartDTO>;
export const SyncCartResponseSchema = SingleItemResponseSchema(CartDTOSchema);

export type UpdateCartItemResponse = SingleItemResponse<CartDTO>;
export const UpdateCartItemResponseSchema =
  SingleItemResponseSchema(CartDTOSchema);

export type RemoveFromCartResponse = SingleItemResponse<CartDTO>;
export const RemoveFromCartResponseSchema =
  SingleItemResponseSchema(CartDTOSchema);

export type ClearCartResponse = EmptyResponse;
export const ClearCartResponseSchema = EmptyResponseSchema;
