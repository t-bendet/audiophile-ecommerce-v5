import type { Prisma, Category as PrismaCategory } from "@repo/database";
import { z } from "zod";
import type {
  EmptyResponse,
  ExtendedQueryParams,
  ListResponse,
  SingleItemResponse,
} from "./common.js";
import {
  createQueryParamsSchema,
  createRequestSchema,
  EmptyResponseSchema,
  ListResponseSchema,
  SingleItemResponseSchema,
} from "./common.js";
import {
  SingleImageDTOSchema,
  SingleImageSchema,
  type SingleImageDTO,
} from "./image.js";
import { IdValidator } from "./shared.js";

export type Category = PrismaCategory;
export type CategoryCreateInput = Prisma.CategoryCreateInput;
export type CategoryUpdateInput = Prisma.CategoryUpdateInput;
export type CategoryWhereInput = Prisma.CategoryWhereInput;
export type CategorySelect = Prisma.CategorySelect;
export type CategoryScalarFieldEnum = Prisma.CategoryScalarFieldEnum;

// Decouple enum values from Prisma runtime for browser bundles
export const NAME = ["Headphones", "Earphones", "Speakers"] as const;
export type NAME = (typeof NAME)[number];
export type CategoryProductsCreateManyInput =
  Prisma.ProductCreateManyCategoryInputEnvelope["data"];

export type CategoryQueryParams = ExtendedQueryParams<{ name?: NAME }>;

export const CATEGORY_QUERY_FIELDS = [
  "id",
  "name",
  "createdAt",
  "v",
  "thumbnail",
] as const satisfies readonly (keyof CategorySelect)[];

export const CategoryQueryParamsSchema = createQueryParamsSchema(
  CATEGORY_QUERY_FIELDS,
)
  .extend({ name: z.enum(NAME).optional() })
  .strict() satisfies z.ZodType<CategoryQueryParams>;

export const CategoryGetAllRequestSchema = createRequestSchema({
  query: CategoryQueryParamsSchema,
});

export const CategoryGetByIdRequestSchema = createRequestSchema({
  params: z.object({ id: IdValidator("Category") }).strict(),
});

export const CategoryCreateRequestSchema = createRequestSchema({
  body: z.object({
    name: z.enum(NAME),
    thumbnail: SingleImageSchema,
  }) satisfies z.ZodType<CategoryCreateInput>,
});

export const CategoryUpdateByIdRequestSchema = createRequestSchema({
  params: z.object({ id: IdValidator("Category") }).strict(),
  body: z
    .object({
      name: z.enum(NAME).optional(),
      thumbnail: SingleImageSchema.optional(),
    })
    .strict() satisfies z.ZodType<CategoryUpdateInput>,
});

export const CategoryDeleteByIdRequestSchema = createRequestSchema({
  params: z.object({ id: IdValidator("Category") }).strict(),
});

// The entity with its stored image resolved to a URL; nothing else moves.
type ResolvedCategory = Omit<Category, "thumbnail"> & {
  thumbnail: SingleImageDTO;
};

export const CategoryDTOSchema = z.object({
  name: z.enum(NAME),
  id: IdValidator("Category"),
  createdAt: z.coerce.date(),
  v: z.number(),
  thumbnail: SingleImageDTOSchema,
}) satisfies z.ZodType<ResolvedCategory>;

export type CategoryDTO = z.infer<typeof CategoryDTOSchema>;

export const CategoryGetAllResponseSchema =
  ListResponseSchema(CategoryDTOSchema);
export type CategoryGetAllResponse = ListResponse<CategoryDTO>;

export const CategoryGetByIdResponseSchema =
  SingleItemResponseSchema(CategoryDTOSchema);
export type CategoryGetByIdResponse = SingleItemResponse<CategoryDTO>;

export const CategoryCreateResponseSchema =
  SingleItemResponseSchema(CategoryDTOSchema);
export type CategoryCreateResponse = SingleItemResponse<CategoryDTO>;

export const CategoryUpdateByIdResponseSchema =
  SingleItemResponseSchema(CategoryDTOSchema);
export type CategoryUpdateByIdResponse = SingleItemResponse<CategoryDTO>;

export const CategoryDeleteByIdResponseSchema = EmptyResponseSchema;
export type CategoryDeleteByIdResponse = EmptyResponse;
