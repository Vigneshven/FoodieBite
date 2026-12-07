import { ProvideError } from "../types/type";

function getErrorDetails(error: Error): string {
  const provideError = error as ProvideError;

  const details = [
    error.name,
    error.message,
    error.stack,
    provideError.status,
    provideError.statusCode,
    provideError.code,
  ];

  if (provideError.cause instanceof Error) {
    details.push(getErrorDetails(provideError.cause));
  } else if (typeof provideError.cause === "string") {
    details.push(provideError.cause);
  }

  return details.join(" ").toLowerCase();
}

export function isRateLimitError(error: Error): boolean {
  const details = getErrorDetails(error);

  return (
    details.includes("429") ||
    details.includes("resource_exhausted") ||
    details.includes("rate limit") ||
    details.includes("quota exceeded")
  );
}
