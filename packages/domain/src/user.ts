import type { Prisma, User as PrismaUser } from "@repo/database";
import { z } from "zod";
import type { ExtendedQueryParams } from "./common.js";
import {
  createQueryParamsSchema,
  createRequestSchema,
  ListResponse,
  ListResponseSchema,
  SingleItemResponse,
  SingleItemResponseSchema,
} from "./common.js";
import {
  EmailValidator,
  IdValidator,
  PasswordValidator,
  UserNameValidator,
} from "./shared.js";

export type User = PrismaUser;
export type UserCreateInput = Prisma.UserCreateInput;
export type UserUpdateInput = Prisma.UserUpdateInput;
export type UserSelfUpdateInput = Pick<UserUpdateInput, "name" | "email">;
export type UserWhereInput = Prisma.UserWhereInput;
export type UserSelect = Prisma.UserSelect;
export type UserScalarFieldEnum = Prisma.UserScalarFieldEnum;

export const ROLE = ["ADMIN", "USER"] as const;
export type ROLE = (typeof ROLE)[number];

export type UserPublicInfo = Omit<User, "password" | "passwordConfirm">;

export const ACCOUNT_DEACTIVATED_MESSAGE = "This account has been deactivated.";

export const UserGetMeRequestSchema = createRequestSchema({
  params: z.object({}).strict(),
});

export const UserUpdateMeRequestSchema = createRequestSchema({
  params: z.object({}).strict(),
  body: z
    .object({
      name: UserNameValidator.optional(),
      email: EmailValidator.optional(),
    })
    .strict() satisfies z.ZodType<UserSelfUpdateInput>,
});

export const UserDeleteMeRequestSchema = createRequestSchema({
  params: z.object({}).strict(),
  body: z.object({ password: PasswordValidator() }).strict(),
});

export type UserQueryParams = ExtendedQueryParams<{
  search?: string;
  role?: ROLE;
  active?: boolean;
}>;

export const USER_QUERY_FIELDS = [
  "id",
  "name",
  "email",
  "role",
  "emailVerified",
  "createdAt",
  "active",
  "v",
] as const satisfies readonly (keyof UserSelect)[];

/**
 * `search` is a case-insensitive fragment of the name or email; `active`
 * arrives as the query string's "true" or "false".
 */
export const UserQueryParamsSchema = createQueryParamsSchema(USER_QUERY_FIELDS)
  .extend({
    search: z.string().trim().min(1).optional(),
    role: z.enum(ROLE).optional(),
    active: z.stringbool().optional(),
  })
  .strict() satisfies z.ZodType<UserQueryParams>;

export const UserGetAllRequestSchema = createRequestSchema({
  query: UserQueryParamsSchema,
});

export const UserCreateRequestSchema = createRequestSchema({
  body: z
    .object({
      name: UserNameValidator,
      email: EmailValidator,
      password: PasswordValidator(),
      passwordConfirm: PasswordValidator("Password confirm"),
      role: z.enum(ROLE).optional(),
      active: z.boolean().optional(),
      emailVerified: z.boolean().optional(),
    })
    .strict()
    .refine((data) => data.password === data.passwordConfirm, {
      message: "Password and PasswordConfirm must match!",
      params: { passwordConfirm: "passwordConfirm" },
      path: ["password match"],
    }) satisfies z.Schema<UserCreateInput>,
});

export const UserGetByIdRequestSchema = createRequestSchema({
  params: z.object({ id: IdValidator("User") }).strict(),
});

export const UserUpdateByIdRequestSchema = createRequestSchema({
  params: z.object({ id: IdValidator("User") }).strict(),
  body: z
    .object({
      name: UserNameValidator.optional(),
      email: EmailValidator.optional(),
      role: z.enum(ROLE).optional(),
      active: z.boolean().optional(),
      emailVerified: z.boolean().optional(),
    })
    .strict() satisfies z.ZodType<UserUpdateInput>,
});

export const UserDTOSchema = z
  .object({
    id: IdValidator("User"),
    name: UserNameValidator,
    email: EmailValidator,
    role: z.enum(ROLE),
    emailVerified: z.boolean(),
    active: z.boolean(),
    createdAt: z.coerce.date(),
    v: z.number(),
  })
  .strict();

export type UserDTO = z.infer<typeof UserDTOSchema>;

export const UserGetAllResponseSchema = ListResponseSchema(UserDTOSchema);
export type UserGetAllResponse = ListResponse<UserDTO>;

export const UserDTOResponseSchema = SingleItemResponseSchema(UserDTOSchema);
export type UserDTOResponse = SingleItemResponse<UserDTO>;

export const UserSelfDTOResponseSchema = SingleItemResponseSchema(
  UserDTOSchema.extend({ soleActiveAdmin: z.boolean() }),
);
