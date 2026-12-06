import { getApi } from "@/lib/api-client";
import { clearGuestCart } from "@/lib/cart-storage";
import { syncGuestCartToServer } from "@/lib/cart-sync";
import {
  TBaseHandler,
  TBaseRequestParams,
  TMutationHandler,
} from "@/types/api";
import {
  AuthCheckStatusResponse,
  AuthCheckStatusResponseSchema,
  AuthForgotPasswordRequest,
  AuthForgotPasswordResponse,
  AuthForgotPasswordResponseSchema,
  AuthLoginRequest,
  AuthLogoutResponse,
  AuthLogoutResponseSchema,
  AuthResetPasswordRequest,
  AuthResetPasswordResponse,
  AuthResetPasswordResponseSchema,
  AuthSignUpRequest,
  UserDTOResponse,
  UserDTOResponseSchema,
  UserSelfDTOResponseSchema,
} from "@repo/domain";
import {
  QueryClient,
  queryOptions,
  useMutation,
  useQuery,
} from "@tanstack/react-query";
import cartKeys from "@/features/cart/api/cart-keys";

export const USER_QUERY_KEY = "authenticated-user";
export const AUTH_STATUS_QUERY_KEY = "auth-status";
export const AUTH_LOGOUT_MUTATION_KEY = "auth-logout";
export const AUTH_LOGIN_MUTATION_KEY = "auth-login";
export const AUTH_SIGNUP_MUTATION_KEY = "auth-signup";
export const AUTH_FORGOT_PASSWORD_MUTATION_KEY = "auth-forgot-password";
export const AUTH_RESET_PASSWORD_MUTATION_KEY = "auth-reset-password";

// api call definitions for auth (types, schemas, requests):
// these are not part of features as this is a module shared across features

type TGetAuthStatus = TBaseHandler<AuthCheckStatusResponse>;

const getAuthStatus: TGetAuthStatus = async ({ signal }) => {
  const api = getApi();
  const response = await api.get("/auth/status", { signal });
  return AuthCheckStatusResponseSchema.parse(response.data);
};

export const getAuthStatusQueryOptions = () =>
  queryOptions({
    queryKey: [AUTH_STATUS_QUERY_KEY] as const,
    queryFn: ({ signal }: TBaseRequestParams) => getAuthStatus({ signal }),
    refetchOnMount: false, // Prevent refetch when component remounts during navigation
    staleTime: Infinity, // User data doesn't change often, keep it fresh indefinitely
    select: (data) => data?.data, // Return only the user DTO
  });

/** Whether the shopper is signed in, from the status the root middleware resolved. */
export const useIsAuthenticated = () => {
  const { data } = useQuery({
    ...getAuthStatusQueryOptions(),
    select: (response) => response.data.isAuthenticated,
  });
  return data ?? false;
};

/** Record locally that the session is over; the cookie behind it is already dead. */
export const markSignedOut = (queryClient: QueryClient) =>
  queryClient.setQueryData<AuthCheckStatusResponse>(
    [AUTH_STATUS_QUERY_KEY],
    (previous) => previous && { ...previous, data: { isAuthenticated: false } },
  );

type TGetUser = TBaseHandler<
  ReturnType<typeof UserSelfDTOResponseSchema.parse>
>;

const getUser: TGetUser = async ({ signal }) => {
  const api = getApi();
  const response = await api.get("/users/me", { signal });
  return UserSelfDTOResponseSchema.parse(response.data);
};

export const getUserQueryOptions = () =>
  queryOptions({
    queryKey: [USER_QUERY_KEY] as const,
    queryFn: ({ signal }: TBaseRequestParams) => getUser({ signal }),
    refetchOnMount: false, // Prevent refetch when component remounts during navigation
    staleTime: Infinity, // User data doesn't change often, keep it fresh indefinitely
    select: (data) => {
      return data?.data;
    },
  });

type TPostLogoutUser = TMutationHandler<
  AuthLogoutResponse,
  Record<string, never>
>;

const logoutUser: TPostLogoutUser = async () => {
  const api = getApi();
  const response = await api.post("/auth/logout");
  return AuthLogoutResponseSchema.parse(response.data);
};

export const useLogoutUser = (queryClient: QueryClient) => {
  return useMutation({
    mutationKey: [AUTH_LOGOUT_MUTATION_KEY],
    mutationFn: logoutUser,
    onSuccess: () => {
      // Signed out before anything refetches, so the menu and the cart read as a guest.
      markSignedOut(queryClient);
      clearGuestCart();
      queryClient.invalidateQueries({
        queryKey: cartKeys.all,
        refetchType: "none",
      });
      return queryClient.invalidateQueries({
        queryKey: [AUTH_STATUS_QUERY_KEY],
      });
    },
  });
};

type TPostLoginUser = TMutationHandler<UserDTOResponse, AuthLoginRequest>;

const postLoginUser: TPostLoginUser = async ({ email, password }) => {
  const api = getApi();
  const response = await api.post("/auth/login", {
    email,
    password,
  });
  return UserDTOResponseSchema.parse(response.data);
};

export const useLogin = (queryClient: QueryClient) => {
  return useMutation({
    mutationFn: postLoginUser,
    mutationKey: [AUTH_LOGIN_MUTATION_KEY],
    onSuccess: async () => {
      await syncGuestCartToServer(queryClient);
      await queryClient.invalidateQueries({
        queryKey: [AUTH_STATUS_QUERY_KEY],
      });
    },
  });
};

type TPostSignupUser = TMutationHandler<UserDTOResponse, AuthSignUpRequest>;

const postSignupUser: TPostSignupUser = async ({
  name,
  email,
  password,
  passwordConfirm,
}) => {
  const api = getApi();
  const response = await api.post("/auth/signup", {
    name,
    email,
    password,
    passwordConfirm,
  });

  return UserDTOResponseSchema.parse(response.data);
};

export const useSignup = (queryClient: QueryClient) => {
  return useMutation({
    mutationFn: postSignupUser,
    mutationKey: [AUTH_SIGNUP_MUTATION_KEY],
    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: [AUTH_STATUS_QUERY_KEY],
      });
    },
  });
};

type TPostForgotPassword = TMutationHandler<
  AuthForgotPasswordResponse,
  AuthForgotPasswordRequest
>;

const postForgotPassword: TPostForgotPassword = async ({ email }) => {
  const api = getApi();
  const response = await api.post("/auth/forgot-password", { email });
  return AuthForgotPasswordResponseSchema.parse(response.data);
};

/** The answer is the same whether or not the email has an account, so there is no cache to touch. */
export const useForgotPassword = () =>
  useMutation({
    mutationFn: postForgotPassword,
    mutationKey: [AUTH_FORGOT_PASSWORD_MUTATION_KEY],
  });

type TPostResetPassword = TMutationHandler<
  AuthResetPasswordResponse,
  AuthResetPasswordRequest
>;

const postResetPassword: TPostResetPassword = async ({
  token,
  password,
  passwordConfirm,
}) => {
  const api = getApi();
  const response = await api.post("/auth/reset-password", {
    token,
    password,
    passwordConfirm,
  });
  return AuthResetPasswordResponseSchema.parse(response.data);
};

/** A successful reset signs the shopper in, so it settles the cache the way login does. */
export const useResetPassword = (queryClient: QueryClient) =>
  useMutation({
    mutationFn: postResetPassword,
    mutationKey: [AUTH_RESET_PASSWORD_MUTATION_KEY],
    onSuccess: async () => {
      await syncGuestCartToServer(queryClient);
      await queryClient.invalidateQueries({
        queryKey: [AUTH_STATUS_QUERY_KEY],
      });
    },
  });
