import { NAME } from "@repo/domain";

const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  list: (filters?: Record<string, string>) =>
    [...productKeys.lists(), { filters }] as const,
  relatedProductsList: (id: string) =>
    [...productKeys.lists(), "related-products", id] as const,
  productsByCategoryList: (category: NAME) =>
    [...productKeys.lists(), category] as const,
  showCaseProductsList: () => [...productKeys.lists(), "show-case"] as const,
  details: () => [...productKeys.all, "detail"] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
  featuredProductDetail: () => [...productKeys.details(), "featured"] as const,
};

export default productKeys;
