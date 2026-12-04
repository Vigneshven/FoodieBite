export function isRateLimitError(error: Error): boolean {
  const message = error.message.toLowerCase();

  return (
    message.includes("429") ||
    message.includes("resource_exhausted") ||
    message.includes("rate limit") ||
    message.includes("quota exceeded")
  );
}
