import {
  AppError,
  AuthForgotPasswordRequestSchema,
  AuthLoginRequestSchema,
  AuthResetPasswordRequestSchema,
  AuthSignUpRequestSchema,
  AuthUpdatePasswordRequestSchema,
  createEmptyResponse,
  createSingleItemResponse,
  ErrorCode,
  UserDTO,
} from "@repo/domain";
import { CookieOptions, Request, RequestHandler, Response } from "express";
import { authService } from "../services/auth.service.js";
import { emailService } from "../services/email.service.js";
import catchAsync from "../utils/catchAsync.js";
import { defineHandler, ValidatedHandler } from "../utils/define-handler.js";
import { env } from "../utils/env.js";
import { getTokenFromRequest } from "../middlewares/auth.middleware.js";

/**
 * The attributes of the auth cookie, shared by the routes that set it and the
 * one that clears it - a browser only drops a cookie when they match.
 */
const authCookieOptions = (req: Request): CookieOptions => ({
  httpOnly: true,
  secure: req.secure || req.headers["x-forwarded-proto"] === "https",
  sameSite: "lax",
});

const createAndSendAuthCookie = (
  user: UserDTO,
  token: string,
  statusCode: number,
  req: Request,
  res: Response,
) => {
  res.cookie("jwt", token, {
    ...authCookieOptions(req),
    expires: new Date(
      Date.now() + Number(env.JWT_COOKIE_EXPIRES_IN) * 24 * 60 * 60 * 1000,
    ),
  });

  // Token sent via HTTP-only cookie, response contains only user data
  res.status(statusCode).json(createSingleItemResponse(user));
};

export const signup: ValidatedHandler = defineHandler(
  AuthSignUpRequestSchema,
  async (req, res) => {
    const { token, user } = await authService.signup(req.verified.body);
    createAndSendAuthCookie(user, token, 201, req, res);
  },
);

export const login: ValidatedHandler = defineHandler(
  AuthLoginRequestSchema,
  async (req, res) => {
    const { email, password } = req.verified.body;
    const { user, token } = await authService.login({ email, password });
    createAndSendAuthCookie(user, token, 200, req, res);
  },
);

/**
 * Request a password reset link
 * Answers the same for a known, unknown or deactivated email, so the response
 * never says whether an account exists; only an active user is sent the link.
 */
export const forgotPassword: ValidatedHandler = defineHandler(
  AuthForgotPasswordRequestSchema,
  async (req, res) => {
    const issue = await authService.issuePasswordResetToken(
      req.verified.body.email,
    );
    // Awaited so the outbox holds the message by the time the response lands;
    // a failed send is logged inside and the answer stays the same.
    if (issue) await emailService.sendPasswordReset(issue, req.log);
    res.status(200).json(createEmptyResponse());
  },
);

export const resetPassword: ValidatedHandler = defineHandler(
  AuthResetPasswordRequestSchema,
  async (req, res) => {
    const { token, password } = req.verified.body;
    const { user, token: jwt } = await authService.resetPassword(
      token,
      password,
    );
    createAndSendAuthCookie(user, jwt, 200, req, res);
  },
);

export const logout = (req: Request, res: Response) => {
  res.clearCookie("jwt", authCookieOptions(req));
  res.status(200).json(createEmptyResponse());
};

export const updatePassword: ValidatedHandler = defineHandler(
  AuthUpdatePasswordRequestSchema,
  async (req, res, next) => {
    // passwordConfirm and currentPassword validation handled in zod schema
    const { currentPassword, password } = req.verified.body;
    const userId = req.user?.id;

    if (!userId) {
      return next(
        new AppError("User ID not found in request", ErrorCode.UNAUTHORIZED),
      );
    }

    const userData = await authService.updatePassword(
      userId,
      currentPassword,
      password,
    );
    const { token, user } = userData;
    createAndSendAuthCookie(user, token, 200, req, res);
  },
);

export const getUserAuthStatus: RequestHandler = catchAsync(
  async (req, res, _next) => {
    // 1) Get token from request
    const token = getTokenFromRequest(req);
    // 2) checkAuthStatus in authService
    const user = await authService.checkIsAuthenticated(token);

    res.status(200).json(createSingleItemResponse({ isAuthenticated: user }));
  },
);
