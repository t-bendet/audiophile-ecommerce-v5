import { isClientZodError, processAxiosError } from "@/lib/errors/errors";
import { ErrorResponse } from "@repo/domain";
import { DefaultOptions } from "@tanstack/react-query";
import { AxiosError } from "axios";

export const queryConfig = {
  queries: {
    throwOnError: (_error, query) => {
      if (query.queryKey[0] === "optional-data") return false;

      return true;
    },
    refetchOnWindowFocus: false,
    retry: (failureCount, error) => {
      const classifiedError = processAxiosError(
        error as AxiosError<ErrorResponse>,
      );
      const status = classifiedError.statusCode;

      if ((status >= 400 && status < 500) || isClientZodError(error)) {
        return false;
      }

      return failureCount < 2;
    },
    staleTime: 1000 * 60, // 1 minute
  },
} satisfies DefaultOptions;
