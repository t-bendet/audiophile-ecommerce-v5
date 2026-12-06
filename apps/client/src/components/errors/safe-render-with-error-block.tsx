import LoadingSpinner from "@/components/ui/loading-spinner";
import { cn } from "@/lib/cn";
import {
  isAuthError,
  isCriticalError,
  isDeactivatedError,
  normalizeError,
} from "@/lib/errors/errors";
import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { PropsWithChildren, Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import ErrorBlock from "./error-block";
import { RedirectToLogin } from "./redirect-to-login";

type TSafeRenderWithErrorBlockProps = {
  title: string;
  containerClasses?: string;
  spinnerClasses?: string;
  fallback?: React.ReactNode;
};

export const SafeRenderWithErrorBlock = ({
  title,
  containerClasses,
  children,
  spinnerClasses,
  fallback,
}: PropsWithChildren<TSafeRenderWithErrorBlockProps>) => {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          FallbackComponent={({ error, resetErrorBoundary }) => {
            const normalizedError = normalizeError(error);
            // A dead session cannot be retried; only signing in again fixes it.
            if (isAuthError(normalizedError)) {
              return <RedirectToLogin />;
            }
            if (isDeactivatedError(normalizedError)) {
              return <RedirectToLogin reason="deactivated" />;
            }
            if (isCriticalError(normalizedError)) {
              throw normalizedError;
            }
            return (
              <ErrorBlock
                title={title}
                message={normalizedError.message}
                onReset={resetErrorBoundary}
                containerClasses={containerClasses}
              />
            );
          }}
          onReset={reset}
        >
          <Suspense
            fallback={
              fallback ?? <LoadingSpinner className={cn(spinnerClasses)} />
            }
          >
            {children}
          </Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
};
