import { getApi } from "@/lib/api-client";
import {
  TBaseHandler,
  TBaseRequestParams,
  TExtendsRequestParams,
} from "@/types/api";
import {
  NAME,
  ProductGetAllResponse,
  ProductGetAllResponseSchema,
  ProductGetByCategoryResponse,
  ProductGetByCategoryResponseSchema,
  ProductGetRelatedResponse,
  ProductGetRelatedResponseSchema,
  ProductGetShowCaseResponse,
  ProductGetShowCaseResponseSchema,
  ProductQueryParams,
} from "@repo/domain";
import { queryOptions } from "@tanstack/react-query";
import productKeys from "./product-keys";

type TProductFilters = Partial<Record<keyof ProductQueryParams, string>>;

type TGetProducts = TBaseHandler<
  ProductGetAllResponse,
  TExtendsRequestParams<{ filters?: TProductFilters }>
>;

const getAllProducts: TGetProducts = async ({ filters, signal }) => {
  const api = getApi();
  const queryParams = new URLSearchParams(filters).toString();
  const response = await api.get(
    `/products${queryParams ? `?${queryParams}` : ""}`,
    {
      signal,
    },
  );
  return ProductGetAllResponseSchema.parse(response.data);
};

export const getAllProductsQueryOptions = (filters?: TProductFilters) =>
  queryOptions({
    queryKey: productKeys.list(filters),
    queryFn: ({ signal }: TBaseRequestParams) =>
      getAllProducts({ filters, signal }),
  });

type TGetRelatedProducts = TBaseHandler<
  ProductGetRelatedResponse,
  TExtendsRequestParams<{ id: string }>
>;

const getRelatedProducts: TGetRelatedProducts = async ({ id, signal }) => {
  const api = getApi();
  const response = await api.get(`/products/related-products/${id}`, {
    signal,
  });
  return ProductGetRelatedResponseSchema.parse(response.data);
};

export const getRelatedProductsQueryOptions = (id: string) =>
  queryOptions({
    queryKey: productKeys.relatedProductsList(id),
    queryFn: ({ signal }: TBaseRequestParams) =>
      getRelatedProducts({ id, signal }),
  });

type TGetProductsByCategory = TBaseHandler<
  ProductGetByCategoryResponse,
  TExtendsRequestParams<{ category: NAME }>
>;

const getProductsByCategory: TGetProductsByCategory = async ({
  category,
  signal,
}) => {
  const api = getApi();
  const response = await api.get(`/categories/${category}/products`, {
    signal,
  });
  return ProductGetByCategoryResponseSchema.parse(response.data);
};

export const getProductsByCategoryQueryOptions = (category: NAME) =>
  queryOptions({
    queryKey: productKeys.productsByCategoryList(category),
    queryFn: ({ signal }: TBaseRequestParams) =>
      getProductsByCategory({ category, signal }),
  });

type TGetShowCaseProducts = TBaseHandler<ProductGetShowCaseResponse>;

const getShowCaseProducts: TGetShowCaseProducts = async ({ signal }) => {
  const api = getApi();
  const response = await api.get("/products/show-case", { signal });
  return ProductGetShowCaseResponseSchema.parse(response.data);
};
export const getShowCaseProductsQueryOptions = () =>
  queryOptions({
    queryKey: productKeys.showCaseProductsList(),
    queryFn: ({ signal }: TBaseRequestParams) =>
      getShowCaseProducts({ signal }),
  });
