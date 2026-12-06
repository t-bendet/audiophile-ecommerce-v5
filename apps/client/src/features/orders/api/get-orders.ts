import { getApi } from "@/lib/api-client";
import {
  TBaseHandler,
  TBaseRequestParams,
  TExtendsRequestParams,
  TMutationHandler,
} from "@/types/api";
import {
  CreateOrderInput,
  CreateOrderResponse,
  CreateOrderResponseSchema,
  DEFAULT_LIMIT,
  DEFAULT_PAGE,
  GetOrderResponse,
  GetOrderResponseSchema,
  ListOrdersResponse,
  ListOrdersResponseSchema,
  OrderQueryParams,
} from "@repo/domain";
import {
  queryOptions,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import cartKeys from "../../cart/api/cart-keys";
import orderKeys from "./order-keys";

type TCreateOrder = TMutationHandler<CreateOrderResponse, CreateOrderInput>;

const createOrder: TCreateOrder = async ({
  shippingAddress,
  billingAddress,
  paymentMethod,
}) => {
  const api = getApi();
  const response = await api.post("/orders", {
    shippingAddress,
    billingAddress,
    paymentMethod,
  });
  return CreateOrderResponseSchema.parse(response.data);
};

export const useCreateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      queryClient.invalidateQueries({ queryKey: cartKeys.all });
    },
  });
};

type TGetOrder = TBaseHandler<
  GetOrderResponse,
  TExtendsRequestParams<{ orderId: string }>
>;

const getOrder: TGetOrder = async ({ orderId, signal }) => {
  const api = getApi();
  const response = await api.get(`/orders/${orderId}`, { signal });
  return GetOrderResponseSchema.parse(response.data);
};

export const getOrderQueryOptions = (orderId: string) =>
  queryOptions({
    queryKey: orderKeys.detail(orderId),
    queryFn: ({ signal }: TBaseRequestParams) => getOrder({ orderId, signal }),
  });

type TListOrders = TBaseHandler<
  ListOrdersResponse,
  TExtendsRequestParams<OrderQueryParams>
>;

const listOrders: TListOrders = async ({
  page,
  limit,
  status,
  paymentStatus,
  signal,
}) => {
  const api = getApi();
  const params = new URLSearchParams();
  if (page) params.append("page", page.toString());
  if (limit) params.append("limit", limit.toString());
  if (status) params.append("status", status);
  if (paymentStatus) params.append("paymentStatus", paymentStatus);

  const response = await api.get(`/orders?${params.toString()}`, { signal });
  return ListOrdersResponseSchema.parse(response.data);
};

export const listOrdersQueryOptions = (
  filters: OrderQueryParams = { page: DEFAULT_PAGE, limit: DEFAULT_LIMIT },
) =>
  queryOptions({
    queryKey: orderKeys.list(filters),
    queryFn: ({ signal }: TBaseRequestParams) =>
      listOrders({ ...filters, signal }),
  });
