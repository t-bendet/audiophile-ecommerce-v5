import type {
  Prisma,
  Product as PrismaProduct,
  ResponsiveImage,
  SingleImage,
} from "@repo/database";
import { z } from "zod";
import { NAME } from "./category.js";
import type { ExtendedQueryParams } from "./common.js";
import {
  createQueryParamsSchema,
  createRequestSchema,
  EmptyResponse,
  EmptyResponseSchema,
  ListResponse,
  ListResponseSchema,
  SingleItemResponse,
  SingleItemResponseSchema,
} from "./common.js";
import {
  ResponsiveImageDTOSchema,
  ResponsiveImageSchema,
  SingleImageDTOSchema,
  SingleImageSchema,
  type ResponsiveImageDTO,
  type SingleImageDTO,
} from "./image.js";
import { IdValidator } from "./shared.js";
import { SlugValidator } from "./slug.js";

export type Product = PrismaProduct;
// `slug` is optional on the wire: the service derives it from `name` when absent.
export type ProductCreateInput = Omit<Prisma.ProductCreateInput, "slug"> & {
  slug?: string;
};
export type ProductUpdateInput = Prisma.ProductUncheckedUpdateInput;
export type ProductWhereInput = Prisma.ProductWhereInput;
export type ProductSelect = Prisma.ProductSelect;
export type ProductScalarFieldEnum = Prisma.ProductScalarFieldEnum;

//

export const ProductImagesObjectSchema = z.object({
  featuredImage: ResponsiveImageSchema.nullable(),
  galleryImages: z.array(ResponsiveImageSchema),
  introImage: ResponsiveImageSchema,
  primaryImage: ResponsiveImageSchema,
  showCaseImage: ResponsiveImageSchema.nullable(),
  thumbnail: SingleImageSchema,
  relatedProductImage: ResponsiveImageSchema,
});

// What the API returns: every stored key joined onto the media host.
export const ProductImagesObjectDTOSchema = z.object({
  featuredImage: ResponsiveImageDTOSchema.nullable(),
  galleryImages: z.array(ResponsiveImageDTOSchema),
  introImage: ResponsiveImageDTOSchema,
  primaryImage: ResponsiveImageDTOSchema,
  showCaseImage: ResponsiveImageDTOSchema.nullable(),
  thumbnail: SingleImageDTOSchema,
  relatedProductImage: ResponsiveImageDTOSchema,
});

const ProductPropertiesSchema = z
  .object({
    cartLabel: z.string().min(1, "Cart label is required"),
    description: z.string().min(1, "Description is required"),
    featuredImageText: z
      .string()
      .min(1, "Featured image text is required")
      .nullable(),
    featuresText: z.array(z.string().min(1)),
    fullLabel: z.array(z.string().min(1)),
    isNewProduct: z.boolean(),
    name: z.string().min(1, "Name is required"),
    price: z.number().int().nonnegative(),
    shortLabel: z.string().min(1, "Short label is required"),
    showCaseImageText: z
      .string()
      .min(1, "Showcase image text is required")
      .nullable(),
    slug: SlugValidator("Product"),
    includedItems: z.array(
      z
        .object({
          item: z.string().min(1, "Item name is required"),
          quantity: z.number().int().positive("Quantity must be positive"),
        })
        .strict(),
    ),
    images: ProductImagesObjectSchema,
    v: z.number().int().nonnegative(),
    createdAt: z.coerce.date(),
    categoryId: IdValidator("Category"),
    id: IdValidator("Product"),
  })
  .strict() satisfies z.ZodType<Product>;

export type ProductQueryParams = ExtendedQueryParams<{ name?: string }>;

export const PRODUCT_QUERY_FIELDS = [
  "id",
  "cartLabel",
  "name",
  "slug",
  "price",
  "categoryId",
  "createdAt",
  "v",
  "shortLabel",
  "fullLabel",
  "description",
  "isNewProduct",
  "featuredImageText",
  "showCaseImageText",
  "featuresText",
] as const satisfies readonly (keyof Product)[];

export const ProductQueryParamsSchema = createQueryParamsSchema(
  PRODUCT_QUERY_FIELDS,
)
  .extend({ name: z.string().optional() })
  .strict() satisfies z.ZodType<ProductQueryParams>;

export const ProductGetAllRequestSchema = createRequestSchema({
  query: ProductQueryParamsSchema,
});

export const ProductGetByIdRequestSchema = createRequestSchema({
  params: z.object({ id: IdValidator("Product") }).strict(),
});

export const ProductGetRelatedByIdRequestSchema = createRequestSchema({
  params: z.object({ id: IdValidator("Product") }).strict(),
});

export const ProductGetByCategorySchema = createRequestSchema({
  params: z.object({ category: z.enum(NAME) }).strict(),
});

export const ProductGetByPathSchema = createRequestSchema({});

export const ProductGetBySlugSchema = createRequestSchema({
  params: z.object({ slug: SlugValidator("Product") }).strict(),
});

export const ProductCreateRequestSchema = createRequestSchema({
  body: ProductPropertiesSchema.extend({
    category: z.object({
      connect: z.object({ id: IdValidator("Category") }).strict(),
    }),
    slug: SlugValidator("Product").optional(),
  }).omit({
    createdAt: true,
    categoryId: true,
    v: true,
    id: true,
  }) satisfies z.ZodType<ProductCreateInput>,
});

export const ProductUpdateByIdRequestSchema = createRequestSchema({
  params: z.object({ id: IdValidator("Product") }).strict(),
  body: ProductPropertiesSchema.partial() satisfies z.ZodType<ProductUpdateInput>,
});

export const ProductDeleteByIdRequestSchema = createRequestSchema({
  params: z.object({ id: IdValidator("Product") }).strict(),
});

// The entity with every stored key resolved to a URL; nothing else moves. It is
// derived from the persisted shape, so a new image slot lands here on its own.
type Resolved<T> = T extends readonly (infer Item)[]
  ? Resolved<Item>[]
  : T extends SingleImage
    ? SingleImageDTO
    : T extends ResponsiveImage
      ? ResponsiveImageDTO
      : T;

type ResolvedProduct = Omit<Product, "images"> & {
  images: {
    [Slot in keyof Product["images"]]: Resolved<Product["images"][Slot]>;
  };
};

export const ProductDTOSchema = ProductPropertiesSchema.extend({
  images: ProductImagesObjectDTOSchema,
}) satisfies z.ZodType<ResolvedProduct>;

export const ProductsByCategoryNameSchema = ProductPropertiesSchema.pick({
  id: true,
  description: true,
  isNewProduct: true,
  fullLabel: true,
  slug: true,
})
  .extend({
    images: z.object({
      introImage: ResponsiveImageDTOSchema,
    }),
  })
  .strict();

export const ProductRelatedProductsDTOSchema = ProductPropertiesSchema.pick({
  id: true,
  shortLabel: true,
  images: true,
  slug: true,
})
  .extend({
    images: z.object({
      relatedProductImage: ResponsiveImageDTOSchema,
    }),
  })
  .strict();

export const ProductShowCaseProductsSchema = z.record(
  z.enum(["showCaseCover", "showCaseWide", "showCaseGrid"]),
  ProductPropertiesSchema.pick({
    id: true,
    shortLabel: true,
    showCaseImageText: true,
    categoryId: true,
    slug: true,
  })
    .extend({
      images: z.object({
        showCaseImage: ResponsiveImageDTOSchema.nullable(),
      }),
    })
    .strict()
    .nullable(),
);

export const ProductFeaturedProductsSchema = ProductPropertiesSchema.pick({
  id: true,
  featuredImageText: true,
  description: true,
  fullLabel: true,
  isNewProduct: true,
  shortLabel: true,
  categoryId: true,
  slug: true,
})
  .extend({
    images: z.object({
      featuredImage: ResponsiveImageDTOSchema.nullable(),
    }),
  })
  .strict();

export type ProductDTO = z.infer<typeof ProductDTOSchema>;

export type ProductsByCategoryNameDTO = z.infer<
  typeof ProductsByCategoryNameSchema
>;

export type ProductRelatedProductsDTO = z.infer<
  typeof ProductRelatedProductsDTOSchema
>;

export type ProductShowCaseProductsDTO = z.infer<
  typeof ProductShowCaseProductsSchema
>;

export type ProductFeaturedProductsDTO = z.infer<
  typeof ProductFeaturedProductsSchema
>;

export const ProductGetAllResponseSchema = ListResponseSchema(ProductDTOSchema);
export type ProductGetAllResponse = ListResponse<ProductDTO>;

export const ProductGetByIdResponseSchema =
  SingleItemResponseSchema(ProductDTOSchema);
export type ProductGetByIdResponse = SingleItemResponse<ProductDTO>;

export const ProductGetBySlugResponseSchema =
  SingleItemResponseSchema(ProductDTOSchema);
export type ProductGetBySlugResponse = SingleItemResponse<ProductDTO>;

export const ProductGetRelatedResponseSchema = ListResponseSchema(
  ProductRelatedProductsDTOSchema,
);
export type ProductGetRelatedResponse = ListResponse<ProductRelatedProductsDTO>;

export const ProductGetByCategoryResponseSchema = ListResponseSchema(
  ProductsByCategoryNameSchema,
);
export type ProductGetByCategoryResponse =
  ListResponse<ProductsByCategoryNameDTO>;

export const ProductGetShowCaseResponseSchema = SingleItemResponseSchema(
  ProductShowCaseProductsSchema,
);
export type ProductGetShowCaseResponse =
  SingleItemResponse<ProductShowCaseProductsDTO>;

export const ProductGetFeaturedResponseSchema = SingleItemResponseSchema(
  ProductFeaturedProductsSchema,
);
export type ProductGetFeaturedResponse =
  SingleItemResponse<ProductFeaturedProductsDTO>;

export const ProductCreateResponseSchema =
  SingleItemResponseSchema(ProductDTOSchema);
export type ProductCreateResponse = SingleItemResponse<ProductDTO>;

export const ProductUpdateResponseSchema =
  SingleItemResponseSchema(ProductDTOSchema);
export type ProductUpdateResponse = SingleItemResponse<ProductDTO>;

export const ProductDeleteResponseSchema = EmptyResponseSchema;
export type ProductDeleteResponse = EmptyResponse;
