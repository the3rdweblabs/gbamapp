function messageFrom(cause: unknown): string {
  if (cause instanceof Error) return cause.message;
  if (typeof cause === "string") return cause;
  if (cause && typeof cause === "object") {
    const record = cause as { message?: unknown; error?: unknown };
    if (typeof record.message === "string") return record.message;
    if (typeof record.error === "string") return record.error;
  }
  return "";
}

export function friendlyError(cause: unknown, fallback: string): string {
  const message = messageFrom(cause);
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
