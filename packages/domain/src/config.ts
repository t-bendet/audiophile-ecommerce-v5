import type { Prisma, Config as PrismaConfig } from "@repo/database";
import { string, z } from "zod";
import type {
  baseQueryParams,
  EmptyResponse,
  ListResponse,
  SingleItemResponse,
} from "./common.js";
import {
  createRequestSchema,
  EmptyResponseSchema,
  ListResponseSchema,
  SingleItemResponseSchema,
} from "./common.js";
import type { ProductDTO } from "./product.js";
import { IdValidator, NameValidator } from "./shared.js";

export type Config = PrismaConfig;
export type ConfigCreateInput = Prisma.ConfigUncheckedCreateInput;
export type ConfigUpdateInput = Prisma.ConfigUncheckedUpdateInput;
export type ConfigWhereInput = Prisma.ConfigWhereInput;
export type ConfigSelect = Prisma.ConfigSelect;
export type ConfigScalarFieldEnum = Prisma.ConfigScalarFieldEnum;

export type ConfigDTO = Config;

export const SLOT_IMAGE = {
  featuredProductId: "featuredImage",
  showCaseCoverId: "showCaseImage",
  showCaseWideId: "showCaseImage",
  showCaseGridId: "showCaseImage",
} as const satisfies Partial<
  Record<keyof ConfigDTO, keyof ProductDTO["images"]>
>;

export type ConfigSlot = keyof typeof SLOT_IMAGE;
export const CONFIG_SLOTS: readonly ConfigSlot[] = Object.keys(
  SLOT_IMAGE,
) as ConfigSlot[];

export type ConfigQueryParams = baseQueryParams;

export const ConfigShowCaseProductsSchema = z.object({
  cover: IdValidator("ShowcaseCover Product"),
  wide: IdValidator("ShowcaseWide Product"),
  grid: IdValidator("ShowcaseGrid Product"),
});

export const ConfigGetUniqueRequestSchema = createRequestSchema({
  params: z.object().strict(),
});

export const ConfigGetByIdRequestSchema = createRequestSchema({
  params: z.object({ id: IdValidator("Config") }).strict(),
});

export const ConfigCreateRequestSchema = createRequestSchema({
  body: z
    .object({
      name: NameValidator("Config"),
      featuredProductId: IdValidator("Featured Product"),
      showCaseCoverId: string("ShowcaseCover Product"),
      showCaseWideId: string("ShowcaseWide Product"),
      showCaseGridId: string("ShowcaseGrid Product"),
    })
    .strict() satisfies z.Schema<ConfigCreateInput>,
});

export const ConfigUpdateByIdRequestSchema = createRequestSchema({
  params: z.object({ id: IdValidator("Config") }).strict(),
  body: z
    .object({
      name: NameValidator("Config").optional(),
      featuredProductId: IdValidator("Featured Product").optional(),
      showCaseCoverId: IdValidator("ShowcaseCover Product").optional(),
      showCaseWideId: IdValidator("ShowcaseWide Product").optional(),
      showCaseGridId: IdValidator("ShowcaseGrid Product").optional(),
    })
    .strict() satisfies z.ZodType<ConfigUpdateInput>,
});

export const ConfigDeleteByIdRequestSchema = createRequestSchema({
  params: z.object({ id: IdValidator("Config") }).strict(),
});

export const ConfigDTOSchema = z.object({
  id: IdValidator("Config"),
  name: z.string(),
  createdAt: z.coerce.date(),
  v: z.number(),
  featuredProductId: IdValidator("Featured Product"),
  showCaseCoverId: string("ShowcaseCover Product"),
  showCaseWideId: string("ShowcaseWide Product"),
  showCaseGridId: string("ShowcaseGrid Product"),
}) satisfies z.ZodType<Config>;

export const ConfigGetAllResponseSchema = ListResponseSchema(ConfigDTOSchema);
export type ConfigGetAllResponse = ListResponse<Config>;

export const ConfigGetByIdResponseSchema =
  SingleItemResponseSchema(ConfigDTOSchema);
export type ConfigGetByIdResponse = SingleItemResponse<Config>;

export const ConfigCreateResponseSchema =
  SingleItemResponseSchema(ConfigDTOSchema);
export type ConfigCreateResponse = SingleItemResponse<Config>;

export const ConfigUpdateByIdResponseSchema =
  SingleItemResponseSchema(ConfigDTOSchema);
export type ConfigUpdateByIdResponse = SingleItemResponse<Config>;

export const ConfigDeleteByIdResponseSchema = EmptyResponseSchema;
export type ConfigDeleteByIdResponse = EmptyResponse;
