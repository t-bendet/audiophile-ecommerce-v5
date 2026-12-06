import { getApi } from "@/lib/api-client";
import {
  TBaseHandler,
  TBaseRequestParams,
  TExtendsRequestParams,
} from "@/types/api";
import {
  ProductGetByIdResponse,
  ProductGetByIdResponseSchema,
  ProductGetBySlugResponse,
  ProductGetBySlugResponseSchema,
  ProductGetFeaturedResponse,
  ProductGetFeaturedResponseSchema,
} from "@repo/domain";
import { queryOptions } from "@tanstack/react-query";
import productKeys from "./product-keys";

type TGetProductById = TBaseHandler<
  ProductGetByIdResponse,
  TExtendsRequestParams<{ id: string }>
>;

const getProductById: TGetProductById = async ({ id, signal }) => {
  const api = getApi();
  const response = await api.get(`/products/${id}`, { signal });
  return ProductGetByIdResponseSchema.parse(response.data);
};

export const getProductByIdQueryOptions = (id: string) =>
  queryOptions({
    queryKey: productKeys.detail(id),
    queryFn: ({ signal }: TBaseRequestParams) => getProductById({ id, signal }),
    refetchOnMount: false, // Prevent refetch when component remounts during navigation
  });

type TGetProductBySlug = TBaseHandler<
  ProductGetBySlugResponse,
  TExtendsRequestParams<{ slug: string }>
>;

const getProductBySlug: TGetProductBySlug = async ({ slug, signal }) => {
  const api = getApi();
  const response = await api.get(`/products/slug/${slug}`, { signal });
  return ProductGetBySlugResponseSchema.parse(response.data);
};

export const getProductBySlugQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: productKeys.detail(slug),
    queryFn: ({ signal }: TBaseRequestParams) =>
      getProductBySlug({ slug, signal }),
    refetchOnMount: false, // Prevent refetch when component remounts during navigation
  });

type TGetFeaturedProduct = TBaseHandler<ProductGetFeaturedResponse>;

const getFeaturedProduct: TGetFeaturedProduct = async ({ signal }) => {
  const api = getApi();
  const response = await api.get("/products/featured", { signal });
  return ProductGetFeaturedResponseSchema.parse(response.data);
};

export const getFeaturedProductQueryOptions = () =>
  queryOptions({
    queryKey: productKeys.featuredProductDetail(),
    queryFn: ({ signal }: TBaseRequestParams) => getFeaturedProduct({ signal }),
  });
