export function friendlyError(cause: unknown, fallback: string): string {
  const message = cause instanceof Error ? cause.message : "";
  if (!message) return fallback;
  if (
    message.startsWith("[") ||
    message.startsWith("{") ||
    message.includes("invalid_type") ||
    message.includes("Unexpected token")
  ) {
    return fallback;
  }
  return message;
}
